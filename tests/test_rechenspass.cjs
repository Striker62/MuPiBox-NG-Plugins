'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const model=require('../examples/mupi-rechenspass/model.js');
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
test('all operations stay in range with exact groups, distinct valid answers and no division by zero',()=>{
 for(const range of ['5','10','20'])for(const operation of Object.keys(model.operations))for(let seed=0;seed<500;seed++){
  const t=model.task(operation,{range},rng(seed));const max=Number(range);
  assert.ok(Number.isInteger(t.answer)&&t.answer>=0&&t.answer<=max);
  assert.ok(t.a>=0&&t.a<=max&&t.b>=1&&t.b<=max);
  assert.equal(t.options.length,3);assert.equal(new Set(t.options).size,3);assert.ok(t.options.includes(t.answer));assert.ok(t.options.every(n=>Number.isInteger(n)&&n>=0&&n<=max));
  const sum=t.groups.reduce((a,b)=>a+b,0);assert.ok(sum<=max);
  if(operation==='add'){assert.equal(t.answer,t.a+t.b);assert.equal(sum,t.answer)}
  if(operation==='subtract'){assert.equal(t.answer,t.a-t.b);assert.equal(sum,t.a)}
  if(operation==='multiply'){assert.equal(t.answer,t.a*t.b);assert.equal(t.groups.length,t.a);assert.ok(t.groups.every(n=>n===t.b))}
  if(operation==='divide'){assert.equal(t.a/t.b,t.answer);assert.equal(t.a%t.b,0);assert.equal(t.groups.length,t.b);assert.ok(t.groups.every(n=>n===t.answer))}
 }
});
test('constant random inputs terminate and speech is generated from the actual task',()=>{
 for(const operation of Object.keys(model.operations))for(const r of [0,.5,1]){
  const t=model.task(operation,{},()=>r);assert.equal(t.options.length,3);assert.ok(model.text(t).includes(String(t.a)));assert.ok(model.hint(t).length>10);
 }
 assert.match(model.text({operation:'add',a:1,b:2,theme:'fruit'}),/1 Apfel und 2 Äpfel/);
});
test('settings use only declared bounded primitives and never disable all operations',()=>{
 const raw={add:false,subtract:false,multiply:false,divide:false,range:'100000',theme:'<img>',voice:'yes',extra:'bad'};
 const config=model.normalize(raw);assert.equal(config.add,true);assert.equal(config.range,'10');assert.equal(config.theme,'mixed');assert.equal(config.voice,true);assert.equal(config.extra,undefined);
 assert.throws(()=>model.task('evil'),/freigegeben/);assert.throws(()=>model.task('divide',{divide:false}),/freigegeben/);
 const app=path.join(__dirname,'../examples/mupi-rechenspass'),m=JSON.parse(fs.readFileSync(path.join(app,'manifest.json')));
 assert.deepEqual(new Set(Object.keys(config)),new Set(m.adminSettings.fields.map(f=>f.key)));
 for(const name of ['model.js','art.js'])assert.equal(fs.readFileSync(path.join(app,name),'utf8'),fs.readFileSync(path.join(app,'admin',name),'utf8'));
 assert.equal(fs.readFileSync(path.join(app,'mupibox-sdk.js'),'utf8'),fs.readFileSync(path.join(__dirname,'../sdk/mupibox-sdk.js'),'utf8'));
 const html=fs.readFileSync(path.join(app,'admin/index.html'),'utf8');for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){assert.ok(!match[1].includes('..'));assert.ok(fs.existsSync(path.join(app,'admin',match[1])));}
});
