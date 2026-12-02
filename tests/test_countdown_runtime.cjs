'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const model=require('../examples/countdown/model.js'),tick=()=>new Promise(resolve=>setImmediate(resolve));
test('child runtime navigates, pauses, resumes and celebrates completed targets without repeating',async()=>{
 const nodes=new Map();function element(){const classes=new Set();return {children:[],hidden:false,style:{},addEventListener(name,fn){this['on'+name]=fn;},classList:{add(name){classes.add(name);},remove(name){classes.delete(name);},toggle(name,value){if(value)classes.add(name);else classes.delete(name);},contains(name){return classes.has(name);}},replaceChildren(){this.children=[];},append(node){this.children.push(node);},removeAttribute(){},setAttribute(name,value){this[name]=value;}};}
 const get=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);},handlers={},docHandlers={};let intervals=0,now=Date.now(),tickFn;
 const events=[{id:'first',title:'Geburtstag',target:new Date(now+86400000).toISOString(),zone:'Europe/Berlin',theme:'birthday',mode:'days',display:'dial',waitStart:new Date(now-86400000).toISOString(),image:'bilder/test.jpg',imageLayout:'background',animation:true},{id:'second',title:'Schon da',target:new Date(now-1000).toISOString(),zone:'Europe/Berlin',theme:'winter',mode:'clock',image:'',animation:true}];
 const sdk={config:{get:async()=>({countdowns:events})},shared:{read:async()=>new Blob(['test'],{type:'image/jpeg'})},on(name,fn){handlers[name]=fn;},exit:async()=>{}};
 const liveModel={...model,current:items=>model.current(items,now),remaining:item=>model.remaining(item,now),dial:item=>model.dial(item,now),fingers:item=>model.fingers(item,now),fingerValue:item=>model.fingerValue(item,now),speech:item=>model.speech(item,now)};
 const context={window:{MuPiBoxSDK:sdk,CountdownModel:liveModel,CountdownSpeech:require('../examples/countdown/speech.js'),CountdownSwipe:require('../examples/countdown/swipe.js'),addEventListener(){}},document:{getElementById:get,querySelector:get,createElement:element,body:element(),addEventListener(name,fn){docHandlers[name]=fn;}},Intl,Date,Set,URL,Blob,console,setInterval(fn){tickFn=fn;intervals++;return intervals;},clearInterval(){intervals--;}};
 get('advent-surprise').hidden=true;
 const move=direction=>{const event={pointerId:1,button:0,clientX:200,clientY:0,preventDefault(){}};docHandlers.pointerdown(event);docHandlers.pointerup({...event,clientX:200-direction*100});};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../examples/countdown/app.js'),'utf8'),context);await tick();
 for(const name of ['contextmenu','selectstart','dragstart']){let prevented=false;get('.countdown-display')['on'+name]({preventDefault(){prevented=true;}});assert.equal(prevented,true);}
 assert.equal(get('title').textContent,'Schon da');assert.equal(intervals,1);
 assert.equal(get('numbers').children[0].children[0].textContent,'★');assert.equal(get('confetti').children.length,24);
 move(1);await tick();assert.equal(get('title').textContent,'Geburtstag');
 assert.equal(get('background-picture').hidden,false);assert.equal(get('picture').hidden,true);
 assert.equal(get('background-picture').style.objectFit,'contain');
 assert.equal(get('wait-clock').hidden,false);assert.equal(get('numbers').hidden,true);assert.match(get('clock-hand').transform,/^rotate\(180/);assert.match(get('clock-sector').d,/^M120 120/);
 move(-1);await tick();assert.equal(get('title').textContent,'Schon da');assert.equal(get('numbers').children[0].children[0].textContent,'★');assert.equal(get('message').textContent,'');assert.equal(get('confetti').children.length,0,'celebrates only once per session');
 assert.equal(get('background-picture').hidden,true);
 assert.equal(get('wait-clock').hidden,true);assert.equal(get('numbers').hidden,false);
 now+=3600000;tickFn();await tick();assert.equal(get('title').textContent,'Geburtstag');
 handlers['lifecycle.pause']();assert.equal(intervals,0);handlers['lifecycle.resume']();await tick();assert.equal(intervals,1);
 events[0].imageLayout='side';handlers['lifecycle.resume']();await tick();
 assert.equal(get('picture').hidden,false);assert.equal(context.document.body.classList.contains('has-artwork'),true);assert.equal(context.document.body.classList.contains('background-mode'),false);
 get('picture').onerror();assert.equal(context.document.body.classList.contains('has-artwork'),false,'restore theme when the replacement image fails');
 events[0].image='';handlers['lifecycle.resume']();await tick();assert.equal(context.document.body.classList.contains('has-artwork'),false);
 events[0].display='hands';events[0].fingerUnit='hours';now=Date.parse(events[0].target)-10*3600000;handlers['lifecycle.resume']();await tick();assert.equal(get('finger-countdown').hidden,false);assert.equal(get('hand-b').hidden,false);assert.equal(get('hand-b-open-5').style.display,'');
 now=Date.parse(events[0].target)-5*3600000;tickFn();assert.equal(get('hand-b').hidden,true);assert.equal(get('hand-a-open-5').style.display,'');
 now=Date.parse(events[0].target);tickFn();assert.equal(get('hands-goal').hidden,false);assert.equal(get('hand-a-open-1').style.display,'none');assert.equal(get('hand-a-closed-1').style.display,'');
});

test('December promotion updates a running screen once and still allows browsing other countdowns',async()=>{
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{children:[],style:{},hidden:true,classList:{add(){},remove(){},toggle(){}},addEventListener(){},replaceChildren(){this.children=[];},append(x){this.children.push(x);},removeAttribute(){},setAttribute(){}});return nodes.get(id);};
 let now=Date.parse('2026-11-30T22:59:59Z'),interval,shownCalendar='';const handlers={};
 const base={zone:'Europe/Berlin',theme:'winter',mode:'days',image:'',animation:false};
 const events=[{...base,id:'near',title:'Morgen',target:'2026-12-02T12:00:00Z'},{...base,id:'advent',title:'Advent',display:'advent',target:'2026-12-31T22:59:59Z'}];
 const sdk={config:{get:async()=>({countdowns:events})},on(){},exit:async()=>{}};
 const context={window:{MuPiBoxSDK:sdk,CountdownModel:{...model,current:items=>model.current(items,now)},CountdownSpeech:{create:()=>({stop:async()=>{},bind(){}})},CountdownAdvent:{create:()=>({show:async item=>{shownCalendar=item.id;},hide(){shownCalendar='';},tick(){}})},addEventListener(){}},document:{getElementById:get,querySelector:get,createElement:()=>get(Math.random()),body:get('body'),addEventListener(name,fn){handlers[name]=fn;}},Intl,Date,Set,Map,URL,Blob,console,setInterval(fn){interval=fn;return 1;},clearInterval(){}};
 get('advent-surprise').hidden=true;
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../examples/countdown/app.js'),'utf8'),context);await tick();assert.equal(get('title').textContent,'Morgen');
 now+=1000;interval();await tick();assert.equal(shownCalendar,'advent');assert.equal(get('card').hidden,true);
 handlers.keydown({key:'ArrowRight'});await tick();assert.equal(get('title').textContent,'Morgen');assert.equal(get('card').hidden,false);
 interval();await tick();assert.equal(get('card').hidden,false,'normal browsing is not overridden every second');
});
