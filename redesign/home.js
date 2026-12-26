'use strict';
const $ = (selector,root=document)=>root.querySelector(selector);
const $$ = (selector,root=document)=>Array.from(root.querySelectorAll(selector));
const header=$('header'),menu=$('#menu'),hero=$('.hero'),pop=$('#popover');
function setMenu(open){
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>setMenu(!header.classList.contains('open'));
function pinHeader(){header.classList.toggle('opaque',scrollY>36)}
addEventListener('scroll',pinHeader,{passive:true});
pinHeader();
document.addEventListener('click',e=>{
  if(!menu.contains(e.target))setMenu(false);
  if(!e.target.closest('.spots'))hideSpot();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(header.classList.contains('open')){setMenu(false);menu.focus()}
    if(!pop.hidden)hideSpot(true);
  }
});
document.addEventListener('focusin',e=>{
  if(!header.contains(e.target))setMenu(false);
  if(!e.target.closest('.spots'))hideSpot();
});
const sceneInfo={
  morning:{blinds:'The blinds rise with the sun to bring daylight into the living room.',lights:'Indoor lights switch off as daylight fills the house.',alarm:'Disarm the overnight alarm from your phone.'},
  evening:{blinds:'Keep the blinds open for a view of the garden at dusk.',lights:'As the sun sets, warm lighting comes on at 65% brightness.',alarm:'Get a phone alert when a monitored door opens.'},
  night:{blinds:'Close the window coverings for privacy when you say good night.',lights:'Dim the living room and leave the garden lights on.',alarm:'Arm the house for the night and set the door sensors to trigger the siren.'}
};
function loadScenes(){
  for(const img of $$('.pictures [data-src]')){
    img.src=img.dataset.src;
    img.removeAttribute('data-src');
  }
}
window.addEventListener('load',()=>setTimeout(loadScenes,400));
for(const b of $$('[data-mode]'))b.onclick=()=>{
  loadScenes();
  const t=b.dataset.mode;
  hero.dataset.time=t;
  $$('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
  $$('.pictures img').forEach(img=>img.classList.toggle('active',img.src.endsWith('/'+t+'.webp')));
  $('#sceneDescription').textContent=Object.values(sceneInfo[t]).join(' ');
};
function hideSpot(focus=false){
  const active=$('.spot[aria-expanded=true]');
  if(active){active.setAttribute('aria-expanded','false');if(focus)active.focus()}
  pop.hidden=true;
}
for(const spot of $$('.spot'))spot.onclick=()=>{
  const wasOpen=spot.getAttribute('aria-expanded')==='true';
  hideSpot();
  if(wasOpen)return;
  const id=spot.dataset.spot;
  spot.setAttribute('aria-expanded','true');
  pop.innerHTML='<strong></strong><p></p>';
  $('strong',pop).textContent=spot.getAttribute('aria-label');
  $('p',pop).textContent=sceneInfo[hero.dataset.time][id];
  pop.append($('#demo-'+id+' .add').cloneNode(true));
  pop.hidden=false;
  const W=pop.offsetWidth,H=pop.offsetHeight,x=spot.offsetLeft,y=spot.offsetTop;
  const side=innerWidth>720;
  pop.style.left=Math.max(15,Math.min(innerWidth-W-15,side?x-W-32:x-W/2))+'px';
  pop.style.top=(side?y-H/2:y-H-32)+'px';
  $('button',pop).focus({preventScroll:true});
};
const rail=$('#films'),all=$('#all'),prev=$('#prev'),next=$('#next');
function updateRail(){
  prev.disabled=rail.scrollLeft<2;
  next.disabled=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-2;
}
rail.addEventListener('scroll',updateRail,{passive:true});
addEventListener('resize',()=>{updateRail();hideSpot();setMenu(false)});
function moveRail(dir){
  const width=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  rail.scrollBy({left:dir*width,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
}
prev.onclick=()=>moveRail(-1);
next.onclick=()=>moveRail(1);
all.onclick=()=>{
  const open=rail.classList.toggle('all');
  all.setAttribute('aria-expanded',String(open));
  all.textContent=open?'Show fewer':'View all solutions';
  prev.hidden=next.hidden=open;
  rail.scrollLeft=0;updateRail();
};
updateRail();

// The existing site uses this storage key. Only service names are saved.
const key='smarthome-cairns-redesign-plan-v1';
const boxes=$$('.group input'),packButtons=$$('[data-pack]');
const features=boxes.map(b=>b.value),packages=packButtons.map(b=>b.dataset.pack);
let saved={};
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
let pack=packages.includes(saved.package)?saved.package:'';
const selected=new Set(features.filter(f=>Array.isArray(saved.features)&&saved.features.includes(f)));
const form=$('#quote-form'),planner=$('#planner'),player=$('#player');
const count=$('#count'),toast=$('#toast');
let toastTimer;
function notify(message){
  toast.textContent=message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('show'),2400);
}
function renderPlan(){
  const items=[pack,...selected].filter(Boolean);
  const n=items.length;
  count.hidden=!n;
  count.textContent=n;
  $('.planBtn').setAttribute('aria-label','My plan, '+n+' selected');
  $('#total').textContent=n?n+' selected':'No selections';
  $('.clear').hidden=!n;
  for(const b of $$('[data-add]')){
    const on=selected.has(b.dataset.add);
    b.setAttribute('aria-pressed',String(on));
    $('span',b).textContent=on?'In my plan':'Add to my plan';
    b.setAttribute('aria-label',(on?'Remove from my plan, ':'Add to my plan, ')+b.dataset.add);
  }
  for(const b of boxes)b.checked=selected.has(b.value);
  for(const b of packButtons)b.setAttribute('aria-pressed',String(b.dataset.pack===pack));
  for(const b of $$('[data-select]'))b.textContent=b.dataset.select===pack?'View package in my plan':'Choose '+b.dataset.select;
  for(const list of $$('.chips')){
    list.replaceChildren();
    if(!n)list.textContent='No selections yet. You can also ask us for advice.';
    items.forEach((item,i)=>{
      const chip=document.createElement('button');
      chip.textContent=item;
      chip.setAttribute('aria-label','Remove '+item);
      chip.insertAdjacentHTML('beforeend','<svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>');
      chip.onclick=()=>{
        if(item===pack)pack='';else selected.delete(item);
        renderPlan();
        (list.children[i]||list.lastElementChild||$('#planTitle')).focus({preventScroll:true});
      };
      list.append(chip);
    });
  }
  form.elements.selected_package.value=pack||'Not sure yet';
  form.elements.selected_features.value=Array.from(selected).join(', ')||'None selected';
  try{localStorage.setItem(key,JSON.stringify({features:Array.from(selected),package:pack}))}catch{}
}
function toggle(name){
  if(selected.has(name))selected.delete(name);else selected.add(name);
  renderPlan();
  if(!planner.open&&!player.open)notify(name+(selected.has(name)?' added to your plan':' removed from your plan'));
}
boxes.forEach(b=>b.onchange=()=>toggle(b.value));
packButtons.forEach(b=>b.onclick=()=>{pack=b.dataset.pack===pack?'':b.dataset.pack;renderPlan()});
$('.clear').onclick=()=>{selected.clear();pack='';renderPlan();packButtons[0].focus({preventScroll:true})};
function showStep(step){
  setMenu(false);hideSpot();
  $('#choices').hidden=$('#planFoot').hidden=step!=='choices';
  $('#contact').hidden=step!=='contact';
  $('#success').hidden=step!=='success';
  $('#planTitle').textContent={choices:'My plan',contact:'Get a free quote',success:'Enquiry sent'}[step];
  if(!planner.open)planner.showModal();
  $('#'+step).scrollTop=0;
  $('#planTitle').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.matches('[data-close]'))b.closest('dialog').close();
  if(b.dataset.add)toggle(b.dataset.add);
  if(b.dataset.select){pack=b.dataset.select;renderPlan();showStep('choices')}
  if(b.matches('[data-plan]'))showStep('choices');
  if(b.matches('[data-quote]'))showStep('contact');
  if(b.dataset.play)play(b.dataset.play);
});
for(const dlg of [player,planner])dlg.addEventListener('click',e=>{
  if(e.target!==dlg)return;
  const r=dlg.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
});
renderPlan();

