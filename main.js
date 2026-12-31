/* Muhammad Talha. No network requests or analytics are required. */
(() => {
'use strict';
const $=selector=>document.querySelector(selector), all=selector=>Array.from(document.querySelectorAll(selector));
const root=document.documentElement, body=document.body, bar=$('#bar'), menu=$('#menuToggle'), cord=$('#cord'), room=$('#room'), world=$('#world'), work=$('#work'), stage=$('#stage'), folio=$('#folio'), veil=$('#veil');
const model=window.workshop, {rooms,show}=window.projectData, nav=all('#navigation a'), doors=all('.door'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), small=matchMedia('(max-width:700px), (orientation:portrait) and (max-width:1080px)');
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)), ease=p=>p*p*(3-2*p), out=p=>1-(1-p)**3;
const raf=requestAnimationFrame;
const smooth=()=>reduced.matches?'instant':'smooth';
let current=-1, busy=false, inspect=-1, tourId=0, touring=false, savedFocus=null, role=0, turnHandle, roleTimer, tourStart, framePending=false;
let mode=root.dataset.theme;
body.classList.add('enhanced');
const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Karachi',hour:'numeric',minute:'2-digit',hour12:true});
const dfmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',day:'numeric',month:'short',year:'numeric'});
function clock(){const date=new Date();$('#clock').textContent=fmt.format(date).toLowerCase();$('#clock').dateTime=date.toISOString();$('#date').textContent=dfmt.format(date)}
clock();setInterval(clock,15000);
const roles=[['AI Engineer','I am an',13.5],['FastAPI Developer','I am a',10.27],['n8n Automator','I am an',12.07],['Python Developer','I am a',10.42]];
const book=$('#book'), leaf=$('#leaf'), under=$('#under');
$('#rings').innerHTML='<i></i>'.repeat(12);
function sheet(node,i){node.textContent=roles[i][0];node.style.setProperty('--fs',roles[i][2]+'cqw')}
function resetBook(i){role=i;clearTimeout(turnHandle);sheet(under,i);sheet(leaf,i);leaf.classList.remove('flipping');$('#article').textContent=roles[i][1];book.setAttribute('aria-label',roles[i][0]+'. Flip to another role.')}
function flip(){
 if(leaf.classList.contains('flipping'))return;
 const next=(role+1)%roles.length;
 sheet(under,next);
 if(reduced.matches){resetBook(next);return}
 leaf.classList.add('flipping');
 turnHandle=setTimeout(()=>{
  $('#article').textContent=roles[next][1];
  turnHandle=setTimeout(()=>resetBook(next),438);
 },278);
}
let visible=true;
function bookTimer(){
 clearInterval(roleTimer);
 if(visible&&!document.hidden&&!reduced.matches&&!touring)
  roleTimer=setInterval(()=>{if(current<0&&!busy)flip()},3000);
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;bookTimer()}).observe(book);
document.addEventListener('visibilitychange',bookTimer);
reduced.addEventListener('change',bookTimer);
resetBook(0);bookTimer();book.addEventListener('click',()=>{flip();bookTimer()});
const bio=$('#shortBio'),bioBtn=$('#bioToggle');
function biography(on){bio.hidden=!on;bioBtn.setAttribute('aria-expanded',String(on));bioBtn.textContent=on?'Close intro':'My quick intro'}
bioBtn.addEventListener('click',()=>biography(bio.hidden));
function navOpen(open){bar.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.lastElementChild.textContent=open?'Close':'Menu'}
menu.addEventListener('click',()=>navOpen(!bar.classList.contains('open')));
document.addEventListener('click',e=>{if(!e.target.closest('.introBox'))biography(false);if(!e.target.closest('#bar'))navOpen(false)});
/* The cord is a damped pendulum with a stretched quadratic string. */
let pull=null,swingId=0,ignoreClick=-1;
function string(x,y){
 const d='M55 -8 Q'+(55+x*.16)+' '+(97+y*.62)+' '+(55+x)+' '+(190+y);
 $('#wire').setAttribute('d',d);$('#wireShadow').setAttribute('d',d);
 $('#grip').setAttribute('transform','translate('+(55+x)+' '+(190+y)+') rotate('+(-x*.48)+')');
}
function swing(x=32,y=45){
 cancelAnimationFrame(swingId);
 if(reduced.matches){string(0,0);return}
 const start=performance.now();
 function step(now){const t=(now-start)/1000;
   string(x*Math.cos(t*8)*Math.exp(-2.1*t),y*Math.cos(t*14)*Math.exp(-5*t));
   if(t<2.75)swingId=raf(step);else string(0,0);
 }
 swingId=raf(step)
}
function setTheme(value,persist=true){
 mode=value;root.dataset.theme=mode;const day=mode==='day';
 cord.setAttribute('aria-label','Switch to '+(day?'dark':'light')+' mode');cord.setAttribute('aria-pressed',String(!day));
 $('meta[name="theme-color"]').content=day?'#f5f1e8':'#141a24';
 if(persist)try{localStorage.setItem('talha-theme',value)}catch(e){}
 if(stage.dataset.engine&&current<0)model.paint({});
}
function toggleTheme(){setTheme(mode==='day'?'night':'day')}
setTheme(mode,false);
cord.addEventListener('pointerdown',e=>{if(e.button!==0||busy||pull||!e.isPrimary)return;cancelAnimationFrame(swingId);pull={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};cord.setPointerCapture(e.pointerId);cord.classList.add('drag');string(0,8)});
cord.addEventListener('pointermove',e=>{if(!pull||pull.id!==e.pointerId)return;pull.dx=clamp((e.clientX-pull.x)*.8,-74,74);pull.dy=clamp((e.clientY-pull.y)*1.25,0,86);string(pull.dx,pull.dy)});
function release(e){
 if(!pull||pull.id!==e.pointerId)return;
 const {dx,dy}=pull;pull=null;cord.classList.remove('drag');ignoreClick=performance.now()+480;
 if(e.type==='pointerup')toggleTheme();swing(Math.abs(dx)>5?dx:-42,Math.max(dy,24));
}
cord.addEventListener('pointerup',release);cord.addEventListener('pointercancel',release);
cord.addEventListener('lostpointercapture',release);
cord.addEventListener('click',e=>{if(busy||e.detail>0&&performance.now()<ignoreClick)return;toggleTheme();swing()});
swing(15,10);
/* Door focus and keyboard equivalents. */
let touchChoice=-1;
function preview(i){
 if(i===inspect)return;inspect=i;if(i<0)touchChoice=-1;
 if(i>=0){
  const v=rooms[i];const info=$('#details');
  info.innerHTML='<h3>'+v.title+'</h3><p>'+v.short+'</p><ul>'+v.topics.map(t=>'<li>'+t+'</li>').join('')+'</ul>';
  info.classList.toggle('left',small.matches?i%2!==0:i>=2);
  info.classList.toggle('low',i>=2);
 }
 stage.classList.toggle('inspecting',i>=0);
 $('#details').setAttribute('aria-hidden',String(i<0));
 doors.forEach((b,j)=>b.classList.toggle('active',i===j));
 model.paint({hover:i})
}
doors.forEach((btn,i)=>{
 const mobileName=document.createElement('span');mobileName.className='mobile-name';
 mobileName.textContent=rooms[i].title;mobileName.setAttribute('aria-hidden','true');btn.append(mobileName);
 btn.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!busy&&!touring&&current<0&&inspect!==i){preview(i)}});
 btn.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!busy&&!touring&&inspect===i)preview(-1)});
 btn.addEventListener('focus',()=>{if(!busy&&!touring&&btn.matches(':focus-visible'))preview(i)});
 btn.addEventListener('blur',()=>{if(!busy&&!touring&&inspect===i)preview(-1)});
 btn.addEventListener('click',e=>{
  if(busy||touring)return;
  if((e.pointerType==='touch'||(e.detail!==0&&matchMedia('(hover:none)').matches))&&touchChoice!==i){
   preview(i);touchChoice=i;return
  }
  enter(i)
 });
});
document.addEventListener('pointerdown',e=>{if(!busy&&inspect>=0&&!touring&&!e.target.closest('.door'))preview(-1)});
small.addEventListener('change',()=>{preview(-1);navOpen(false)});
const reveal=new IntersectionObserver(items=>{for(const e of items){if(e.isIntersecting){model.init();reveal.disconnect()}}},{rootMargin:'-1px 0px'});
reveal.observe(work);
let frameEntries=all('.storyList article'),storyIndex=-1,cardNodes=[],roomFrame=0;
function scrollEffects(){
 framePending=false;
 const vh=innerHeight, s=scrollY, barActive=s>24||current>=0;
 bar.classList.toggle('stuck',barActive);
 if(!busy)root.style.setProperty('--sp',clamp(s/vh).toFixed(3));
 const contact=$('#contact'),contactY=contact.getBoundingClientRect().top;
 const storyRect=$('#story').getBoundingClientRect();
 contact.classList.toggle('in',contactY<vh*.9);
 if(storyRect.top<vh&&storyRect.bottom>0){
  const mid=vh*(small.matches?.66:.5);
  const data=frameEntries.map(el=>{let r=el.getBoundingClientRect();return r.top+r.height*.5});
  const ix=data.map(y=>Math.abs(y-mid)).reduce((best,d,j,a)=>d<a[best]?j:best,0);
  let progress=clamp((mid-data[0])/Math.max(1,data.at(-1)-data[0]));
  let f=progress*3,lo=Math.floor(f),hi=Math.min(lo+1,3),a=frameEntries[lo].dataset.light.split(',').map(Number),b=frameEntries[hi].dataset.light.split(',').map(Number);
  $('#story').style.setProperty('--hot',a.map((v,k)=>Math.round(v+(b[k]-v)*(f-lo))).join(','));
  $('#story').style.setProperty('--focal', (43+progress*14)+'%');
  $('#line').style.transform='scaleX('+(.25+.75*progress)+')';
  if(ix!==storyIndex){
   storyIndex=ix;frameEntries.forEach((el,j)=>el.classList.toggle('current',j===ix));$('#count').textContent='0'+(ix+1)+' / 04';
   $('#phase').textContent=frameEntries[ix].dataset.phase;
   if(!reduced.matches&&typeof $('#phase').animate==='function')$('#phase').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
  }
 }
 const hash=current>=0?'#'+rooms[current].slug:contactY<vh*.46?'#contact':storyRect.top<vh*.5?'#story':work.getBoundingClientRect().top<vh*.5?'#work':'#home';
 nav.forEach(a=>{if(a.hash===hash){if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')}else a.removeAttribute('aria-current')});
}
function requestScroll(){if(!framePending){framePending=true;raf(scrollEffects)}}
addEventListener('scroll',requestScroll,{passive:true});

// Measure natural card heights before choosing which cards can be pinned.
function layoutCards(){
 const tops=cardNodes.map((el,i)=>bar.offsetHeight+innerHeight*(.02+i*.014));
 const heights=cardNodes.map(el=>el.offsetHeight);
 cardNodes.forEach((el,i)=>el.classList.toggle('flat',heights[i]+tops[i]+16>room.clientHeight));
 shiftCards();
}
const cardObserver=new ResizeObserver(()=>{if(current>=0)layoutCards()});
function shiftCards(){
 roomFrame=0;if(current<0)return;
 const rects=cardNodes.map(n=>n.getBoundingClientRect()),vh=room.clientHeight;
 cardNodes.forEach((el,i)=>{
   const here=rects[i],next=rects[i+1];
   const overlap=next&&getComputedStyle(el).position==='sticky';
   const lift=overlap?clamp((vh*.91-next.top)/Math.max(1,vh*.91-here.top-14)):0;
   el.style.setProperty('--st',reduced.matches?0:lift.toFixed(3));
   el.style.setProperty('--arrival',reduced.matches?0:clamp((here.top-vh*.15)/(vh*.85)).toFixed(3));
 });
}
// Browser focus scrolling may centre a pinned control behind the following
// panel. Use the stack's flow position so Tab and Shift+Tab reveal its card.
room.addEventListener('focusin',event=>{
 const card=event.target.closest('.project');
 if(!card||!event.target.matches(':focus-visible'))return;
 if(getComputedStyle(card).position!=='sticky'){
  event.target.scrollIntoView({block:'center',behavior:'instant'});
  return;
 }
 let y=$('#projectStack').getBoundingClientRect().top+room.scrollTop;
 for(const previous of cardNodes){
  if(previous===card)break;
  y+=previous.offsetHeight+parseFloat(getComputedStyle(previous).marginBottom);
 }
 room.scrollTop=y-parseFloat(getComputedStyle(card).top);
 shiftCards();
});
room.addEventListener('scroll',()=>{if(!roomFrame)roomFrame=raf(shiftCards)},{passive:true});
let flightBounds=null,returnOffset=0,queuedRoute=false,escapePending=false;
addEventListener('resize',()=>{
 flightBounds=null;requestScroll();
 if(current>=0)layoutCards();
 if(innerWidth>960)navOpen(false);
});
function motion(ms,action,run=0){
 return new Promise(resolve=>{
  if(run&&run!==tourId){resolve(false);return}
  if(!ms){action(1);resolve(true);return}
  const start=performance.now();
  function step(now){
   if(run&&run!==tourId){resolve(false);return}
   const p=clamp((now-start)/ms);
   action(p);
   if(p<1)raf(step);else resolve(true);
  }
  raf(step);
 });
}
function scrollToEl(target,instant=false){
 const el=document.getElementById(target);if(!el)return;
 el.scrollIntoView({block:'start',behavior:instant?'instant':smooth()});
}
function goTo(target,replace=false){
 const h='#'+target;
 if(location.hash!==h)try{history[replace?'replaceState':'pushState'](rooms.some(d=>d.slug===target)?{room:target}:null,'',h)}catch{}
}
function lock(v){
 busy=v;body.classList.toggle('frozen',v);bar.inert=v;cord.inert=v;
 folio.inert=v||current>=0;room.inert=v;
}
function showRoom(id){
 current=id;show(id);cardNodes=all('.project');
 room.hidden=false;body.classList.add('roomMode');folio.inert=true;
 room.scrollTop=0;
 cardNodes.forEach(el=>cardObserver.observe(el));
 layoutCards();scrollEffects();
}
function hideRoom(){
 cardObserver.disconnect();room.hidden=true;body.classList.remove('roomMode');
 current=-1;cardNodes=[];scrollEffects();
}
function clearFlight(){
 world.style.transform='';world.style.willChange='';flightBounds=null;
 veil.style.opacity='0';room.style.opacity='';room.style.transform='';
 body.classList.remove('travelling');
 model.paint({open:0,turn:0,choice:-1,hover:-1,travel:0,zoom:1});
 lock(false);requestScroll();
 if(queuedRoute){
  queuedRoute=false;escapePending=false;queueMicrotask(()=>route());
 }else if(escapePending){
  escapePending=false;if(current>=0)queueMicrotask(()=>exit());
 }
}
function aim(id){
 world.style.transform='';
 model.resize();
 const d=doors[id].getBoundingClientRect(),r=work.getBoundingClientRect();
 return {x:d.left-r.left+d.width*.5,y:d.top-r.top+d.height*.5,w:r.width,h:r.height,
  scale:Math.max(r.width/d.width*1.64,r.height/d.height*1.87)};
}
function flight(id,p){
 const at=flightBounds??=aim(id);
 const grip=ease(clamp(p/.105));
 // Hand clears the latch, panel swings to a brief hold, then clears the camera.
 const angular=.68*out(clamp((p-.076)/.256))+.32*ease(clamp((p-.45)/.41));
 const travel=ease(clamp((p-.36)/.54));
 const zoom=1+(at.scale-1)*travel**3.38;
 const tx=travel*(at.w/2-at.x)-(zoom-1)*at.x;
 const ty=travel*(at.h/2-at.y)-(zoom-1)*at.y;
 body.classList.toggle('travelling',p>.33&&p<.95);
 world.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+zoom+')';
 model.paint({choice:id,open:angular,turn:grip,hover:-1,travel,zoom});
 veil.style.opacity=ease(clamp((p-.825)/.08));
}
async function journey(id,forward,run){
 flightBounds=null;
 world.style.willChange='transform';
 let inside=!forward;
 return motion(reduced.matches?0:1500,t=>{
  const p=forward?t:1-t;
  if(p>=.905){
    if(!inside){showRoom(id);inside=true}
    const reveal=ease(clamp((p-.905)/.095));
    veil.style.opacity=1-reveal;
    room.style.transform='translateY('+(1-reveal)*14+'px)';
    body.classList.toggle('travelling',p<.95);
  }else{
    if(inside){hideRoom();inside=false;scrollToEl('work',true)}
    flight(id,p);
  }
 },run);
}
async function enter(id,{update=true,fromNav=false,run=0}={}){
 if(busy||id<0||id>=rooms.length)return;
 navOpen(false);biography(false);
 if(current===id){room.scrollTo({top:0,behavior:smooth()});return}
 const switching=current>=0;
 if(switching)await exit(false);
 if(busy||queuedRoute)return;
 lock(true);savedFocus=doors[id];preview(-1);model.init();
 const dest=work.getBoundingClientRect().top+scrollY,initial=scrollY;
 returnOffset=fromNav?0:initial-dest;
 if(update&&!run){
  if(!switching)goTo('work',true);
  goTo(rooms[id].slug);
 }
 if(Math.abs(initial-dest)>3){
  if(!await motion(reduced.matches?0:fromNav?530:235,t=>scrollTo(0,initial+(dest-initial)*ease(t)),run))return;
 }
 scrollToEl('work',true);
 if(!await journey(id,true,run))return;
 clearFlight();
 if(!touring)room.focus({preventScroll:true});
}
async function exit(update=true,run=0){
 if(busy||current<0)return;
 const id=current;lock(true);navOpen(false);
 if(!await journey(id,false,run))return;
 if(update&&!run)goTo('work',true);
 if(returnOffset){
  const start=scrollY;
  await motion(reduced.matches?0:210,p=>scrollTo(0,start+returnOffset*ease(p)));
 }
 clearFlight();
 if(savedFocus&&!touring){
  savedFocus.focus({preventScroll:true});preview(-1);
 }
}
$('#back').addEventListener('click',()=>exit());
$('#mobileBack').addEventListener('click',()=>exit());
function navigateSection(id,instant=false){
 const section=document.getElementById(id);
 if(!section)return;
 section.tabIndex=-1;
 section.focus({preventScroll:true});
 scrollToEl(id,instant);
}
document.addEventListener('click',async e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();if(busy)return;
 const id=a.hash.slice(1);navOpen(false);biography(false);preview(-1);
 if(a.hasAttribute('data-room')){await enter(Number(a.dataset.room),{fromNav:true});return}
 if(current>=0){await exit(id==='work');if(id==='work')return}
 goTo(id);navigateSection(id);
});
async function route(init=false){
 if(touring)stopTour(false,true);
 if(busy){queuedRoute=true;return}
 const id=location.hash.slice(1)||'home',i=rooms.findIndex(d=>d.slug===id);
 if(i>=0){
  if(init){
   if(history.state?.room!==id){
    goTo('work',true);
    try{history.pushState({room:id},'','#'+id)}catch{}
   }
   scrollToEl('work',true);
  }
  await enter(i,{update:false,fromNav:true});
 }else{
  if(current>=0){await exit(false);if(id==='work')return}
  if(['home','work','story','contact'].includes(id))navigateSection(id,init);
 }
}
addEventListener('popstate',()=>route());
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(location.hash)route(true);
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented)return;
 if(busy){escapePending=true;return}
 if(!bio.hidden){biography(false);bioBtn.focus();return}
 if(bar.classList.contains('open')){navOpen(false);menu.focus();return}
 if(current>=0)exit();else preview(-1);
});
scrollEffects();

