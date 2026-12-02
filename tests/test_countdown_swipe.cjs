'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),swipe=require('../examples/countdown/swipe.js');
function setup(){const handlers={},moves=[];let enabled=true,cancelled=0;const reset=swipe.bind({addEventListener(name,fn){handlers[name]=fn;}},{enabled:()=>enabled,onSwipe:n=>moves.push(n),onDrag:()=>cancelled++});const fire=(name,x,y=0,extra={})=>{const e={pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y,preventDefault(){this.prevented=true;},stopImmediatePropagation(){this.stopped=true;},...extra};handlers[name](e);return e;};return {fire,moves,reset,get cancelled(){return cancelled;},disable(){enabled=false;}};}
test('horizontal swipes navigate in both directions and suppress a following door click',()=>{
 const h=setup();h.fire('pointerdown',200);h.fire('pointermove',100);h.fire('pointerup',100);assert.deepEqual(h.moves,[1]);assert.ok(h.cancelled);const click=h.fire('click',100);assert.equal(click.stopped,true);
 h.fire('pointerdown',100);h.fire('pointerup',200);assert.deepEqual(h.moves,[1,-1]);
});
test('taps, vertical drags, multitouch and paused or modal views never navigate',()=>{
 const h=setup();h.fire('pointerdown',100);h.fire('pointerup',110);h.fire('pointerdown',100);h.fire('pointerup',120,150);
 h.fire('pointerdown',200);h.fire('pointerdown',200,0,{pointerId:2,isPrimary:false});h.fire('pointerup',100);h.fire('pointerup',100,0,{pointerId:2});
 h.fire('pointerdown',200);h.reset();h.fire('pointerup',100);h.disable();h.fire('pointerdown',200);h.fire('pointerup',100);assert.deepEqual(h.moves,[]);
});