// Video is fetched on demand only. Keep the original media links as fallbacks.
const video=$('video'),errorBox=$('#videoError');
const original={
  "garage": "garage-control.mp4.mp4",
  "motion": "redesign/corridor-motion-lights.mp4",
  "blinds": "redesign/automatic-blinds.mp4",
  "alarm": "redesign/door-sensors-alarm.mp4",
  "lights": "smart-lights.mp4.mp4",
  "ac": "redesign/ac-control-dec22.mp4",
  "lock": "redesign/keyless-entry.mp4",
  "laundry": "redesign/laundry-alerts.mp4",
  "bedtime": "redesign/good-night-brand-corrected.mp4",
  "tour": "redesign/home-tour-branded-with-audio.mp4"
};
const mediaBase='https://aussiesmarthome.com.au/';
const hosted=new Set(['garage','lock','blinds']);
const onBusinessSite=/^(www\.)?aussiesmarthome\.com\.au$/.test(location.hostname);
function play(id){
  const source=$('#demo-'+id);
  const title=source?$('h3',source).textContent:'Smart home tour';
  $('#filmTitle').textContent=title;
  video.setAttribute('aria-label',title);
  $('.film-foot p').textContent=source?$('p',source).textContent:'A 35-second tour of lighting, climate and bedtime routines.';
  const controls=$('.film-foot div');
  controls.replaceChildren();
  if(source)controls.append($('.add',source).cloneNode(true));
  else{
    const link=document.createElement('a');
    link.href='#solutions';link.className='under';link.textContent='Explore solutions';
    link.onclick=()=>player.close();
    controls.append(link);
  }
  $('a',errorBox).href=mediaBase+original[id];
  errorBox.hidden=true;
  player.showModal();
  const candidates=onBusinessSite||hosted.has(id)?[mediaBase+original[id],'https://cdn.jsdelivr.net/gh/saro8998/smarthome@main/'+original[id]]:['films/'+id+'.mp4',mediaBase+original[id]];
  function trySource(){
    if(!player.open)return;
    if(!candidates.length){errorBox.hidden=false;return}
    video.src=candidates.shift();
    video.play().catch(()=>{ /* Leave native playback controls available. */ });
  }
  video.onerror=trySource;
  trySource();
}
player.onclose=()=>{video.onerror=null;video.pause();video.removeAttribute('src');video.load()};

