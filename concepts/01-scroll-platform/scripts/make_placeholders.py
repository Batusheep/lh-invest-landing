"""Build replaceable SVG screen placeholders and recover supplied local fonts."""
from pathlib import Path
from html import escape
import re
import base64

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'concepts/01-scroll-platform/assets/platform'
OUT.mkdir(parents=True, exist_ok=True)
prototype = (ROOT / 'shared/references/text-prototype.html').read_text(encoding='utf-8-sig')
for family, data in re.findall(r"@font-face\{font-family:'([^']+)'.*?base64,([^']+)", prototype):
    name = 'manrope' if family == 'Manrope' else 'golos'
    target = ROOT / f'shared/fonts/{name}.ttf'
    if not target.exists():
        target.write_bytes(base64.b64decode(data))


def rect(x, y, w, h, fill='#F3F5F8', radius=12, stroke='none'):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}" stroke="{stroke}"/>'


def text(x, y, value, size=16, fill='#0A0B0D', weight=400):
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" font-weight="{weight}">{escape(value)}</text>'


def line(x, y, x2, y2):
    return f'<path d="M{x} {y}H{x2}" stroke="#E4E7EB"/>'


def button(x, y, label, accent, w=160):
    return rect(x, y, w, 44, accent, 22) + text(x+20, y+28, label, 14, '#fff', 600)


def shell(title, active, body, accent):
    nav = ['Обзор', 'Предложения', 'Операции', 'Документы', 'Управление', 'Интеграции']
    s = rect(0, 0, 1000, 740, '#fff', 0)
    s += text(30, 48, 'динамика', 26, accent, 600)
    s += text(745, 44, 'Личный кабинет', 14, '#5B616E')
    s += rect(920, 20, 40, 40, '#EEF0F3', 20) + text(932, 46, 'АК', 13)
    s += line(0, 80, 1000, 80)
    for i, label in enumerate(nav):
        y = 116 + i*57
        if i == active:
            s += rect(18, y-24, 178, 44, accent, 22)
        s += rect(34, y-9, 12, 12, '#fff' if i == active else '#B6BDC8', 3)
        s += text(60, y+2, label, 14, '#fff' if i == active else '#5B616E', 500)
    s += text(236, 132, title, 30, weight=500)
    s += body
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="740" viewBox="0 0 1000 740"><g font-family="Arial, sans-serif">'+s+'</g></svg>'


def catalog(accent, layout='cards'):
    s = text(236, 170, 'Выберите проект для инвестирования', 16, '#5B616E')
    s += rect(236, 198, 180, 38, '#EEF0F3', 19) + text(255, 223, 'Все предложения', 14)
    s += text(445, 223, 'Избранное', 14, '#5B616E')
    names = ['Развитие производства', 'Новый логистический центр', 'Масштабирование бизнеса']
    if layout == 'list':
        for i, name in enumerate(names):
            y=264+i*126
            s += rect(236, y, 726, 108, '#F5F7FA', 16)
            s += rect(254, y+20, 64, 64, accent, 14)
            s += text(340, y+35, name, 18, weight=500)
            s += text(340, y+64, 'Финансирование бизнеса · 12 месяцев', 14, '#5B616E')
            s += text(340, y+88, 'Собрано 4,2 из 8 млн ₽', 14, accent)
            s += button(800, y+32, 'Подробнее', accent, 142)
    else:
        for i, name in enumerate(names[:2]):
            x=236+i*374
            s += rect(x, 264, 352, 362, '#F5F7FA', 20)
            s += rect(x+20, 284, 312, 104, '#E2E9F8' if i == 0 else '#E4E7ED', 12)
            s += text(x+40, 328, '01' if i == 0 else '02', 28, accent)
            s += text(x+40, 360, 'Инвестиционный проект', 13, '#5B616E')
            s += text(x+20, 424, name, 18, weight=500)
            s += text(x+20, 461, '12 месяцев', 15, '#5B616E')
            s += text(x+20, 495, 'Собрано 4,2 из 8 млн ₽', 15)
            s += rect(x+20, 518, 312, 5, '#DEE3ED', 2)
            s += rect(x+20, 518, 165, 5, accent, 2)
            s += button(x+20, 554, 'Подробнее', accent, 312)
    return s


blue='#0052FF'
body = text(236, 170, 'Всё, что происходит с вашими инвестициями', 16, '#5B616E')
for x, label, value in [(236,'Стоимость портфеля','2 450 000 ₽'),(610,'Доступно к инвестированию','320 000 ₽')]:
    body += rect(x, 205, 352, 132, '#F3F5F8', 20)
    body += text(x+24, 242, label, 14, '#5B616E') + text(x+24, 294, value, 32, weight=500)
body += text(236, 390, 'Динамика портфеля', 22, weight=500)
body += text(810, 390, 'За год', 14, '#5B616E')
for i, h in enumerate([75,100,92,128,150,146,176,194,215,208,240,266]):
    body += rect(245+i*58, 682-h, 30, h, blue if i>8 else '#DCE7FF', 5)
body += text(240, 714, 'Янв', 12, '#5B616E') + text(906, 714, 'Дек', 12, '#5B616E')
(OUT/'overview.svg').write_text(shell('Обзор портфеля',0,body,blue),encoding='utf-8')

