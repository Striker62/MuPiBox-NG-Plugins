/* Advent calendar uses packaged images/GIFs, scoped shared images and approved TTS only. */
(() => {
  'use strict';
  const calendarYear=item=>Number(new Intl.DateTimeFormat('en',{timeZone:item.zone,year:'numeric'}).format(new Date(item.target)));
  function order(item){
    const days=Array.from({length:24},(_,i)=>i+1);if(!item.adventShuffle)return days;
    let seed=2166136261;for(const character of item.id+':'+calendarYear(item))seed=Math.imul(seed^character.charCodeAt(0),16777619)>>>0;
    for(let i=23;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[days[i],days[j]]=[days[j],days[i]];}
    if(days.every((day,i)=>day===i+1))days.reverse();return days;
  }
  function available(item,now=Date.now()){
    if(item.adventTest===true)return 24;
    const parts=new Intl.DateTimeFormat('en',{timeZone:item.zone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date(now));
    const n=type=>Number(parts.find(p=>p.type===type).value),year=calendarYear(item);
    return n('year')<year?0:n('year')>year?24:n('month')<12?0:Math.min(24,n('day'));
  }
  const words=['eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn','zwanzig','einundzwanzig','zweiundzwanzig','dreiundzwanzig','vierundzwanzig'];
  const numberText=day=>'Türchen Nummer '+words[day-1]+'.';
  const dates=['Erster','Zweiter','Dritter','Vierter','Fünfter','Sechster','Siebter','Achter','Neunter','Zehnter','Elfter','Zwölfter','Dreizehnter','Vierzehnter','Fünfzehnter','Sechzehnter','Siebzehnter','Achtzehnter','Neunzehnter','Zwanzigster','Einundzwanzigster','Zweiundzwanzigster','Dreiundzwanzigster','Vierundzwanzigster'];
  function doorText(item,day,model){
    const path=item.adventImages?.[day-1];
    const title=path?(model.imageTitle(path)||item.adventImageTitles?.[day-1]||''):(model.adventPictures.find(p=>p.id===item.adventDoors[day-1])?.label.split(' · ')[1]||model.eventGifs.find(gif=>gif.id===item.adventDoors[day-1])?.label.split(' · ')[0]||'');
    return dates[day-1]+' Dezember.'+(title?' '+title.replace(/[.!?]+$/,'')+'.':'');
  }
  function create(sdk,model,speech,doc=document){
    const $=id=>doc.getElementById(id);let item=null,run=0,url='',surpriseURL='',openRun=0,records=[],opened=new Set(),selected=1,paused=false,press=null,hold=null,held=false,ready=false,writes=Promise.resolve();
    const previews=new Map();
    const voice=speech.create(sdk,{item:()=>item&&!paused?selected:null,text:numberText,error:text=>$('advent-status').textContent=text});
    const storyVoice=speech.create(sdk,{item:()=>item&&!paused?{calendar:item,day:selected}:null,text:value=>doorText(value.calendar,value.day,model),error:text=>$('advent-status').textContent=text});
    function cancel(){if(hold!==null)clearTimeout(hold);hold=null;press=null;}
    function close(){ ++openRun;if(surpriseURL)URL.revokeObjectURL(surpriseURL);surpriseURL='';const wasOpen=!$('advent-surprise').hidden;$('advent-surprise').hidden=true;$('advent-loading').hidden=true;$('advent-gif').onload=null;$('advent-gif').onerror=null;$('advent-gif').hidden=true;$('advent-gif').removeAttribute('src');$('advent-doors').inert=false;void voice.stop();void storyVoice.stop();if(wasOpen)Array.from($('advent-doors').children).find(button=>Number(button.dataset.day)===selected)?.focus(); }
    function pause(){paused=true;$('advent-snow').hidden=true;cancel();close();}
    function hide(){++run;pause();item=null;if(url)URL.revokeObjectURL(url);url='';for(const preview of previews.values())if(preview.url)URL.revokeObjectURL(preview.url);previews.clear();$('advent').hidden=true;$('advent-background').removeAttribute('src');}
    function previewDoor(button,day){
      if(previews.has(day))return;
      const current=item,token=run,image=doc.createElement('img'),preview={url:'',image};previews.set(day,preview);
      image.alt='';image.draggable=false;image.hidden=true;button.append(image);
      const active=()=>token===run&&item===current&&previews.get(day)===preview;
      let fallback=false;
      image.onload=()=>{if(active()){image.hidden=false;button.classList.toggle('has-preview',true);}};
      image.onerror=()=>{if(!active())return;if(!fallback){fallback=true;image.src=model.adventAsset(current.adventDoors[day-1]);}else{image.hidden=true;button.classList.toggle('has-preview',false);}};
      const path=current.adventImages?.[day-1];
      if(!path){fallback=true;image.src=model.adventAsset(current.adventDoors[day-1]);return;}
      void (async()=>{try{const blob=await sdk.shared.read(path);if(!active())return;if(!(blob instanceof Blob)||blob.size<1||blob.size>2*1024*1024)throw Error('Bild');if(model.imageMime(path)==='image/gif')model.validateGif(new Uint8Array(await blob.arrayBuffer()));if(!active())return;preview.url=URL.createObjectURL(new Blob([blob],{type:model.imageMime(path)}));image.src=preview.url;}catch{if(active()){fallback=true;image.src=model.adventAsset(current.adventDoors[day-1]);}}})();
    }
    function paint(){if(!item)return;const count=available(item);for(const button of $('advent-doors').children){const day=Number(button.dataset.day);button.classList.toggle('locked',day>count);button.classList.toggle('opened',opened.has(day));button.setAttribute('aria-label','Türchen '+day+(day>count?', noch geschlossen':opened.has(day)?', bereits geöffnet, Bild ansehen':', öffnen')+'. Lange drücken zum Vorlesen.');if(opened.has(day)&&day<=count)previewDoor(button,day);}}
    async function open(day){
      if(!item||paused||!ready)return;
      if(day>available(item)){$('advent-status').textContent='Dieses Türchen öffnet sich am '+day+'. Dezember.';return;}
      const current=item,token=run,opening=++openRun;selected=day;$('advent-status').textContent='';$('advent-surprise').hidden=false;$('advent-doors').inert=true;$('advent-close').focus();$('advent-surprise-title').textContent='★ '+day+' ★';
      const gif=$('advent-gif'),loading=$('advent-loading');gif.onload=null;gif.onerror=null;gif.hidden=true;gif.removeAttribute('src');loading.textContent='Bild wird geladen …';loading.hidden=false;
      let spoken=false;const active=()=>token===run&&opening===openRun;
      function display(source,fallback=false){
        if(!active())return;
        gif.onload=()=>{if(active()){gif.hidden=false;loading.hidden=true;if(!spoken){spoken=true;void (async()=>{await voice.stop();if(active())await storyVoice.read();})();}}};
        gif.onerror=()=>{if(!active())return;if(!fallback){$('advent-status').textContent='Eigenes Türchenbild nicht verfügbar; das eingebaute Bild wird gezeigt.';display(model.adventAsset(current.adventDoors[day-1]),true);}else{loading.textContent='Das Bild konnte nicht geladen werden.';}};
        gif.src=source;
      }
      const path=current.adventImages?.[day-1];
      if(path){
        try{const blob=await sdk.shared.read(path);if(!active())return;if(!(blob instanceof Blob)||blob.size<1||blob.size>2*1024*1024)throw Error('Bild');if(model.imageMime(path)==='image/gif')model.validateGif(new Uint8Array(await blob.arrayBuffer()));if(!active())return;if(surpriseURL)URL.revokeObjectURL(surpriseURL);surpriseURL=URL.createObjectURL(new Blob([blob],{type:model.imageMime(path)}));display(surpriseURL);}
        catch{if(!active())return;$('advent-status').textContent='Eigenes Türchenbild nicht verfügbar; das eingebaute Bild wird gezeigt.';display(model.adventAsset(current.adventDoors[day-1]),true);}
      }else display(model.adventAsset(current.adventDoors[day-1]),true);
      opened.add(day);paint();
      if(current.adventTest)return;
      const year=calendarYear(current);records=records.filter(r=>r.id!==current.id);records.push({id:current.id,year,reset:current.adventResetToken||'',days:[...opened].sort((a,b)=>a-b)});records=records.slice(-12);
      const saved=records.map(record=>({...record,days:[...record.days]}));writes=writes.catch(()=>{}).then(()=>sdk.storage.set('advent-opened',saved));
      try{await writes;}catch{if(token===run)$('advent-status').textContent='Geöffnet; der Merkstand konnte nicht gespeichert werden.';}
    }
    async function show(value){
      hide();item=value;paused=false;ready=false;const token=run;$('advent').hidden=false;$('advent-test-badge').hidden=!item.adventTest;$('advent-status').textContent='';$('advent-doors').replaceChildren();
      const snow=$('advent-snow');snow.replaceChildren();snow.hidden=item.adventSnow===false;
      if(!snow.hidden)for(let i=0;i<64;i++){const flake=doc.createElement('i');flake.style.left=(i*37%100)+'%';flake.style.width=flake.style.height=(3+i%6)+'px';flake.style.opacity=String(.4+(i%5)*.1);flake.style.animationDuration=(13+i%11)+'s';flake.style.animationDelay=-(i*3%23)+'s';snow.append(flake);}
      let backgroundFallback=!value.image;
      const background=$('advent-background');background.hidden=true;background.style.objectFit=item.imageFit||'contain';background.onload=()=>{if(token===run)background.hidden=false;};background.onerror=()=>{if(token===run){if(!backgroundFallback){backgroundFallback=true;$('advent-status').textContent='Eigenes Bild nicht verfügbar; das Muppi-Motiv wird verwendet.';background.src='assets/advent-background.jpg';}else $('advent-status').textContent='Das Hintergrundbild konnte nicht geladen werden.';}};
      if(!value.image)background.src='assets/advent-background.jpg';
      for(const day of order(item)){
        const button=doc.createElement('button');button.type='button';button.disabled=true;button.dataset.day=String(day);button.textContent=String(day);
        button.addEventListener('pointerdown',e=>{cancel();held=false;if(e.isPrimary===false||e.button>0)return;press={x:e.clientX,y:e.clientY};hold=setTimeout(()=>{hold=null;press=null;held=true;selected=day;void voice.read();},650);});
        button.addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12){held=true;cancel();}});
        for(const name of ['pointerup','pointercancel','pointerleave','lostpointercapture'])button.addEventListener(name,cancel);
        for(const name of ['contextmenu','selectstart','dragstart'])button.addEventListener(name,e=>e.preventDefault());
        button.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();selected=day;void voice.read();}else if(e.key==='Enter'){e.preventDefault();void open(day);}});
        button.onclick=()=>{if(held){held=false;return;}void open(day);};$('advent-doors').append(button);
      }
      opened=new Set();paint();
      try{await writes.catch(()=>{});const data=await sdk.storage.get('advent-opened');if(token!==run)return;records=Array.isArray(data)?data.filter(r=>r&&typeof r.id==='string'&&r.id.length<=64&&Number.isInteger(r.year)&&Array.isArray(r.days)&&r.days.length<=24).slice(-12):[];const record=records.find(r=>r.id===item.id&&r.year===calendarYear(item));const reset=item.adventResetToken||'';opened=new Set((record?.days||[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=24));
        if(reset&&record?.reset!==reset){
          opened=new Set();records=records.filter(r=>r.id!==item.id);records.push({id:item.id,year:calendarYear(item),days:[],reset});records=records.slice(-12);
          const saved=records.map(r=>({...r,days:[...r.days]}));writes=writes.catch(()=>{}).then(()=>sdk.storage.set('advent-opened',saved));await writes;if(token!==run)return;
        }paint();}catch{if(token===run)$('advent-status').textContent='Geöffnete Türchen können gerade nicht geladen werden.';}
      if(token!==run)return;ready=true;for(const button of $('advent-doors').children)button.disabled=false;
      if(value.image){try{const blob=await sdk.shared.read(value.image);if(token!==run)return;if(!(blob instanceof Blob)||blob.size<1||blob.size>2*1024*1024)throw Error('Bild');if(model.imageMime(value.image)==='image/gif')model.validateGif(new Uint8Array(await blob.arrayBuffer()));if(token!==run)return;url=URL.createObjectURL(new Blob([blob],{type:model.imageMime(value.image)}));background.src=url;}catch{if(token===run){backgroundFallback=true;$('advent-status').textContent='Eigenes Bild nicht verfügbar; das Muppi-Motiv wird verwendet.';background.src='assets/advent-background.jpg';}}}
    }
    $('advent-close').onclick=close;
    $('advent-surprise').addEventListener('keydown',event=>{if(event.key==='Tab'){event.preventDefault();$('advent-close').focus();}});
    return {show,hide,pause,tick:paint,close,cancelPress:()=>{held=true;cancel();void voice.stop();}};
  }
  const api={available,numberText,doorText,order,create};if(typeof module!=='undefined')module.exports=api;if(typeof window!=='undefined')window.CountdownAdvent=api;
})();
