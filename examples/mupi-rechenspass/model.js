/* Original learning model, MIT. Integer-only tasks with bounded object counts. */
(()=>{'use strict';
 const operations={add:{symbol:'+',name:'Plus'},subtract:{symbol:'−',name:'Minus'},multiply:{symbol:'×',name:'Mal'},divide:{symbol:'÷',name:'Geteilt'}};
 function normalize(value){const input=value&&typeof value==='object'&&!Array.isArray(value)?value:{};const out={range:['5','10','20'].includes(input.range)?input.range:'10',theme:['fruit','toys','mixed'].includes(input.theme)?input.theme:'mixed',voice:typeof input.voice==='boolean'?input.voice:true,equation:typeof input.equation==='boolean'?input.equation:true};for(const key of Object.keys(operations))out[key]=typeof input[key]==='boolean'?input[key]:true;if(!Object.keys(operations).some(key=>out[key]))out.add=true;return out;}
 const randomInt=(low,high,rng)=>low+Math.min(high-low,Math.floor(Math.max(0,Math.min(.999999999,rng()))*(high-low+1)));
 function task(operation,settings={},rng=Math.random){const config=normalize(settings),max=Number(config.range);if(!Object.hasOwn(operations,operation)||!config[operation])throw Error('Diese Rechenart ist nicht freigegeben.');let a,b,answer,groups;
  if(operation==='add'){a=randomInt(1,max-1,rng);b=randomInt(1,max-a,rng);answer=a+b;groups=[a,b];}
  if(operation==='subtract'){a=randomInt(2,max,rng);b=randomInt(1,a,rng);answer=a-b;groups=[a];}
  if(operation==='multiply'){a=randomInt(2,Math.min(4,max),rng);b=randomInt(1,Math.floor(max/a),rng);answer=a*b;groups=Array(a).fill(b);}
  if(operation==='divide'){b=randomInt(2,Math.min(4,max),rng);answer=randomInt(1,Math.floor(max/b),rng);a=b*answer;groups=Array(b).fill(answer);}
  const theme=config.theme==='mixed'?(rng()<.5?'fruit':'toys'):config.theme;
  const choices=new Set([answer]);let attempts=0;while(choices.size<3&&attempts++<30)choices.add(randomInt(Math.max(0,answer-3),Math.min(max,answer+3),rng));for(let n=0;choices.size<3;n++)choices.add(n);
  const options=[...choices];for(let i=options.length-1;i>0;i--){const j=randomInt(0,i,rng);[options[i],options[j]]=[options[j],options[i]];}
  return {operation,a,b,answer,groups,theme,options};
 }
 function text(t){const things=n=>`${n} ${t.theme==='fruit'?(n===1?'Apfel':'Äpfel'):(n===1?'Auto':'Autos')}`;if(t.operation==='add')return `${things(t.a)} und ${things(t.b)} kommen zusammen. Wie viele sind es insgesamt?`;if(t.operation==='subtract')return `Von ${things(t.a)} nehmen wir ${t.b} weg. Wie viele bleiben übrig?`;if(t.operation==='multiply')return `${t.a} Körbe mit jeweils ${things(t.b)}. Wie viele sind es insgesamt?`;return `${things(t.a)} werden gleichmäßig auf ${t.b} Körbe verteilt. Wie viele sind in jedem Korb?`;}

 function hint(t){return t.operation==='divide'?'Zähle die Dinge in einem Korb.':t.operation==='subtract'?'Zähle nur die Dinge, die nicht durchgestrichen sind.':'Tippe jedes Ding einmal an und zähle mit.';}
 const api={operations,normalize,task,text,hint};if(typeof module!=='undefined')module.exports=api;if(typeof window!=='undefined')window.MathFun=api;
})();
