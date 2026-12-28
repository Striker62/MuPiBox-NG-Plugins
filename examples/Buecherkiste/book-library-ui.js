(() => {
 'use strict';
 function create(options) {
  const {sdk,beforePlayback}=options,core=window.BookLibrary.create(sdk);
  const $=id=>document.getElementById(id);
  let currentLink=null,readingVersion=0,playBusy=false,paused=false,readerKey='';
  const pageAudio=window.BookPageAudio.create({play:link=>core.play(link),stop:()=>core.stop(),cancel:()=>core.cancel(),
   change:()=>options.onReaderChange?.(),error:error=>{$('linked-audio-status').textContent=error.message;$('linked-audio').hidden=false}});
  if(options.onReaderChange){$('linked-audio-play').hidden=true;$('linked-audio-stop').hidden=true}
  async function refresh() {
   const run=++readingVersion,context=options.getCurrent();currentLink=null;
   const key=context?context.id+'|'+context.path:'';
   if(key!==readerKey){readerKey=key;pageAudio.setPage(key,null)}
   $('linked-audio').hidden=true;
   if(!context||paused)return;
   try {
    const value=await core.load(context.id,options.getAdminLinks?.(context.id));
    if(run!==readingVersion||paused)return;
    currentLink=core.resolve(value,context.path);
    pageAudio.setPage(key,currentLink);
    $('linked-audio').hidden=Boolean(options.onReaderChange)||!currentLink;
    $('linked-audio-label').textContent=currentLink?.index===null?'Hörspiel':'Hörspiel ab Titel '+((currentLink?.index??0)+1);
   }catch(error){console.warn('Hörspiel-Zuordnung nicht lesbar:',error)}
  }
  $('linked-audio-play').onclick=async()=>{
   if(playBusy||!currentLink)return;
   playBusy=true;const link=currentLink,request=readingVersion;$('linked-audio-play').disabled=true;
   try {await beforePlayback();if(request!==readingVersion||paused)return;const result=await core.play(link);if(result&&request===readingVersion)$('linked-audio-status').textContent=''}
   catch(error){if(request===readingVersion)$('linked-audio-status').textContent=error.message}
   finally{playBusy=false;$('linked-audio-play').disabled=false}
  };
  $('linked-audio-stop').onclick=async()=>{
   ++readingVersion;
   try{await core.stop();$('linked-audio-status').textContent=''}
   catch(error){$('linked-audio-status').textContent=error.message}
  };
  async function selectMode(mode){
   const request=readingVersion;
   await beforePlayback();
   if(request!==readingVersion||paused)return;
   return pageAudio.select(mode==='continuous'?'on-turn':mode);
  }
  function cancel() {++readingVersion;core.cancel();void pageAudio.reset();readerKey='';pageAudio.setPage('',null);currentLink=null;$('linked-audio').hidden=true}
  sdk?.on?.('lifecycle.pause',()=>{paused=true;cancel()});
  sdk?.on?.('lifecycle.resume',()=>{paused=false;void refresh()});
  window.addEventListener('pagehide',cancel);
  return {refresh,cancel,selectMode,get readerState(){return pageAudio.state},interrupt:()=>{++readingVersion;core.cancel();void pageAudio.reset()}};
 }
 window.BookLibraryUI={create};
})();
