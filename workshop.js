/* A single Three.js scene, registered to real, keyboard-operable door buttons.
   Model units are one door width. All geometry and painted textures are local. */
(() => {
'use strict';
const stage=document.getElementById('stage'), canvas=document.getElementById('gallery');
const buttons=Array.from(document.querySelectorAll('.door'));
const state={open:0,turn:0,choice:-1,hover:-1,travel:0,zoom:1};
const T=window.THREE, height=2.18, shoulder=height-.492;
let scene,camera,renderer,sun,fill,lit=false,tw=0,th=0,zbase=0;
const sets=[], faces=[['AI','ENGINEERING'],['PYTHON','& FASTAPI'],['WEB','DEVELOPMENT'],['n8n','AUTOMATION']];
const enamel=['#2768b2','#796882','#89ad82','#c8662e'];
const clamp=x=>Math.max(0,Math.min(1));
let initialized=false;
const geometryCache=new Map();
function shared(geometry){
 const key=JSON.stringify([geometry.type,geometry.parameters]);
 if(!geometryCache.has(key))geometryCache.set(key,geometry);
 else geometry.dispose();
 return geometryCache.get(key);
}
function texture(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);
 const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return a;
}
function grade(g,y,a,b,colors){
 const gr=y?g.createLinearGradient(0,a,0,b):g.createLinearGradient(a,0,b,0);
 colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));return gr;
}
function plaque(i) {
 return texture(768,240,(g,w,h)=>{
  const grad=g.createLinearGradient(0,150,w,-72);
  ['#b2853e','#ecc673','#ffefb6','#e7c77c','#d4ac5c','#f2d88e','#b9873e'].forEach((c,j)=>grad.addColorStop(j/6,c));
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let row=0;row<h;row++){g.fillStyle='rgba(90,44,6,'+(.035+.035*Math.cos(row*821))+')';g.fillRect(0,row,w,1)}
  g.strokeStyle='#73491f88';g.lineWidth=2;g.strokeRect(9,9,w-18,h-18);
  g.strokeStyle='#fff1bf';g.strokeRect(12,12,w-24,h-24);
  for(const x of [35,w-35]){g.fillStyle='#6f501c';g.beginPath();g.arc(x,h/2,9,0,6.29);g.fill();g.fillStyle='#fff1ba';g.fillRect(x-7,h/2-3,14,3)}
  g.font='700 70px Inter,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
  if('letterSpacing' in g)g.letterSpacing='4px';
  faces[i].forEach((word,j)=>{g.fillStyle='#fff3c2';g.fillText(word,w/2,87+j*80,625);g.fillStyle='#31200f';g.fillText(word,w/2,84+j*80,625)});
 });
}
function wood(i,r,h){
 const t=texture(512,1024,(c,w,v)=>{
   c.fillStyle=enamel[i];c.fillRect(0,0,w,v);
   c.fillStyle=grade(c,false,0,w,['#0004','#0001','#fff1','#fff2','#fff1','#fff0','#0002']);c.fillRect(0,0,w,v);
   c.fillStyle=grade(c,true,0,v,['#09070f88','#fff1','#fff0','#08082216','#04060a50']);c.fillRect(0,0,w,v);
   let seed=3579;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   for(let k=0;k<2150;k++){const p=rand()*w;c.fillStyle=rand()<.4?'#03071609':'#fff1';c.fillRect(p,rand()*v,.68,rand()*480)}
   const pitch=w/39;
   for(let k=0;k<39;k++){
    const x=k*pitch;c.fillStyle=grade(c,false,x,x+pitch,['#01020646','#ffffff21','#ffffff0a','#ffffff04','#07021912','#0002']);c.fillRect(x,0,pitch,v)
   }
   c.strokeStyle='#130f2444';c.lineWidth=6;c.strokeRect(2,2,w-4,v-4);
 });
 t.repeat.set(1/(2*r),1/h);t.offset.x=.5;return t;
}

