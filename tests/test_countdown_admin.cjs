'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const model=require('../examples/countdown/model.js');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function setup(initial={unrelated:'keep',countdowns:[]}){
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{value:'',hidden:false,disabled:false,textContent:'',children:[],className:'',checked:false,files:[],focus(){},setAttribute(){},replaceChildren(){this.children=[];},append(item){this.children.push(item);},reportValidity(){return true;},addEventListener(name,fn){this[name]=fn;}});return nodes.get(id);};
 let stored=structuredClone(initial),revision='1',writes=0;
 const sdk={settings:{async get(){return {value:structuredClone(stored),revision};},async set(value,opts){assert.equal(opts.expectedRevision,revision);stored=structuredClone(value);revision=String(Number(revision)+1);writes++;}}};
 const context={window:{MuPiBoxAdminSDK:sdk,CountdownModel:model,addEventListener(){}},document:{getElementById:get,createElement:()=>({children:[],setAttribute(){},set id(value){nodes.set(value,this);},addEventListener(name,fn){this[name]=fn;},append(...items){this.children.push(...items);}}),querySelectorAll:()=>[],querySelector:get,addEventListener(){}},Intl,Date,Map,JSON,crypto:require('node:crypto').webcrypto,Uint8Array,Blob,console};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../examples/countdown/admin/app.js'),'utf8'),context);
 return {get,sdk,get stored(){return stored;},get writes(){return writes;},conflict(){revision='8';}};
}
test('upgrading legacy settings without speech titles preserves all linked door images',async()=>{
 const paths=Array.from({length:24},(_,i)=>'bilder/Adventskalender/'+String(i+1).padStart(2,'0')+' - Schöne Geschichte.jpg');
 const legacy={id:'legacy-calendar',title:'Adventskalender',target:'2099-12-31T22:59:59Z',zone:'Europe/Berlin',theme:'winter',mode:'days',display:'advent',image:'',animation:true,adventImages:paths};
 const h=setup({unrelated:'keep',countdowns:[legacy],countdownTemplates:[{...legacy,id:'legacy-template'}]});await tick();assert.equal(h.writes,0);
 h.get('page-advent').onclick();assert.equal(h.get('title').value,'Adventskalender');assert.equal(h.get('advent-image-1').textContent,'Verknüpft: '+paths[0]);
 h.get('advent-test').checked=true;h.get('advent-test').input();await h.get('save').onclick();assert.deepEqual(h.stored.countdowns[0].adventImages,paths);assert.deepEqual(h.stored.countdownTemplates[0].adventImages,paths);
 await h.get('reload').onclick();await tick();assert.equal(h.get('advent-image-24').textContent,'Verknüpft: '+paths[23]);assert.deepEqual(h.stored.countdowns[0].adventImages,paths);
});

test('built-in examples create independent dated copies without changing personal templates',async()=>{
 const h=setup();await tick();assert.equal(h.writes,0);assert.equal(h.get('examples').children.length,3);
 const expected=[['Weihnachten','numbers','sleeps'],['Geburtstag','hands','days'],['Gleich geht’s los','dial','custom']];
 for(let i=0;i<3;i++){
  h.get('examples').children[i].children[1].onclick();
  assert.equal(h.get('title').value,expected[i][0]);assert.equal(h.get('date').value,'');
  await h.get('save').onclick();assert.equal(h.writes,i);assert.match(h.get('status').textContent,/Zieldatum/);
  h.get('date').value='2099-12-24';h.get('date').input();await h.get('save').onclick();
  const item=h.stored.countdowns.find(x=>x.title===expected[i][0]);assert.equal(item.display,expected[i][1]);assert.equal(item.mode,expected[i][2]==='days'?'custom':expected[i][2]);
  assert.equal(h.stored.countdownTemplates.length,0);assert.equal(h.stored.unrelated,'keep');
 }
 assert.equal(new Set(h.stored.countdowns.map(x=>x.id)).size,3);
 assert.equal(h.stored.countdowns.find(x=>x.title==='Weihnachten').sleepSymbol,true);
 assert.equal(h.stored.countdowns.find(x=>x.title==='Geburtstag').fingerUnit,'days');
 const now=h.stored.countdowns.find(x=>x.display==='dial').waitStart;assert.ok(Math.abs(Date.now()-Date.parse(now))<10000);
 h.get('examples').children[0].children[1].onclick();assert.equal(h.get('date').value,'');
});

