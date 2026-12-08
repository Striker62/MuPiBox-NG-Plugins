const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const model=require('../examples/five-buttons/model.js');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('admin resources stay inside their allowed directory and shared copies match',()=>{
 const root=path.join(__dirname,'../examples/five-buttons'),admin=path.join(root,'admin');
 const html=fs.readFileSync(path.join(admin,'index.html'),'utf8');
 for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  assert.match(match[1],/^[a-z0-9-]+\.(js|css)$/,'admin resource escapes its subtree');
  assert.ok(fs.existsSync(path.join(admin,match[1])),'missing admin resource '+match[1]);
 }
 for(const [source,target] of [['model.js','model.js'],['view.js','view.js'],['style.css','panel.css']])
  assert.equal(fs.readFileSync(path.join(root,source),'utf8'),fs.readFileSync(path.join(admin,target),'utf8'));
});
test('default positions, colors and commands match the physical five-button panel',()=>{
 const defaults=model.defaults();
 assert.deepEqual(Array.from({length:5},(_,i)=>defaults['action_'+i]),['previous','play_pause','next','volume_down','volume_up']);
 assert.deepEqual(Array.from({length:5},(_,i)=>defaults['color_'+i]),['#19aa83','#f2ca19','#ed233d','#139cdc','#eeeeea']);
 assert.equal(defaults.symbols,false);
 assert.equal(defaults.favoriteEnabled,false);assert.equal(defaults.favoriteAlbum,null);
});

