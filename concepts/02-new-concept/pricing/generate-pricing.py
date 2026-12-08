"""Generate public pricing views from pricing-data.json; never read private product files."""
from pathlib import Path
from html import escape
import json
import re
from tempfile import TemporaryDirectory
from uuid import uuid4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.dimensions import ColumnDimension

HERE = Path(__file__).resolve().parent
SITE = HERE.parent
DATA = json.loads((HERE / 'pricing-data.json').read_text(encoding='utf-8'))
PLANS = DATA['plans']
IDS = [p['id'] for p in PLANS]
assert len(IDS) == 4 and len(set(IDS)) == 4
assert sum(p['featured'] for p in PLANS) <= 1
assert all(isinstance(p['price'], int) and p['price'] >= 0 for p in PLANS)
assert DATA['priceStatus'] in ('test', 'approved')
assert 0 < DATA['visibleRows'] <= len(DATA['features'])
assert len({f['name'] for f in DATA['features']}) == len(DATA['features'])

def values(f):
    if 'availableFrom' in f:
        assert 'values' not in f
        start = IDS.index(f['availableFrom'])
        return [i >= start for i in range(len(IDS))]
    assert set(f['values']) == set(IDS)
    result = [f['values'][i] for i in IDS]
    assert all(isinstance(v, (bool, str, int)) for v in result)
    return result

ROWS = [(f['name'], values(f)) for f in DATA['features']]
ROWS.sort(key=lambda r: next((i for i, v in enumerate(r[1]) if v is not False), len(IDS)))
CHECK = '<span class="pricing-check" role="img" aria-label="Входит"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 12 4 4 8-8"/></svg></span>'
MINUS = '<span class="pricing-minus" aria-label="Не входит">—</span>'
def val(v):
    return 'Да' if v is True else '—' if v is False else str(v)
def cell(v):
    return CHECK if v is True else MINUS if v is False else escape(str(v))
def card(i, mobile=False):
    p = PLANS[i]
    name = escape(p['name'])
    desc = '<p class="pricing-description">'+escape(p['description'])+'</p>' if mobile else ''
    details = ''
    if mobile:
        items = []
        for label, vs in ROWS:
            v = vs[i]
            if v is not False:
                items.append('<li>'+escape(label)+((': '+escape(str(v))) if v is not True else '')+'</li>')
        details = '<details class="pricing-details"><summary>Развернуть сравнение <span class="pricing-chevron" aria-hidden="true"></span></summary><ul class="pricing-features">'+''.join(items)+'</ul></details>'
    accent = ' pricing-card-accent' if p['featured'] else ''
    button = 'primary' if p['featured'] else 'secondary'
    price = format(p['price'], ',').replace(',', ' ')
    return f'<article class="pricing-card{accent}"><span class="pricing-light" aria-hidden="true"></span><h3>{name}</h3><p class="pricing-price"><strong>{price} ₽</strong></p>{desc}<a class="button button-{button} button-compact pricing-action" href="#contact" data-pricing-plan="{escape(p["name"], quote=True)}">Получить расчёт</a>{details}</article>'

def html():
    label = '<div class="pricing-label" role="columnheader"><span class="pricing-brand-tile"><img src="../logo-motion/concept-0.svg" alt="Динамика" width="86" height="86"></span><span>Возможности платформы</span></div>'
    head = '<div class="pricing-head" role="row">'+label+''.join('<div role="columnheader">'+card(i)+'</div>' for i in range(len(IDS)))+'</div>'
    intro = '<div class="pricing-row pricing-description-row" role="row"><div role="rowheader">Назначение редакции</div>'+''.join('<div role="cell">'+escape(p['description'])+'</div>' for p in PLANS)+'</div>'
    body = '<div class="pricing-body" id="pricing-comparison" role="rowgroup">'+intro
    for i,(name,vs) in enumerate(ROWS):
        extra = ' data-extra' if i >= DATA['visibleRows'] else ''
        body += f'<div class="pricing-row" role="row"{extra}><div role="rowheader">{escape(name)}</div>'+''.join('<div role="cell">'+cell(v)+'</div>' for v in vs)+'</div>'
    body += '<div class="pricing-fade" aria-hidden="true"></div></div>'
    mobile = '<div class="pricing-mobile">'+''.join(card(i,True) for i in range(len(IDS)))+'</div>'
    p = SITE/'index.html'
    page = p.read_text(encoding='utf-8')
    start = '<!-- PRICING:TABLE:START -->'
    end = '<!-- PRICING:TABLE:END -->'
    ms = '<!-- PRICING:MOBILE:START -->'
    me = '<!-- PRICING:MOBILE:END -->'
    if page.count(start)!=1 or page.count(end)!=1 or page.count(ms)!=1 or page.count(me)!=1:
        raise ValueError('Missing or duplicate pricing markers')
    page = re.sub(re.escape(start)+r'.*?'+re.escape(end),lambda _:start+'\n            '+head+'\n            '+body+'\n            '+end,page,flags=re.S)
    page = re.sub(re.escape(ms)+r'.*?'+re.escape(me),lambda _:ms+'\n        '+mobile+'\n        '+me,page,flags=re.S)
    return page