/* Absolute cues keep the reel timing independent of display refresh rate. */
let priorMode;
function stopTour(completed=false,preserveRoute=false){
 if(!touring)return;
 tourId++;touring=false;$('#stop').hidden=true;body.classList.remove('touring');
 if(busy){
  if(current<0)scrollToEl('work',true);
  clearFlight();
 }
 preview(-1);swing(-20,10);setTheme(priorMode,false);bookTimer();
 const id=current>=0?rooms[current].slug:$('#contact').getBoundingClientRect().top<innerHeight*.5?'contact':
  $('#story').getBoundingClientRect().top<innerHeight*.5?'story':work.getBoundingClientRect().top<innerHeight*.5?'work':'home';
 if(!preserveRoute)goTo(id,true);
 const target=completed||id==='home'?$('#tour'):current>=0?room:id==='work'?doors[1]:$('#'+id);
 if(target.tagName!=='BUTTON')target.tabIndex=-1;
 target.focus({preventScroll:true});
}
$('#stop').addEventListener('click',()=>stopTour());
for(const type of ['wheel','touchstart','pointerdown','keydown']){
 window.addEventListener(type,e=>{
  if(!touring)return;
  if(type==='keydown'&&['Shift','Alt','Control','Meta'].includes(e.key))return;
  if(e.target.closest?.('#stop')&&(['touchstart','pointerdown'].includes(type)||['Enter',' '].includes(e.key)))return;
  if(type==='keydown'&&e.key==='Escape')e.preventDefault();
  stopTour();
 },{capture:true,passive:type!=='keydown'});
}
async function play(){
 if(touring||busy||current>=0)return;
 priorMode=mode;
 const n=++tourId;
 touring=true;body.classList.add('touring');$('#stop').hidden=false;
 $('#stop').focus({preventScroll:true});biography(false);navOpen(false);
 setTheme('day',false);resetBook(0);scrollToEl('home',true);model.init();preview(-1);bookTimer();
 tourStart=performance.now();
 const elapsed=()=>performance.now()-tourStart;
 const until=(end,action=()=>{})=>motion(Math.max(0,end-elapsed()),p=>{
  if(tourId!==n)return;
  $('#stop i').style.transform='scaleX('+clamp(elapsed()/18000)+')';action(p);
 },n);
 const to=(node,y,end)=>{
  const start=node===window?scrollY:node.scrollTop;
  return until(end,p=>{if(!reduced.matches||p===1)node.scrollTo(0,start+(y-start)*ease(p))});
 };
 const dest=el=>el.getBoundingClientRect().top+scrollY;
 if(!await until(770))return;
 if(!await until(1100,p=>string(35*ease(p),55*ease(p))))return;
 swing(65,55);setTheme('night',false);
 if(!await until(1370))return;flip();
 if(!await to(window,dest(work)-document.querySelector(".hero").offsetHeight,3440))return;flip();
 if(!await until(3590))return;
 if(!await to(window,dest(work),4240))return;
 preview(2);if(!await until(4650))return;
 preview(-1);if(!await until(4750))return;
 preview(1);if(!await until(5300))return;
 await enter(1,{update:false,run:n});if(n!==tourId)return;
 if(!await until(7380))return;
 for(let i=0;i<cardNodes.length;i++){
  const y=cardNodes[i].getBoundingClientRect().top+room.scrollTop-bar.offsetHeight-innerHeight*(.024+i*.014);
  if(!await to(room,y,[7810,8420,9020,9720][i]))return;
  if(!await until([7990,8540,9120,10100][i]))return;
 }
 await exit(false,n);if(n!==tourId)return;
 preview(1);if(!await until(11780))return;preview(-1);
 if(!await to(window,dest($('#story')),12480))return;
 if(!await until(12650))return;
 if(!await to(window,dest($('#contact'))-innerHeight*.83,14020))return;
 if(!await to(window,dest($('#contact')),14850))return;
 if(!await until(15600))return;
 if(!await to(window,0,17080))return;
 resetBook(0);setTheme(priorMode,false);swing(-28,44);
 if(await until(18000))stopTour(true);
}
$('#tour').addEventListener('click',play);
window.addEventListener('pagehide',()=>{if(touring)stopTour()});
})();
