/* Edit the project descriptions, demos and room order here. These miniature
   interfaces run locally. They don't request device permissions or send data. */
(() => {
'use strict';
const rooms=[
 {slug:'ai',title:'AI Engineering',short:'From a gesture to a word',topics:['Hand tracking','Sign recognition','Text to speech','Local AI assistants','Intent detection'],intro:'I work on tools that take input from a camera or a short sentence and turn it into something useful.',keys:['sign','jarvis','intent']},
 {slug:'python',title:'Python & FastAPI',short:'From input to output',topics:['Python applications','REST endpoints','Input validation','CSV processing','Task scheduling'],intro:'Small desktop tools and API experiments. Try the examples on each phone to see how the inputs change the result.',keys:['queue','api','jarvis','intent']},
 {slug:'web',title:'Web Development',short:'Interfaces built for motion',topics:['React and TypeScript','Responsive layouts','Scroll animations','WebGL scenes','Interactive prototypes'],intro:'A showroom, a signing interface and the room you just stepped into. Each project explores a different way to interact with a browser.',keys:['car','sign','doors']},
 {slug:'automation',title:'n8n Automation',short:'Small workflow experiments',topics:['Webhook inputs','Condition branches','Data mapping','Lead routing','Daily summaries'],intro:'Three workflow ideas for n8n. Run the local simulations with sample data to follow the decisions. No messages are sent.',keys:['lead','daily','feedback']}
];
const entries={
 sign:{title:'SignSpeak AI',mark:'S',type:'Computer vision',colour:'#5a8cf9',subtitle:'From a hand sign to a spoken word',body:'The browser tracks hand landmarks, recognises a letter and adds it to an editable word. Try the sample letters here to see how a word comes together.',tags:['MediaPipe','TensorFlow.js','Web Speech'],demo:'Add a letter',mode:'Gesture simulation'},
 jarvis:{title:'JARVIS AI',mark:'J',type:'Desktop assistant · In development',colour:'#8767ef',subtitle:'A shortcut for everyday tasks',body:'I’m building a local assistant that opens familiar tools and websites. This preview walks through sample commands while I work on voice recognition.',tags:['Python','PySide6','Ollama'],demo:'Next command',mode:'Command simulation'},
 intent:{title:'Intent Router',mark:'I',type:'Interactive study',colour:'#ee8869',subtitle:'A simple way to classify requests',body:'Before reaching for a language model, I tried a small keyword rule. Change the example and see whether the request belongs to support, sales or a person who can review it.',tags:['Text processing','Rules','JavaScript'],demo:'Try another message',mode:'Live rule test'},
 queue:{title:'Task Queue Manager',mark:'Q',type:'Desktop app',colour:'#536ce7',subtitle:'See when each task gets its turn',body:'My Python project imports processes from CSV and draws a first-come, first-served schedule. Add a job to this miniature version and watch its starting time move.',tags:['Python','Tkinter','FCFS'],demo:'Add process',mode:'Live FCFS example',link:'https://github.com/Talha-jutt00/-Task-Queue-Manager-FCFS'},
 api:{title:'API Playground',mark:'F',type:'FastAPI · Simulation',colour:'#319884',subtitle:'What happens to a request?',body:'A browser simulation of a FastAPI request. Switch between a valid and an invalid payload to see how the endpoint would respond before saving a task.',tags:['FastAPI','Validation','JSON'],demo:'Switch payload',mode:'Local API simulation'},
 car:{title:'FERRADO',mark:'F',type:'Automotive website',colour:'#ce423a',subtitle:'A showroom you can scroll through',body:'An automotive web project with a focus on timing, type and movement. The phone gives you a closer look at the visual direction, from a wide view to the details of the bodywork.',tags:['React','TypeScript','GSAP'],link:'https://github.com/Talha-jutt00/FERRADO-Showroom',demo:'Change view',mode:'Concept preview'},
 doors:{title:'Behind the doors',mark:'T',type:'Personal portfolio',colour:'#cc8a36',subtitle:'A room for every kind of work',body:'This portfolio pairs a flipbook with a set of hinged doors. I chose physical objects to make switching themes, exploring projects and finding your way back feel familiar.',tags:['Three.js','WebGL','CSS 3D'],demo:'Switch lighting',mode:'Lighting study'},
 lead:{title:'Enquiry Router',mark:'E',type:'n8n · Workflow simulation',colour:'#eb6b50',subtitle:'Send an enquiry to the right queue',body:'A contact form can receive very different requests. This example reads the project category, checks for a budget and chooses where to send the enquiry next.',tags:['Webhook','Switch','n8n'],demo:'Route another enquiry',mode:'Workflow simulation'},
 daily:{title:'Daily Brief',mark:'D',type:'n8n · Workflow simulation',colour:'#3883c6',subtitle:'One short list for the morning',body:'A scheduled workflow could bring tasks from several lists into one summary. This sample filters out finished items and groups what’s left by priority.',tags:['Schedule','Filter','n8n'],demo:'Finish a task',mode:'Workflow simulation'},
 feedback:{title:'Feedback Sorter',mark:'F',type:'n8n · Workflow simulation',colour:'#7d55b1',subtitle:'Turn feedback into a next step',body:'A report about a crash needs different attention from a feature request. This small rule checks sample messages and chooses a destination for each one.',tags:['Webhook','IF','n8n'],demo:'Sort next message',mode:'Workflow simulation'}
};

const demos={
 sign(n){
  let word='VISION'.slice(0,n%6+1);
  return '<div class="hand"><img src="assets/signspeak-concept.webp" alt="Hand tracking concept"><span>Sample signs</span></div><div class="screenPad"><small>YOUR WORD</small><strong>'+word+'<i class="cursor"></i></strong><div class="samples">'+[...'VISION'].map((c,j)=>'<i class="'+(j===word.length-1?'chosen':'')+'">'+c+'</i>').join('')+'</div></div>';
 },
 car(n){let i=n%3;return '<div class="carView v'+i+'"><img src="assets/ferrado-concept.webp" alt="Burgundy supercar concept"></div><div class="screenPad"><small>FERRADO / 0'+(i+1)+'</small><strong>'+['The form','The light','The lines'][i]+'</strong><div class="dots">'+[0,1,2].map(j=>'<i class="'+(j===i?'chosen':'')+'"></i>').join('')+'</div></div>'},
 jarvis(n){let i=n%3;return '<div class="orb"></div><div class="screenPad"><small>YOU ASKED</small><b>'+['Open GitHub','Open calculator','Open YouTube'][i]+'</b><small>LOCAL ACTION</small><strong>'+['Visit site','Start app','Visit site'][i]+'</strong><p>'+['github.com','Calculator','youtube.com'][i]+'</p></div>'},
 queue(n){
  const jobs=[3,2,4,1,2].slice(0,2+n%4);let t=0,wait=0;
  const list=jobs.map((duration,i)=>{const start=t;t+=duration;wait+=start;return '<div class="process" aria-label="Process '+(i+1)+', starts at '+start+' seconds, ends at '+t+' seconds"><span>P'+(i+1)+'</span><i style="margin-left:'+start*5.4+'%;width:'+duration*5.4+'%;background:hsl('+(208+i*20)+' 75% 62%)"></i>'+duration+'s</div>'}).join('');
  return '<div class="screenPad queueScreen"><small>AVERAGE WAIT</small><strong>'+(wait/jobs.length).toFixed(1)+' s</strong><p>All jobs arrive at 0 s</p><div class="procList">'+list+'</div><small>FINISH TIME</small><b>'+t+' seconds</b></div>'
 },
 api(n){const ok=n%2===0;return '<div class="screenPad apiScreen"><small>POST /tasks</small><code>{<br>&nbsp; "task": "Study",<br>&nbsp; "minutes": '+(ok?'25':'-3')+'<br>}</code><p>Duration must be positive</p><hr><small>RESPONSE</small><strong style="color:'+(ok?'#70e4ac':'#ff947e')+'">'+(ok?'201':'422')+'</strong><p>'+(ok?'Task created':'Invalid duration')+'</p></div>'},
 doors(n){return '<div class="smallHall '+(n%2?'evening':'')+'"><div><i></i><i></i><i></i><i></i></div><b>'+(n%2?'Evening':'Daylight')+'</b><small>LAHORE</small></div>'},
 daily(n){
  const remaining=['Check the build','Test the API','Review feedback','Plan tomorrow'].slice(n%5);
  return '<div class="screenPad dailyScreen"><small>08:30 / MORNING BRIEF</small><strong>'+remaining.length+' left</strong><p>In order of priority</p>'+remaining.map((task,i)=>'<div class="toDo"><i></i>'+task+'</div>').join('')+(remaining.length?'':'<b>All done</b>')+'</div>'
 },
 lead(n){let [kind,budget]=[['Web',850],['AI',null],['API',300]][n%3];return flow(kind+' project',budget?'$'+budget+' budget':'Budget missing',budget?kind+' queue':'Ask for details')},
 feedback(n){const msg=['The app crashes','Please add search','Login fails','Nice update'][n%4],broken=/crash|fail/.test(msg);return flow(msg,broken?'Problem found':'General feedback',broken?'Bug reports':'Product team')},
 intent(n){const msg=['Can I get a quote?','Login is broken','Call tomorrow?'][n%3];const key=msg.toLowerCase().match(/quote|broken/);return flow(msg,key?'Match “'+key[0]+'”':'No match',key?key[0]==='quote'?'Sales':'Support':'Human review')}
};
function flow(input,test,result){return '<div class="screenPad flowScreen">'+[input,test,result].map((s,j)=>'<div style="--i:'+j+'"><small>'+['INPUT','RULE','RESULT'][j]+'</small><b>'+s+'</b></div>').join('')+'</div>'}
function show(room){
 const data=rooms[room];
 document.getElementById('roomTitle').textContent=data.title;document.getElementById('roomAbout').textContent=data.intro;
 const stack=document.getElementById('projectStack');stack.innerHTML='';
 data.keys.forEach((key,idx)=>{
  const p=entries[key],card=document.createElement('article');
  card.className='project '+key;card.style.setProperty('--idx',idx);card.style.setProperty('--tone',p.colour);
  card.innerHTML='<div class="cardText"><div class="type"><i>'+p.mark+'</i>'+p.type+'</div><h3>'+p.title+'</h3><h4>'+p.subtitle+'</h4><p>'+p.body+'</p><div class="tags">'+p.tags.map(t=>'<span>'+t+'</span>').join('')+'</div>'+(p.link?'<a target="_blank" rel="noopener" href="'+p.link+'">View on GitHub</a>':'')+'</div><div class="deviceBox"><div class="phone"><div class="glass"><div class="topline"><span>9:41</span><span class="signal">▮▮▮</span></div><div class="appTitle"><i>'+p.mark+'</i>'+p.title+'</div><div class="demoBody" aria-live="polite"></div><button class="run"></button><div class="homebar"></div></div></div><span class="caption">'+p.mode+'</span></div>';
  const body=card.querySelector('.demoBody'), button=card.querySelector('.run');let n=0;
  function update(){body.innerHTML=demos[key](n);button.textContent=(key==='queue'&&n%4===3)||(key==='daily'&&n%5===4)?'Reset':p.demo;button.setAttribute('aria-label',button.textContent+' in '+p.title)}
  update();button.addEventListener('click',()=>{
    n++;update();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     body.animate([{opacity:.48,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
    }
  });
  stack.append(card);
 });
}
window.projectData={rooms,show};
})();
