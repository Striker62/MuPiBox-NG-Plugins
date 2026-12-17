// Scratch-only simulated host. Never included in the app package.
const sample=document.createElement('canvas');sample.width=320;sample.height=240;
const brush=sample.getContext('2d');const gradient=brush.createLinearGradient(0,0,320,240);gradient.addColorStop(0,'#b2d9ca');gradient.addColorStop(1,'#f8df9c');brush.fillStyle=gradient;brush.fillRect(0,0,320,240);
brush.fillStyle='#fffaf0';brush.beginPath();brush.arc(160,101,52,0,Math.PI*2);brush.fill();brush.strokeStyle='#287570';brush.lineWidth=5;brush.beginPath();brush.arc(160,99,30,.2,Math.PI-.2);brush.stroke();brush.fillStyle='#287570';brush.beginPath();brush.arc(145,84,3,0,Math.PI*2);brush.arc(175,84,3,0,Math.PI*2);brush.fill();brush.font='bold 22px Arial';brush.textAlign='center';brush.fillText('Dein Foto',160,192);
window.__MUPIBOX_BRIDGE__={subscribe(){},async invoke(method,payload){
 if(method==='camera.list')return {devices:[{id:'video0',name:'Simulierte Kamera'}]};
 if(method==='camera.capture')return {image:sample.toDataURL('image/jpeg'),width:320,height:240};
 if(method==='shared.list')return {entries:[],revision:'0'};
 if(method==='photos.list')return {photos:[]};
 if(method==='photos.save')return {id:'preview'};
 if(method==='app.exit')return false;
 return {};
}};
