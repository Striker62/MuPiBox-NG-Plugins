(() => {
 'use strict';
 const $=id=>document.getElementById(id),M=window.AdventModel,audio=$('audio');
 let library=null,images=new Map(),tracks=new Map(),state=null,selected=0,generation=0,mediaGeneration=-1,saveChain=Promise.resolve(),press=null,hold=null,held=false,lastSave=0,cancelSpeech=()=>{};
 const active=token=>token===generation&&$('surprise').open;
 function note(text){$('status').textContent=text;}
 function error(text){$('save-error').textContent=text;$('save-error').hidden=!text;}
 function defaults(value){const input=value||{};return {year:Number.isInteger(input.year)?input.year:new Date().getFullYear(),testMode:input.testMode===true,shuffle:input.shuffle===true,snow:input.snow!==false,speech:input.speech!==false,background:typeof input.background==='string'?input.background:'',opened:Array.isArray(input.opened)?input.opened.filter(x=>typeof x==='string'):[],progress:input.progress&&typeof input.progress==='object'?input.progress:{}};}
 async function request(path,options){const response=await fetch(path,options);if(!response.ok)throw Error(await response.text()||'Anfrage fehlgeschlagen');return response.json();}
 function save(){if(!state||!library)return Promise.resolve();const snapshot=JSON.stringify(state);saveChain=saveChain.catch(()=>{}).then(()=>request('/api/state',{method:'POST',headers:{'Content-Type':'application/json','X-Calendar-Token':library.token},body:snapshot})).then(()=>error('')).catch(e=>error('Speichern fehlgeschlagen: '+e.message));return saveChain;}
 function remember(){const track=tracks.get(selected);if(track&&mediaGeneration===generation&&audio.readyState>=1&&audio.getAttribute('src')===track.url&&Number.isFinite(audio.currentTime))state.progress[String(selected)]={key:track.key,time:audio.ended?0:Math.floor(audio.currentTime)};}
 function count(){return state.testMode?24:M.available(state.year);}
 function openedKey(day){return state.year+'-'+String(day).padStart(2,'0');}
 function title(day){return tracks.get(day)?.title||images.get(day)?.title||'Eine kleine Überraschung';}
 function render(){
  $('doors').replaceChildren();$('test-badge').hidden=!state.testMode;
  for(const day of M.order(state.year,state.shuffle)){
   const button=document.createElement('button'),wasOpened=state.opened.includes(openedKey(day));button.type='button';button.textContent=String(day);button.className=(day>count()?'locked':'')+(wasOpened?' opened':'');button.setAttribute('aria-label',day+'. Dezember'+(day>count()?', noch geschlossen':wasOpened?', bereits geöffnet, Bild ansehen':', Türchen öffnen'));
   const image=wasOpened&&day<=count()?images.get(day):null;
   if(image){const preview=document.createElement('img');preview.alt='';preview.draggable=false;preview.hidden=true;preview.onload=()=>{preview.hidden=false;button.classList.add('has-preview');};preview.onerror=()=>{preview.hidden=true;button.classList.remove('has-preview');};button.append(preview);preview.src=image.url;}
   button.onclick=()=>{if(held){held=false;return;}void open(day);};
   button.addEventListener('pointerdown',e=>{clearTimeout(hold);held=false;if(e.button>0||e.isPrimary===false)return;press={x:e.clientX,y:e.clientY};hold=setTimeout(()=>{held=true;press=null;void say(M.announcement(day,''));},650);});
   button.addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12){clearTimeout(hold);press=null;held=true;}});
   for(const event of ['pointerup','pointerleave','pointercancel'])button.addEventListener(event,()=>{clearTimeout(hold);press=null;});
   button.addEventListener('contextmenu',e=>e.preventDefault());$('doors').append(button);
  }
  const validBackground=library.backgrounds.some(bg=>bg.url===state.background);$('background').src=validBackground?state.background:'assets/weihnachten.jpg';
  const snow=$('snow');snow.replaceChildren();snow.hidden=!state.snow;if(state.snow)for(let i=0;i<64;i++){const flake=document.createElement('i');flake.style.left=(i*37%100)+'%';flake.style.width=flake.style.height=(3+i%6)+'px';flake.style.animationDuration=(13+i%11)+'s';flake.style.animationDelay=-(i*3%23)+'s';snow.append(flake);}
 }
 function say(text){
  cancelSpeech();if(!('speechSynthesis' in window))return Promise.resolve();
  return new Promise(resolve=>{
   let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timeout);cancelSpeech=()=>{};resolve();};
   const speech=new SpeechSynthesisUtterance(text);speech.lang='de-DE';speech.rate=.88;
   const voices=speechSynthesis.getVoices(),voice=voices.find(v=>v.localService&&v.lang.startsWith('de'))||voices.find(v=>v.lang.startsWith('de'));if(voice)speech.voice=voice;
   const timeout=setTimeout(()=>{speechSynthesis.cancel();finish();},18000);speech.onend=finish;speech.onerror=finish;
   cancelSpeech=()=>{speechSynthesis.cancel();finish();};try{speechSynthesis.speak(speech);}catch{finish();}
  });
 }
 async function play(token=generation){
  if(!active(token)||!tracks.has(selected))return;
  try{await audio.play();if(!active(token)){audio.pause();return;}$('track-status').textContent='Die Geschichte läuft.';}
  catch{$('track-status').textContent='Zum Starten auf „Abspielen“ klicken.';$('play').textContent='▶ Abspielen';}
 }
 async function open(day){
  if(day>count()){note('Dieses Türchen öffnet sich am '+day+'. Dezember '+state.year+'.');return;}
  remember();audio.pause();cancelSpeech();const token=++generation;selected=day;
  if(!$('surprise').open)$('surprise').showModal();$('day-label').textContent=day+'. Dezember';$('story-title').textContent=title(day);$('track-status').textContent='';$('picture-status').textContent='Bild wird geladen …';$('picture-status').hidden=false;$('picture').hidden=true;
  $('previous').disabled=day<=1;$('next').disabled=day>=count();const track=tracks.get(day);
  $('play').disabled=$('stop').disabled=$('seek').disabled=!track;$('play').textContent='▶ Abspielen';$('elapsed').textContent=$('duration').textContent='0:00';$('seek').value=0;
  audio.onloadedmetadata=null;audio.removeAttribute('src');audio.load();
  if(track){audio.onloadedmetadata=()=>{if(active(token)){audio.currentTime=M.resume(state.progress,track,audio.duration);mediaGeneration=token;time();}};audio.src=track.url;audio.load();}else $('track-status').textContent='Für dieses Türchen fehlt eine Hörspieldatei.';
  if(!state.testMode&&!state.opened.includes(openedKey(day))){state.opened.push(openedKey(day));await save();}if(!active(token))return;render();
  let started=false;async function ready(){if(!active(token)||started)return;started=true;if(state.speech){$('track-status').textContent='Datum und Titel werden vorgelesen …';await say(M.announcement(day,title(day)));}if(active(token)){if(track)await play(token);else $('track-status').textContent='Für dieses Türchen fehlt eine Hörspieldatei.';}}
  const image=images.get(day),picture=$('picture');picture.onload=()=>{if(active(token)){picture.hidden=false;$('picture-status').hidden=true;void ready();}};
  picture.onerror=()=>{if(active(token)){$('picture-status').textContent='Für dieses Türchen ist kein Bild verfügbar.';void ready();}};
  if(image)picture.src=image.url;else{$('picture-status').textContent='Für dieses Türchen ist kein Bild zugeordnet.';void ready();}
 }
 function close(){remember();++generation;cancelSpeech();audio.pause();void save();$('picture').onload=null;$('picture').onerror=null;if($('surprise').open)$('surprise').close();render();}
 function format(value){const total=Math.max(0,Math.floor(Number.isFinite(value)?value:0));return Math.floor(total/60)+':'+String(total%60).padStart(2,'0');}
 function time(){const duration=Number.isFinite(audio.duration)?audio.duration:0;$('elapsed').textContent=format(audio.currentTime);$('duration').textContent=format(duration);$('seek').value=duration?audio.currentTime/duration*100:0;}
 audio.addEventListener('timeupdate',()=>{time();if(Date.now()-lastSave>4000){lastSave=Date.now();remember();void save();}});
 audio.addEventListener('play',()=>{$('play').textContent='Ⅱ Pause';});
 audio.addEventListener('pause',()=>{$('play').textContent=audio.currentTime>0?'▶ Weiterhören':'▶ Abspielen';remember();void save();});
 audio.addEventListener('ended',()=>{const track=tracks.get(selected);if(track)state.progress[String(selected)]={key:track.key,time:0};void save();$('track-status').textContent='Die Geschichte ist zu Ende.';$('play').textContent='↻ Noch einmal hören';});
 audio.addEventListener('error',()=>{if(audio.getAttribute('src'))$('track-status').textContent='Die Hörspieldatei konnte nicht abgespielt werden.';});
 $('play').onclick=()=>{cancelSpeech();if(audio.paused)void play();else audio.pause();};
 $('stop').onclick=()=>{cancelSpeech();audio.pause();audio.currentTime=0;remember();void save();time();$('track-status').textContent='Wiedergabe gestoppt.';};
 $('seek').oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number($('seek').value)/100;remember();};
 $('volume').oninput=()=>{audio.volume=Number($('volume').value);};audio.volume=.7;
 $('read-title').onclick=async()=>{audio.pause();await say(M.announcement(selected,title(selected)));};
 $('previous').onclick=()=>void open(selected-1);$('next').onclick=()=>void open(selected+1);$('close').onclick=close;
 $('surprise').addEventListener('cancel',e=>{e.preventDefault();close();});
 $('settings-open').onclick=()=>{
  cancelSpeech();$('year').value=state.year;$('test').checked=state.testMode;$('shuffle').checked=state.shuffle;$('snow-enabled').checked=state.snow;$('speech').checked=state.speech;
  $('background-choice').replaceChildren();const option=document.createElement('option');option.value='';option.textContent='Muppi-Weihnachtsmotiv';$('background-choice').append(option);for(const bg of library.backgrounds){const option=document.createElement('option');option.value=bg.url;option.textContent=bg.name;$('background-choice').append(option);}$('background-choice').value=state.background;$('settings').showModal();
 };
 $('reset-doors').onclick=async()=>{
  if(!state||!confirm('Alle geöffneten Türchen im Kalenderjahr '+state.year+' schließen? Bilder, Hörspiele und Hörpositionen bleiben erhalten. Bereits freigegebene Tage können erneut geöffnet werden.'))return;
  const controls=Array.from($('settings-form').querySelectorAll('input,select,button')),disabled=controls.map(control=>control.disabled);controls.forEach(control=>control.disabled=true);
  try{await saveChain;const next=M.resetDoors(state);await request('/api/state',{method:'POST',headers:{'Content-Type':'application/json','X-Calendar-Token':library.token},body:JSON.stringify(next)});state=next;render();$('reset-status').textContent='Alle Türchen für '+state.year+' sind wieder geschlossen.';}
  catch(error){$('reset-status').textContent='Zurücksetzen fehlgeschlagen: '+error.message;}
  finally{controls.forEach((control,i)=>control.disabled=disabled[i]);}
 };
 $('settings-close').onclick=()=>{$('settings').close();};
 $('settings-form').onsubmit=async e=>{e.preventDefault();state.year=Number($('year').value);state.testMode=$('test').checked;state.shuffle=$('shuffle').checked;state.snow=$('snow-enabled').checked;state.speech=$('speech').checked;state.background=$('background-choice').value;await save();$('settings').close();render();note('Einstellungen gespeichert.');};
 async function loadLibrary(){library=await request('/api/library');const imageIndex=M.index(library.images),audioIndex=M.index(library.audio);images=imageIndex.files;tracks=audioIndex.files;let text=images.size+' Bilder und '+tracks.size+' Hörspiele zugeordnet.';if(imageIndex.duplicates.length||audioIndex.duplicates.length)text+=' Doppelte Nummern bitte prüfen: '+[...new Set([...imageIndex.duplicates,...audioIndex.duplicates])].join(', ')+'.';$('library-summary').textContent=text;note(text);}
 $('refresh-library').onclick=async()=>{try{await loadLibrary();const choice=$('background-choice'),value=choice.value;while(choice.options.length>1)choice.remove(1);for(const bg of library.backgrounds){const option=document.createElement('option');option.value=bg.url;option.textContent=bg.name;choice.append(option);}choice.value=value;render();}catch(e){note('Dateien konnten nicht geladen werden: '+e.message);}};
 $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{note('Vollbild ist in diesem Browser nicht verfügbar.');}};
 $('quit').onclick=async()=>{if(!confirm('Kalender beenden?'))return;close();await save();try{await request('/api/quit',{method:'POST',headers:{'Content-Type':'application/json','X-Calendar-Token':library.token},body:'{}'});document.body.replaceChildren();const p=document.createElement('p');p.textContent='Der Kalender ist beendet. Dieses Browserfenster kann geschlossen werden.';document.body.append(p);}catch{note('Bitte den Kalender über das Symbol im Windows-Infobereich beenden.');}};
 document.addEventListener('keydown',e=>{if($('surprise').open&&e.target.tagName!=='INPUT'){if(e.key==='ArrowRight'&&selected<count())void open(selected+1);if(e.key==='ArrowLeft'&&selected>1)void open(selected-1);}});
 document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('paused',document.hidden);});
 window.addEventListener('pagehide',()=>{remember();cancelSpeech();if(library&&state)void fetch('/api/state',{method:'POST',headers:{'Content-Type':'application/json','X-Calendar-Token':library.token},body:JSON.stringify(state),keepalive:true});});
 setInterval(()=>{if(state&&!$('surprise').open&&!$('settings').open)render();},60000);
 (async()=>{try{await loadLibrary();state=defaults(await request('/api/state'));render();}catch(e){note('Start fehlgeschlagen: '+e.message);}})();
})();