const profiles=new Map();
function shapeArc(r,b=0){
 const key='leaf'+r+','+b;if(profiles.has(key))return profiles.get(key);
 const s=new T.Shape();s.moveTo(-r,b);s.lineTo(-r,shoulder);s.absarc(0,shoulder,r,Math.PI,0,true);s.lineTo(r,b);s.closePath();profiles.set(key,s);return s;
}
function archProfile(r,q,b=0){
 const key=[r,q,b].join();if(profiles.has(key))return profiles.get(key);

 const v=new T.Shape();v.moveTo(-r,b);v.lineTo(-r,shoulder);v.absarc(0,shoulder,r,Math.PI,0,true);
 v.lineTo(r,b);v.lineTo(q,b);v.lineTo(q,shoulder);v.absarc(0,shoulder,q,0,Math.PI,false);v.lineTo(-q,b);v.closePath();profiles.set(key,v);return v;
}
function model(i) {
 const anchor=new T.Group(),mats=[],hinge=new T.Group(),panel=new T.Group();
 const standard=(color,opts={})=>{let m=new T.MeshPhongMaterial({color,shininess:21,specular:0x2b2624,...opts});mats.push(m);return m};
 const unlit=(color,opts={})=>{let m=new T.MeshBasicMaterial({color,...opts});mats.push(m);return m};
 const mesh=(parent,geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo.type==="ExtrudeGeometry"||geo.type==="ShapeGeometry"?geo:shared(geo),mat);m.position.set(x,y,z);parent.add(m);return m};
 const extrusion=(s,d,bevel=.003)=>s.extrusion??=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,curveSegments:30,steps:1,bevelSegments:3});
 const trim=standard(0x888883),bright=standard(0xb2b2a8),groove=standard(0x4f5153);
 // The matching HTML arch is the dark portal. No plane clips the moving leaf.
 mesh(anchor,extrusion(archProfile(.492,.438),.056,.006),trim,0,0,-.033);
 mesh(anchor,extrusion(archProfile(.49,.485),.014,.003),bright,0,0,.024);
 mesh(anchor,extrusion(archProfile(.471,.467),.006,.002),groove,0,0,.024);
 mesh(anchor,extrusion(archProfile(.459,.442),.02,.004),bright,0,0,.023);
 mesh(anchor,extrusion(archProfile(.438,.432),.012,.001),groove,0,0,.005);
 // A depth-only mask prevents the arched moving slab from showing through the solid wall.
 const mask=mesh(anchor,new T.ShapeGeometry(archProfile(1.08,.434),40),
   new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}),0,0,-.008);
 mask.renderOrder=-2;
 const radius=.424;
 anchor.add(hinge);hinge.position.set(-radius,0,.001);hinge.add(panel);panel.position.x=radius;
 const topcoat=standard(enamel[i],{shininess:13,specular:0x080909});
 mesh(panel,extrusion(shapeArc(radius,.009),.053,.004),topcoat,0,0,-.054);
 const plankRadius=radius-.043;
 const timber=mesh(panel,shapeArc(plankRadius,.049).surface??=new T.ShapeGeometry(shapeArc(plankRadius,.049),40),standard(0xffffff,{map:wood(i,plankRadius,shoulder+plankRadius),specular:0x0a0b0c}),0,0,.008);
 const outline=standard(new T.Color(enamel[i]).multiplyScalar(.63));
 mesh(panel,extrusion(archProfile(plankRadius+.008,plankRadius-.001,.045),.009,.002),outline,0,0,.005);
 mesh(panel,extrusion(archProfile(plankRadius+.022,plankRadius+.012,.039),.011,.003),topcoat,0,0,.003);
 const brass=standard(0xd2a54f,{specular:0xffefc0,shininess:49});
 const brassEdge=standard(0x936425,{specular:0xffec98,shininess:31});
 const shadow=unlit(0x100b17,{transparent:true,opacity:.33});
 mesh(panel,new T.PlaneGeometry(.639,.21),shadow,.009,1.388,.021);
 mesh(panel,new T.BoxGeometry(.644,.207,.025),brass,0,1.41,.027);
 const nameplate=mesh(panel,new T.PlaneGeometry(.637,.199),unlit(0xffffff,{map:plaque(i)}),0,1.41,.041);
 mesh(panel,new T.CircleGeometry(.063,24),shadow,.304,.864,.022);
 function disc(r,y,z,m,d=.015){const o=mesh(panel,new T.CylinderGeometry(r,r,d,40),m,.296,y,z);o.rotation.x=Math.PI/2;return o}
 disc(.061,.881,.023,brassEdge);disc(.055,.881,.038,brass);
 disc(.029,.881,.075,brassEdge,.068);
 const lever=new T.Group();panel.add(lever);lever.position.set(.296,.881,.11);
 const grip=mesh(lever,new T.CylinderGeometry(.022,.029,.22,24),brass,-.112);grip.rotation.z=Math.PI/2;
 const ball=new T.SphereGeometry(.032,22,18);
 mesh(lever,ball,brass);mesh(lever,ball,brass,-.221).scale.set(.87,.87,.87);
 mesh(lever,new T.PlaneGeometry(.254,.043),shadow,-.111,-.03,-.09);
 const esc=disc(.039,.728,.024,brassEdge);esc.scale.z=1.48;
 const esc2=disc(.034,.728,.038,brass);esc2.scale.z=1.46;
 const hole=unlit(0x352616);disc(.012,.741,.047,hole,.007);mesh(panel,new T.BoxGeometry(.012,.029,.005),hole,.296,.724,.048);
 scene.add(anchor);
 mats.forEach(m=>{m.userData.baseOpacity=m.opacity});
 return {anchor,hinge,lever,mats,trim,bright,brass,nameplate,timber,topcoat,mask};
}

