"""Synthetic browser checks; no Qt crash reproduction is claimed."""
import json,os,subprocess,tempfile,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];APP=ROOT/'examples/touch-input-test'
EDGE=Path(os.environ.get('MUPIBOX_TEST_BROWSER',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'))
MOCK=r"""
const el=id=>document.getElementById(id),assert=(v,m)=>{if(!v)throw Error(m)},sleep=ms=>new Promise(r=>setTimeout(r,ms)),wait=async p=>{for(let i=0;i<400;i++){if(p())return;await sleep(20)}throw Error('timeout '+el('status').textContent)};let saved=null,exits=0,calls=[];window.__MUPIBOX_BRIDGE__={subscribe(){},invoke:async(method,payload)=>{calls.push(method);if(method==='storage.get')return {value:saved};if(method==='storage.set'){saved=structuredClone(payload.value);return {ok:true};}if(method==='app.exit'){exits++;return {ok:true};}throw Error('unexpected '+method);}};
"""
PROBE=r"""
(async()=>{try{await wait(()=>saved?.starts===1);assert(el('text').type==='text'&&el('number').type==='number'&&el('readonly').readOnly&&el('time').type==='time','field comparison incomplete');el('number').focus();el('number').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const blocked=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});el('number').dispatchEvent(blocked);assert(blocked.defaultPrevented,'safe default permits menu');el('native-menu').checked=true;el('native-menu').dispatchEvent(new Event('change'));const allowed=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});el('number').dispatchEvent(allowed);assert(!allowed.defaultPrevented,'comparison mode blocks menu');el('text').value='DO-NOT-STORE-INPUT';el('text').focus();await wait(()=>saved.events.some(e=>e.type==='contextmenu erlaubt'));assert(!JSON.stringify(saved).includes('DO-NOT-STORE-INPUT'),'input content leaked');assert(!calls.some(m=>m.startsWith('timer.')),'timer code in minimal test');assert(document.documentElement.scrollWidth<=innerWidth,'horizontal overflow');el('exit').click();await wait(()=>exits===1);parent.postMessage('PASS','*');}catch(e){parent.postMessage('FAIL '+e.message,'*')}})();
"""
def run(width,height):
 html=(APP/'index.html').read_text(encoding='utf-8').replace('<link rel="stylesheet" href="style.css">','<style>'+(APP/'style.css').read_text(encoding='utf-8')+'</style>')
 for name in ['baseline-sdk.js','app.js']:html=html.replace('<script src="'+name+'"></script>','<script>'+(APP/name).read_text(encoding='utf-8')+'</script>')
 html=html.replace('<body>','<body><script>'+MOCK+'</script>').replace('</body>','<script>'+PROBE+'</script></body>')
 outer='<!doctype html><body style="margin:0"><iframe id="frame" sandbox="allow-scripts" style="border:0;width:'+str(width)+'px;height:'+str(height)+'px"></iframe><script>window.addEventListener("message",e=>document.body.dataset.result=e.data);document.getElementById("frame").srcdoc='+json.dumps(html).replace('</',r'<\/')+'</script>'
 out=ROOT/'dist';out.mkdir(exist_ok=True)
 with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
  page=Path(tmp)/'test.html';page.write_text(outer,encoding='utf-8');cmd=['node','--experimental-websocket',str(ROOT/'tests/timer_browser_driver.cjs'),str(EDGE),page.as_uri(),str(Path(tmp)/'profile'),str(width),str(height),str(out/f'touch-input-{width}x{height}.png')];r=subprocess.run(cmd,capture_output=True,encoding='utf-8',errors='replace',timeout=65);lines=[line for line in r.stdout.splitlines() if line.startswith('{')];data=json.loads(lines[-1]) if lines else {};result=data.get('outcome','NO RESULT');print(width,height,result,flush=True)
  if result!='PASS':raise RuntimeError(result+' '+r.stderr[-1200:])
if __name__=='__main__':
 assert hashlib.sha256((APP/'baseline-sdk.js').read_bytes()).hexdigest()=='ffd842645358a8e07d0ed46ce24dce5cb06c9afb72367af992e7a51d98cb2b77'
 run(800,480);run(480,320)
