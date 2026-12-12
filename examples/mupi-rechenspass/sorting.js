/* One attribute at a time: color, shape, size or quantity. Original art, MIT. */
(()=>{'use strict';
 const palettes={red:'#e75e50',blue:'#3d92d0',yellow:'#e9b535'},names={red:'Rot',blue:'Blau',yellow:'Gelb',circle:'Kreis',triangle:'Dreieck',square:'Viereck',small:'Klein',medium:'Mittel',large:'Groß',one:'Ein Punkt',two:'Zwei Punkte',three:'Drei Punkte'};
 const words=['','ein','zwei','drei'];
 function task(operation,settings={},rng=Math.random){
  const advanced=settings.sortLevel==='3';const keys=operation==='colors'?['red','blue','yellow']:operation==='shapes'?['circle','triangle','square']:operation==='sizes'?(advanced?['small','medium','large']:['small','large']):operation==='quantities'?['one','two','three']:null;
  if(!keys)throw Error('Unbekannter Lernbereich.');const chosen=keys.slice(0,advanced?3:2),theme=settings.theme==='toys'?'toys':'fruit';
  const targets=chosen.map(key=>({key,label:names[key]}));let items=[];for(const key of chosen)for(let i=0;i<2;i++)items.push({key,theme});
  for(let i=items.length-1;i>0;i--){const j=Math.min(i,Math.floor(Math.max(0,Math.min(.999999999,rng()))*(i+1)));[items[i],items[j]]=[items[j],items[i]];}
  return {operation,targets,items,a:items.length,b:targets.length,theme};
 }
 function assignment(t){const places=Array(t.items.length).fill(-1);return {move(piece,to){if(!Number.isInteger(piece)||piece<0||piece>=places.length||!Number.isInteger(to)||to< -1||to>=t.targets.length)return false;if(to>=0&&t.items[piece].key!==t.targets[to].key)return false;places[piece]=to;return true;},snapshot(){const counts=Array(t.targets.length).fill(0);for(const n of places)if(n>=0)counts[n]++;const remaining=places.filter(n=>n<0).length;return {places:[...places],counts,remaining,ready:remaining===0};}};}
 function text(t){return {colors:'Sortiere die Autos nach ihrer Farbe. Lege jedes Auto zu der passenden Farbe.',shapes:'Sortiere die Formen. Lege jeden Kreis und jedes Dreieck'+(t.targets.length===3?' und jedes Viereck':'')+' zu der gleichen Form.',sizes:'Sortiere die Äpfel nach ihrer Größe. Lege kleine Äpfel zu klein und große Äpfel zu groß.'+(t.targets.length===3?' Die mittleren Äpfel gehören in die Mitte.':''),quantities:'Zähle die Dinge auf jedem Kärtchen. Lege das Kärtchen zu gleich vielen Punkten.'}[t.operation];}
 function hint(t){return {colors:'Schau auf die Farbe des Autos und die Farbe am Feld.',shapes:'Welche Form sieht genauso aus? Größe und Farbe sind gleich.',sizes:'Vergleiche die Äpfel. Welcher ist klein, welcher ist groß?',quantities:'Zähle zuerst die Dinge auf dem Kärtchen und dann die Punkte am Feld.'}[t.operation];}
 function label(t,index){const item=t.items[index],key=item.key;if(t.operation==='colors')return {red:'Rotes Auto',blue:'Blaues Auto',yellow:'Gelbes Auto'}[key];if(t.operation==='sizes')return {small:'Kleiner Apfel',medium:'Mittlerer Apfel',large:'Großer Apfel'}[key];if(t.operation==='quantities'){const n={one:1,two:2,three:3}[key];return words[n]+' '+(item.theme==='toys'?(n===1?'Auto':'Autos'):(n===1?'Apfel':'Äpfel'));}return names[key];}
 function visual(t,key,art,target=false){
  if(t.operation==='colors')return target?'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="'+palettes[key]+'"/></svg>':art.svg('toys').replaceAll('#55a8ce',palettes[key]);
  if(t.operation==='shapes'){const shape={circle:'<circle cx="32" cy="32" r="24"/>',triangle:'<path d="M32 6 59 56H5Z"/>',square:'<rect x="8" y="8" width="48" height="48" rx="3"/>'}[key];return '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#378b75">'+shape+'</g></svg>';}
  if(t.operation==='sizes'){const scale={small:.45,medium:.7,large:1}[key],shift=(64-64*scale)/2;return '<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="translate('+shift+' '+shift+') scale('+scale+')">'+art.svg('fruit').replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')+'</g></svg>';}
  const n={one:1,two:2,three:3}[key];if(target){const positions=n===1?[[32,32]]:n===2?[[20,32],[44,32]]:[[15,32],[32,32],[49,32]];return '<svg viewBox="0 0 64 64" aria-hidden="true">'+positions.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="6" fill="#234957"/>').join('')+'</svg>';}
  const symbol=art.svg(t.theme).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');const positions=n===1?[[8,8,48]]:n===2?[[0,16,32],[32,16,32]]:[[16,0,32],[0,32,32],[32,32,32]];return '<svg viewBox="0 0 64 64" aria-hidden="true">'+positions.map(([x,y,size])=>'<g transform="translate('+x+' '+y+') scale('+size/64+')">'+symbol+'</g>').join('')+'</svg>';
 }
 const api={task,assignment,text,hint,label,visual};if(typeof module!=='undefined')module.exports=api;if(typeof window!=='undefined')window.MathSorting=api;
})();
