const HEADERS = ['ID','Дата','Исходная правка','Скриншоты','Задача для агента','Выполнено','Страница','Размер окна'];
function setup_() {
  const props=PropertiesService.getScriptProperties();
  if(props.getProperty('SHEET_ID')||props.getProperty('FOLDER_ID'))throw new Error('Already configured');
  const book=SpreadsheetApp.create('LH Invest — реестр правок');
  const folder=DriveApp.createFolder('LH Invest — скриншоты правок');
  const sheet=book.getSheets()[0];sheet.setName('Правки');
  sheet.getRange(1,1,1,HEADERS.length).setValues([HEADERS]).setBackground('#0052ff').setFontColor('#ffffff').setFontWeight('bold');
  sheet.setFrozenRows(1);sheet.setColumnWidths(1,8,140);sheet.setColumnWidth(3,400);sheet.setColumnWidth(4,250);sheet.setColumnWidth(5,400);sheet.setColumnWidth(7,300);
  sheet.getRange('C:E').setWrap(true).setVerticalAlignment('top');
  book.setSpreadsheetTimeZone('Europe/Moscow');
  props.setProperties({SHEET_ID:book.getId(),FOLDER_ID:folder.getId()});
  console.log(book.getUrl());return book.getUrl();
}
function doGet() {return HtmlService.createHtmlOutputFromFile('Form').setTitle('Оставить правку').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);}
function submitReview(p) {
  if(!p||p.trap||typeof p.comment!=='string'||!p.comment.trim()||p.comment.length>20000||!/^[a-f0-9-]{36}$/i.test(p.id)||!Array.isArray(p.images)||p.images.length>5)throw new Error('Invalid request');
  const types={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'};
  const images=p.images.map(i=>{if(!types[i.type]||typeof i.data!=='string'||i.data.length>6990510)throw new Error('Invalid image');const bytes=Utilities.base64Decode(i.data);if(bytes.length>5242880)throw new Error('Image too large');const b=bytes.map(x=>x&255);if(!(i.type==='image/png'&&b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71||i.type==='image/jpeg'&&b[0]===255&&b[1]===216||i.type==='image/webp'&&b.slice(0,4).join(',')==='82,73,70,70'&&b.slice(8,12).join(',')==='87,69,66,80'))throw new Error('Invalid signature');return {bytes,type:i.type,ext:types[i.type]};});
  const props=PropertiesService.getScriptProperties(), lock=LockService.getScriptLock();lock.waitLock(20000);
  const created=[];let committed=false;let sheet,row;
  try{
    sheet=SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getSheetByName('Правки');
    if(sheet.getLastRow()>1&&sheet.getRange(2,1,sheet.getLastRow()-1,1).createTextFinder(p.id).matchEntireCell(true).findNext())return true;
    const cache=CacheService.getScriptCache(), key='review-minute';const count=Number(cache.get(key)||0);if(count>=10)throw new Error('Rate limit');cache.put(key,String(count+1),60);
    const folder=DriveApp.getFolderById(props.getProperty('FOLDER_ID'));
    images.forEach((i,n)=>created.push(folder.createFile(Utilities.newBlob(i.bytes,i.type,p.id+'-'+(n+1)+'.'+i.ext))));
    row=sheet.getLastRow()+1;
    const literal=v=>SpreadsheetApp.newRichTextValue().setText(String(v||'').slice(0,20000)).build();
    sheet.getRange(row,1,1,2).setValues([[p.id,new Date()]]);sheet.getRange(row,2).setNumberFormat('dd.MM.yyyy HH:mm:ss');
    sheet.getRange(row,3).setRichTextValue(literal(p.comment));
    const urls=created.map(f=>f.getUrl());const links=SpreadsheetApp.newRichTextValue().setText(urls.join('\n'));let offset=0;urls.forEach(u=>{links.setLinkUrl(offset,offset+u.length,u);offset+=u.length+1;});if(urls.length)sheet.getRange(row,4).setRichTextValue(links.build());
    sheet.getRange(row,6).insertCheckboxes().setValue(false);
    sheet.getRange(row,7).setRichTextValue(literal(p.page));sheet.getRange(row,8).setRichTextValue(literal(p.viewport));
    SpreadsheetApp.flush();committed=true;return true;
  }catch(e){if(!committed&&row&&sheet)try{sheet.getRange(row,1,1,8).clear();}catch(_){};if(!committed)created.forEach(f=>{try{f.setTrashed(true)}catch(_){}});throw e;}finally{lock.releaseLock();}
}

 
// Local landing posts to a hidden transport frame; only acknowledge the write.
function doPost(e) {
  let token = '';
  let ok = false;
  try {
    const raw = e && e.parameter && e.parameter.payload;
    if (typeof raw !== 'string' || raw.length > 36000000) throw new Error('Invalid request');
    const message = JSON.parse(raw);
    if (!/^[a-f0-9-]{36}$/i.test(message.token)) throw new Error('Invalid token');
    token = message.token;
    ok = submitReview(message.payload) === true;
  } catch (error) {
    console.error('Review submission failed');
  }
  const result = JSON.stringify({type:'lh-review-result',token:token,ok:ok});
  return HtmlService.createHtmlOutput('<!doctype html><html><body><script>window.top.postMessage('+result+', "*");</script></body></html>').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