// The canvas stays at output resolution. Only the DOM wall beneath it scales.
// Its plane at z=0 and the perspective view share the same projected centre.
function resize(){
 if(!lit)return;
 tw=canvas.clientWidth;
 th=canvas.clientHeight;
 if(!tw||!th)return;
 const ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(2160000/(tw*th)));
 if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
 if(canvas.width!==Math.floor(tw*ratio)||canvas.height!==Math.floor(th*ratio))renderer.setSize(tw,th,false);
 camera.aspect=tw/th;
 zbase=th*.5/Math.tan(camera.fov*Math.PI/360);
 sets.forEach(({anchor},i)=>{
   const btn=buttons[i],width=btn.offsetWidth;
   anchor.position.set(stage.offsetLeft+btn.offsetLeft+width/2-tw/2,
     th/2-stage.offsetTop-btn.offsetTop-btn.offsetHeight,0);
   anchor.scale.set(width,btn.offsetHeight/height,width);
 });
 render();
}
const fades=[1,1,1,1];
let frame=0,last=0,night=+(document.documentElement.dataset.theme==='night');
const ink=T&&new T.Color(0x59636c),silver=T&&new T.Color(0x9ca6ac);
function render(){
 const {choice,open,turn,hover,travel,zoom}=state;
 if(!lit){
  buttons.forEach((b,i)=>{
   b.style.setProperty('--turn',choice===i?open*95+'deg':'0deg');
   b.style.setProperty('--knob',choice===i?-turn*30+'deg':'0deg');
   b.style.setProperty('--shade',choice===i?open*.44:0);
   b.style.setProperty('--distance',Math.max(1,(th||stage.parentElement.offsetHeight)*2.4/zoom)+'px');
  });
  return;
 }
 const target=sets[choice]?.anchor;
 // Travel changes the aim from the middle of the hall to the selected jamb pair.
 const aim=1-(1-travel)/zoom;
 const x=target?target.position.x*aim:0;
 const y=target?(target.position.y+target.scale.y*height/2)*aim:0;
 const z=zbase/zoom;
 camera.position.set(x,y,z);
 camera.near=Math.max(1,z*.08);
 camera.far=z+3000;
 camera.updateProjectionMatrix();
 sun.position.set(-3+travel*2,5,6);
 sun.intensity=2.12-.28*night;
 fill.intensity=1.77-.16*night;
 sets.forEach(({anchor,hinge,lever,mats,trim,bright,brass,nameplate,timber,topcoat,mask},i)=>{
   const me=choice===i, peek=i===hover, fade=fades[i];
   const angle=me?open:0;
   mask.visible=angle>0;
   hinge.rotation.y=angle*95*Math.PI/180;
   lever.rotation.z=me?turn*Math.PI/6:0;
   nameplate.material.color.setScalar((1-.07*night)*(1-.55*angle));
   timber.material.color.setScalar(1-.43*angle);
   topcoat.color.set(enamel[i]).multiplyScalar(1-.45*angle);
   trim.color.setHex(0xc7c0b4).lerp(ink,night);
   bright.color.setHex(0xf2ece0).lerp(silver,night);
   brass.color.setHex(peek?0xf0c974:0xe2b555);
   for(const m of mats){
    // Account for front and back layers blending in the recessed frames.
    const alpha=m.userData.baseOpacity*fade**1.26;
    if(m.transparent!==(alpha<1)){m.transparent=alpha<1;m.needsUpdate=true}
    m.opacity=alpha;
   }
 });
 renderer.render(scene,camera);
}
function paint(params){
 Object.assign(state,params);
 if(!lit){render();return}
 if(frame)cancelAnimationFrame(frame);
 frame=0;
 const now=performance.now();
 const step=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(8,Math.min(40,now-last))/155);
 const lighting=+(document.documentElement.dataset.theme==='night');
 last=now;
 let again=false;
 function towards(a,b,amount){
   if(Math.abs(a-b)<=amount)return b;
   again=true;return a+Math.sign(b-a)*amount;
 }
 fades.forEach((v,i)=>fades[i]=towards(v,state.hover<0||i===state.hover?1:.06,step));
 night=towards(night,lighting,step*.36);
 render();
 if(again)frame=requestAnimationFrame(()=>paint({}));
}
function fallback(){
 lit=false;stage.dataset.engine='css-3d';stage.classList.remove('rendered');
 canvas.style.display='none';render();
}
function ready(){
 lit=true;canvas.style.display='';stage.dataset.engine='webgl';
 stage.classList.add('rendered');resize();paint({});
}
function init(){
 if(initialized)return;
 initialized=true;
 if(!T){fallback();return}
 try{
  const opt={alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'};
  const ctx=canvas.getContext('webgl2',opt)||canvas.getContext('webgl',opt);
  if(!ctx){fallback();return}
  renderer=new T.WebGLRenderer({...opt,canvas,context:ctx});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0,0);
  scene=new T.Scene();
  camera=new T.PerspectiveCamera(23.5,1,10,6000);
  sun=new T.DirectionalLight(0xfff7e8,2);
  fill=new T.HemisphereLight(0xf0f6ff,0xffeada,1.8);
  const rim=new T.DirectionalLight(0xd5ebff,.78);
  rim.position.set(4,.2,1);scene.add(sun,fill,rim);
  for(let i=0;i<4;i++)sets.push(model(i));
  ready();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',ready);
  const observer=new ResizeObserver(resize);
  observer.observe(stage);observer.observe(canvas);
  document.fonts.ready.then(()=>{
   sets.forEach(({nameplate},i)=>{
     const mat=nameplate.material;mat.map.dispose();mat.map=plaque(i);mat.needsUpdate=true;
   });resize();
  });
 }catch(error){console.warn('Using CSS doors.',error);fallback()}
}
window.workshop={init,resize,paint,status(){return lit?'WebGL':'CSS3D'}};
})();
