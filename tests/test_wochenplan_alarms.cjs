process.env.TZ='Europe/Berlin';
const {test}=require('node:test'),a=require('node:assert/strict');
const m=require('../examples/mupi-wochenplan/model.js'),alarms=require('../examples/mupi-wochenplan/alarms.js');
const clone=v=>JSON.parse(JSON.stringify(v));
function fixture(){
 let clock=new Date(2026,11,17,10,0).getTime(),active=true,notes=0,shown=[],status='',failStorage=false,denied=false,rows=[],store=null,calls=[];
 const cfg=m.config({alarmEnabled:true,alarmSound:true}),model=m.create(null,cfg);
 for(const [name,time] of [['arzt','10:01'],['lesen','10:02'],['kita','10:03']])model.add(3,name,time,undefined,true);
 const sdk={isHosted:true,storage:{get:async()=>clone(store),set:async(k,v)=>{calls.push(['save',clone(v)]);if(failStorage)throw Error('storage failed');store=clone(v);}},timers:{list:async()=>{if(denied)throw Error('permission denied');return {timers:clone(rows)}},set:async(slot,delay)=>{calls.push(['set',slot,delay]);rows=rows.filter(r=>r.slot!==slot);rows.push({slot,dueAt:new Date(clock+delay*1000).toISOString(),delivered:false});return {timers:clone(rows)}},cancel:async slot=>{calls.push(['cancel',slot]);rows=rows.filter(r=>r.slot!==slot);return {timers:clone(rows)}}},audio:{playNote:async()=>{calls.push(['tone']);notes++;}}};
 const make=()=>alarms.create({sdk,read:async()=>({cfg,plan:model.snapshot()}),active:()=>active,now:()=>clock,onAlarm:async e=>shown.push(e),onStatus:s=>status=s});
 return {cfg,model,sdk,make,get rows(){return rows},get store(){return store},get notes(){return notes},get shown(){return shown},get status(){return status},calls,setClock:v=>clock=v,advance:ms=>clock+=ms,deliver:slot=>{rows.find(r=>r.slot===slot).delivered=true},set active(v){active=v},set failStorage(v){failStorage=v},set denied(v){denied=v}};
}
test('reminders and sound default off; item alarm survives save/move/undo and clears without time',()=>{
 a.equal(m.config().alarmEnabled,false);a.equal(m.config().alarmSound,false);
 const p=m.create(),id=p.add(0,'kita','08:00',undefined,true),saved=p.snapshot();a.equal(saved.days[0][0].alarm,true);p.move(id,1);a.equal(p.find(id).item.alarm,true);p.restore(saved);p.setTime(id,'09:00',false);a.equal(p.find(id).item.alarm,undefined);p.setTime(id,'10:00',true);p.setTime(id,'');a.equal(p.find(id).item.alarm,undefined);
 a.equal(m.config({template:saved.days.map(day=>day.map(({magnet,time,alarm})=>({magnet,time,alarm})))}).template[0][0].alarm,true);
});
test('upcoming local times sort, untimed excluded, week rollover and midnight',()=>{
 const f=fixture(),base=new Date(2026,11,17,10,0).getTime();a.deepEqual(alarms.upcoming(f.model.snapshot(),f.cfg,base).map(e=>e.time),['10:01','10:02','10:03']);
 const p=m.create();p.add(3,'arzt','09:00',undefined,true);p.add(4,'kita','00:00',undefined,true);p.add(3,'lesen','',undefined,true);const entries=alarms.upcoming(p.snapshot(),f.cfg,base);a.equal(entries.length,2);a.equal(new Date(entries[0].due).getDate(),18);a.equal(new Date(entries[1].due).getDate(),24);
});
test('DST boundaries retain local wall-clock scheduling',()=>{
 const f=fixture(),p=m.create();p.add(6,'lesen','08:00',undefined,true);
 for(const date of [new Date(2027,2,27,8),new Date(2027,9,30,8)]){const e=alarms.upcoming(p.snapshot(),f.cfg,date.getTime())[0];a.equal(new Date(e.due).getHours(),8);a.equal(new Date(e.due).getDay(),0);}
});
test('two closest slots persist and refresh never resets unchanged deadlines',async()=>{
 const f=fixture(),c=f.make();await c.refresh();a.equal(f.rows.length,2);a.deepEqual(f.calls.filter(v=>v[0]==='set').map(v=>v[2]),[60,120]);const due=f.rows.map(r=>r.dueAt);f.advance(10000);await c.refresh();a.deepEqual(f.rows.map(r=>r.dueAt),due);a.equal(f.calls.filter(v=>v[0]==='set').length,2);await c.stop();a.equal(f.rows.length,2);
});
test('restart after power-off delivers once, before sound persists claim, then replenishes',async()=>{
 const f=fixture();await f.make().refresh();f.advance(90000);f.deliver(1);const c=f.make();await c.refresh();a.equal(f.shown.length,1);a.equal(f.shown[0].title,'Arzttermin');a.equal(f.notes,1);a.equal(f.rows.length,2);a.ok(f.store.entries.some(e=>e.time==='10:03'));const tone=f.calls.findIndex(v=>v[0]==='tone');a.ok(f.calls.slice(0,tone).some(v=>v[0]==='save'&&v[1].handled.length===1));await c.refresh();await f.make().refresh();a.equal(f.notes,1);
});
test('deletion, move and disabling revoke old timers, no stale alarm',async()=>{
 const f=fixture(),c=f.make();await c.refresh();const id=f.store.entries[0].itemId;f.model.remove(id);f.advance(65000);f.deliver(1);await c.refresh();a.equal(f.notes,0);a.equal(f.shown.length,0);a.ok(!f.store.entries.some(e=>e.itemId===id));f.cfg.alarmEnabled=false;await c.refresh();a.equal(f.rows.length,0);
});
test('third earlier entry replaces farther slot; same-time entries occupy separate slots',async()=>{
 const f=fixture(),c=f.make();await c.refresh();f.model.add(3,'fussball','10:01',undefined,true);await c.refresh();a.ok(f.store.entries.every(e=>e.time==='10:01'));a.equal(f.rows.length,2);
});
test('unclaimed just-due timer is not erased by refresh',async()=>{
 const f=fixture(),c=f.make();await c.refresh();const due=f.rows.find(r=>r.slot===1).dueAt;f.advance(70000);await c.refresh();a.equal(f.rows.find(r=>r.slot===1).dueAt,due);a.equal(f.notes,0);f.deliver(1);await c.refresh();a.equal(f.notes,1);
});
test('hidden or paused views do not consume alarms; late grace and sound opt-out',async()=>{
 const f=fixture(),c=f.make();await c.refresh();f.advance(70000);f.deliver(1);f.active=false;await c.refresh();a.equal(f.notes,0);a.equal(f.rows[0].delivered,true);f.active=true;f.cfg.alarmSound=false;await c.refresh();a.equal(f.notes,0);a.equal(f.shown.length,1);
 const g=fixture(),d=g.make();await d.refresh();g.advance(400000);g.deliver(1);await d.refresh();a.equal(g.shown.length,0);a.equal(g.notes,0);
});
test('failed durable claim does not sound or consume; failed scheduling can retry',async()=>{
 const f=fixture(),c=f.make();await c.refresh();f.advance(70000);f.deliver(1);f.failStorage=true;await c.refresh();a.match(f.status,/storage failed/);a.equal(f.notes,0);a.equal(f.rows.find(r=>r.slot===1).delivered,true);f.failStorage=false;await c.refresh();a.equal(f.notes,1);
 const g=fixture(),d=g.make();g.failStorage=true;await d.refresh();a.equal(g.rows.length,0);g.failStorage=false;await d.refresh();a.equal(g.rows.length,2);
});
test('preview and denied permission never fake scheduling; unknown slots cancel without alarm',async()=>{
 const f=fixture();f.sdk.isHosted=false;await f.make().refresh();a.equal(f.rows.length,0);a.match(f.status,/Vorschau/);
 f.sdk.isHosted=true;f.denied=true;await f.make().refresh();a.equal(f.rows.length,0);a.match(f.status,/permission denied/);
 const g=fixture();await g.sdk.timers.set(1,60);g.advance(70000);g.deliver(1);await g.make().refresh();a.equal(g.notes,0);a.equal(g.rows.length,2);
});