const favorite={folderId:'a'.repeat(32),folderTitle:'Mein Album',index:0,trackTitle:'Erster Titel',trackId:'b'.repeat(32),revision:'c'.repeat(32)};
test('persistence contains only declared primitive settings and roundtrips album plus visibility',()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../examples/five-buttons/manifest.json'),'utf8'));
 const config=model.normalize({favoriteEnabled:true,favoriteAlbum:favorite,color_0:'#123456',shape_5:'square'});
 const stored=model.encode(config);assert.equal(Object.hasOwn(stored,'favoriteAlbum'),false);
 const fields=new Map(manifest.adminSettings.fields.map(field=>[field.key,field]));
 for(const [key,value] of Object.entries(stored)){
  const field=fields.get(key);assert.ok(field,'undeclared setting '+key);
  assert.equal(typeof value,field.type==='boolean'?'boolean':'string');
  if(field.maxLength)assert.ok(value.length<=field.maxLength);
  if(field.options)assert.ok(field.options.some(option=>option.value===value));
 }
 assert.deepEqual(model.normalize(JSON.parse(JSON.stringify(stored))),config);
 const hidden=model.encode({...config,favoriteEnabled:false});assert.equal(hidden.favoriteEnabled,false);assert.equal(hidden.favoriteFolder,favorite.folderId);
 const cleared=model.encode({...config,favoriteAlbum:null});assert.equal(cleared.favoriteFolder,'');assert.equal(model.normalize(cleared).favoriteAlbum,null);
 const long=model.encode({...config,favoriteAlbum:{...favorite,folderTitle:'A'.repeat(500),trackTitle:'B'.repeat(500)}});assert.equal(long.favoriteTitle.length,200);assert.equal(long.favoriteTrackTitle.length,200);
});
test('optional favorite retains its album while hidden and rejects unsafe or non-first references',()=>{
 const config=model.normalize({favoriteEnabled:true,favoriteAlbum:favorite,color_5:'#112233',shape_5:'square'});
 assert.deepEqual(config.favoriteAlbum,favorite);assert.equal(model.actionFor(config,5),'favorite');
 assert.deepEqual(model.normalize({...config,favoriteEnabled:false}).favoriteAlbum,favorite);
 assert.equal(model.actionFor({...config,favoriteEnabled:false},5),'none');
 for(const change of [{folderId:'../x'},{index:1},{revision:''},{trackId:'https://example.com'}])assert.throws(()=>model.album({...favorite,...change}));
 assert.equal(model.normalize({favoriteAlbum:{...favorite,revision:''}}).favoriteAlbum,null);
});
test('favorite starts the chosen album at track zero with stable identity and never silently falls back',async()=>{
 const calls=[],config=model.normalize({favoriteEnabled:true,favoriteAlbum:favorite});
 const sdk={isHosted:true,supports:async()=>true,capabilities:async()=>({libraryTrackReferences:true}),library:{play:async(...a)=>calls.push(a)}};
 await model.execute(sdk,'favorite',config);assert.deepEqual(calls,[[favorite.folderId,0,{track_id:favorite.trackId,revision:favorite.revision}]]);
 assert.equal(await model.execute(sdk,'favorite',config,()=>false),false);assert.equal(calls.length,1);
 await assert.rejects(model.execute(sdk,'favorite',{...config,favoriteAlbum:null}),/Album auswählen/);
 sdk.library.play=async()=>{calls.push('conflict');throw Object.assign(Error('changed'),{status:409})};
 await assert.rejects(model.execute(sdk,'favorite',config),/HTTP 409.*changed/);assert.equal(calls.length,2);
 sdk.capabilities=async()=>({});await assert.rejects(model.execute(sdk,'favorite',config),/media-library-control/);assert.equal(calls.length,2);
 sdk.isHosted=false;await assert.rejects(model.execute(sdk,'favorite',config),/Vorschau/);
});
test('malformed settings cannot inject CSS or select an unsupported command',()=>{
 const value=model.normalize({color_0:'url(https://example.com)',shape_0:'constructor',action_0:'shutdown',background:'#000;evil',symbols:'true',color_4:'#aBcDeF',shape_4:'square',action_4:'stop'});
 assert.equal(value.color_0,model.defaults().color_0);assert.equal(value.shape_0,'round');assert.equal(value.action_0,'previous');
 assert.equal(value.background,'#191b1d');assert.equal(value.symbols,false);assert.equal(value.color_4,'#aBcDeF');assert.equal(value.shape_4,'square');assert.equal(value.action_4,'stop');
 assert.equal(model.contrast('#ffffff'),'#15201e');assert.equal(model.contrast('#000000'),'#ffffff');
});
test('the five buttons dispatch only the documented player transport commands',async()=>{
 const calls=[];const sdk={isHosted:true,supports:async()=>true,playback:{transport:async action=>calls.push(action),control:async action=>calls.push('control:'+action)}};
 for(const action of ['previous','play_pause','next','volume_down','volume_up','stop','none'])await model.execute(sdk,action);
 assert.deepEqual(calls,['previous','play_pause','next','volume_down','volume_up','control:stop']);
 await assert.rejects(model.execute(sdk,'reboot'),/Unbekannte/);
});
test('preview, missing permissions and provider failures are explicit and never fall back to private APIs',async()=>{
 const calls=[];const sdk={isHosted:false,supports:async()=>false,playback:{transport:async a=>calls.push(a)}};
 await assert.rejects(model.execute(sdk,'next'),/Vorschau/);sdk.isHosted=true;
 await assert.rejects(model.execute(sdk,'next'),/freigeben/);assert.deepEqual(calls,[]);
 sdk.supports=async()=>true;sdk.playback.transport=async()=>{throw Error('provider unavailable')};
 await assert.rejects(model.execute(sdk,'next'),/provider unavailable/);
});
function runtime(){
 const nodes=new Map(),events={},calls=[];let finish;
 const get=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',children:[],classList:{toggle(){}},disabled:false});return nodes.get(id)};
 const sdk={isHosted:true,config:{get:async()=>model.defaults()},supports:async()=>true,playback:{transport:action=>{calls.push(action);return new Promise(resolve=>finish=resolve)}},exit:async()=>calls.push('exit'),on:(name,fn)=>events[name]=fn};
 const window={MuPiBoxSDK:sdk,FiveButtons:model,FiveButtonsView:{render:(board,config,activate)=>{board.children=Array.from({length:5},(_,i)=>({dataset:{index:String(i)},onclick:()=>activate(i,config['action_'+i])}))}},addEventListener:(name,fn)=>events[name]=fn};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../examples/five-buttons/app.js'),'utf8'),{window,document:{getElementById:get}});
 return {sdk,get,calls,events,finish:()=>finish()};
}
test('opening is silent, rapid clicks are not queued and pause disables controls',async()=>{
 const h=runtime();await tick();assert.deepEqual(h.calls,[]);
 const first=h.get('board').children[0].onclick();await tick();h.get('board').children[2].onclick();assert.deepEqual(h.calls,['previous']);
 h.events['lifecycle.pause']();h.finish();await first;
 assert.ok(h.get('board').children.every(button=>button.disabled));
 await h.get('board').children[1].onclick();assert.deepEqual(h.calls,['previous']);
 h.events['lifecycle.resume']();await tick();assert.equal(h.get('board').children[0].disabled,false);
 h.events.pagehide();await h.get('board').children[1].onclick();assert.deepEqual(h.calls,['previous']);
});
