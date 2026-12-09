(() => {
 'use strict';
 const paths={previous:['M7 5v14','M19 5v14l-11-7z'],next:['M17 5v14','M5 5v14l11-7z'],play_pause:['M4 5v14l9-7z','M17 6v12','M21 6v12'],volume_down:['M11 5 5 9H2v6h3l6 4z','M16 12h6'],volume_up:['M11 5 5 9H2v6h3l6 4z','M19 8v8','M15 12h8'],stop:['M5 5h14v14H5z'],favorite:['M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'],none:[]};
 function render(board,settings,activate){
  const config=window.FiveButtons.normalize(settings);board.replaceChildren();
  board.style.setProperty('--panel-color',config.background);
  board.classList.toggle('has-favorite',config.favoriteEnabled);
  const positions=config.favoriteEnabled?[...window.FiveButtons.positions,'Unten Mitte']:window.FiveButtons.positions;
  positions.forEach((position,index)=>{
   const action=window.FiveButtons.actionFor(config,index),button=document.createElement('button');button.type='button';
   button.className='arcade-button '+config['shape_'+index];button.dataset.index=String(index);
   button.style.setProperty('--paint',config['color_'+index]);button.style.setProperty('--ink',window.FiveButtons.contrast(config['color_'+index]));
   const label=action==='favorite'?'Favoriten abspielen'+(config.favoriteAlbum?' – '+config.favoriteAlbum.folderTitle:' – kein Album zugeordnet'):window.FiveButtons.actions[action];
   button.setAttribute('aria-label',position+' – '+label);button.title=label;
   button.disabled=action==='none'||action==='favorite'&&!config.favoriteAlbum;
   const face=document.createElement('span');face.className='button-face';face.setAttribute('aria-hidden','true');
   if(config.symbols||action==='favorite'){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');
    for(const d of paths[action]){const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);svg.append(path)}
    face.append(svg);
   }
   button.append(face);button.onclick=()=>activate?.(index,action);board.append(button);
  });
 }
 window.FiveButtonsView={render};
})();
