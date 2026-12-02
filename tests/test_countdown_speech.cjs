const {test}=require('node:test'),assert=require('node:assert/strict');
const {create}=require('../examples/countdown/speech.js');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('speech uses approved SDK on deliberate request and stops cleanly',async()=>{
 const calls=[];let finish;const sdk={tts:{status:async()=>({available:true}),speak:async(text,options)=>{calls.push([text,options]);await new Promise(resolve=>{finish=resolve;});},stop:async()=>{calls.push('stop');finish?.();}}};
 const voice=create(sdk,{item:()=>({title:'Urlaub'}),text:()=> 'Noch 2 Stunden bis Urlaub.'});
 assert.equal(calls.length,0);const playing=voice.read();await tick();assert.equal(calls[0][0],'Noch 2 Stunden bis Urlaub.');
 await voice.stop();await playing;assert.equal(calls.at(-1),'stop');
});
test('permission and availability errors are visible and never trigger fallback browser speech',async()=>{
 let message='',called=false;
 const voice=create({tts:{status:async()=>({available:false}),speak:async()=>{called=true;}}},{item:()=>({}),text:()=> 'Hallo',error:text=>{message=text;}});
 await voice.read();assert.equal(called,false);assert.match(message,/Audio-Recht/);
});
test('pause during status request prevents a late speech start',async()=>{
 let resolveStatus,spoken=false;const voice=create({tts:{status:()=>new Promise(resolve=>{resolveStatus=resolve;}),stop:async()=>{},speak:async()=>{spoken=true;}}},{item:()=>({}),text:()=> 'Hallo'});
 const pending=voice.read();await voice.stop();resolveStatus({available:true});await pending;assert.equal(spoken,false);
});
test('long hold starts speech; a short tap does not',async()=>{
 const handlers={};let spoken=0;const voice=create({tts:{status:async()=>({available:true}),speak:async()=>{spoken++;}}},{item:()=>({}),text:()=> 'Hallo'});
 voice.bind({setAttribute(){},addEventListener(name,fn){handlers[name]=fn;}});
 handlers.pointerdown({button:0,clientX:0,clientY:0});handlers.pointerup();await new Promise(resolve=>setTimeout(resolve,700));assert.equal(spoken,0);
 handlers.pointerdown({button:0,clientX:0,clientY:0});await new Promise(resolve=>setTimeout(resolve,700));assert.equal(spoken,1);await voice.stop();
});
