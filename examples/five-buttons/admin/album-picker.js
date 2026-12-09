/* Read-only selection of one indexed album; no player commands in Admin. */
(() => {
 'use strict';
 function create(sdk){
  const make=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n},dialog=make('dialog');
  dialog.className='album-picker';dialog.setAttribute('aria-label','Favoriten-Album auswählen');
  const title=make('h2','Favoriten-Album auswählen'),row=make('div'),query=make('input'),search=make('button','Suchen'),list=make('section'),next=make('button','Weitere Alben'),status=make('p'),cancel=make('button','Abbrechen');
  query.maxLength=80;query.placeholder='Album oder Hörspielordner suchen';query.setAttribute('aria-label','Album suchen');status.setAttribute('role','status');row.className='album-search';
  for(const button of [search,next,cancel])button.type='button';row.append(query,search);dialog.append(title,row,list,next,status,cancel);document.body.append(dialog);
  let resolve=null,generation=0,busy=false,nextOffset=-1,searchTerm='';
  function lock(value){busy=value;for(const node of dialog.querySelectorAll('button,input'))node.disabled=value;cancel.disabled=false;next.disabled=value||nextOffset<0;}
  function error(e){status.textContent=e.status===403?'Bitte „Admin-Bibliothek lesen“ in den App-Berechtigungen freigeben.':e.status===404?'Dieses Album fehlt oder ist gesperrt. Bitte erneut suchen.':e.message||'Die Alben konnten nicht geladen werden.';}
  function finish(album){++generation;dialog.close();const done=resolve;resolve=null;done?.(album);}
  async function choose(folder){
   if(busy)return;const token=++generation;lock(true);status.textContent='Album wird geprüft …';
   try{
    const result=await sdk.library.tracks(folder.id,0,1);if(token!==generation)return;
    const first=result?.tracks?.find(track=>track.index===0);
    if(!first)throw Error('Das Album enthält keinen verfügbaren ersten Titel. Bitte die Bibliothek neu indizieren.');
    const album=window.FiveButtons.album({folderId:folder.id,folderTitle:folder.title,index:0,trackTitle:first.title,trackId:first.track_id,revision:first.revision});
    finish(album);
   }catch(e){if(token===generation)error(e);}finally{if(token===generation)lock(false);}
  }
  async function load(offset=0){
   if(busy)return;const token=++generation;lock(true);status.textContent='Alben werden geladen …';
   try{
    if(!sdk?.library?.folders||!sdk.library.tracks)throw Error('Die Album-Auswahl benötigt MuPiBox NG 1.0.7-alpha.1 oder neuer.');
    const result=await sdk.library.folders(searchTerm,offset,30);if(token!==generation)return;
    if(!Array.isArray(result?.folders)||!Number.isSafeInteger(result.nextOffset)||result.nextOffset< -1||result.nextOffset>=0&&result.nextOffset<=offset)throw Error('Ungültige Bibliotheksantwort.');
    list.replaceChildren();nextOffset=result.nextOffset;
    for(const folder of result.folders){if(!/^[a-f0-9]{32}$/i.test(folder.id)||typeof folder.title!=='string')continue;const button=make('button',folder.title);button.type='button';button.onclick=()=>choose(folder);list.append(button);}
    status.textContent=list.children.length?'Album antippen. Es wird später von vorne abgespielt.':nextOffset>=0?'Auf dieser Suchseite kein Treffer. Weitere Alben laden.':'Keine Alben gefunden.';
   }catch(e){if(token===generation){list.replaceChildren();error(e);}}finally{if(token===generation)lock(false);}
  }
  search.onclick=()=>{searchTerm=query.value.trim();void load();};next.onclick=()=>load(nextOffset);cancel.onclick=()=>finish(null);
  query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search.click();}};dialog.oncancel=e=>{e.preventDefault();finish(null);};
  return {open(){if(resolve)return Promise.resolve(null);busy=false;dialog.showModal();const result=new Promise(done=>resolve=done);void load();return result;},cancel(){if(resolve)finish(null);}};
 }
 window.AlbumPicker={create};
})();
