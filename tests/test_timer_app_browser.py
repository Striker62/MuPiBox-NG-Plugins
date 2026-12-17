"""Exercise timer UI with its real SDK and a synthetic public host bridge."""
import json,os,subprocess,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];APP=ROOT/'examples/timer-test'
EDGE=Path(os.environ.get('MUPIBOX_TEST_BROWSER',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'))
MOCK=r"""
const el=id=>document.getElementById(id),assert=(v,m)=>{if(!v)throw Error(m)},sleep=ms=>new Promise(r=>setTimeout(r,ms)),wait=async p=>{for(let i=0;i<400;i++){if(p())return;await sleep(20)}throw Error('timeout '+el('status').textContent)};
let receive,calls=[],notes=0,exits=0,storageFail=CASE==='storage-error',stored={sound:true,handled:[]},timers=[];const dueAt=new Date(Date.now()-1000).toISOString();
if(['startup','already-handled','storage-error'].includes(CASE))timers=[{slot:1,dueAt,delivered:true}];if(CASE==='already-handled')stored.handled=['1|'+dueAt];
if(CASE!=='preview')window.__MUPIBOX_BRIDGE__={subscribe:fn=>receive=fn,invoke:async(method,payload)=>{calls.push({method,payload});if(method==='storage.get')return {value:structuredClone(stored)};if(method==='storage.set'){if(storageFail&&payload.value.handled.length)throw Error('test storage denied');stored=structuredClone(payload.value);return {ok:true};}if(method==='audio.note'){notes++;return {ok:true};}if(method==='app.exit'){exits++;return {ok:true};}if(method.startsWith('timer.')){if(CASE==='denied')throw Error('test timer permission denied');if(method==='timer.set'){timers=timers.filter(t=>t.slot!==payload.slot);timers.push({slot:payload.slot,dueAt:new Date(Date.now()+payload.delaySeconds*1000).toISOString(),delivered:false});}if(method==='timer.cancel')timers=timers.filter(t=>t.slot!==payload.slot);return {timers:structuredClone(timers)};}throw Error('unexpected '+method);}};
window.addEventListener('error',e=>parent.postMessage('FAIL exception '+e.message,'*'));
"""
PROBE=r"""
(async()=>{try{
if(CASE==='preview'||CASE==='denied'){await wait(()=>el('status').classList.contains('error'));assert(el('set1').disabled&&el('set2').disabled,'unavailable timers enabled');assert(notes===0,'preview/denied sounded');parent.postMessage('PASS','*');return;}
if(CASE==='storage-error'){await wait(()=>el('status').textContent.includes('storage denied'));assert(notes===0&&timers.length===1&&stored.handled.length===0,'storage failure consumed timer');storageFail=false;el('refresh').click();await wait(()=>notes===1&&timers.length===0);parent.postMessage('PASS','*');return;}
await wait(()=>!el('set1').disabled);
if(CASE==='startup'||CASE==='already-handled'){assert(notes===(CASE==='startup'?1:0),'startup duplicate/missing sound');assert(timers.length===0,'due timer not cleaned');receive({event:'timer.fired',payload:{slot:1}});await wait(()=>!el('refresh').disabled);assert(notes===(CASE==='startup'?1:0),'duplicate event sounded twice');parent.postMessage('PASS','*');return;}
el('delay1').value='30';el('set1').click();await wait(()=>timers.some(t=>t.slot===1)&&!el('set1').disabled);el('delay2').value='90';el('set2').click();await wait(()=>timers.length===2&&!el('set2').disabled);assert(el('slot1').textContent.includes('Fällig')&&el('slot2').textContent.includes('Fällig'),'two slots not shown');el('cancel1').click();await wait(()=>timers.length===1&&!el('set1').disabled);assert(timers[0].slot===2,'wrong slot canceled');receive({event:'lifecycle.pause',payload:{}});assert(el('set2').disabled,'pause did not block');receive({event:'lifecycle.resume',payload:{}});await wait(()=>!el('set2').disabled);timers[0].dueAt=new Date(Date.now()-1000).toISOString();timers[0].delivered=true;Object.defineProperty(document,'hidden',{value:true,configurable:true});receive({event:'timer.fired',payload:{slot:2}});await wait(()=>!el('refresh').disabled);assert(notes===0&&timers.length===1,'hidden app consumed alarm');Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));await wait(()=>timers.length===0&&notes===1&&!el('refresh').disabled);const audio=calls.findIndex(c=>c.method==='audio.note'),saved=calls.findIndex(c=>c.method==='storage.set'&&c.payload.value.handled.length);assert(saved>=0&&saved<audio,'sound before durable claim');receive({event:'timer.fired',payload:{slot:2}});await wait(()=>!el('refresh').disabled);assert(notes===1,'duplicate sound');el('set1').click();await wait(()=>timers.length===1&&!el('set1').disabled);el('exit').click();await wait(()=>exits===1);assert(timers.length===1,'exit canceled future timer');assert(document.documentElement.scrollWidth<=innerWidth,'horizontal overflow');parent.postMessage('PASS','*');
}catch(e){parent.postMessage('FAIL '+e.message,'*')}})();
"""
def run(case,width=800,height=480):
 html=(APP/'index.html').read_text(encoding='utf-8').replace('<link rel="stylesheet" href="style.css">','<style>'+(APP/'style.css').read_text(encoding='utf-8')+'</style>')
 for name in ['mupibox-sdk.js','app.js']:html=html.replace('<script src="'+name+'"></script>','<script>'+(APP/name).read_text(encoding='utf-8')+'</script>')
 html=html.replace('<body>','<body><script>const CASE='+json.dumps(case)+';'+MOCK+'</script>').replace('</body>','<script>'+PROBE+'</script></body>')
 outer='<!doctype html><body style="margin:0"><iframe id="frame" sandbox="allow-scripts" style="border:0;width:'+str(width)+'px;height:'+str(height)+'px"></iframe><script>window.addEventListener("message",e=>document.body.dataset.result=e.data);document.getElementById("frame").srcdoc='+json.dumps(html).replace('</',r'<\/')+'</script>'
 out=ROOT/'dist';out.mkdir(exist_ok=True)
 with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
  page=Path(tmp)/'test.html';page.write_text(outer,encoding='utf-8');cmd=['node','--experimental-websocket',str(ROOT/'tests/timer_browser_driver.cjs'),str(EDGE),page.as_uri(),str(Path(tmp)/'profile'),str(width),str(height),str(out/f'timer-{case}-{width}x{height}.png')];r=subprocess.run(cmd,capture_output=True,encoding='utf-8',errors='replace',timeout=65);lines=[line for line in r.stdout.splitlines() if line.startswith('{')];data=json.loads(lines[-1]) if lines else {};result=data.get('outcome','NO RESULT');print(case,width,height,result,flush=True)
  if result!='PASS':raise RuntimeError(result+' '+r.stderr[-1200:])
if __name__=='__main__':
 for case in ['ui','startup','already-handled','storage-error','denied','preview']:run(case)
 run('ui',480,320)
