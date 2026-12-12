/* Pointer-based drag/drop with tap and keyboard alternative; no native HTML5 drag. */
(()=>{'use strict';
 function create(root,task,model,art,onChange){
  const state=model.distribution(task.a,task.b);let selected=null,disabled=false,drag=null,ghost=null,ignoreClick=false,disposed=false;
  const doc=root.ownerDocument;
  function cancel(){if(ghost)ghost.remove();ghost=null;if(drag&&root.hasPointerCapture?.(drag.id))root.releasePointerCapture(drag.id);drag=null;root.classList.remove('dragging');for(const node of root.querySelectorAll('.drop-hover'))node.classList.remove('drop-hover');}
  function destination(x,y){const node=doc.elementFromPoint(x,y)?.closest('[data-drop]');return node&&root.contains(node)?node:null;}
  function render(){
   const snapshot=state.snapshot();root.replaceChildren();root.classList.add('distribution');
   const targets=[-1,...Array.from({length:task.b},(_,i)=>i)],bins=doc.createElement('div');bins.className='distribution-baskets';bins.style.setProperty('--baskets',String(task.b));
   for(const to of targets){
    const box=doc.createElement('div');box.className=to===-1?'distribution-pool':'distribution-basket';box.dataset.drop=String(to);box.setAttribute('role','group');box.setAttribute('aria-label',to===-1?'Noch zu verteilen':'Korb '+(to+1));
    const target=doc.createElement('button');target.type='button';target.className='basket-target';target.dataset.drop=String(to);target.textContent=to===-1?'Noch zu verteilen':'Korb '+(to+1);target.disabled=disabled;target.setAttribute('aria-label',(to===-1?'Zurück zu den übrigen Dingen':'In Korb '+(to+1)+' legen'));box.append(target);
    const items=doc.createElement('div');items.className='distribution-items';
    snapshot.places.forEach((place,i)=>{if(place!==to)return;const button=doc.createElement('button');button.type='button';button.className='object piece'+(selected===i?' selected':'');button.dataset.piece=String(i);button.disabled=disabled;button.innerHTML=art.svg(task.theme);button.setAttribute('aria-label',(task.theme==='fruit'?'Apfel ':'Auto ')+(i+1)+(to<0?', noch zu verteilen':', in Korb '+(to+1)));button.setAttribute('aria-pressed',String(selected===i));items.append(button);});
    if(!items.children.length){const empty=doc.createElement('span');empty.className='empty-basket';empty.textContent=to<0?'✓':'＋';empty.setAttribute('aria-hidden','true');items.append(empty);}
    box.append(items);if(to<0)root.append(box);else bins.append(box);
   }
   root.append(bins);onChange(snapshot);
  }
  function move(piece,to){if(disposed||disabled)return false;if(!state.move(piece,to))return false;selected=null;render();return true;}
  function click(event){if(disabled||disposed)return;if(ignoreClick&&event.detail>0){ignoreClick=false;return;}const piece=event.target.closest('[data-piece]');if(piece&&root.contains(piece)){const id=Number(piece.dataset.piece);selected=selected===id?null:id;render();return;}const target=event.target.closest('[data-drop]');if(target&&root.contains(target)&&selected!==null)move(selected,Number(target.dataset.drop));}
  function down(event){ignoreClick=false;if(disabled||disposed||event.isPrimary===false||event.button>0)return;const piece=event.target.closest('[data-piece]');if(!piece||!root.contains(piece))return;drag={id:event.pointerId,piece:Number(piece.dataset.piece),x:event.clientX,y:event.clientY,moved:false};try{root.setPointerCapture?.(event.pointerId);}catch{}}
  function motion(event){if(!drag||drag.id!==event.pointerId)return;if(!drag.moved&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6)return;event.preventDefault();if(!drag.moved){drag.moved=true;ghost=doc.createElement('div');ghost.className='drag-ghost';ghost.innerHTML=art.svg(task.theme);doc.body.append(ghost);root.classList.add('dragging');}ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';for(const node of root.querySelectorAll('.drop-hover'))node.classList.remove('drop-hover');destination(event.clientX,event.clientY)?.classList.add('drop-hover');}
  function up(event){if(!drag||drag.id!==event.pointerId)return;const value=drag,target=value.moved?destination(event.clientX,event.clientY):null;cancel();if(value.moved){ignoreClick=true;if(target)move(value.piece,Number(target.dataset.drop));}else{ignoreClick=true;selected=selected===value.piece?null:value.piece;render();}}
  root.addEventListener('click',click);root.addEventListener('pointerdown',down);root.addEventListener('pointermove',motion);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',cancel);root.addEventListener('lostpointercapture',cancel);
  render();return {ready:()=>state.snapshot().ready,setDisabled(value){disabled=value;if(value)cancel();for(const node of root.querySelectorAll('button'))node.disabled=value;},cancel,destroy(){disposed=true;cancel();root.classList.remove('distribution');for(const [name,fn] of [['click',click],['pointerdown',down],['pointermove',motion],['pointerup',up],['pointercancel',cancel],['lostpointercapture',cancel]])root.removeEventListener(name,fn);}};
 }
 const api={create};if(typeof module!=='undefined')module.exports=api;if(typeof window!=='undefined')window.MathDistribute=api;
})();