test('advent year, all gifts and independent reusable calendar templates persist',async()=>{
 const h=setup();await tick();h.get('page-advent').onclick();h.get('add').onclick();
 assert.equal(h.get('advent-settings').hidden,false);h.get('advent-year').value='2099';h.get('advent-year').input();
 h.get('advent-gift-7').value='ostern';h.get('advent-gift-7').input();await h.get('save').onclick();
 const item=h.stored.countdowns[0];assert.equal(item.display,'advent');assert.equal(new Date(item.target).getUTCFullYear(),2099);assert.equal(item.adventDoors[6],'ostern');
 h.get('save-template').onclick();await h.get('save').onclick();h.get('templates').children[0].children[1].onclick();
 h.get('advent-gift-7').value='weihnachtsmann';h.get('advent-gift-7').input();h.get('advent-year').value='2098';h.get('advent-year').input();await h.get('save').onclick();
 assert.equal(h.stored.countdownTemplates[0].adventDoors[6],'ostern');assert.equal(h.stored.countdowns.find(x=>x.id===item.id).adventDoors[6],'ostern');
});
test('advent test switch persists but is disabled in reusable templates',async()=>{
 const h=setup();await tick();h.get('page-advent').onclick();h.get('add').onclick();
 h.get('advent-test').checked=true;h.get('advent-test').input();await h.get('save').onclick();assert.equal(h.stored.countdowns[0].adventTest,true);
 await h.get('reload').onclick();await tick();assert.equal(h.get('advent-test').checked,true);
 h.get('save-template').onclick();await h.get('save').onclick();assert.equal(h.stored.countdownTemplates[0].adventTest,false);
 h.get('advent-test').checked=false;h.get('advent-test').input();await h.get('save').onclick();assert.equal(h.stored.countdowns[0].adventTest,false);
});
test('admin pages filter their choices and preserve unsaved edits across switches',async()=>{
 const h=setup();await tick();h.get('add').onclick();h.get('title').value='Urlaub im Entwurf';h.get('title').input();
 h.get('page-advent').onclick();assert.equal(h.get('editor').hidden,true);assert.equal(h.get('countdown-choice').children.length,0);
 h.get('add').onclick();assert.equal(h.get('title').value,'Mein Adventskalender');h.get('advent-test').checked=true;h.get('advent-test').input();
 h.get('page-countdowns').onclick();assert.equal(h.get('title').value,'Urlaub im Entwurf');assert.equal(h.get('countdown-choice').children.length,1);
 await h.get('save').onclick();assert.equal(h.stored.countdowns.length,2);assert.equal(h.stored.countdowns.find(item=>item.display==='advent').adventTest,true);
 h.get('page-advent').onclick();assert.equal(h.get('advent-test').checked,true);assert.equal(h.get('countdown-choice').children.length,1);
});
test('own door GIF upload is shared safely with templates and removing it preserves the template',async()=>{
 const h=setup();await tick();let uploads=0;h.sdk.files={write:async(path,blob)=>{uploads++;assert.match(path,/^bilder\/bild-.*\.gif$/);assert.equal(blob.type,'image/gif');}};
 h.get('page-advent').onclick();h.get('add').onclick();
 const file=new Blob([Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64')],{type:'image/gif'});file.name='tuerchen.gif';
 h.get('advent-file-7').files=[file];h.get('advent-file-7').onchange();h.get('save-template').onclick();await h.get('save').onclick();
 assert.equal(uploads,1);const image=h.stored.countdowns[0].adventImages[6];assert.ok(image);assert.equal(h.stored.countdownTemplates[0].adventImages[6],image);
 h.get('advent-remove-7').onclick();await h.get('save').onclick();assert.equal(h.stored.countdowns[0].adventImages[6],'');assert.equal(h.stored.countdownTemplates[0].adventImages[6],image);
});
test('calendar background upload and shuffle survive reload; resetting preserves individual gifts',async()=>{
 const h=setup();await tick();let uploads=0;h.sdk.files={write:async()=>{uploads++;}};
 h.get('page-advent').onclick();h.get('add').onclick();h.get('advent-shuffle').checked=true;h.get('advent-shuffle').input();
 const file=new Blob([Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64')],{type:'image/gif'});file.name='hintergrund.gif';
 h.get('advent-background-upload').files=[file];h.get('advent-background-upload').onchange();h.get('advent-gift-7').value='ostern';h.get('advent-gift-7').input();await h.get('save').onclick();
 assert.equal(uploads,1);assert.match(h.stored.countdowns[0].image,/\.gif$/);assert.equal(h.stored.countdowns[0].adventShuffle,true);
 await h.get('reload').onclick();await tick();assert.equal(h.get('advent-shuffle').checked,true);assert.match(h.get('advent-background-note').textContent,/Eigenes/);
 h.get('advent-background-reset').onclick();await h.get('save').onclick();assert.equal(h.stored.countdowns[0].image,'');assert.equal(h.stored.countdowns[0].adventDoors[6],'ostern');
 h.get('advent-shuffle').checked=false;h.get('advent-shuffle').input();await h.get('save').onclick();assert.equal(h.stored.countdowns[0].adventShuffle,false);
});
test('snow preference survives saving, reloading and template creation',async()=>{
 const h=setup();await tick();h.get('page-advent').onclick();h.get('add').onclick();assert.equal(h.get('advent-snow-enabled').checked,true);
 h.get('advent-snow-enabled').checked=false;h.get('advent-snow-enabled').input();await h.get('save').onclick();assert.equal(h.stored.countdowns[0].adventSnow,false);
 await h.get('reload').onclick();await tick();assert.equal(h.get('advent-snow-enabled').checked,false);h.get('save-template').onclick();await h.get('save').onclick();assert.equal(h.stored.countdownTemplates[0].adventSnow,false);
});
test('box folder selection links all 24 numbered images without any file writes',async()=>{
 const h=setup();await tick();const calls=[];
 h.sdk.files={list:async path=>{calls.push(path);return {entries:path==='bilder'?[{name:'Adventskalender',isDir:true}]:Array.from({length:24},(_,i)=>({name:String(i+1).padStart(2,'0')+' - Türchen.jpg',size:500000,isDir:false})),truncated:false};},write:async()=>assert.fail('Direct linking must not copy files')};
 h.get('page-advent').onclick();h.get('add').onclick();await h.get('advent-folder-browse').onclick();assert.equal(h.get('advent-folder-apply').disabled,true);
 await h.get('advent-folder-open').onclick();assert.equal(h.get('advent-folder-apply').disabled,false);assert.match(h.get('advent-folder-report').textContent,/24 von 24/);
 h.get('advent-folder-apply').onclick();assert.equal(h.writes,0);await h.get('save').onclick();assert.equal(h.writes,1);assert.equal(h.stored.countdowns[0].adventImages[6],'bilder/Adventskalender/07 - Türchen.jpg');assert.equal(h.stored.countdowns[0].adventImages.filter(Boolean).length,24);assert.deepEqual(calls,['bilder','bilder/Adventskalender']);
});
test('original uploaded door title survives generated filenames and templates',async()=>{
 const h=setup();await tick();h.sdk.files={write:async()=>{}};h.get('page-advent').onclick();h.get('add').onclick();
 const file=new Blob([Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64')],{type:'image/gif'});file.name='07 - Die Kindergarten-Bäckerei.gif';
 h.get('advent-file-7').files=[file];h.get('advent-file-7').onchange();h.get('save-template').onclick();await h.get('save').onclick();assert.equal(h.stored.countdowns[0].adventImageTitles[6],'Die Kindergarten-Bäckerei');assert.equal(h.stored.countdownTemplates[0].adventImageTitles[6],'Die Kindergarten-Bäckerei');
 h.get('advent-remove-7').onclick();await h.get('save').onclick();assert.equal(h.stored.countdowns[0].adventImageTitles[6],'');assert.equal(h.stored.countdownTemplates[0].adventImageTitles[6],'Die Kindergarten-Bäckerei');
});
test('partial folders keep other assignments and duplicate prefixes cannot change settings',async()=>{
 const h=setup();await tick();h.get('page-advent').onclick();h.get('add').onclick();let duplicate=false;
 h.sdk.files={list:async()=>({entries:duplicate?[{name:'01 - A.jpg'},{name:'01 - B.jpg'}]:[{name:'01 - A.jpg'}],truncated:false})};
 await h.get('advent-folder-browse').onclick();h.get('advent-folder-apply').onclick();await h.get('save').onclick();const path=h.stored.countdowns[0].adventImages[0];assert.equal(path,'bilder/01 - A.jpg');assert.equal(h.stored.countdowns[0].adventImages[1],'');
 duplicate=true;await h.get('advent-folder-browse').onclick();assert.equal(h.get('advent-folder-apply').disabled,true);assert.match(h.get('advent-folder-report').textContent,/Mehrere Bilder/);h.get('advent-folder-apply').onclick();assert.equal(h.stored.countdowns[0].adventImages[0],path);assert.equal(h.writes,1);
});

test('admin creates and saves countdowns while retaining unrelated settings',async()=>{
 const h=setup();await tick();assert.equal(h.get('add').disabled,false);h.get('add').onclick();
 assert.equal(h.get('editor').hidden,false);assert.equal(h.get('save').disabled,false);
 h.get('title').value='Mein Urlaub';h.get('title').input();h.get('image-layout').value='background';h.get('image-layout').input();await h.get('save').onclick();
 assert.equal(h.writes,1);assert.equal(h.stored.unrelated,'keep');assert.equal(h.stored.countdowns[0].title,'Mein Urlaub');assert.equal(h.get('save').disabled,true);
 assert.equal(h.stored.countdowns[0].imageLayout,'background');
});
test('conflicts retain edits and discard requires explicit in-page confirmation',async()=>{
 const h=setup();await tick();h.get('add').onclick();h.conflict();await h.get('save').onclick();
 assert.equal(h.writes,0);assert.match(h.get('status').textContent,/anderer Stelle/);assert.equal(h.get('editor').hidden,false);
 const cancelled=h.get('delete').onclick();assert.equal(h.get('confirm').hidden,false);h.get('confirm-no').onclick();await cancelled;assert.equal(h.get('editor').hidden,false);
 const deleted=h.get('delete').onclick();h.get('confirm-yes').onclick();await deleted;assert.equal(h.get('editor').hidden,true);
});
test('invalid date in an earlier event cannot silently save its previous target',async()=>{
 const h=setup();await tick();h.get('add').onclick();h.get('date').value='';h.get('date').input();h.get('add').onclick();
 await h.get('save').onclick();assert.equal(h.writes,0);assert.match(h.get('status').textContent,/Zieldatum/);
});
test('two countdowns remain selectable and editable after saving and reloading',async()=>{
 const h=setup();await tick();h.get('add').onclick();h.get('title').value='Geburtstag';h.get('title').input();
 await h.get('save').onclick();h.get('add').onclick();h.get('title').value='Urlaub';h.get('title').input();await h.get('save').onclick();
 await h.get('reload').onclick();await tick();
 assert.equal(h.get('countdown-choice').children.length,2);assert.equal(h.stored.countdowns.length,2);
 h.get('countdown-choice').value='0';h.get('countdown-choice').onchange();assert.equal(h.get('title').value,'Geburtstag');
 h.get('title').value='Geburtstag mit Freunden';h.get('title').input();await h.get('save').onclick();
 h.get('countdown-choice').value='1';h.get('countdown-choice').onchange();assert.equal(h.get('title').value,'Urlaub');
 assert.equal(h.stored.countdowns[0].title,'Geburtstag mit Freunden');assert.equal(h.stored.countdowns[1].title,'Urlaub');
});
test('unit checkboxes and optional text persist and empty unit selection is rejected',async()=>{
 const h=setup();await tick();h.get('add').onclick();
 h.get('unit-days').checked=false;h.get('unit-hours').checked=true;h.get('unit-minutes').checked=true;h.get('unit-seconds').checked=true;h.get('show-text').checked=true;h.get('show-text').input();
 await h.get('save').onclick();assert.deepEqual(h.stored.countdowns[0].units,['hours','minutes','seconds']);assert.equal(h.stored.countdowns[0].showText,true);
 for(const name of ['hours','minutes','seconds'])h.get('unit-'+name).checked=false;h.get('unit-seconds').input();await h.get('save').onclick();
 assert.equal(h.writes,1);assert.match(h.get('status').textContent,/mindestens eine/);
});
test('parents can save a fixed clock start which survives reloading and reject start after target',async()=>{
 const h=setup();await tick();h.get('add').onclick();h.get('display').value='dial';h.get('display').input();
 assert.equal(h.get('dial-settings').hidden,false);assert.equal(h.get('unit-settings').hidden,true);
 await h.get('save').onclick();assert.equal(h.stored.countdowns[0].display,'dial');
 const start=h.stored.countdowns[0].waitStart;await h.get('reload').onclick();await tick();assert.equal(h.stored.countdowns[0].waitStart,start);
 h.get('start-date').value='2100-12-31';h.get('start-date').input();await h.get('save').onclick();assert.equal(h.writes,1);assert.match(h.get('status').textContent,/Start vor dem Ziel/);
});
test('templates survive source deletion and create independent countdowns requiring a new target',async()=>{
 const h=setup();await tick();h.get('add').onclick();h.get('title').value='Gute Nacht';h.get('title').input();h.get('display').value='numbers-sleep';h.get('display').input();
 h.get('template-name').value='Schlafenszeit';h.get('save-template').onclick();await h.get('save').onclick();
 assert.equal(h.stored.countdownTemplates.length,1);assert.equal(h.stored.countdownTemplates[0].title,'Schlafenszeit');
 assert.equal(h.stored.countdownTemplates[0].sleepSymbol,true);
 const templateId=h.stored.countdownTemplates[0].id,sourceId=h.stored.countdowns[0].id;assert.notEqual(templateId,sourceId);
 const remove=h.get('delete').onclick();h.get('confirm-yes').onclick();await remove;await h.get('save').onclick();
 await h.get('reload').onclick();await tick();assert.equal(h.stored.countdowns.length,0);assert.equal(h.get('templates').children.length,1);
 h.get('templates').children[0].children[1].onclick();assert.equal(h.get('title').value,'Schlafenszeit');assert.equal(h.get('date').value,'');
 assert.equal(h.get('display').value,'numbers-sleep');
 await h.get('save').onclick();assert.match(h.get('status').textContent,/Zieldatum/);
 h.get('date').value='2030-01-02';h.get('date').input();h.get('title').value='Heute schlafen gehen';h.get('title').input();await h.get('save').onclick();
 assert.equal(h.stored.countdowns.length,1);assert.notEqual(h.stored.countdowns[0].id,templateId);assert.equal(h.stored.countdownTemplates[0].title,'Schlafenszeit');
});
test('template and source share a pending GIF upload safely without duplicating the file',async()=>{
 const h=setup();await tick();let uploads=0;h.sdk.files={write:async(path,blob,opts)=>{uploads++;assert.match(path,/^bilder\/.+\.gif$/);assert.equal(opts.expectedRevision,'');return {revision:'image'};}};
 h.get('add').onclick();
 const file=new Blob([Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64')],{type:'image/gif'});file.name='test.gif';
 h.get('image').files=[file];h.get('image').onchange();h.get('save-template').onclick();await h.get('save').onclick();
 assert.equal(uploads,1);assert.equal(h.stored.countdowns[0].image,h.stored.countdownTemplates[0].image);
 assert.equal(h.get('save').disabled,true);
});
test('loading automatically removes expired events while retaining templates and other settings',async()=>{
 const h=setup();await tick();h.get('add').onclick();await h.get('save').onclick();
 const source=h.stored.countdowns[0],now=Date.now();
 h.stored.countdowns=[{...source,id:'late',target:new Date(now+2*86400000).toISOString()},{...source,id:'expired',target:new Date(now-3600001).toISOString()},{...source,id:'near',target:new Date(now+86400000).toISOString()}];
 h.stored.countdownTemplates=[{...source,id:'template',target:new Date(now-3600001).toISOString()}];
 await h.get('reload').onclick();await tick();
 assert.deepEqual(h.stored.countdowns.map(item=>item.id),['near','late']);assert.equal(h.stored.countdownTemplates.length,1);assert.equal(h.stored.unrelated,'keep');
 assert.equal(h.get('countdown-choice').children[0].textContent,'1. '+source.title);
});
test('built-in boy GIFs are selectable and preserved in templates without uploading files',async()=>{
 const h=setup();await tick();h.get('add').onclick();h.get('event-gif').value='geburtstag-junge';h.get('event-gif').onchange();
 h.get('save-template').onclick();await h.get('save').onclick();
 assert.equal(h.stored.countdowns[0].eventGif,'geburtstag-junge');assert.equal(h.stored.countdowns[0].image,'');assert.equal(h.stored.countdownTemplates[0].eventGif,'geburtstag-junge');
 const file=new Blob(['example'],{type:'image/png'});file.name='own.png';h.get('image').files=[file];h.get('image').onchange();assert.equal(h.get('event-gif').value,'');
});
test('finger representation and its actual time unit are saved and copied into templates',async()=>{
 const h=setup();await tick();h.get('add').onclick();h.get('display').value='hands';h.get('display').input();
 h.get('finger-unit').value='hours';h.get('finger-unit').input();assert.equal(h.get('hands-settings').hidden,false);assert.equal(h.get('dial-settings').hidden,true);
 h.get('save-template').onclick();await h.get('save').onclick();
 assert.equal(h.stored.countdowns[0].display,'hands');assert.equal(h.stored.countdownTemplates[0].display,'hands');assert.equal(h.stored.countdowns[0].fingerUnit,'hours');
});
test('custom speech text is persisted, reloaded and retained in a reusable template',async()=>{
 const h=setup();await tick();h.get('add').onclick();h.get('speech-text').value='Nur noch {restzeit} bis Ostern.';h.get('speech-text').input();
 h.get('save-template').onclick();await h.get('save').onclick();await h.get('reload').onclick();await tick();
 assert.equal(h.get('speech-text').value,'Nur noch {restzeit} bis Ostern.');assert.equal(h.stored.countdownTemplates[0].speechText,h.stored.countdowns[0].speechText);
});
test('compact display selector roundtrips number, clock and hand combinations with bedtime GIF',async()=>{
 const h=setup();await tick();h.get('add').onclick();
 for(const display of ['numbers','dial','hands']){
  for(const asleep of [true,false]){
   const choice=display+(asleep?'-sleep':'');h.get('display').value=choice;h.get('display').input();await h.get('save').onclick();
   assert.equal(h.stored.countdowns[0].display,display);assert.equal(h.stored.countdowns[0].sleepSymbol,asleep);assert.equal(h.get('display').value,choice);
   assert.equal(h.get('dial-settings').hidden,display!=='dial');assert.equal(h.get('hands-settings').hidden,display!=='hands');
  }
 }
});

test('optional Waldweihnacht selection persists without changing background or date',async()=>{
 const h=setup();await tick();h.get('page-advent').onclick();h.get('add').onclick();await h.get('save').onclick();
 const before=structuredClone(h.stored.countdowns[0]);await h.get('advent-waldwinter').onclick();await h.get('save').onclick();
 const after=h.stored.countdowns[0];assert.deepEqual(Array.from(after.adventDoors),model.adventPictures.map(p=>p.id));assert.equal(after.target,before.target);assert.equal(after.image,before.image);
 await h.get('reload').onclick();await tick();assert.equal(h.get('advent-gift-1').value,'waldwinter-01');assert.equal(h.get('advent-gift-24').value,'waldwinter-24');
});

test('Waldweihnacht replacement of a private image is confirmed and cancellation preserves it',async()=>{
 const h=setup();await tick();h.get('page-advent').onclick();h.get('add').onclick();
 const file=h.get('advent-file-1');file.files=[{name:'privat.jpg'}];file.onchange();const pending=h.get('advent-waldwinter').onclick();
 assert.equal(h.get('confirm').hidden,false);h.get('confirm-no').onclick();await pending;assert.match(h.get('advent-image-1').textContent,/privat.jpg/);
 const accepted=h.get('advent-waldwinter').onclick();h.get('confirm-yes').onclick();await accepted;
 assert.equal(h.get('advent-gift-1').value,'waldwinter-01');assert.doesNotMatch(h.get('advent-image-1').textContent,/privat.jpg/);
});

test('reset requires confirmation and only changes a reset marker when saved',async()=>{
 const h=setup();await tick();h.get('page-advent').onclick();h.get('add').onclick();await h.get('save').onclick();const before=structuredClone(h.stored.countdowns[0]);
 let pending=h.get('advent-reset').onclick();h.get('confirm-no').onclick();await pending;await h.get('save').onclick();assert.equal(h.stored.countdowns[0].adventResetToken,'');
 pending=h.get('advent-reset').onclick();h.get('confirm-yes').onclick();await pending;assert.equal(h.stored.countdowns[0].adventResetToken,'','not persisted before save');
 await h.get('save').onclick();const after=h.stored.countdowns[0];assert.match(after.adventResetToken,/^[a-f0-9]{24}$/);assert.equal(after.image,before.image);assert.deepEqual(after.adventImages,before.adventImages);assert.deepEqual(after.adventDoors,before.adventDoors);assert.equal(after.target,before.target);
 h.get('save-template').onclick();await h.get('save').onclick();assert.equal(h.stored.countdownTemplates[0].adventResetToken,'','templates do not carry a reset command');
});
