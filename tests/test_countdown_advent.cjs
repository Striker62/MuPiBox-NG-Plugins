'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const model=require('../examples/countdown/model.js'),advent=require('../examples/countdown/advent.js');
const sample=()=>model.validate([{id:'advent',title:'Advent',target:'2099-12-31T22:59:59Z',zone:'Europe/Berlin',theme:'winter',mode:'days',image:'',animation:false,display:'advent'}])[0];
test('calendar gates all 24 doors at local December midnight and across years',()=>{
 const item=sample();assert.equal(advent.available(item,Date.parse('2099-11-30T22:59:59Z')),0);
 assert.equal(advent.available(item,Date.parse('2099-11-30T23:00:00Z')),1);
 assert.equal(advent.available(item,Date.parse('2099-12-06T23:00:00Z')),7);
 assert.equal(advent.available(item,Date.parse('2099-12-24T12:00:00Z')),24);
 assert.equal(advent.available(item,Date.parse('2098-12-24T12:00:00Z')),0);
 assert.equal(advent.available(item,Date.parse('2100-01-01T00:00:00Z')),24);
 const west={...item,zone:'America/New_York',target:'2100-01-01T04:59:59Z'};assert.equal(advent.available(west,Date.parse('2099-12-01T05:00:00Z')),1);
 assert.equal(advent.numberText(24),'Türchen Nummer vierundzwanzig.');
 const malicious=sample();malicious.adventDoors[0]='../../external';assert.throws(()=>model.validate([malicious]),/24 Türchen/);
 assert.equal(sample().adventDoors.length,24);
});
function harness(){
 const nodes=new Map();const el=()=>({children:[],dataset:{},style:{},hidden:true,disabled:false,inert:false,classes:new Set(),focus(){},setAttribute(){},removeAttribute(name){delete this[name];},append(node){this.children.push(node);},replaceChildren(){this.children=[];},addEventListener(name,fn){this[name]=fn;},classList:{toggle(){}}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id);};
 const calls=[],writes=[],speech={create(sdk,options){return {stop:async()=>{},read:async()=>calls.push(options.text(options.item()))};}};
 const sdk={storage:{get:async()=>[],set:async(key,value)=>writes.push(structuredClone(value))},shared:{read:async()=>{throw Error('no image');}}};
 const ui=advent.create(sdk,model,speech,{getElementById:get,createElement:el});return {get,ui,calls,writes,sdk};
}
test('locked taps cannot open; hold reads just the number and suppresses opening; open state is saved',async()=>{
 const h=harness(),item=sample();item.target='2020-12-31T23:59:59Z';await h.ui.show(item);
 const door=h.get('advent-doors').children[6];assert.equal(h.get('advent-doors').children.length,24);
 door.pointerdown({isPrimary:true,button:0,clientX:0,clientY:0});await new Promise(resolve=>setTimeout(resolve,700));door.pointerup();door.onclick();
 assert.deepEqual(h.calls,['Türchen Nummer sieben.']);assert.equal(h.get('advent-surprise').hidden,true);assert.equal(h.writes.length,0);
 door.onclick();await new Promise(resolve=>setImmediate(resolve));assert.equal(h.get('advent-surprise').hidden,false);assert.deepEqual(h.writes[0][0].days,[7]);assert.match(h.get('advent-gif').src,/^assets\/events\//);
 h.ui.close();item.target='2100-12-31T23:59:59Z';await h.ui.show(item);h.get('advent-doors').children[0].onclick();assert.equal(h.get('advent-surprise').hidden,true);assert.match(h.get('advent-status').textContent,/1. Dezember/);
 h.ui.hide();assert.equal(h.get('advent').hidden,true);
});
test('pause cancels pending number speech and late background loads cannot reopen hidden calendar',async()=>{
 const h=harness(),item=sample();await h.ui.show(item);const door=h.get('advent-doors').children[0];
 door.pointerdown({button:0,clientX:0,clientY:0});h.ui.pause();await new Promise(resolve=>setTimeout(resolve,700));assert.deepEqual(h.calls,[]);
});
test('test switch opens every door before December without saving normal opened state',async()=>{
 const h=harness(),item=sample();assert.equal(item.adventTest,false);item.adventTest=true;
 assert.equal(advent.available(item,Date.parse('2026-01-01T00:00:00Z')),24);
 await h.ui.show(item);assert.equal(h.get('advent-test-badge').hidden,false);
 h.get('advent-doors').children[23].onclick();await new Promise(resolve=>setImmediate(resolve));assert.equal(h.get('advent-surprise').hidden,false);assert.equal(h.writes.length,0);
 item.adventTest=false;await h.ui.show(item);assert.equal(h.get('advent-test-badge').hidden,true);h.get('advent-doors').children[23].onclick();assert.equal(h.get('advent-surprise').hidden,true);
 assert.throws(()=>model.validate([{...item,adventTest:'yes'}]),/Testmodus/);
});
test('own door images use scoped reads and cannot return after the surprise is closed',async()=>{
 const h=harness(),item=sample();item.adventTest=true;item.adventImages[0]='bilder/own.jpg';let resolve;
 h.sdk.shared.read=path=>{assert.equal(path,'bilder/own.jpg');return new Promise(r=>{resolve=r;});};
 await h.ui.show(item);h.get('advent-doors').children[0].onclick();h.ui.close();resolve(new Blob(['jpeg'],{type:'image/jpeg'}));await new Promise(r=>setImmediate(r));assert.equal(h.get('advent-surprise').hidden,true);
 h.sdk.shared.read=async()=>new Blob(['jpeg'],{type:'image/jpeg'});h.get('advent-doors').children[0].onclick();await new Promise(r=>setImmediate(r));assert.match(h.get('advent-gif').src,/^blob:/);h.ui.hide();
 assert.throws(()=>model.validate([{...item,adventImages:Array(24).fill('../outside.jpg')}]),/Türchenbild/);
});
test('shuffle is a stable permutation and keeps gifts associated with their numbered door',async()=>{
 const item=sample();assert.deepEqual(advent.order(item),Array.from({length:24},(_,i)=>i+1));item.adventShuffle=true;
 const order=advent.order(item);assert.equal(new Set(order).size,24);assert.deepEqual([...order].sort((a,b)=>a-b),Array.from({length:24},(_,i)=>i+1));assert.notDeepEqual(order,advent.order({...item,adventShuffle:false}));assert.deepEqual(advent.order(structuredClone(item)),order);
 const h=harness();item.adventTest=true;item.adventDoors[6]='ostern';await h.ui.show(item);const door=h.get('advent-doors').children.find(b=>b.dataset.day==='7');door.onclick();assert.equal(h.get('advent-gif').src,'assets/events/ostern.gif');h.ui.close();
 assert.throws(()=>model.validate([{...item,adventShuffle:'yes'}]),/Anordnung/);
});
test('snow is bounded, optional and hidden on pause or navigation',async()=>{
 const h=harness(),item=sample();assert.equal(item.adventSnow,true);await h.ui.show(item);assert.equal(h.get('advent-snow').children.length,64);assert.equal(h.get('advent-snow').hidden,false);
 h.ui.pause();assert.equal(h.get('advent-snow').hidden,true);item.adventSnow=false;await h.ui.show(item);assert.equal(h.get('advent-snow').hidden,true);assert.equal(h.get('advent-snow').children.length,0);
 assert.throws(()=>model.validate([{...item,adventSnow:'yes'}]),/Schneefall/);
});
test('custom door waits for its image and only uses the built-in GIF after a real failure',async()=>{
 const h=harness(),item=sample();item.adventTest=true;item.adventImages[0]='bilder/Adventskalender/01 - Mein Bild.PNG';let resolve;
 h.sdk.shared.read=()=>new Promise(r=>{resolve=r;});await h.ui.show(item);h.get('advent-doors').children[0].onclick();
 assert.equal(h.get('advent-gif').src,undefined);assert.equal(h.get('advent-gif').hidden,true);assert.equal(h.get('advent-loading').hidden,false);
 resolve(new Blob(['png'],{type:'image/png'}));await new Promise(r=>setImmediate(r));assert.match(h.get('advent-gif').src,/^blob:/);assert.equal(h.get('advent-gif').hidden,true);
 h.get('advent-gif').onload();assert.equal(h.get('advent-gif').hidden,false);assert.equal(h.get('advent-loading').hidden,true);h.ui.close();
 h.sdk.shared.read=async()=>{throw Error('missing');};h.get('advent-doors').children[0].onclick();await new Promise(r=>setImmediate(r));assert.match(h.get('advent-gif').src,/^assets\/events\//);assert.match(h.get('advent-status').textContent,/nicht verfügbar/);h.ui.hide();
});
test('custom calendar background does not briefly display the packaged background',async()=>{
 const h=harness(),item=sample();item.image='bilder/Mein Hintergrund.webp';let resolve;h.sdk.shared.read=()=>new Promise(r=>{resolve=r;});const shown=h.ui.show(item);await new Promise(r=>setImmediate(r));
 assert.equal(h.get('advent-background').src,undefined);assert.equal(h.get('advent-background').hidden,true);resolve(new Blob(['webp'],{type:'image/webp'}));await shown;assert.match(h.get('advent-background').src,/^blob:/);h.get('advent-background').onload();assert.equal(h.get('advent-background').hidden,false);h.ui.hide();
});
test('spoken door date precedes filename title without number or extension',()=>{
 const item=sample();item.adventImages[0]='bilder/Adventskalender/01 - Der Adventskalender.jpg';assert.equal(advent.doorText(item,1,model),'Erster Dezember. Der Adventskalender.');
 item.adventImages[23]='bilder/Adventskalender/24_Der Weihnachtsabend.PNG';assert.equal(advent.doorText(item,24,model),'Vierundzwanzigster Dezember. Der Weihnachtsabend.');
 item.adventImages[0]='bilder/bild-0123456789abcdef01234567.jpg';item.adventImageTitles[0]='Basteln mit Papa';assert.equal(advent.doorText(item,1,model),'Erster Dezember. Basteln mit Papa.');
 item.adventImageTitles[0]='';assert.equal(advent.doorText(item,1,model),'Erster Dezember.');
});
test('date and title are spoken once after image load, never during loading or after closing',async()=>{
 const h=harness(),item=sample();item.adventTest=true;item.adventImages[0]='bilder/01 - Der Adventskalender.jpg';h.sdk.shared.read=async()=>new Blob(['jpeg'],{type:'image/jpeg'});
 await h.ui.show(item);assert.deepEqual(h.calls,[]);h.get('advent-doors').children[0].onclick();await new Promise(r=>setImmediate(r));assert.deepEqual(h.calls,[]);
 const loaded=h.get('advent-gif').onload;loaded();loaded();await new Promise(r=>setImmediate(r));assert.deepEqual(h.calls,['Erster Dezember. Der Adventskalender.']);
 h.ui.close();h.get('advent-doors').children[1].onclick();const late=h.get('advent-gif').onload;h.ui.close();late();await new Promise(r=>setImmediate(r));assert.equal(h.calls.length,1);
});

test('only opened doors reveal their assigned picture and persisted openings reload previews',async()=>{
 const h=harness(),item=sample();item.target='2020-12-31T23:59:59Z';item.adventImages[0]='bilder/01 - Mein Bild.jpg';
 // Calendar year is determined in the configured time zone.
 h.sdk.storage.get=async()=>[{id:item.id,year:Number(new Intl.DateTimeFormat('en',{timeZone:item.zone,year:'numeric'}).format(new Date(item.target))),days:[1]}];
 let reads=0;h.sdk.shared.read=async()=>{reads++;return new Blob(['jpeg'],{type:'image/jpeg'});};
 await h.ui.show(item);await new Promise(r=>setImmediate(r));const doors=h.get('advent-doors').children;
 assert.equal(doors[0].children.length,1);assert.equal(doors[1].children.length,0);assert.match(doors[0].children[0].src,/^blob:/);
 const preview=doors[0].children[0];assert.equal(preview.hidden,true);preview.onload();assert.equal(preview.hidden,false);
 h.ui.tick();assert.equal(reads,1);assert.equal(doors[0].children.length,1);
 preview.onerror();assert.match(preview.src,/^assets\/events\//);preview.onerror();assert.equal(preview.hidden,true);h.ui.hide();
});

test('late thumbnail reads are discarded after leaving the calendar',async()=>{
 const h=harness(),item=sample();item.adventTest=true;item.adventImages[0]='bilder/01 - Bild.jpg';
 let resolve;h.sdk.storage.get=async()=>[{id:item.id,year:2099,days:[1]}];h.sdk.shared.read=()=>new Promise(r=>{resolve=r;});
 await h.ui.show(item);const image=h.get('advent-doors').children[0].children[0];assert.equal(image.src,undefined);
 h.ui.hide();resolve(new Blob(['jpeg'],{type:'image/jpeg'}));await new Promise(r=>setImmediate(r));assert.equal(image.src,undefined);assert.equal(image.hidden,true);
});

test('Waldweihnacht opens packaged images without shared-folder access',async()=>{
 const h=harness(),item=sample();item.adventTest=true;item.adventDoors=model.adventPictures.map(p=>p.id);let reads=0;
 h.sdk.shared.read=async()=>{reads++;throw Error('not expected');};await h.ui.show(item);
 h.get('advent-doors').children[0].onclick();await new Promise(r=>setImmediate(r));assert.equal(h.get('advent-gif').src,model.adventPictures[0].asset);
 assert.equal(reads,0);h.ui.hide();
});

test('reset command closes only its calendar once and preserves subsequently reopened doors',async()=>{
 const h=harness(),item=sample();item.target='2020-12-31T12:00:00Z';item.adventResetToken='a'.repeat(24);item.adventImages[0]='bilder/own.jpg';
 let records=[{id:item.id,year:2020,days:[1,2]},{id:'other',year:2020,days:[3]}];
 h.sdk.storage.get=async()=>structuredClone(records);h.sdk.storage.set=async(key,value)=>{assert.equal(key,'advent-opened');records=structuredClone(value);};
 await h.ui.show(item);assert.deepEqual(records.find(r=>r.id===item.id).days,[]);assert.deepEqual(records.find(r=>r.id==='other').days,[3]);assert.equal(item.adventImages[0],'bilder/own.jpg');
 h.get('advent-doors').children[0].onclick();await new Promise(r=>setImmediate(r));assert.deepEqual(records.find(r=>r.id===item.id).days,[1]);assert.equal(records.find(r=>r.id===item.id).reset,item.adventResetToken);
 h.ui.hide();await h.ui.show(item);assert.deepEqual(records.find(r=>r.id===item.id).days,[1]);
 item.adventResetToken='b'.repeat(24);await h.ui.show(item);assert.deepEqual(records.find(r=>r.id===item.id).days,[]);assert.deepEqual(records.find(r=>r.id==='other').days,[3]);h.ui.hide();
 assert.throws(()=>model.validate([{...item,adventResetToken:'not valid'}]),/Reset/);
});
