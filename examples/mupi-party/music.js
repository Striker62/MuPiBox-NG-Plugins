/* This manager controls only the current app's packaged music voice. */
(()=>{'use strict';
 function create(sdk){let queue=Promise.resolve(),generation=0,asset='',live=false,held=false;
  const enqueue=fn=>(queue=queue.catch(()=>{}).then(fn));
  async function available(method){return sdk.isHosted&&typeof sdk.supports==='function'&&await sdk.supports(method);}
  async function play(run){if(run!==generation)return false;if(!await available('audio.music.play')||!await available('audio.music.stop'))throw Error('Partymusik benötigt eine aktuelle Box und die Audio-Freigabe.');if(run!==generation)return false;const result=await sdk.audio.playMusic(asset,45,{relative:true});if(result===false)throw Error('Die Box konnte die Partymusik nicht starten.');if(run!==generation)return false;live=true;held=false;return true;}
  return {
   start(tune){asset=tune==='march'?'assets/audio/march.wav':'assets/audio/bounce.wav';const run=++generation;return enqueue(()=>play(run));},
   pause(){const run=generation;return enqueue(async()=>{if(run!==generation||!live)return false;if(await available('audio.music.pause')){const result=await sdk.audio.pauseMusic();if(result!==false&&result?.active!==false){held=true;return true;}}await sdk.audio.stopMusic();live=false;held=false;return true;});},
   resume(){const run=generation;return enqueue(async()=>{if(run!==generation)return false;if(held&&await available('audio.music.resume')){const result=await sdk.audio.resumeMusic();if(result!==false&&result?.active!==false){held=false;live=true;return true;}}return play(run);});},
   stop(){++generation;live=false;held=false;return enqueue(async()=>{if(await available('audio.music.stop'))await sdk.audio.stopMusic();return true;});}
  };
 }
 const api={create};if(typeof module!=='undefined')module.exports=api;if(typeof window!=='undefined')window.PartyMusic=api;
})();
