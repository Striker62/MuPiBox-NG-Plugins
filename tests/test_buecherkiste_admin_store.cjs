const {test} = require('node:test');
const assert = require('node:assert/strict');
const {create} = require('../examples/Buecherkiste/admin/book-store.js');
function fixture() {
  const data = new Map(); let serial = 0; const writes = [];
  const put = (path,value) => data.set(path,{blob:value instanceof Blob ? value : new Blob([JSON.stringify(value)]), revision:String(++serial)});
  const sdk = {files:{
    async list(path) {
      const entries = new Map();
      for (const key of data.keys()) {
        if (!key.startsWith(path+'/')) continue;
        const rest = key.slice(path.length+1), name=rest.split('/')[0];
        entries.set(name,{name,isDir:rest.includes('/'),path:path+'/'+name});
      }
      return {entries:[...entries.values()],truncated:false};
    },
    async read(path) { if (!data.has(path)) throw Error('not found'); return data.get(path); },
    async write(path,blob,options) {
      if ((data.get(path)?.revision || '') !== options.expectedRevision) throw Error('409 conflict');
      writes.push(path);put(path,blob); return {revision:data.get(path).revision};
    }
  }};
  put('books/buch/book.json',{title:'Buch',cover:'images/00.jpg',imagePattern:'images/{page:02d}.jpg',layout:'full-page',tts:'tts/pages.json',author:'Autor'});
  for(const name of ['00.jpg','01.jpg','02.png']) put('books/buch/images/'+name,new Blob(['image'],{type:'image/jpeg'}));
  put('books/buch/tts/pages.json',{pages:[{text:'Lang '.repeat(500)},{text:''}]});
  put('books/index.json',{books:['buch'],label:'Liste'});
  return {data,sdk,store:create(sdk),put,writes};
}
function draft(loaded) {
  return {id:loaded.id,title:loaded.info.title,coverOnly:loaded.coverOnly,previous:loaded,
    pages:loaded.pages.map(page=>({...page,file:new File([page.blob],page.path.split('/').pop()),text:page.text}))};
}

test('the real admin script order loads library references before saving assigned pages',async()=>{
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const root=path.join(__dirname,'../examples/Buecherkiste/admin');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(match=>match[1]);
 assert.ok(scripts.indexOf('library-reference.js')<scripts.indexOf('book-store.js'));
 const context=vm.createContext({window:{},Blob,File,TextEncoder,console});
 for(const name of scripts)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context,{filename:name});
 const f=fixture(),store=context.window.BookStore.create(f.sdk),input=draft(await store.load('buch'));
 const link={folderId:'a'.repeat(32),folderTitle:'Hörbuch',index:0,trackTitle:'Tag 1',trackId:'b'.repeat(32),revision:'c'.repeat(32)};
 input.bookLink=link;input.pages[1].libraryLink=link;await store.save(input);
 const loaded=await store.load('buch');assert.equal(loaded.info.libraryBookLink.trackId,link.trackId);assert.equal(loaded.pages[1].libraryLink.trackId,link.trackId);
});

test('missing reference dependency rejects saving before writing any file',async()=>{
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const context=vm.createContext({window:{},Blob,File,TextEncoder,console});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../examples/Buecherkiste/admin/book-store.js'),'utf8'),context);
 const f=fixture(),store=context.window.BookStore.create(f.sdk),input=draft(await store.load('buch'));
 input.pages[1].libraryLink={folderId:'a'.repeat(32),folderTitle:'Hörbuch',index:0,trackTitle:'Tag 1',trackId:'b'.repeat(32),revision:'c'.repeat(32)};
 await assert.rejects(store.save(input),/Hörspiel-Zuordnungen prüfen:.*Bibliotheksdatei/);assert.equal(f.writes.length,0);
});

