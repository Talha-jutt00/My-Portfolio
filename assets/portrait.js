(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const home=$('#home'), stage=$('.hero'), portrait=$('.portrait'), film=$('.portraitFilm');
  const words=$('.words'), end=$('.closing'), title=$('.motionTitle'), bio=$('.introBox');
  const play=$('#runFilm'), counter=play.querySelector('output'), label=play.querySelector('span');
  const original=film.querySelector('img'), screen=$('#sequence'), ctx=screen.getContext('2d');
  const sky=$('#trails'), ink=sky.getContext('2d');
  const mobile=matchMedia('(max-width:700px), (orientation:portrait) and (max-width:1080px)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=x=>Math.max(0,Math.min(1,x));
  function ramp(t,a,b){const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
  const sheets=['assets/move0.webp','assets/move1.webp','assets/move2.webp','assets/move3.webp'].map(src=>{
    const image=new Image();image.src=src;return image;
  });
  let last=-1,ready=false,scheduled=false,playing=false,animation=0;
  // A single high-resolution layer includes hair, face, neck, collar and tie.
  const upper=document.createElement('canvas');
  upper.width=720;upper.height=540;
  function preparePortrait(){
    const head=upper.getContext('2d');
    head.imageSmoothingQuality='high';
    head.drawImage(original,31,8,640,909);
    head.globalCompositeOperation='destination-in';
    const blend=head.createLinearGradient(0,421,0,493);
    blend.addColorStop(0,'#000');blend.addColorStop(1,'transparent');
    head.fillStyle=blend;head.fillRect(0,0,720,540);
    const sides=head.createLinearGradient(0,0,720,0);
    sides.addColorStop(.29,'transparent');sides.addColorStop(.368,'black');
    sides.addColorStop(.633,'black');sides.addColorStop(.701,'transparent');
    head.beginPath();head.rect(0,333,720,207);head.clip();head.fillStyle=sides;head.fillRect(0,333,720,207);
    ready=true;queue();
  }
  function paintPose(index){
    if(!ready||index===last)return;
    last=index;
    const tile=index%32;
    ctx.clearRect(0,0,720,1080);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(sheets[index>>5],(tile%8)*384,(tile>>3)*384,384,384,-45,270,810,810);
    ctx.drawImage(upper,0,0);
    original.style.visibility='hidden';
    screen.dataset.pose=index;
  }
  // Project a field of amber dust through a moving camera.
  const particles=Array.from({length:210},(_,i)=>[
    Math.sin(i*81.1)*1.6,Math.cos(i*47.35),((i*73)%211)/211, i%7
  ]);
  function light(t){
    const w=sky.width,h=sky.height;
    ink.clearRect(0,0,w,h);
    ink.fillStyle='#ff9757';
    for(const [x,y,z,n] of particles){
      const depth=.22+((z+1-t*.8)%1);
      const u=w*(.5+x*.38/depth),v=h*(.5+y*.43/depth);
      if(u<0||v<0||u>w||v>h)continue;
      ink.globalAlpha=(.08+.045*n)*Math.sin((depth-.22)*Math.PI);
      ink.beginPath();ink.arc(u,v,(.42+n*.09)/depth,0,Math.PI*2);ink.fill();
    }
  }
  function reveal(node,amount,transform){
    node.style.opacity=amount;
    node.style.transform=transform;
    if(node.inert!==(amount<.45))node.inert=amount<.45;
  }
  const scrub=$('#scrub');
  const rooms=$('#work'), storyCards=[...document.querySelectorAll('.storyList article')];
  function revealSections(){
    const h=innerHeight, y=rooms.getBoundingClientRect().top;
    const enter=reduced.matches?1:ramp(1-y/h,0,.93);
    rooms.style.setProperty('--approach',1-enter);
    for(const card of storyCards){
      const top=card.getBoundingClientRect().top;
      const v=reduced.matches?1:ramp(1-top/h,0,.36);
      card.style.setProperty('--slide',1-v);
    }
  }
  const distance=()=>Math.max(1,home.offsetHeight-stage.offsetHeight);
  // Track native scroll without intercepting wheel, keyboard or touch input.
  let shown=0,previous=0,dirty=true,seek=false;
  function draw(now){
    scheduled=false;
    const box=home.getBoundingClientRect();
    if(dirty){revealSections();dirty=false}
    if(box.bottom<0){shown=1;previous=0;return}
    const passive=reduced.matches&&!home.classList.contains('manual');
    const length=distance();
    const target=passive?0:clamp(-box.top/length);
    const dt=previous?Math.min(65,now-previous):16.67;
    const direct=seek||playing||passive||document.body.classList.contains('touring');
    seek=false;
    // Smooth wheel steps, but let explicit seeks and playback set the exact frame.
    shown=direct?target:shown+(target-shown)*(-Math.expm1(-dt/90));
    if(Math.abs(target-shown)<.00045||-box.top>length+60){
      shown=target;previous=0;
    }else{previous=now;queue()}
    const t=shown, frame=Math.round(239*t);
    const small=mobile.matches && !(innerHeight<=560&&innerWidth>innerHeight);
    const lift=small?words.offsetHeight*.43:0;
    const move=ramp(t,0,.39), exit=ramp(t,.6,.96), center=move-exit;
    const intro=1-ramp(t,.015,.27), closing=ramp(t,.72,.94);
    const side=(portrait.parentElement.clientWidth*.28);
    stage.dataset.frame=frame+1;
    scrub.value=frame+1;
    stage.style.setProperty('--p',t);
    stage.style.setProperty('--spin',(-70+t*330)+'deg');
    stage.style.setProperty('--zoom',.91+.42*center+.09*exit);
    counter.value=String(frame+1).padStart(3,'0')+' / 240';
    const hint=passive?'Enable motion':playing?'Ⅱ Pause':frame===239?'↺ Replay':frame?'▶ Play':'↓ Scroll or play';
    if(label.textContent!==hint)label.textContent=hint;
    reveal(words,intro,'translate3d('+(-move*50)+'%,'+(-move*42)+'px,0)');
    reveal(end,closing,'translate3d('+(25*(1-closing))+'%,0,0)');
    reveal(bio,intro,'translateY('+(move*50)+'px)');
    title.style.opacity=.72*center;
    title.style.transform='translate(-50%,-50%) translateX('+((.5-t)*110)+'vw)';
    const shift=small?innerWidth*.057*center:-side*(move+exit);
    const up=-lift*center;
    portrait.style.transform='translate3d('+shift+'px,'+up+'px,0)';
    const push=Math.sin(Math.PI*ramp(t,.15,.79));
    film.style.scale=.96+(small ? .25 : .04)*center+.04*exit+(small ? .115 : .105)*push;
    film.style.translate='0 '+((small?1:8)*push)+'%';
    // Map a continuous part of the scroll to 113 motion samples.
    const progress=clamp(t/.88);
    const eased=progress-.18*Math.sin(2*Math.PI*progress)/(2*Math.PI);
    paintPose(Math.round(112*eased));
    light(t);
  }
  function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(draw)}}
  function resize(){
    dirty=true;
    sky.width=Math.min(innerWidth,1600);
    sky.height=Math.round(sky.width*stage.offsetHeight/innerWidth);queue();
  }
  function stop(){
    if(!playing)return;
    playing=false;seek=true;cancelAnimationFrame(animation);queue();
  }
  scrub.addEventListener('input',()=>{
    stop();seek=true;home.classList.add('manual');
    scrollTo({top:distance()*(Number(scrub.value)-1)/239,behavior:'instant'});
  });
  play.addEventListener('click',()=>{
    if(playing){stop();return}
    home.classList.add('manual');
    const length=distance(), from=scrollY>=length-1?0:scrollY;
    const start=performance.now();
    playing=true;
    function tick(now){
      const y=Math.min(length,from+length*(now-start)/5500);
      window.scrollTo({top:y,behavior:'instant'});
      if(y>=length)stop();else animation=requestAnimationFrame(tick);
    }
    animation=requestAnimationFrame(tick);
  });
  for(const type of ['wheel','touchstart','keydown','pointerdown']){
    addEventListener(type,e=>{if(!play.contains(e.target)||type==='wheel')stop()},{passive:true});
  }
  addEventListener('scroll',()=>{dirty=true;queue()},{passive:true});
  addEventListener('resize',resize);
  reduced.addEventListener('change',()=>{stop();home.classList.remove("manual");resize()});
  Promise.all([...sheets,original].map(image=>image.decode()))
    .then(preparePortrait).catch(()=>{screen.hidden=true});
  resize();
})();
