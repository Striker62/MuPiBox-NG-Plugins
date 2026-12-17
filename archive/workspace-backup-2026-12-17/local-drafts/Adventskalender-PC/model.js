(() => {
 'use strict';
 const days=Array.from({length:24},(_,i)=>i+1);
 function available(year,now=new Date()){return now.getFullYear()<year?0:now.getFullYear()>year?24:now.getMonth()<11?0:Math.min(24,now.getDate());}
 function order(year,mixed){const values=[...days];if(!mixed)return values;let seed=year>>>0;for(let i=23;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[values[i],values[j]]=[values[j],values[i]];}return values;}
 function index(files){const grouped=new Map();for(const file of files||[]){if(!Number.isInteger(file.day)||file.day<1||file.day>24)continue;if(!grouped.has(file.day))grouped.set(file.day,[]);grouped.get(file.day).push(file);}const result=new Map(),duplicates=[];for(const [day,items] of grouped){if(items.length===1)result.set(day,items[0]);else duplicates.push(day);}return {files:result,duplicates};}
 function cleanTitle(text){return String(text||'').replace(/^\d{1,3}[ ._-]+/,'').replace(/\.(jpe?g|png|webp|gif|mp3|m4a|ogg|wav|flac)$/i,'').replace(/_/g,' ').trim();}
 const ordinals=['Erster','Zweiter','Dritter','Vierter','Fünfter','Sechster','Siebter','Achter','Neunter','Zehnter','Elfter','Zwölfter','Dreizehnter','Vierzehnter','Fünfzehnter','Sechzehnter','Siebzehnter','Achtzehnter','Neunzehnter','Zwanzigster','Einundzwanzigster','Zweiundzwanzigster','Dreiundzwanzigster','Vierundzwanzigster'];
 function announcement(day,title){return ordinals[day-1]+' Dezember.'+(title?' '+cleanTitle(title).replace(/[.!?]+$/,'')+'.':'');}
 function resume(progress,track,duration){const value=progress?.[String(track?.day)];return value&&value.key===track?.key&&Number.isFinite(value.time)&&value.time>0&&value.time<duration-2?value.time:0;}
 function resetDoors(state){return {...state,opened:(state.opened||[]).filter(key=>!key.startsWith(state.year+'-'))};}
 const api={resetDoors,available,order,index,announcement,resume,days};if(typeof module!=='undefined')module.exports=api;else window.AdventModel=api;
})();
