"""Exercise shipped weekly planner UI with mocked public runtime/admin SDKs."""
import base64,functools,json,os,re,subprocess,tempfile,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];APP=ROOT/'examples/mupi-wochenplan'
EDGE=Path(os.environ.get('MUPIBOX_TEST_BROWSER',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'))
MOCK=r"""
const el=id=>document.getElementById(id),assert=(v,m)=>{if(!v)throw Error(m)},sleep=ms=>new Promise(r=>setTimeout(r,ms)),settle=async()=>{for(let i=0;i<30;i++)await Promise.resolve()},wait=async p=>{for(let i=0;i<700;i++){if(p())return;await sleep(20)}throw Error('timeout '+(el('status')||el('message'))?.textContent)};
let data=null,writes=0,failWrites=false,failLoad=TEST_CASE==='failed-load',speech=[],events={},exitCalls=0,adminValue={title:'Finns Woche',voice:true,labels:true,ownerData:'keep'},revision='r1',saveCalls=0,failAdmin=false,fileWrites=0,files=new Map();
const configValue={title:'Finns Woche',voice:true,labels:true,templateStamp:'v2',template:[[{magnet:'arzt',time:'09:00'}],[],[],[],[],[],[]]};
if(TEST_CASE==='quiet-default')delete configValue.voice;
window.MuPiBoxSDK={isHosted:true,config:{get:async()=>structuredClone(configValue)},storage:{get:async()=>{if(failLoad)throw Error('test read failed');return structuredClone(data)},set:async(k,v)=>{writes++;if(failWrites)throw Error('test write failed');data=structuredClone(v)}},on:(name,fn)=>events[name]=fn,exit:async()=>exitCalls++,shared:{read:async path=>{if(!files.has(path))throw Error('missing image');return files.get(path)}},tts:{status:async()=>({available:true}),stop:async()=>true,speak:async text=>{speech.push(text);return {done:true}}}};
window.MuPiBoxAdminSDK={settings:{get:async()=>({value:structuredClone(adminValue),revision}),set:async(v,options)=>{saveCalls++;assert(options.expectedRevision===revision,'revision missing');if(failAdmin)throw Error('test admin save failed');adminValue=structuredClone(v);revision='r'+(saveCalls+1);}},files:{write:async(path,blob,options)=>{fileWrites++;assert(options.expectedRevision==='','file overwrite attempted');assert(path.startsWith('magnete/'),'out of scope upload');files.set(path,blob);return {revision:'file1'};},read:async path=>({blob:files.get(path)})}};
window.addEventListener('error',event=>parent.postMessage('FAIL exception '+event.message,'*'));
"""
RUNTIME=r"""
(async()=>{try{
if(TEST_CASE==='failed-load'){await wait(()=>!el('retry').hidden);assert(writes===0,'failed load overwrote storage');assert(el('content').inert,'editing active after failed load');failLoad=false;el('retry').click();}
await wait(()=>!el('content').inert);async function enterEdit(target=el('board')){const r=target.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+Math.min(r.height/2,80);for(let n=0;n<2;n++){target.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',pointerId:8,isPrimary:true,button:0,clientX:x,clientY:y}));target.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch',pointerId:8,isPrimary:true,button:0,clientX:x,clientY:y}));target.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:n+1,clientX:x,clientY:y}));if(n===0)await sleep(70);}await sleep(50);assert(!el('bank').hidden,'double tap did not open editor');}assert(el('board').querySelectorAll('.day').length===7,'missing weekday columns');assert(speech.length===0,'speech without user action');assert(el('bank').hidden,'drawer shown on start');assert(el('board').querySelector('[data-art-id="arzt"]'),'illustrated magnet missing');assert(el('undo').hidden&&el('menu').hidden,'edit controls shown on start');const beforeView=writes;el('board').querySelector('.slot-card').click();await sleep(60);assert(writes===beforeView,'view tap changed plan');assert(el('item-actions').hidden,'view selected editable item');el('board').querySelector('[data-day="1"] .empty').click();assert(el('board').classList.contains('detail'),'readonly day not opened');el('overview').click();const initialWrites=writes;await enterEdit(el('board').querySelector('.slot-card'));assert(writes===initialWrites,'double tap modified plan');assert(!document.querySelector('header'),'permanent header remains');assert(!el('bank').hidden,'edit mode has no drawer');assert(el('edit-mode-text').textContent==='Fertig','done action missing');
if(TEST_CASE==='auto-refresh'){
 el('edit-mode').click();await settle();data={version:1,templateStamp:'v2',days:[[{id:el('board').querySelector('.slot-card').dataset.item,magnet:'arzt',time:'09:00'}],[],[],[],[],[],[]]};const speechBefore=speech.length,writesBefore=writes;
 data.days[1].push({id:'remote-item',magnet:'schule',time:'10:00'});await wait(()=>el('board').querySelector('[data-item="remote-item"]'));assert(writes===writesBefore,'refresh wrote storage');assert(speech.length===speechBefore,'refresh spoke');
 el('board').querySelector('[data-day="1"] .day-heading').click();await sleep(50);configValue.labels=false;await wait(()=>el('board').querySelector('.magnet-label').hidden);assert(el('board').classList.contains('detail'),'refresh lost day view');
 await enterEdit();data.days[1].push({id:'remote-during-edit',magnet:'essen',time:''});await sleep(5400);assert(!el('board').querySelector('[data-item="remote-during-edit"]'),'refresh replaced active editor');el('edit-mode').click();await wait(()=>el('board').querySelector('[data-item="remote-during-edit"]'));
 parent.postMessage('PASS','*');return;
}
if(TEST_CASE==='new-magnets'){
 const seen=new Set();for(const category of el('categories').children){category.click();do{for(const tile of el('magnets').children){seen.add(tile.dataset.magnet);const art=tile.querySelector('.illustrated-magnet');assert(art,'missing artwork');const bg=getComputedStyle(art).backgroundImage;assert(bg.startsWith('url("data:image/png;base64,'),'atlas not loaded');}if(el('bank-next').disabled)break;el('bank-next').click();}while(true);}
 assert(seen.size===63,'not all magnets reachable');const extra=new Image();extra.src=getComputedStyle(document.querySelector('.illustrated-magnet-extra')).backgroundImage.slice(5,-2);try{await extra.decode();}catch(e){throw Error('decode '+extra.src+' '+e.message);}assert(extra.naturalWidth===896&&extra.naturalHeight===512,'wrong extra atlas size');
 el('categories').querySelector('[data-category="alltag"]').click();while(!el('magnets').querySelector('[data-magnet="kochen"]')&&!el('bank-next').disabled)el('bank-next').click();const cook=el('magnets').querySelector('[data-magnet="kochen"]');assert(cook,'cooking tile missing');cook.click();el('board').querySelector('[data-day="1"] .empty').click();el('time-clear').click();await settle();assert(data.days[1][0].magnet==='kochen','new magnet not saved');parent.postMessage('PASS','*');return;
}
if(TEST_CASE==='quiet-default'){
 await sleep(50);assert(speech.length===0,'default readonly tap spoke');assert(el('voice').getAttribute('aria-label')==='Vorlesen einschalten','default icon not muted');const oldSpeech=speech.length;el('magnets').querySelector('[data-magnet="kita"]').click();el('board').querySelector('[data-day="1"] .empty').click();await wait(()=>data?.days[1].length===1);await sleep(60);assert(speech.length===oldSpeech,'default edit spoke on box');el('read-day').click();await wait(()=>speech.length>oldSpeech);parent.postMessage('PASS','*');return;
}
if(TEST_CASE==='timed-appointments'){
 const tile=el('board').querySelector('.slot-card');tile.dispatchEvent(new MouseEvent('dblclick',{bubbles:true,detail:2}));assert(el('time-dialog').open,'edit double click missing time dialog');assert(el('time-value').value==='09:00','existing time not loaded');el('time-cancel').click();await sleep(30);tile.setPointerCapture=()=>{};await enterEdit(tile);assert(el('time-dialog').open,'edit touch double tap missing time dialog');el('time-value').value='08:30';el('time-save').click();await settle();assert(data.days[0][0].time==='08:30','double tap time not saved');

 const put=(id)=>{while(!el('bank-back').disabled)el('bank-back').click();while(!el('magnets').querySelector('[data-magnet="'+id+'"]')&&!el('bank-next').disabled)el('bank-next').click();el('magnets').querySelector('[data-magnet="'+id+'"]').click();el('board').querySelector('[data-day="1"] .empty').click();};
 const beforeAdd=writes;put('kita');assert(el('time-dialog').open,'new item does not ask for time');assert(writes===beforeAdd,'saved before confirming');el('time-cancel').click();await settle();assert(writes===beforeAdd,'cancel created item');
 for(const [id,time]of [['kita','14:30'],['fruehstueck','08:15'],['schlafen','00:00'],['essen','']]){put(id);assert(el('time-dialog').open,'time dialog missing');el('time-value').value=time;el('time-save').click();await wait(()=>data?.days[1].some(v=>v.magnet===id));}
 assert([...el('board').querySelectorAll('[data-day="1"] .magnet-time')].every(n=>n.getBoundingClientRect().height===0),'overview shows time badges');el('edit-mode').click();el('board').querySelector('[data-day="1"] .day-heading').click();const actual=[...el('board').querySelectorAll('.slot-card')].map(n=>data.days[1].find(v=>v.id===n.dataset.item).magnet);assert(actual.join(',')==='schlafen,fruehstueck,kita,essen','day is not chronological');const times=[...el('board').querySelectorAll('.magnet-time')].map(n=>n.textContent);assert(times.join(',')==='00:00 Uhr,08:15 Uhr,14:30 Uhr','time display incorrect');assert([...el('board').querySelectorAll('.magnet-time')].every(n=>n.getBoundingClientRect().height>=20),'times too small');parent.postMessage('PASS','*');return;
}
function layout(){assert(document.documentElement.scrollWidth<=innerWidth+1,'horizontal overflow');assert(document.body.scrollHeight<=innerHeight+1,'vertical overflow');const board=el('board').getBoundingClientRect();assert(board.height>80,'board too short');for(const n of document.querySelectorAll('.bank-card')){const r=n.getBoundingClientRect();assert(r.width>=44&&r.height>=44,'magnet too small');assert(r.bottom<=innerHeight,'magnet below screen');}}
await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));layout();assert(!document.querySelector('.bank-card.selected'),'unselected bank marked');
const bank=id=>el('magnets').querySelector('[data-magnet="'+id+'"]'),day=n=>el('board').querySelector('[data-day="'+n+'"]'),placed=id=>el('board').querySelector('[data-item="'+id+'"]');
bank('kita').click();day(1).querySelector('.empty').click();if(el('time-dialog').open)el('time-clear').click();await wait(()=>data?.days[1].length===1);const first=data.days[1][0].id;bank('kita').click();day(2).querySelector('.empty').click();if(el('time-dialog').open)el('time-clear').click();await wait(()=>data.days[2].length===1);assert(data.days[2][0].id!==first,'copies share identity');
placed(first).click();el('time').click();el('time-value').value='15:30';el('time-save').click();await wait(()=>data.days[1][0].time==='15:30');
const source=placed(first),dest=day(4).querySelector('.empty'),box=source.getBoundingClientRect(),target=dest.getBoundingClientRect();source.setPointerCapture=()=>{};source.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:7,button:0,clientX:box.left+box.width/2,clientY:box.top+box.height/2}));document.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerId:7,clientX:target.left+target.width/2,clientY:target.top+target.height/2}));assert(document.querySelector('.drag-ghost'),'drag ghost missing');document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:7,clientX:target.left+target.width/2,clientY:target.top+target.height/2}));await wait(()=>data.days[4].some(v=>v.id===first));assert(data.days[4].find(v=>v.id===first).time==='15:30','drag lost time');assert(!document.querySelector('.drag-ghost'),'drag ghost stuck');await sleep(450);
el('undo').click();await wait(()=>data.days[1].some(v=>v.id===first));placed(first).click();el('remove').click();await wait(()=>data.days[1].length===0);el('undo').click();await wait(()=>data.days[1].length===1);
el('today').click();assert(el('board').classList.contains('detail'),'day view missing');assert(el('board').querySelectorAll('.day').length===1,'day view has seven columns');el('day-next').click();el('overview').click();assert(el('board').querySelectorAll('.day').length===7,'overview not restored');layout();
events['lifecycle.pause']();assert(!el('pause').hidden&&el('content').inert,'pause does not block editing');events['lifecycle.resume']?.();assert(!el('pause').hidden,'unexpected automatic resume');el('resume').click();assert(!el('content').inert,'resume stuck');
failWrites=true;bank('kita').click();day(5).querySelector('.empty').click();if(el('time-dialog').open)el('time-clear').click();await wait(()=>!el('retry').hidden);assert(el('status').textContent.includes('test write failed'),'actual save error hidden');const retained=day(5).querySelectorAll('.slot-card').length;assert(retained===1,'failed save lost visible plan');failWrites=false;el('retry').click();await wait(()=>data.days[5].length===1&&el('retry').hidden);
el('menu').click();el('clear-week').click();assert(el('confirm').open,'clear lacks confirmation');el('confirm-no').click();assert(data.days[1].length===1,'cancel cleared plan');el('menu').click();el('clear-week').click();el('confirm-yes').click();await wait(()=>data.days.flat().length===0);el('undo').click();await wait(()=>data.days[1].length===1);
el('menu').click();el('apply-template').click();el('confirm-yes').click();await wait(()=>data.days.flat().length===1&&data.days[0][0]?.magnet==='arzt');assert(data.days.flat().length===1,'template merged instead of replaced');
el('voice').click();await settle();const spoken=speech.length;bank('kita').click();await sleep(60);assert(speech.length===spoken,'muted tap spoke');el('read-day').click();await wait(()=>speech.length>spoken);assert(speech.at(-1).length>0,'empty day speech');
el('edit-mode').click();assert(el('bank').hidden,'done did not hide drawer');assert(el('undo').hidden&&el('menu').hidden,'done kept mutation tools');assert(!el('board').querySelector('.empty').textContent,'view still shows plus');const readonlyWrites=writes;el('board').querySelector('.slot-card').click();await sleep(60);assert(writes===readonlyWrites,'readonly tap saved data');
if(TEST_CASE==='preview'){
 await enterEdit();
 el('cancel-select').click();for(let d=0;d<5;d++){bank('kita').click();day(d).querySelector('.empty').click();if(el('time-dialog').open)el('time-clear').click();}
 el('categories').querySelector('[data-category="familie"]').click();for(let d=5;d<7;d++){el('magnets').querySelector('[data-magnet="familie"]').click();day(d).querySelector('.empty').click();if(el('time-dialog').open)el('time-clear').click();}
 el('categories').querySelector('[data-category="freizeit"]').click();for(const [id,d]of [['spielplatz',1],['schwimmen',5],['freunde',3]]){el('magnets').querySelector('[data-magnet="'+id+'"]').click();day(d).querySelector('.empty').click();if(el('time-dialog').open)el('time-clear').click();}await sleep(150);el('edit-mode').click();
}
parent.postMessage('PASS','*');
}catch(e){parent.postMessage('FAIL '+e.message,'*')}})();
"""
ADMIN=r"""
(async()=>{try{
await wait(()=>!el('add').disabled);assert(el('magnet-list').children.length===63,'builtins missing');el('add').click();const id=el('magnet-list').querySelector('.selected').dataset.id;el('name').value='Musikschule';el('name').dispatchEvent(new Event('input'));el('category').value='termine';el('category').dispatchEvent(new Event('change'));
const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;canvas.getContext('2d').fillRect(0,0,2,2);const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const transfer=new DataTransfer();transfer.items.add(new File([blob],'test.png',{type:'image/png'}));el('picture').files=transfer.files;el('picture').dispatchEvent(new Event('change'));await wait(()=>!el('save').disabled&&el('preview').querySelector('img'));
assert(fileWrites===0,'upload before save');el('tab-template').click();el('template-day').value='3';el('template-magnet').value=id;el('template-time').value='14:00';el('template-add').click();assert(el('template-days').children[3].querySelectorAll('.template-row').length===1,'template row missing');el('save').click();await wait(()=>el('message').textContent.startsWith('Gespeichert.'));assert(fileWrites===1,'image upload missing');const own=adminValue.magnets.find(v=>v.id===id);assert(own.name==='Musikschule'&&own.category==='termine','own magnet lost');assert(own.image.startsWith('magnete/'),'image not linked');assert(adminValue.template[3][0].magnet===id&&adminValue.template[3][0].time==='14:00','template lost');assert(adminValue.ownerData==='keep','unrelated settings overwritten');assert(adminValue.templateStamp!=='start','template change stamp missing');
el('tab-magnets').click();assert(!el('delete-magnet').hidden,'own delete action missing');el('delete-magnet').click();assert(el('confirm').open,'delete confirmation missing');el('confirm-no').click();assert(el('magnet-list').querySelector('[data-id="'+id+'"]'),'cancel deleted magnet');el('delete-magnet').click();el('confirm-yes').click();assert(!el('magnet-list').querySelector('[data-id="'+id+'"]'),'own magnet not removed from draft');assert(adminValue.magnets.some(v=>v.id===id),'delete persisted before save');assert(el('delete-magnet').hidden,'builtin delete action exposed');el('save').click();await wait(()=>el('message').textContent.startsWith('Gespeichert.'));assert(!adminValue.magnets.some(v=>v.id===id),'deleted magnet persisted');assert(!adminValue.template.flat().some(v=>v.magnet===id),'deleted magnet left in template');assert(files.has(own.image),'delete removed uploaded file');
el('tab-magnets').click();el('name').value='Mein Entwurf';el('name').dispatchEvent(new Event('input'));failAdmin=true;el('save').click();await wait(()=>el('message').textContent.includes('test admin save failed'));assert(el('name').value==='Mein Entwurf','failed save lost draft');failAdmin=false;revision='changed-elsewhere';const calls=saveCalls;el('save').click();await wait(()=>el('message').textContent.includes('woanders'));assert(saveCalls===calls,'conflict overwritten');assert(el('name').value==='Mein Entwurf','conflict lost draft');
el('reload').click();assert(el('confirm').open,'reload has no dirty confirmation');el('confirm-no').click();assert(el('name').value==='Mein Entwurf','cancel discarded draft');parent.postMessage('PASS','*');
}catch(e){parent.postMessage('FAIL '+e.message,'*')}})();
"""
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path=='/__week_probe__.html':
   body=self.server.page;self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
  else:super().do_GET()

def run(case,width,height):
 app=APP/'admin' if case=='admin' else APP
 server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(app)));thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
 try:
  source=(app/'index.html').read_text(encoding='utf-8');source=source.replace('<head>','<head><base href="http://127.0.0.1:'+str(server.server_port)+'/">')
  # Inline exact shipped CSS/image bytes to keep sandboxed srcdoc previews
  # independent of browser loopback/private-network policies.
  css=(app/'style.css').read_text(encoding='utf-8')
  def inline_image(match):
   image=app/match.group(1)
   return 'url("data:image/png;base64,'+base64.b64encode(image.read_bytes()).decode('ascii')+'")' if image.is_file() and image.suffix=='.png' else match.group(0)
  css=re.sub(r'url\("([^\"]+)"\)',inline_image,css)
  source=source.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
  for file in re.findall(r'<script src="([^"]+)"></script>',source):
   code='' if file=='mupibox-sdk.js' else (app/file).read_text(encoding='utf-8');source=source.replace('<script src="'+file+'"></script>','<script>'+code+'</script>')
  source=re.sub(r'<body([^>]*)>',lambda match:match.group(0)+'<script>const TEST_CASE='+json.dumps(case)+';'+MOCK+'</script>',source,count=1);source=source.replace('</body>','<script>'+(ADMIN if case=='admin' else RUNTIME)+'</script></body>')
  outer='<!doctype html><body style="margin:0"><iframe id="frame" sandbox="allow-scripts" style="display:block;border:0;width:'+str(width)+'px;height:'+str(height)+'px"></iframe><script>window.addEventListener("message",e=>document.body.dataset.result=e.data);document.getElementById("frame").srcdoc='+json.dumps(source).replace('</',r'<\/')+'</script>'
  server.page=outer.encode('utf-8');out=ROOT/'dist';out.mkdir(exist_ok=True)
  with tempfile.TemporaryDirectory(ignore_cleanup_errors=True)as tmp:
   probe=Path(tmp)/'probe.html';probe.write_text(outer,encoding='utf-8')
   args=['node','--experimental-websocket',str(ROOT/'tests/wochenplan_browser_driver.cjs'),str(EDGE),probe.as_uri(),str(Path(tmp)/'profile'),str(width),str(height),str(out/f'wochenplan-{case}-{width}x{height}.png')]
   r=subprocess.run(args,capture_output=True,encoding='utf-8',errors='replace',timeout=65);lines=[v for v in r.stdout.splitlines()if v.startswith('{')];data=json.loads(lines[-1])if lines else {};result=data.get('outcome','NO RESULT');print(case,width,height,result,flush=True)
   if result!='PASS':raise RuntimeError(result+' '+r.stderr[-4000:])
 finally:server.shutdown();server.server_close();thread.join()

def main():
 for args in [('runtime',800,480),('runtime',480,320),('failed-load',800,480),('admin',1000,800),('timed-appointments',800,480),('timed-appointments',480,320),('auto-refresh',800,480),('new-magnets',800,480),('new-magnets',480,320)]:run(*args)
if __name__=='__main__':main()