let sending=false;
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(sending||!form.reportValidity()||form.elements._gotcha.value)return;
  renderPlan();
  const send=$('[type=submit]',form),feedback=$('#feedback');
  sending=send.disabled=true;
  feedback.hidden=true;
  send.textContent='Sending…';
  form.setAttribute('aria-busy','true');
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),20000);
  try{
    const data=new FormData(form);
    const result=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal});
    if(!result.ok)throw new Error('Rejected');
    form.reset();renderPlan();
    if(planner.open&&!$('#contact').hidden)showStep('success');
    else notify('Your enquiry was sent.');
  }catch(err){
    feedback.textContent=err.name==='AbortError'?'We couldn’t confirm delivery. Your details are still here. Please check your connection before trying again.':'We couldn’t send your enquiry. Your details and plan are still here. Please try again shortly.';
    feedback.hidden=false;
    if(planner.open&&!$('#contact').hidden)feedback.focus();else notify('Delivery unconfirmed. Reopen your quote to check.');
  }finally{
    clearTimeout(timer);
    sending=send.disabled=false;
    send.textContent='Request my free quote';
    form.removeAttribute('aria-busy');
  }
});
function followLink(){
  const alias={'#demo-corridor-motion-lights':'motion','#demo-automatic-blinds':'blinds','#demo-door-sensors-alarm':'alarm','#demo-lighting':'lights','#demo-climate':'ac','#demo-keyless-entry':'lock','#demo-laundry-alerts':'laundry','#demo-goodnight':'bedtime'};
  const hash=location.hash;
  if(hash==='#builder')showStep('choices');
  if(hash==='#contact')showStep('contact');
  if(alias[hash])$('#demo-'+alias[hash]).scrollIntoView({block:'center'});
}
addEventListener('hashchange',followLink);
followLink();