body = rect(0,0,1000,740,'#F3F5F8',0)
body += text(44,55,'динамика',27,blue,600) + text(760,52,'Уже есть аккаунт? Войти',14,'#5B616E')
body += rect(245,110,510,566,'#fff',24)
body += text(293,170,'Создайте аккаунт',30,weight=500) + text(293,204,'Ваш первый шаг на инвестиционной платформе',15,'#5B616E')
body += rect(293,235,414,48,'#EEF0F3',24)+rect(297,239,203,40,blue,20)
body += text(355,265,'Инвестор',15,'#fff')+text(553,265,'Эмитент',15,'#5B616E')
for y,label,value in [(324,'Имя и фамилия','Алексей Ковалёв'),(418,'Электронная почта','alexey@example.ru')]:
    body += text(293,y,label,14,'#5B616E')+rect(293,y+14,414,52,'#F3F5F8',10)+text(310,y+47,value,16)
body += button(293,526,'Создать аккаунт',blue,414)
(OUT/'users.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="740" viewBox="0 0 1000 740"><g font-family="Arial, sans-serif">'+body+'</g></svg>',encoding='utf-8')
(OUT/'offers.svg').write_text(shell('Инвестиционные предложения',1,catalog(blue),blue),encoding='utf-8')

body=text(236,174,'История инвестиций и финансовых операций',16,'#5B616E')
body+=rect(236,210,726,123,blue,20)+text(262,246,'Сделка № 1048',14,'#fff')+text(262,294,'150 000 ₽',34,'#fff')+text(739,284,'В обработке',16,'#fff')
body+=text(236,388,'История операций',22,weight=500)
for i,(label,amount,status) in enumerate([('Пополнение счёта','+200 000 ₽','Завершено'),('Инвестирование','−150 000 ₽','Завершено'),('Выплата по договору','+12 400 ₽','Завершено')]):
    y=443+i*76
    body+=text(236,y,label,16)+text(236,y+25,'14 ноября · Договор № 1048',12,'#5B616E')+text(668,y,amount,18)+text(831,y,status,13,'#5B616E')+line(236,y+43,962,y+43)
(OUT/'transactions.svg').write_text(shell('Сделки и расчёты',2,body,blue),encoding='utf-8')

body=text(236,174,'Все документы и события в одном месте',16,'#5B616E')
for i,(label,sub) in enumerate([('Договор инвестирования','Договор № 1048 · PDF'),('Выписка по счёту','Ноябрь 2026 · PDF'),('Отчёт об операциях','За последний месяц · PDF')]):
    y=214+i*110
    body+=rect(236,y,726,90,'#F3F5F8',16)+rect(256,y+20,48,50,'#E0E9FF',8)+text(265,y+51,'PDF',12,blue,600)+text(328,y+36,label,18)+text(328,y+63,sub,13,'#5B616E')+text(846,y+50,'Открыть',14,blue)
body+=rect(236,578,726,86,'#EAF0FF',16)+text(260,611,'Документ готов',17,blue,600)+text(260,640,'Уведомление отправлено на электронную почту',14,'#5B616E')
(OUT/'documents.svg').write_text(shell('Документы и уведомления',3,body,blue),encoding='utf-8')

body=text(236,174,'Управляйте процессами платформы',16,'#5B616E')
body+=rect(236,211,726,46,'#F3F5F8',12)+text(254,240,'Поиск по пользователям и заявкам',14,'#5B616E')
body+=text(250,298,'Пользователь',13,'#5B616E')+text(553,298,'Роль',13,'#5B616E')+text(726,298,'Статус',13,'#5B616E')
for i,(name,role,status) in enumerate([('Алексей Ковалёв','Инвестор','Подтверждён'),('ООО «Вектор»','Эмитент','На проверке'),('Мария Соколова','Инвестор','Подтверждён'),('ООО «Масштаб»','Эмитент','Подтверждён')]):
    y=336+i*73
    if i==1: body+=rect(236,y-24,726,62,'#EAF0FF',12)
    body+=text(250,y,name,16)+text(553,y,role,14,'#5B616E')+text(726,y,status,14,blue if i==1 else '#5B616E')+line(236,y+38,962,y+38)
body+=button(236,657,'Выгрузить отчёт',blue,200)
(OUT/'admin.svg').write_text(shell('Администрирование',4,body,blue),encoding='utf-8')

body=text(236,174,'Внешние сервисы под задачи вашего проекта',16,'#5B616E')
for i,(title,desc) in enumerate([('Платёжный сервис','Приём платежей и расчёты'),('Идентификация','Проверка данных пользователей'),('Уведомления','Email, SMS и мессенджеры')]):
    y=212+i*133
    body+=rect(236,y,726,109,'#F3F5F8',20)+rect(260,y+26,56,56,blue,16)+text(278,y+62,'0'+str(i+1),17,'#fff')+text(340,y+43,title,20)+text(340,y+73,desc,14,'#5B616E')+text(800,y+61,'Настроить',14,blue)
body+=text(236,665,'Состав интеграций — по техническому заданию.',12,'#5B616E')
(OUT/'integrations.svg').write_text(shell('Интеграции',5,body,blue),encoding='utf-8')
for color,accent in [('blue','#0052FF'),('purple','#7040D9'),('green','#087F6D'),('black','#282B31')]:
    for layout in ['cards','list']:
        (OUT/f'custom-{color}-{layout}.svg').write_text(shell('Инвестиционные предложения',1,catalog(accent,layout),accent),encoding='utf-8')
print('Created 15 replaceable SVG screens and local fonts.')
