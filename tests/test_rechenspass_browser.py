"""Real Chromium smoke tests using shipped scripts in their actual HTML order."""
import json,os,re,shutil,subprocess,tempfile,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
APP=ROOT/'examples/mupi-rechenspass'
BROWSER=os.environ.get('MUPIBOX_TEST_BROWSER') or shutil.which('google-chrome') or shutil.which('chromium')
@unittest.skipUnless(BROWSER and os.environ.get('MUPIBOX_RUN_BROWSER_SMOKE')=='1','requires enabled Chromium')
class MathBrowserTests(unittest.TestCase):
 def run_page(self,admin=False,width=800,height=480):
  folder=APP/'admin' if admin else APP
  html=(folder/'index.html').read_text(encoding='utf-8')
  html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(folder/'style.css').read_text(encoding='utf-8')+'</style>')
  common="const assert=(v,m)=>{if(!v)throw Error(m)},el=id=>document.getElementById(id),settle=async()=>{for(let i=0;i<30;i++)await Promise.resolve()};"
  if admin:
   mock=r"""
let saved={},revision=1,sets=0,reject=false;
const fields=['add','subtract','multiply','divide','range','theme','voice','equation'];
window.MuPiBoxAdminSDK={settings:{get:async()=>({value:structuredClone(saved),revision:String(revision)}),set:async(value,opts)=>{if(reject)throw Error('permission denied');assert(opts.expectedRevision===String(revision),'wrong revision');assert(Object.keys(value).every(key=>fields.includes(key)),'undeclared setting');saved=structuredClone(value);revision++;sets++;}}};
"""
   probe=r"""
await settle();assert(!el('reload').disabled,'admin load failed');assert(el('preview').children.length===6,'preview missing');
el('range').value='20';el('range').dispatchEvent(new Event('change'));el('theme').value='toys';el('theme').dispatchEvent(new Event('change'));
for(const key of ['add','subtract','multiply','divide']){el(key).checked=false;el(key).dispatchEvent(new Event('change'));}
assert(el('save').disabled,'all-disabled operations accepted');el('divide').checked=true;el('divide').dispatchEvent(new Event('change'));assert(!el('save').disabled,'valid draft blocked');
el('save').click();await settle();assert(sets===1&&saved.range==='20'&&saved.theme==='toys'&&saved.divide&&!saved.add,'settings not persisted');assert(el('save').disabled,'saved draft dirty');
el('range').value='5';el('range').dispatchEvent(new Event('change'));revision++;el('save').click();await settle();assert(sets===1&&el('range').value==='5'&&el('message').textContent.includes('woanders'),'conflict lost draft');
el('reload').click();assert(el('discard').open,'dirty reload lacks confirmation');el('keep').click();assert(el('range').value==='5','cancel lost draft');
el('reload').click();el('confirm').click();await settle();assert(el('range').value==='20','reload lost stored settings');
reject=true;el('voice').checked=false;el('voice').dispatchEvent(new Event('change'));el('save').click();await settle();assert(!el('voice').checked&&el('message').textContent.includes('permission denied')&&sets===1,'permission failure lost draft');
assert(document.documentElement.scrollWidth<=innerWidth,'horizontal admin overflow');
"""
  else:
   mock=r"""
let speech=[],listeners={};const config={add:true,subtract:true,multiply:true,divide:true,range:'20',theme:'mixed',voice:true,equation:true};
window.MuPiBoxSDK={isHosted:true,config:{get:async()=>structuredClone(config)},tts:{status:async()=>({available:true}),speak:async text=>{speech.push(text)},stop:async()=>{}},exit:async()=>{},on:(name,fn)=>listeners[name]=fn};
"""
   probe=r"""
await settle();assert(speech.length===0,'autoplay before start');el('start').click();await settle();
const result=()=>{const parts=el('equation').textContent.split(' '),a=Number(parts[0]),b=Number(parts[2]);return ({'+':()=>a+b,'−':()=>a-b,'×':()=>a*b,'÷':()=>a/b})[parts[1]]()};
assert(speech.length===1,'task not spoken after start');
const object=document.querySelector('.object:not(.removed)');object.click();assert(el('count').textContent==='1','count marking failed');object.click();assert(el('count').textContent==='0','count undo failed');
for(const op of ['+','−','×','÷']){
 [...el('operations').children].find(b=>b.textContent===op).click();await settle();
 const answer=result(),equation=el('equation').textContent;const buttons=[...el('answers').children];buttons.find(b=>Number(b.textContent)!==answer).click();await settle();assert(el('equation').textContent===equation&&!el('next').hidden===false,'wrong answer advanced');
 buttons.find(b=>Number(b.textContent)===answer).click();await settle();assert(!el('next').hidden&&buttons.every(b=>b.disabled),'correct answer missing');
 el('next').click();await settle();assert(el('next').hidden,'next remains visible');
}
const equation=el('equation').textContent,spoken=speech.length;listeners['lifecycle.pause']();assert([...el('answers').children].every(b=>b.disabled),'pause leaves answers enabled');listeners['lifecycle.resume']();await settle();assert(el('equation').textContent===equation,'resume replaced task');assert(speech.length===spoken,'resume auto-spoke');
el('help').click();await settle();assert(el('feedback').textContent.includes('Korb'),'division help missing');
assert(document.documentElement.scrollWidth<=innerWidth,'horizontal game overflow');assert(document.body.scrollHeight<=innerHeight+1,'vertical viewport overflow '+document.body.scrollHeight+'/'+innerHeight);
for(const b of el('answers').children){const r=b.getBoundingClientRect();assert(r.width>=48&&r.height>=48,'answer target too small '+r.width+'x'+r.height);assert(r.bottom<=innerHeight,'answers clipped');}
"""
  scriptpaths=re.findall(r'<script src="([^"]+)"></script>',html)
  for name in scriptpaths:
   content='' if name=='mupibox-sdk.js' else (folder/name).read_text(encoding='utf-8')
   html=html.replace('<script src="'+name+'"></script>','<script>'+content+'</script>')
  html=html.replace('<body>','<body><script>'+common+mock+'</script>',1)
  html=html.replace('</body>','<script>(async()=>{try{'+probe+"parent.postMessage('PASS','*')}catch(e){parent.postMessage('FAIL '+e.message,'*');console.error(e)}})();</script></body>")
  html="<!doctype html><body style='margin:0'><iframe id='frame' sandbox='allow-scripts' style='border:0;width:"+str(width)+"px;height:"+str(height)+"px'></iframe><script>window.addEventListener('message',e=>{if(e.source===document.getElementById('frame').contentWindow)document.body.dataset.result=e.data});document.getElementById('frame').srcdoc="+json.dumps(html).replace('</','<\\/')+';</script></body>'
  output=ROOT/'dist';output.mkdir(exist_ok=True)
  with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
   fixture=Path(tmp)/'test.html';fixture.write_text(html,encoding='utf-8')
   shot=output/('rechenspass-'+('admin' if admin else str(width)+'x'+str(height))+'.png')
   result=subprocess.run([BROWSER,'--headless','--no-sandbox','--disable-gpu','--no-first-run','--disable-background-networking','--user-data-dir='+str(Path(tmp)/'profile'),'--window-size='+str(width+30)+','+str(height+160),'--hide-scrollbars','--virtual-time-budget=4000','--screenshot='+str(shot),'--dump-dom',fixture.as_uri()],capture_output=True,encoding='utf-8',errors='replace',timeout=40)
  match=re.search(r'data-result="([^"]+)"',result.stdout)
  self.assertIsNotNone(match,'browser returned no test result: '+result.stderr[-600:]);self.assertEqual(match.group(1),'PASS');self.assertTrue(shot.exists())
 def test_runtime_800_480(self):self.run_page()
 def test_runtime_480_320(self):self.run_page(width=480,height=320)
 def test_admin_save_conflict_and_preview(self):self.run_page(admin=True,width=1000,height=800)
if __name__=='__main__':unittest.main()