def pdf(path):
    fonts=SITE.parent.parent/'shared/fonts'
    pdfmetrics.registerFont(TTFont('Golos',str(fonts/'golos.ttf')))
    normal=ParagraphStyle('normal',fontName='Golos',fontSize=9,leading=12,textColor=colors.HexColor('#17191e'))
    title=ParagraphStyle('title',parent=normal,fontSize=23,leading=29)
    center=ParagraphStyle('center',parent=normal,alignment=1)
    yes=ParagraphStyle('yes',parent=center,textColor=colors.HexColor('#0052ff'))
    doc=SimpleDocTemplate(str(path),pagesize=landscape(A4),leftMargin=34,rightMargin=34,topMargin=30,bottomMargin=34,title='Сравнение редакций платформы Динамика')
    data=[[Paragraph('Возможности',normal)]+[Paragraph(escape(p['name']),center) for p in PLANS]]
    for name,vs in ROWS:
        data.append([Paragraph(escape(name),normal)]+[Paragraph(escape(val(v)),yes if v is True else center) for v in vs])
    table=Table(data,colWidths=[330,110,110,110,110],repeatRows=1)
    table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#edf1ff')),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6),('LINEBELOW',(0,0),(-1,-1),.35,colors.HexColor('#dfe1e5')),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#fafbfc')])]))
    def footer(c,d):
        c.setFont('Golos',9);c.setFillColor(colors.HexColor('#585e68'));c.drawString(34,17,'Динамика / Landing Heroes');c.drawRightString(808,17,str(d.page))
    doc.build([Paragraph('Динамика | Сравнение редакций',title),Spacer(1,9),Paragraph('Функциональный состав. Да - входит в редакцию; прочерк - не входит.',normal),Spacer(1,15),table],onFirstPage=footer,onLaterPages=footer)

def excel(path):
    w=Workbook();s=w.active;s.title='Сравнение редакций'
    s.merge_cells('A1:E1');s['A1']='Динамика | Сравнение редакций';s['A1'].font=Font(name='Arial',size=18,bold=True,color='17191E');s.row_dimensions[1].height=32
    s.merge_cells('A2:E2');s['A2']='Да — входит в редакцию; прочерк — не входит.';s['A2'].font=Font(name='Arial',size=10,color='585E68');s.row_dimensions[2].height=22
    s.append(['Возможности']+[p['name'] for p in PLANS])
    for name,vs in ROWS:s.append([name]+[val(v) for v in vs])
    s.column_dimensions['A'].width=66
    for i in range(2,6):s.column_dimensions[get_column_letter(i)].width=21
    for row in s.iter_rows(min_row=3):
        for c in row:
            header=c.row==3
            c.font=Font(name='Arial',size=10,bold=header,color='0052FF' if c.value=='Да' else '17191E' if c.value!='—' else '8A9099')
            c.fill=PatternFill('solid',fgColor='EDF1FF' if header or c.column==3 else 'FAFBFC' if c.row%2 else 'FFFFFF')
            c.alignment=Alignment(horizontal='left' if c.column==1 else 'center',vertical='center',wrap_text=True)
            c.border=Border(bottom=Side(style='hair',color='DFE1E5'))
        s.row_dimensions[row[0].row].height=max(23,14*((len(str(row[0].value))+54)//55)+7)
    s.freeze_panes='B4';s.auto_filter.ref=f'A3:E{s.max_row}';s.sheet_view.showGridLines=False
    s.print_title_rows='1:3';s.print_options.horizontalCentered=True
    s.sheet_properties.pageSetUpPr.fitToPage=True;s.page_setup.orientation='landscape';s.page_setup.paperSize=s.PAPERSIZE_A4;s.page_setup.fitToWidth=1;s.page_setup.fitToHeight=0
    s.print_area=f'A1:E{s.max_row}'
    w.save(path)
    check=load_workbook(path)
    assert list(check.active.values)[3:]==[tuple([n]+[val(v) for v in vs]) for n,vs in ROWS]
    check.close()

def main():
    page=html()
    out=HERE/'downloads';out.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=HERE) as tmp:
        temp=Path(tmp)
        pdf(temp/'edition-comparison.pdf')
        excel(temp/'edition-comparison.xlsx')
        # Create the replacement inside downloads, inheriting its normal ACL.
        # Moving files directly from TemporaryDirectory can retain private ACLs on Windows.
        for f in temp.iterdir():
            staged = out / ('.' + f.name + '.' + uuid4().hex + '.tmp')
            try:
                staged.write_bytes(f.read_bytes())
                staged.replace(out / f.name)
            finally:
                staged.unlink(missing_ok=True)
    (SITE/'index.html').write_text(page,encoding='utf-8')
    print(f'Generated HTML + PDF + XLSX ({len(ROWS)} features, {len(PLANS)} editions)')

if __name__=='__main__':main()
