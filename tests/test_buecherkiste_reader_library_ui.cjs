const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const library=require('../examples/Buecherkiste/book-library.js');
const pageAudio=require('../examples/Buecherkiste/book-page-audio.js');
test('reader without a cup or setup dialog still loads and plays existing legacy links',async()=>{
 const nodes=new Map(['linked-audio','linked-audio-play','linked-audio-stop','linked-audio-status','linked-audio-label'].map(id=>[id,{}]));
 const book='test',path='books/test/images/01.jpg',plays=[],events={};
 const link={folderId:'a'.repeat(32),folderTitle:'Test',index:0,trackTitle:'Kapitel 1'};
 const sdk={isHosted:true,supports:async()=>true,on:(name,fn)=>events[name]=fn,
 storage:{get:async()=>({version:1,bookId:book,bookLink:link,pages:{}})},
 library:{tracks:async()=>({tracks:[{index:0,title:'Kapitel 1'}],nextOffset:-1}),play:async(...args)=>{plays.push(args);return {ok:true}}},
 playback:{control:async()=>{}}};
 const window={BookLibrary:library,BookPageAudio:pageAudio,addEventListener(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../examples/Buecherkiste/book-library-ui.js'),'utf8'),{window,console,document:{getElementById(id){assert.ok(nodes.has(id),'unexpected old setup node: '+id);return nodes.get(id)}}});
 const ui=window.BookLibraryUI.create({sdk,getCurrent:()=>({id:book,path}),beforePlayback:async()=>{}});
 // Keep this test on the real loader, so Admin removal also updates visible reader state.
 await ui.refresh();assert.equal(ui.readerState.linked,true);
 await nodes.get('linked-audio-play').onclick();assert.equal(plays.length,1);
 events['lifecycle.pause']();assert.equal(nodes.get('linked-audio').hidden,true);
 assert.equal(ui.open,undefined);
 const removed=window.BookLibraryUI.create({sdk,getCurrent:()=>({id:book,path}),getAdminLinks:()=>({pages:{[path]:null}}),beforePlayback:async()=>{}});
 await removed.refresh();assert.equal(removed.readerState.linked,false);
 assert.equal(plays.length,1);removed.cancel();
});