test('stable library references follow reordered pages, reopen, and remove without deleting media',async()=>{
 const f=fixture(),input=draft(await f.store.load('buch'));
 const link={folderId:'a'.repeat(32),folderTitle:'Hörbuch',index:23,trackTitle:'Tag 24',trackId:'b'.repeat(32),revision:'c'.repeat(32)};
 input.bookLink=link;input.pages[1].libraryLink=link;input.pages[2].libraryLink=null;
 [input.pages[1],input.pages[2]]=[input.pages[2],input.pages[1]];
 await f.store.save(input);const reopened=await f.store.load('buch');
 assert.deepEqual(reopened.info.libraryBookLink,link);assert.equal(reopened.pages[1].libraryLink,null);assert.deepEqual(reopened.pages[2].libraryLink,link);
 const removed=draft(reopened);removed.bookLink=null;removed.pages[2].libraryLink=null;await f.store.save(removed);
 const final=await f.store.load('buch');assert.equal(final.info.libraryBookLink,null);assert.equal(final.pages[2].libraryLink,null);
 assert.ok(f.data.has('books/buch/images/01.jpg'));
});
test('cover text and recording survive saving and reopening without shifting page texts',async()=>{
  const f=fixture(),input=draft(await f.store.load('buch'));
  f.put('books/buch/audio/cover.ogg',new Blob(['audio']));
  const item={path:'audio/cover.ogg',revision:f.data.get('books/buch/audio/cover.ogg').revision,size:5};
  input.pages[0].text='Mein Buchtitel';input.pages[0].recording=item;
  const saved=await f.store.save(input),reopened=await f.store.load('buch');
  assert.equal(reopened.pages[0].text,'Mein Buchtitel');assert.deepEqual(reopened.pages[0].recording,item);
  const tts=JSON.parse(await f.data.get('books/buch/'+saved.info.tts).blob.text());
  assert.deepEqual(tts.pages,[{text:'Lang '.repeat(500)},{text:''}]);
});
test('cover is separate; mixed extensions, blanks and long texts retain their mapping',async()=>{
  const f=fixture(), loaded=await f.store.load('buch');
  assert.equal(loaded.coverOnly,true);
  assert.deepEqual(loaded.pages.map(page=>page.path),['images/00.jpg','images/01.jpg','images/02.png']);
  assert.deepEqual(loaded.pages.map(page=>page.text),['','Lang '.repeat(500),'']);
});
test('text-only save reuses original images and publishes complete speech before metadata',async()=>{
  const f=fixture(), loaded=await f.store.load('buch'), input=draft(loaded);
  const saved=await f.store.save(input);
  assert.equal(saved.info.author,'Autor');
  assert.equal(f.writes.some(path=>path.includes('/images/')),false);
  const tts=JSON.parse(await f.data.get('books/buch/'+saved.info.tts).blob.text());
  assert.deepEqual(tts.pages,[{text:'Lang '.repeat(500)},{text:''}]);
  assert.deepEqual(JSON.parse(await f.data.get('books/index.json').blob.text()),{books:['buch'],label:'Liste'});
  assert.equal((await f.store.load('buch')).pages[1].text,'Lang '.repeat(500));
});
test('sorting moves text with images and leaves old image files intact',async()=>{
  const f=fixture(), loaded=await f.store.load('buch'), input=draft(loaded);
  [input.pages[1],input.pages[2]]=[input.pages[2],input.pages[1]];
  await f.store.save(input);
  const updated=await f.store.load('buch');
  assert.deepEqual(updated.pages.map(page=>page.text),['','','Lang '.repeat(500)]);
  assert.ok(f.data.has('books/buch/images/01.jpg'));
});
test('failed image upload leaves published metadata and texts unchanged',async()=>{
  const f=fixture(), loaded=await f.store.load('buch'), before=f.data.get('books/buch/book.json');
  const input=draft(loaded);input.pages.reverse();
  f.sdk.files.write=async()=>{throw Error('quota');};
  await assert.rejects(f.store.save(input),/quota/);
  assert.equal(f.data.get('books/buch/book.json'),before);
});
test('stale book and malformed index are rejected before uploads',async()=>{
  const f=fixture(), loaded=await f.store.load('buch');
  f.put('books/buch/book.json',{...loaded.info,title:'changed'});
  await assert.rejects(f.store.save(draft(loaded)),/zwischenzeitlich/);
  assert.equal(f.writes.length,0);
  f.put('books/index.json',{books:'invalid'});
  await assert.rejects(f.store.save(draft(loaded)),/index.json/);
  assert.equal(f.writes.length,0);
});
test('catalog conflict reports saved book and permits a safe retry',async()=>{
  const f=fixture(), input=draft(await f.store.load('buch')), write=f.sdk.files.write;
  f.sdk.files.write=async(path,...args)=>{if(path==='books/index.json') throw Error('409');return write(path,...args);};
  const saved=await f.store.save(input);
  assert.match(saved.warning,/index.json/);
  assert.equal((await f.store.load('buch')).revision,saved.revision);
});
test('read-only failures name the saving step and retain the published book',async()=>{
  const f=fixture(), input=draft(await f.store.load('buch'));
  const original=f.data.get('books/buch/book.json');
  f.sdk.files.write=async()=>{throw Error('read-only file system');};
  await assert.rejects(f.store.save(input),error=>{
    assert.match(error.message,/Vorlesetexte speichern: books\/buch\/tts\//);
    assert.match(error.message,/read-only file system/);
    assert.match(error.message,/schreibgeschütztes Dateisystem/);
    return true;
  });
  assert.equal(f.data.get('books/buch/book.json'),original);
});

test('page recordings are stored separately from unchanged TTS and follow reordered images',async()=>{
  const f=fixture();f.put('books/buch/audio/a.ogg',new Blob(['audio']));
  const item={path:'audio/a.ogg',revision:f.data.get('books/buch/audio/a.ogg').revision,size:5};
  const loaded=await f.store.load('buch'),input=draft(loaded);input.pages[1].recording=item;
  [input.pages[1],input.pages[2]]=[input.pages[2],input.pages[1]];
  const saved=await f.store.save(input),updated=await f.store.load('buch');
  assert.equal(updated.pages[0].recording,null);assert.equal(updated.pages[1].recording,null);
  assert.deepEqual(updated.pages[2].recording,item);
  assert.deepEqual(saved.info.pageRecordings[saved.pages[2].path],item);
  const tts=JSON.parse(await f.data.get('books/buch/'+saved.info.tts).blob.text());
  assert.deepEqual(tts.pages,[{text:''},{text:'Lang '.repeat(500)}]);
  assert.ok(f.data.has('books/buch/images/01.jpg'));assert.ok(f.data.has('books/buch/audio/a.ogg'));
});

test('unsafe or changed recordings cannot publish book metadata',async()=>{
  const f=fixture(),loaded=await f.store.load('buch'),input=draft(loaded);
  input.pages[1].recording={path:'../other.ogg',revision:'1',size:5};
  await assert.rejects(f.store.save(input),/Ungültige Seitenaufnahme/);assert.equal(f.writes.length,0);
  f.put('books/buch/audio/a.ogg',new Blob(['audio']));
  input.pages[1].recording={path:'audio/a.ogg',revision:'outdated',size:5};
  await assert.rejects(f.store.save(input),/zwischenzeitlich geändert/);assert.equal(f.writes.length,0);
});

test('failed metadata replacement keeps previous recording assignment and its audio file',async()=>{
  const f=fixture();f.put('books/buch/audio/old.ogg',new Blob(['old']));f.put('books/buch/audio/new.ogg',new Blob(['new']));
  const info=JSON.parse(await f.data.get('books/buch/book.json').blob.text());
  info.pageRecordings={'images/01.jpg':{path:'audio/old.ogg',revision:f.data.get('books/buch/audio/old.ogg').revision,size:3}};
  f.put('books/buch/book.json',info);const before=f.data.get('books/buch/book.json');
  const input=draft(await f.store.load('buch'));
  input.pages[1].recording={path:'audio/new.ogg',revision:f.data.get('books/buch/audio/new.ogg').revision,size:3};
  const write=f.sdk.files.write;f.sdk.files.write=async(path,...args)=>{if(path==='books/buch/book.json')throw Error('409');return write(path,...args);};
  await assert.rejects(f.store.save(input),/409/);
  assert.equal(f.data.get('books/buch/book.json'),before);assert.ok(f.data.has('books/buch/audio/old.ogg'));assert.ok(f.data.has('books/buch/audio/new.ogg'));
});

test('new-book form can create an empty book, rejects duplicate IDs and propagates write failures',async()=>{
  const f=fixture();
  const created=await f.store.createBook('Ein neues Buch','neu');
  assert.equal(created.info.title,'Ein neues Buch');
  assert.deepEqual((await f.store.load('neu')).pages,[]);
  await assert.rejects(f.store.createBook('Anderes Buch','neu'),/existiert/);
  await assert.rejects(f.store.createBook('Ungültig','../neu'),/gültiger/);
  f.sdk.files.write=async()=>{throw Error('read-only file system')};
  await assert.rejects(f.store.createBook('Noch eines','weiter'),/read-only/);
});

test('image-and-text books preserve separate display and speech texts across save and reorder',async()=>{
  const f=fixture();
  const info=JSON.parse(await f.data.get('books/buch/book.json').blob.text());
  f.put('books/buch/book.json',{...info,layout:'image-and-text',text:'text/pages.json'});
  f.put('books/buch/text/pages.json',{pages:[{text:'Sichtbar A'},{text:'Sichtbar B'}]});
  const loaded=await f.store.load('buch'), input=draft(loaded);
  [input.pages[1],input.pages[2]]=[input.pages[2],input.pages[1]];
  const saved=await f.store.save(input);
  assert.equal(saved.info.layout,'image-and-text');
  const updated=await f.store.load('buch');
  assert.deepEqual(updated.pages.slice(1).map(p=>p.displayText),['Sichtbar B','Sichtbar A']);
  assert.deepEqual(updated.pages.slice(1).map(p=>p.text),['','Lang '.repeat(500)]);
});

test('external text edits are rejected before publishing another generation',async()=>{
  const f=fixture(), input=draft(await f.store.load('buch'));
  f.put('books/buch/tts/pages.json',{pages:[{text:'Parallel geändert'}]});
  await assert.rejects(f.store.save(input),/Texte wurden zwischenzeitlich/);
  assert.equal(f.writes.length,0);
});

test('switching a full-page book to image-and-text starts with its existing speech texts',async()=>{
  const f=fixture(), input=draft(await f.store.load('buch'));
  input.layout='image-and-text';
  await f.store.save(input);
  const updated=await f.store.load('buch');
  assert.deepEqual(updated.pages.slice(1).map(p=>p.displayText),['Lang '.repeat(500),'']);
});

test('last stored page uses revision-guarded trash; stale image content is retained',async()=>{
  const f=fixture(), loaded=await f.store.load('buch');
  let trashed;
  f.sdk.files.trash=async(path,options)=>{trashed={path,options}};
  await f.store.trashLastPage(loaded);
  assert.deepEqual(trashed,{path:'books/buch/images/02.png',options:{confirmName:'02.png',expectedRevision:loaded.pages.at(-1).revision}});
  trashed=null;f.put('books/buch/images/02.png',new Blob(['changed']));
  await assert.rejects(f.store.trashLastPage(loaded),/Bild wurde zwischenzeitlich/);
  assert.equal(trashed,null);
});

test('trash uses the approved scoped operation, removes only its catalog ID and rejects stale books',async()=>{
  const f=fixture(), loaded=await f.store.load('buch');
  f.put('books/index.json',{books:['buch','anderes'],label:'Liste'});
  let trashed;
  f.sdk.files.trash=async(path,options)=>{trashed={path,options}};
  await f.store.trashBook(loaded);
  assert.deepEqual(trashed,{path:'books/buch',options:{confirmName:'buch'}});
  assert.deepEqual(JSON.parse(await f.data.get('books/index.json').blob.text()),{books:['anderes'],label:'Liste'});
  f.put('books/buch/book.json',{...loaded.info,title:'Parallel geändert'});
  trashed=null;
  await assert.rejects(f.store.trashBook(loaded),/zwischenzeitlich/);
  assert.equal(trashed,null);
});

function bundledFixture(){
 const f=fixture(),fs=require('node:fs/promises'),path=require('node:path');
 const packageRead=async relative=>new Blob([await fs.readFile(path.join(__dirname,'../examples/Buecherkiste/books',relative))]);
 return {...f,store:create(f.sdk,{packageRead})};
}
test('bundled books are listed and loaded read-only without any shared writes',async()=>{
 const f=bundledFixture(),books=await f.store.list();
 assert.ok(books.some(b=>b.id==='bundled-ole'));assert.ok(books.some(b=>b.id==='bundled-henne'));
 const ole=await f.store.load('bundled-ole'),henne=await f.store.load('bundled-henne');
 assert.equal(ole.pages.length,16);assert.equal(ole.coverOnly,false);
 assert.equal(henne.pages.length,11);assert.equal(henne.coverOnly,true);
 assert.equal(henne.pages[1].displayText.startsWith('Es war einmal'),true);
 assert.equal(henne.info.license,'CC BY 3.0');assert.equal(f.writes.length,0);
 await assert.rejects(f.store.trashBook(ole),/Original/);
 await assert.rejects(f.store.trashLastPage(henne),/Originalseite/);
});
test('first save persists a bundled adaptation and preserves page texts, licensing and audio references',async()=>{
 const f=bundledFixture(),loaded=await f.store.load('bundled-henne'),input=draft(loaded);
 input.pages[1].text='Meine eigene Lesefassung';
 const link={folderId:'a'.repeat(32),folderTitle:'Hörbuch',index:0,trackTitle:'Kapitel 1',trackId:'b'.repeat(32),revision:'c'.repeat(32)};
 input.pages[1].libraryLink=link;input.bookLink=link;
 const saved=await f.store.save(input),again=await f.store.load('bundled-henne');
 assert.equal(again.pages.length,11);assert.equal(again.coverOnly,true);
 assert.equal(again.pages[1].text,'Meine eigene Lesefassung');assert.equal(again.pages[1].libraryLink.trackId,link.trackId);
 assert.equal(again.info.bundledBook,'henne-und-adler');assert.equal(again.info.license,'CC BY 3.0');
 assert.equal(again.info.bundledOriginalPages[again.pages[1].path],'images/02.jpg');
 assert.equal(again.info.libraryBookLink.trackId,link.trackId);
 assert.equal((await f.store.list()).filter(b=>b.id==='bundled-henne').length,1);
 const count=f.writes.filter(p=>p.includes('/images/')).length;
 await f.store.save(draft(saved));assert.equal(f.writes.filter(p=>p.includes('/images/')).length,count);
 await assert.rejects(f.store.save(input),/zwischenzeitlich|inzwischen/);
});
test('failed first import leaves the bundled original available and a competing adaptation untouched',async()=>{
 const f=bundledFixture(),loaded=await f.store.load('bundled-ole');
 const write=f.sdk.files.write;f.sdk.files.write=async(path,...args)=>{if(path.includes('/images/')&&path.includes('-02.'))throw Error('offline');return write(path,...args)};
 await assert.rejects(f.store.save(draft(loaded)),/offline/);
 assert.equal(f.data.has('books/bundled-ole/book.json'),false);
 assert.equal((await f.store.load('bundled-ole')).pages.length,16);
 f.sdk.files.write=write;
 await f.store.save(draft(loaded));
 await assert.rejects(f.store.save(draft(loaded)),/inzwischen/);
});

test('opaque Admin can load and save bundled templates with every fetch blocked',async()=>{
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const payload=require('../examples/Buecherkiste/admin/bundled-books.js');
 let requests=0;
 const context=vm.createContext({window:{BundledBooks:payload,LibraryReference:require('../examples/Buecherkiste/library-reference.js')},Blob,File,TextEncoder,console,fetch(){requests++;throw Error('NetworkError when attempting to fetch resource.')}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../examples/Buecherkiste/admin/book-store.js'),'utf8'),context);
 const f=fixture(),store=context.window.BookStore.create(f.sdk);
 const html=fs.readFileSync(path.join(__dirname,'../examples/Buecherkiste/admin/index.html'),'utf8');
 assert.ok(html.indexOf('src="bundled-books.js"')<html.indexOf('src="book-store.js"'));
 assert.ok((await store.list()).some(book=>book.id==='bundled-ole'));
 for(const id of ['bundled-ole','bundled-henne']){
  const loaded=await store.load(id);assert.equal(loaded.pages[0].blob.type,'image/webp');
  const signature=Buffer.from(await loaded.pages[0].blob.slice(0,12).arrayBuffer());
  assert.equal(signature.toString('ascii',0,4),'RIFF');assert.equal(signature.toString('ascii',8,12),'WEBP');
  const input=draft(loaded);input.pages.forEach((page,i)=>{page.file=new File([loaded.pages[i].blob],loaded.pages[i].path.split('/').pop(),{type:loaded.pages[i].blob.type});});
  await store.save(input);
  const reopened=await store.load(id);assert.equal(reopened.pages.length,loaded.pages.length);
  assert.ok(reopened.pages.every(page=>page.path.endsWith('.webp')));
 }
 assert.equal(requests,0);
 await assert.rejects(payload.read('../private'),/fehlt/);
});

test('shelf order mixes built-in and own books without importing or modifying books',async()=>{
 const f=bundledFixture(),state=await f.store.getShelfOrder();
 assert.deepEqual(state.books.map(book=>book.id),['bundled-ole','bundled-henne','buch']);
 const ids=['buch','bundled-henne','bundled-ole'];
 await f.store.saveShelfOrder(ids,state.revision);
 assert.deepEqual((await f.store.getShelfOrder()).books.map(book=>book.id),ids);
 assert.deepEqual(f.writes,['books/index.json']);
 const index=JSON.parse(await f.data.get('books/index.json').blob.text());
 assert.deepEqual(index.books,['buch']);assert.equal(index.label,'Liste');assert.deepEqual(index.shelfOrder,ids);
 const loaded=await f.store.load('buch');await f.store.save(draft(loaded));
 assert.deepEqual((await f.store.getShelfOrder()).books.map(book=>book.id),ids,'saving a book must preserve shelf sorting');
});
test('shelf ordering rejects stale revisions, duplicates, unsafe and incomplete selections',async()=>{
 const f=bundledFixture(),state=await f.store.getShelfOrder(),ids=state.books.map(book=>book.id);
 for(const invalid of [[ids[0],ids[0],ids[2]],['../outside',...ids.slice(1)],ids.slice(1),[...ids,'missing']])await assert.rejects(f.store.saveShelfOrder(invalid,state.revision));
 assert.equal(f.writes.length,0);
 f.put('books/index.json',{books:['buch'],shelfOrder:ids.slice().reverse()});
 await assert.rejects(f.store.saveShelfOrder(ids,state.revision),/zwischenzeitlich/);
 assert.equal(f.writes.length,0);
 f.put('books/index.json',{books:['buch'],shelfOrder:['../escape']});
 await assert.rejects(f.store.getShelfOrder(),/ungültig/);
});
test('new books append after the saved shelf order and a changed book list cannot be overwritten',async()=>{
 const f=bundledFixture(),state=await f.store.getShelfOrder(),ids=state.books.map(book=>book.id);
 await f.store.saveShelfOrder(ids,state.revision);const before=await f.store.getShelfOrder();
 await f.store.createBook('Neues Buch','neu');
 const after=await f.store.getShelfOrder();assert.deepEqual(after.books.map(book=>book.id),[...ids,'neu']);
 await assert.rejects(f.store.saveShelfOrder(ids,before.revision),/hinzugefügt|entfernt/);
});
