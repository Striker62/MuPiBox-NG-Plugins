"""Exercise shipped UI in Chromium with mocked public runtime/admin SDKs."""
import base64,json,os,re,subprocess,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];APP=ROOT/'examples/mupi-mathe-mission'
EDGE=Path(os.environ.get('MUPIBOX_TEST_BROWSER',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'))
MOCK=r"""
const el=id=>document.getElementById(id),assert=(v,m)=>{if(!v)throw Error(m)},settle=async()=>{for(let i=0;i<50;i++)await Promise.resolve()},sleep=ms=>new Promise(r=>setTimeout(r,ms)),wait=async p=>{for(let i=0;i<400;i++){if(p())return;await sleep(20)}throw Error('timeout '+(el('notice')||el('message'))?.textContent)};
let speech=[],listeners={},exitCalls=0,stops=0,saved={},revision='r1',sets=0,reject=false;
const config={range:'100',world:TEST_CASE==='money'?'shop':TEST_CASE==='time'?'sport':TEST_CASE==='table'?'lab':'trip',multiStep:false,voice:false};Math.random=()=>TEST_CASE==='time'?.6:TEST_CASE==='table'?.9:.1;
window.MuPiBoxSDK={isHosted:true,config:{get:async()=>structuredClone(config)},tts:{status:async()=>({available:true}),speak:async text=>{speech.push(text)},stop:async()=>stops++},exit:async()=>exitCalls++,on:(name,fn)=>listeners[name]=fn};
window.MuPiBoxAdminSDK={settings:{get:async()=>({value:structuredClone(saved),revision}),set:async(value,opts)=>{if(reject)throw Error('test permission denied');assert(opts.expectedRevision===revision,'missing revision check');assert(Object.keys(value).sort().join(',')==='multiStep,range,voice,world','undeclared field');saved=structuredClone(value);sets++;revision='r'+(sets+1);}}};
window.addEventListener('error',event=>parent.postMessage('FAIL exception '+event.message,'*'));
"""
RUNTIME=r"""
(async()=>{try{
await wait(()=>!el('start').disabled);if(TEST_CASE==='home'){await document.querySelector('.portrait img').decode();assert(document.documentElement.scrollWidth<=innerWidth+1&&document.body.scrollHeight<=innerHeight+1,'home layout overflow');parent.postMessage('PASS','*');return;}assert(speech.length===0,'automatic speech on startup');assert(el('home').hidden===false&&el('game').hidden,'wrong initial view');assert(el('worlds').querySelector('[data-world="'+config.world+'"]').getAttribute('aria-pressed')==='true','wrong default world');el('start').click();await settle();assert(!el('game').hidden&&el('home').hidden,'mission did not start');assert(el('story').textContent===lastTask.story,'story mismatch');assert(el('question').textContent===lastTask.question,'question mismatch');assert(el('unit').textContent===lastTask.unit,'unit mismatch');assert(speech.length===0,'task spoke despite voice off');assert(el('keypad').children.length===12,'numeric keypad missing');if(TEST_CASE==='preview'){await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));parent.postMessage('PASS','*');return;}
if(TEST_CASE==='money')assert(lastTask.kind==='money','money fixture missing');if(TEST_CASE==='time')assert(lastTask.id==='sport-time','clock fixture missing');if(TEST_CASE==='table'){assert(lastTask.id==='lab-birds'&&!el('table').hidden,'table fixture missing');assert(el('table-body').children.length===2,'table rows wrong');}
const press=key=>document.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
el('keypad').querySelector('[data-key="0"]').click();el('check').click();assert(!el('feedback').hidden&&el('next').hidden,'wrong answer advanced');assert(el('answer').value==='0','wrong answer cleared draft');
for(let i=0;i<3;i++){el('help').click();assert(el('hint-text').textContent===lastTask.hints[i],'wrong hint');}assert(el('help').disabled,'hint limit not enforced');assert(speech.length===0,'hints spoke with voice off');el('read').click();await wait(()=>speech.length===1);assert(speech[0].includes(lastTask.question),'wrong task spoken');el('hint-read').click();await wait(()=>speech.length===2);
press('Delete');press('1');listeners['lifecycle.pause']();assert(!el('pause').hidden&&el('check').disabled,'pause did not block input');const before=el('answer').value;press('2');assert(el('answer').value===before,'input changed while paused');listeners['lifecycle.resume']();assert(!el('pause').hidden,'resume skipped deliberate continuation');el('resume').click();assert(el('pause').hidden&&el('answer').value===before,'pause lost input');
press('Delete');for(const digit of MissionModel.valueText(lastTask)){const selector=digit===','?'[data-key="extra"]':'[data-key="'+digit+'"]';el('keypad').querySelector(selector).click();}const id=lastTask.id;el('check').click();assert(!el('next').hidden&&el('check').hidden,'correct answer not accepted');assert(el('score').textContent==='1 gelöst','score wrong');assert(!el('solution').hidden&&el('result-sentence').textContent.includes(MissionModel.answerText(lastTask)),'solution missing');assert([...el('keypad').children].every(v=>v.disabled),'solved input still editable');
el('next').click();await settle();assert(lastTask.id!==id,'same template immediately repeated');assert(el('answer').value===''&&el('hint').hidden&&el('next').hidden,'new mission not reset');
el('exit').click();assert(!el('home').hidden&&exitCalls===0,'back should return home without exiting');assert(!el('overview'),'extra home control still present');el('worlds').querySelector('[data-world="sport"]').click();el('start').click();assert(lastTask.world==='sport','world choice ignored');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
assert(document.documentElement.scrollWidth<=innerWidth+1,'horizontal overflow');assert(document.body.scrollHeight<=innerHeight+1,'body overflow');for(const b of el('keypad').children){const r=b.getBoundingClientRect();assert(r.width>24&&r.height>20,'keypad too small');assert(r.bottom<=innerHeight&&r.right<=innerWidth,'keypad outside viewport');if(innerWidth>=800&&innerHeight>=480)assert(r.width>=44&&r.height>=44,'desktop touch target too small');}
press('Escape');assert(!el('home').hidden&&exitCalls===0,'Escape should return home');el('start').click();el('exit').click();assert(!el('home').hidden&&exitCalls===0,'mission back exited app');el('exit').click();await settle();assert(exitCalls===1,'home back did not exit via SDK');parent.postMessage('PASS','*');
}catch(e){parent.postMessage('FAIL '+e.message,'*')}})();
"""
ADMIN=r"""
(async()=>{try{
await wait(()=>!el('reload').disabled&&!el('range').disabled);assert(el('range').value==='100'&&!el('voice').checked,'unsafe defaults');assert(el('preview-story').textContent.length>20,'admin preview missing');el('range').value='1000';el('world').value='shop';el('multiStep').checked=true;el('world').dispatchEvent(new Event('change'));assert(!el('save').disabled,'valid draft blocked');el('save').click();await wait(()=>el('message').textContent.startsWith('Gespeichert.'));assert(sets===1&&saved.range==='1000'&&saved.world==='shop'&&saved.multiStep&&!saved.voice,'settings round trip failed');
el('voice').checked=true;el('voice').dispatchEvent(new Event('change'));reject=true;el('save').click();await wait(()=>el('message').textContent.includes('denied'));assert(el('voice').checked,'failed save lost draft');reject=false;revision='changed-elsewhere';el('save').click();await wait(()=>el('message').textContent.includes('woanders'));assert(sets===1,'stale revision overwritten');el('reload').click();assert(el('discard').open,'dirty reload missing confirmation');el('keep').click();assert(el('voice').checked,'cancel reload lost draft');el('reload').click();el('confirm').click();await wait(()=>!el('voice').checked&&!el('range').disabled);assert(document.documentElement.scrollWidth<=innerWidth,'admin overflow');parent.postMessage('PASS','*');
}catch(e){parent.postMessage('FAIL '+e.message,'*')}})();
"""
def run(case,width,height):
 folder=APP/'admin' if case=='admin' else APP
 source=(folder/'index.html').read_text(encoding='utf-8');css=(folder/'style.css').read_text(encoding='utf-8');source=source.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
 for asset in ['cover.png','icon.png']:source=source.replace('src="assets/'+asset+'"','src="data:image/png;base64,'+base64.b64encode((APP/'assets'/asset).read_bytes()).decode()+'"')
 for name in re.findall(r'<script src="([^"]+)"></script>',source):
  code='' if name=='mupibox-sdk.js' else (folder/name).read_text(encoding='utf-8')
  if name=='model.js':code+=";const originalGenerate=MissionModel.generate;window.MissionModel.generate=(...args)=>{window.lastTask=originalGenerate(...args);return window.lastTask;};"
  source=source.replace('<script src="'+name+'"></script>','<script>'+code+'</script>')
 source=source.replace('<body>','<body><script>const TEST_CASE='+json.dumps(case)+';'+MOCK+'</script>',1).replace('</body>','<script>'+(ADMIN if case=='admin' else RUNTIME)+'</script></body>')
 outer='<!doctype html><body style="margin:0"><iframe id="frame" sandbox="allow-scripts" style="display:block;border:0;width:'+str(width)+'px;height:'+str(height)+'px"></iframe><script>window.addEventListener("message",e=>document.body.dataset.result=e.data);document.getElementById("frame").srcdoc='+json.dumps(source).replace('</',r'<\/')+'</script>'
 out=ROOT/'dist';out.mkdir(exist_ok=True)
 with tempfile.TemporaryDirectory(ignore_cleanup_errors=True)as tmp:
  page=Path(tmp)/'probe.html';page.write_text(outer,encoding='utf-8');args=['node','--experimental-websocket',str(ROOT/'tests/mathe_mission_browser_driver.cjs'),str(EDGE),page.as_uri(),str(Path(tmp)/'profile'),str(width),str(height),str(out/f'mathe-mission-{case}-{width}x{height}.png')];r=subprocess.run(args,capture_output=True,encoding='utf-8',errors='replace',timeout=65);lines=[v for v in r.stdout.splitlines()if v.startswith('{')];data=json.loads(lines[-1])if lines else {};result=data.get('outcome','NO RESULT');print(case,width,height,result,flush=True)
  if result!='PASS':raise RuntimeError(result+' '+r.stderr[-2000:])
def main():
 for args in [('home',800,480),('preview',800,480),('runtime',800,480),('runtime',480,320),('money',800,480),('time',800,480),('table',1024,768),('admin',1000,800)]:run(*args)
if __name__=='__main__':main()
