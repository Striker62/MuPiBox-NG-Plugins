/* Only the approved host TTS pipeline is used. */
(() => {
  'use strict';
  function create(sdk,options){
    let run=0,active=false,timer=null,point=null;
    function cancelPress(){if(timer!==null)clearTimeout(timer);timer=null;point=null;}
    function stop(){cancelPress();++run;const playing=active;active=false;options.speaking?.(false);return playing?Promise.resolve().then(()=>sdk.tts?.stop?.()).catch(()=>{}):Promise.resolve();}
    async function read(){
      cancelPress();const item=options.item();if(!item)return;
      const token=++run,previous=active;active=true;
      try{
        if(!sdk.tts?.status||!sdk.tts?.speak)throw Error('Vorlesen ist auf dieser Box nicht verfügbar.');
        if(previous)await sdk.tts.stop();
        const status=await sdk.tts.status();if(token!==run)return;
        if(!status.available)throw Error('Bitte TTS und das Audio-Recht für die App in der MuPiBox-Verwaltung freigeben.');
        options.speaking?.(true);await sdk.tts.speak(options.text(item),{waitForCompletion:true});
      }catch(error){if(token===run)options.error?.('Vorlesen: '+error.message);}
      finally{if(token===run){active=false;options.speaking?.(false);}}
    }
    function bind(element){
      element.setAttribute('tabindex','0');element.setAttribute('role','button');element.setAttribute('aria-label','Restzeit vorlesen: lange drücken');
      element.addEventListener('pointerdown',event=>{cancelPress();if(event.isPrimary===false||event.button>0)return;point={x:event.clientX,y:event.clientY};timer=setTimeout(()=>{timer=null;point=null;void read();},650);});
      element.addEventListener('pointermove',event=>{if(point&&Math.hypot(event.clientX-point.x,event.clientY-point.y)>12)cancelPress();});
      for(const name of ['pointerup','pointercancel','pointerleave','lostpointercapture'])element.addEventListener(name,cancelPress);
      element.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();void read();}});
    }
    return {bind,read,stop};
  }
  if(typeof module!=='undefined')module.exports={create};
  if(typeof window!=='undefined')window.CountdownSpeech={create};
})();
