/* Shared, data-only configuration and exact SDK command mapping. */
(() => {
 'use strict';
 const positions=['Oben links','Oben Mitte','Oben rechts','Unten links','Unten rechts'];
 const actions={previous:'Vorheriger Titel',play_pause:'Play / Pause',next:'Nächster Titel',volume_down:'Leiser',volume_up:'Lauter',stop:'Stopp',none:'Ohne Funktion'};
 const shapes={round:'Rund',rounded:'Abgerundet',square:'Eckig'};
 const colors=['#19aa83','#f2ca19','#ed233d','#139cdc','#eeeeea'];
 const initial=['previous','play_pause','next','volume_down','volume_up'];
 function album(v){
  const hex=value=>typeof value==='string'&&/^[a-f0-9]{32}$/i.test(value);
  if(!v||!hex(v.folderId)||!hex(v.trackId)||!hex(v.revision)||v.index!==0||typeof v.folderTitle!=='string'||v.folderTitle.length>500||typeof v.trackTitle!=='string'||v.trackTitle.length>500)
   throw Error('Das Album ist nicht sicher verknüpfbar. Bitte die Bibliothek neu indizieren und das Album erneut auswählen.');
  return {folderId:v.folderId,folderTitle:v.folderTitle.slice(0,200),index:0,trackTitle:v.trackTitle.slice(0,200),trackId:v.trackId,revision:v.revision};
 }
 const actionFor=(config,index)=>Number(index)===5?(config.favoriteEnabled?'favorite':'none'):config['action_'+index];
 const color=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
 function defaults(){
  const result={symbols:false,background:'#191b1d',favoriteEnabled:false,favoriteAlbum:null,color_5:'#a16ae8',shape_5:'round'};
  positions.forEach((_,i)=>Object.assign(result,{['color_'+i]:colors[i],['shape_'+i]:'round',['action_'+i]:initial[i]}));
  return result;
 }
 function normalize(value){
  const result=defaults();
  if(!value||typeof value!=='object'||Array.isArray(value))return result;
  if(typeof value.symbols==='boolean')result.symbols=value.symbols;
  if(color(value.background))result.background=value.background;
  if(typeof value.favoriteEnabled==='boolean')result.favoriteEnabled=value.favoriteEnabled;
  if(color(value.color_5))result.color_5=value.color_5;
  if(Object.hasOwn(shapes,value.shape_5))result.shape_5=value.shape_5;
  const saved=value.favoriteFolder?{folderId:value.favoriteFolder,folderTitle:value.favoriteTitle,index:0,trackTitle:value.favoriteTrackTitle,trackId:value.favoriteTrack,revision:value.favoriteRevision}:value.favoriteAlbum;
  if(saved){try{result.favoriteAlbum=album(saved)}catch{}}

  positions.forEach((_,i)=>{
   if(color(value['color_'+i]))result['color_'+i]=value['color_'+i];
   if(Object.hasOwn(shapes,value['shape_'+i]))result['shape_'+i]=value['shape_'+i];
   if(Object.hasOwn(actions,value['action_'+i]))result['action_'+i]=value['action_'+i];
  });
  return result;
 }
 function encode(value){
  const {favoriteAlbum,...stored}=normalize(value);
  return {...stored,favoriteFolder:favoriteAlbum?.folderId||'',favoriteTitle:favoriteAlbum?.folderTitle||'',favoriteTrackTitle:favoriteAlbum?.trackTitle||'',favoriteTrack:favoriteAlbum?.trackId||'',favoriteRevision:favoriteAlbum?.revision||''};
 }
 function contrast(hex){
  const channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722>.4?'#15201e':'#ffffff';
 }
 async function execute(sdk,action,config={},isCurrent=()=>true){
  if(action!=='favorite'&&!Object.hasOwn(actions,action))throw Error('Unbekannte Tastenfunktion.');
  if(action==='none')return false;
  if(!sdk?.isHosted)throw Error('Vorschau: Player-Steuerung funktioniert auf der MuPiBox.');
  if(action==='favorite'){
   if(!config.favoriteEnabled) return false;
   if(!config.favoriteAlbum)throw Error('Bitte zuerst in der App-Verwaltung ein Favoriten-Album auswählen.');
   const selected=album(config.favoriteAlbum);
   if(!sdk.library||!sdk.capabilities||!await sdk.supports('library.play')||(await sdk.capabilities()).libraryTrackReferences!==true)
    throw Error('Album-Wiedergabe benötigt eine aktuelle MuPiBox und die Freigabe „media-library-control“.');
   if(!isCurrent())return false;
   try{await sdk.library.play(selected.folderId,0,{track_id:selected.trackId,revision:selected.revision});}
   catch(error){
    if(typeof error.message==='string'&&/playback unavailable/i.test(error.message))
     throw Error('Bitte das ausgewählte Audio-Ausgabegerät und dessen Verbindung prüfen. Boxmeldung: '+error.message.trim().slice(0,600));
    if(error.status===409||error.status===404){
     const detail=typeof error.message==='string'&&error.message.trim()?error.message.trim().slice(0,600):'Keine nähere Fehlermeldung von der Box.';
     throw Error('Albumstart von der Box abgewiesen (HTTP '+error.status+'): '+detail);
    }
    throw error;
   }
   return true;
  }
  const method=action==='stop' ?'playback.control':'playback.transport';
  if(!await sdk.supports(method))throw Error('Player-Steuerung nicht verfügbar. Bitte App-Recht „playback-control“ freigeben und die Box-Version prüfen.');
  if(action==='stop')await sdk.playback.control('stop');
  else await sdk.playback.transport(action);
  return true;
 }
 const api={positions,actions,shapes,defaults,normalize,contrast,execute,album,actionFor,encode};
 if(typeof module!=='undefined')module.exports=api;
 if(typeof window!=='undefined')window.FiveButtons=api;
})();
