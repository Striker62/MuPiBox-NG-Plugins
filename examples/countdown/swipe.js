(() => {
  'use strict';
  function bind(surface,options){
    const pointers=new Set();let start=null,suppressUntil=0;
    const cancel=()=>{start=null;};
    surface.addEventListener('pointerdown',event=>{
      pointers.add(event.pointerId);
      if(pointers.size!==1||event.isPrimary===false){cancel();options.onDrag();return;}
      if(!options.enabled()||event.button>0)return;
      if(event.target?.closest?.('button,input,select,textarea,a')&&!event.target.closest('#advent-doors button'))return;
      start={id:event.pointerId,x:event.clientX,y:event.clientY,time:Date.now()};
    },true);
    surface.addEventListener('pointermove',event=>{
      if(!start||event.pointerId!==start.id)return;
      const x=event.clientX-start.x,y=event.clientY-start.y;
      if(Math.hypot(x,y)>12)options.onDrag();
      if(Math.abs(x)>20&&Math.abs(x)>Math.abs(y)*1.4)event.preventDefault();
    },{capture:true,passive:false});
    surface.addEventListener('pointerup',event=>{
      pointers.delete(event.pointerId);const gesture=start;cancel();
      if(!gesture||gesture.id!==event.pointerId||!options.enabled())return;
      const x=event.clientX-gesture.x,y=event.clientY-gesture.y;
      if(Date.now()-gesture.time>1000||Math.abs(x)<60||Math.abs(x)<Math.abs(y)*1.4)return;
      suppressUntil=Date.now()+350;event.preventDefault();options.onDrag();options.onSwipe(x<0?1:-1);
    },true);
    surface.addEventListener('pointercancel',event=>{pointers.delete(event.pointerId);cancel();},true);
    surface.addEventListener('click',event=>{if(Date.now()<suppressUntil){suppressUntil=0;event.preventDefault();event.stopImmediatePropagation();}},true);
    return ()=>{cancel();pointers.clear();suppressUntil=0;};
  }
  if(typeof module!=='undefined')module.exports={bind};if(typeof window!=='undefined')window.CountdownSwipe={bind};
})();
