import {gardenWish} from './views/Wish'
import {wishStatus,contribute,wishes} from './core/wishes'
import {progress,feast} from './views/Harvest'
import {nextDinner} from './core/harvest'
import {kitchen,soupLabel} from './views/Soup'
import {formOf} from './garden/Residents'
import {requiredLP} from './core/year'
import {dayView} from './views/Day'
import {readDay,steps as daySteps} from './core/day'
import './styles.css';
import {yearView,gift,} from './views/Year';
import {yearState,seasonOf} from './core/year';
import {summer,ico,sprite,hosts} from './views/Summer';
import {mountSky} from './views/Sky';

import { setSoundEnabled } from './core/audio';
import { decryptVault } from './core/crypto';
import { initNativeShell, isNativeApp } from './core/native';
import { stopSpeaking } from './core/speech';
import { logMilestone,freshState,replaceSave,KEY_CODE, LVL_PASS, isLevelOpen, levelLP, loadState,lvlTag, saveState, totalLP } from './core/state';
import { createTaskGenerator } from './core/taskGen';
import { renderGateView } from './views/GateView';
import { mountGardenView } from './views/GardenView';
import { renderGlossaryView } from './views/GlossaryView';
import { renderPathView } from './views/PathView';
import { renderPracticeView } from './views/PracticeView';
import { renderProfileView } from './views/ProfileView';
import { renderTaskView } from './views/TaskView';
import { showOnboardingTour } from './ui/onboarding';


import {projects,seasons as seasonNames,gifts,unlocks,giftCount,displayed} from './core/year';
import {playSfx,ensureCtx} from './core/audio';
import {esc} from './ui/helpers';
import {getOrderById,getScaledOrder,canFulfillOrder} from './garden/kitaKitchen';
import {CROPS} from './garden/GardenEngine';
import {WILDLIFE,WILDLIFE_IDS} from './garden/wildlifeVisitors';
import './hof.css';
const people={Mila:'mila',Sami:'sami',Nora:'nora'};
const app=document.getElementById('app');
let state=loadState(),bank=null,vault=null,profile='vitrine',dispose=null;
const generator=createTaskGenerator(()=>bank.bank,()=>state);
function cleanupView(){ stopSpeaking();dispose?.();dispose=null }
initNativeShell(()=>{
 const modal=document.querySelector('dialog[open]');
 if(modal){modal.close();return true}
 if(document.querySelector('.px')?.dataset.mode==='0')return false;
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));return true
});
if(import.meta.env.PROD&&!isNativeApp()&&'serviceWorker' in navigator)
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
const orchestra=(()=>{
 const $=s=>document.querySelector(s);
 const titles=['Apfelduft','Lichter im Schnee','Papierflügel','Barfuß am Steg'];
 const seasons=['Herbst','Winter','Frühling','Sommer'];
 const key='sonnenwinkel.music.1';
 let enabled=state.sound,vol=44,ctx,bus,tone,last=-1,live=null,gen=0,scene=0,active=false,err=false;
 let quiet=false,reading=false;
 try{const p=JSON.parse(localStorage.getItem(key));if(typeof p?.enabled==='boolean')enabled=p.enabled;if(p?.vol>=0&&p.vol<=100)vol=Number(p.vol)}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({vol,enabled}))}catch{}};
 const box=document.createElement('dialog');
 box.id='musicBox';box.setAttribute('aria-labelledby','musicTitle');
 box.innerHTML=`<form method="dialog"><div class="mxRow"><span class="mxTag">SONNENWINKEL</span><button aria-label="Schließen" class="mxClose">×</button></div>
 <h2 id="musicTitle">Musik &amp; Klänge</h2>
 <div class="mxRecord"><span aria-hidden="true">♫</span><div><small id="mxSeason"></small><b id="mxName"></b></div></div>
 <label class="mxRow">Musik<input type="checkbox" id="mxOn" role="switch"></label>
 <div class="mxRow"><input type="range" min="0" max="100" step="1" id="mxSlider" aria-label="Musiklautstärke"><output id="mxValue" for="mxSlider"></output></div>
 <label class="mxRow">Spieleffekte<input type="checkbox" id="mxFX" role="switch"></label>
 <p id="mxHelp">Beim Rechnen und Vorlesen wird die Musik automatisch leiser.</p>
 <button class="mxDone">Zurück zum Spiel</button></form>`;
 document.body.append(box);
 const go=$('#mxOn'),fx=$('#mxFX'),slider=$('#mxSlider');
 const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" width="21" height="21" aria-hidden="true"><path d="M9 17V6L21 3V14M9 10L21 7"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5"/><ellipse cx="18" cy="14.5" rx="3" ry="2.5"/></svg>';
 function refresh(){
  for(const btn of document.querySelectorAll('#yr-audio,#sw-audio,.musicKey,#gMusicBtn')){
   if(btn.dataset.mx!=='1'){
    btn.dataset.mx='1';btn.setAttribute('aria-label','Musik und Spieleffekte');btn.setAttribute('aria-haspopup','dialog');btn.removeAttribute('aria-pressed');
    btn.innerHTML=icon+(btn.id==='gMusicBtn'?' Musik':'');
   }
   btn.classList.toggle('mxOff',!enabled||!vol);
   btn.title='Musik und Spieleffekte · '+titles[scene];
  }
  if(!box.open)return;
  go.checked=enabled;fx.checked=state.sound;slider.value=vol;
  $('#mxValue').value=vol+' %';$('#mxSeason').textContent=seasons[scene];$('#mxName').textContent=titles[scene];
  $('#mxHelp').textContent=err?'Die Musikwiedergabe ist in diesem Browser nicht verfügbar.':'Beim Rechnen und Vorlesen wird die Musik automatisch leiser.';
 }
 function mix(){
  if(!ctx)return;
  let t=ctx.currentTime;
  const dim=reading?.12:quiet?.42:1;
  bus.gain.setTargetAtTime(enabled&&!document.hidden?.74*Math.pow(vol/100,1.3)*dim:0,t,enabled?.13:.028);
  tone.frequency.setTargetAtTime(quiet?3700:13500,t,.25);
 }
 function fadeOut(){
  if(!live)return;
  const {source,gain}=live, t=ctx.currentTime;live=null;
  gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.22);source.stop(t+1.4);
 }
 let decoded=null;
 async function soundtrack(){
  if(!active||!ctx||document.hidden)return;
  if(!enabled||!vol){last=-1;gen++;fadeOut();return}
  if(scene===last)return;
  const id=++gen,track=last=scene;
  try{
   if(decoded?.k!==track){
    const response=await fetch('./'+track+'.mp3');
    const buf=await ctx.decodeAudioData(await response.arrayBuffer());
    if(id!==gen)return;
    decoded={k:track,buf};
   }
   const source=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime+.02;
   source.buffer=decoded.buf;source.loop=true;
   source.connect(gain);gain.connect(tone);
   gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(1,t+(live?.85:.45));
   fadeOut();live={source,gain};source.onended=()=>{source.disconnect();gain.disconnect()};
   source.start(t);err=false;refresh()
  }catch(e){if(id===gen){last=-1;err=true;refresh()}}
 }
 function wake(){
  if(document.hidden)return;
  active=true;
  if(!ctx){
   if(!enabled||!vol)return;
   ctx=ensureCtx();if(!ctx){err=true;refresh();return}
   bus=ctx.createGain();bus.gain.value=0;tone=ctx.createBiquadFilter();tone.type='lowpass';tone.Q.value=-2;
   tone.connect(bus);bus.connect(ctx.destination);mix();
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  soundtrack();
 }
 function scan(){
  const place=$('.ys-picture');
  scene=$('.sw-storybook')?1:$('.sw .sw-scene')?3:$('.px')?({spring:2,summer:3,autumn:0,winter:1}[state.farm32.season]??2):place?Number(place.className.match(/place-(\d)/)?.[1]||0):$('.sw .sw-scene')?3:$('.sw-storybook')?1:$('#gMusicBtn')?2:scene;
  quiet=!!$('#pxStudy:not([hidden]) #taskForm,#farmBook:not([hidden]) #yr-form,.app-shell #taskForm,#gardenProject:not([hidden]) #sw-form,#dayPanel:not([hidden]) #day-form,#mainPane,.sw-storybook,.sky-stage');
  refresh();mix();soundtrack();
 }
 document.addEventListener('pointerdown',wake,true);
 document.addEventListener('keydown',wake,true);
 document.addEventListener('click',e=>{
  const btn=e.target.closest?.('#yr-audio,#sw-audio,.musicKey,#gMusicBtn');
  if(btn){e.preventDefault();e.stopImmediatePropagation();box.showModal();refresh()}
  wake()
 },true);
 box.addEventListener('click',e=>{if(e.target===box)box.close()});
 go.onchange=()=>{enabled=go.checked;if(enabled&&!vol)vol=44;save();wake();mix();refresh()};
 slider.oninput=()=>{vol=+slider.value;enabled=vol>0;save();wake();mix();refresh()};
 fx.onchange=()=>{state.sound=fx.checked;setSoundEnabled(state.sound);saveState(state);if($('#soundChk'))$('#soundChk').checked=state.sound;if(state.sound)playSfx('pet');refresh()};
 function visibility(){
  if(document.hidden){mix();if(ctx)ctx.suspend().catch(()=>{})}
  else if(active){wake();mix()}
 }
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pageshow',visibility);
 setInterval(()=>{let now=!!window.speechSynthesis?.speaking;if(now!==reading){reading=now;mix()}},200);
 new MutationObserver(scan).observe($('#app'),{childList:true});
 function chime(kind){
  if(!state.sound)return;
  const ac=ensureCtx();if(!ac)return;
  const seq={lumi:[76,83,88,86,83,90],mila:[72,76,79],sami:[67,71,74],nora:[60,67,72],kaya:[65,69,72,77],win:[64,67,69,72,76],point:[67,72],harvest:[64,69,72],pet:[69,72],seed:[64,67],mail:[62,69],water:[62,64,69],hoe:[43,36]}[kind]||[67];
  const shift=[0,2,5,-2][scene];
  const start=ac.currentTime;
  seq.forEach((m,i)=>{
   const at=start+i*(kind==='win'?.105:.073),d=kind==='win'?.83:kind==='hoe'?.095:.38;
   for(const [ratio,amp] of [[1,.074],[2.003,.014],[3.98,.004]]){
    const o=ac.createOscillator(),g=ac.createGain();
    o.frequency.value=ratio*440*Math.pow(2,(m+shift-69)/12);
    g.gain.setValueAtTime(.00001,at);g.gain.linearRampToValueAtTime(amp,at+.009);
    g.gain.exponentialRampToValueAtTime(.00001,at+d/Math.sqrt(ratio));
    o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+d+.01)
   }
  })
 }
 return {chime,scan}
})();


const grove=(()=>{
 let engine=null;
 const root=s=>app.querySelector(s);
 function start(next){
  // Destroying the previous garden saves its position. Replace the save only afterwards.
  cleanupView();
  if(next){
   state=next;
   profile='vitrine';
   replaceSave(state)
  }
  setSoundEnabled(state.sound);document.body.classList.remove('focus-mode');window.scrollTo(0,0);
  const f=state.farm32;
  let seasonIndex=seasonOf(state.year?.selected??0);
  const seasons=['autumn','winter','spring','summer'];
  f.season=seasons[seasonIndex];
  app.innerHTML='<div class="px"><header><div class="pxLogo">'+ico('sun')+'<div>Sonnenwinkel<small>MATHOLIA</small></div></div><button id="pxStock" aria-label="Lernpunkte und Lernstand ansehen"></button><button id="pxYear">'+ico('book')+' Kita-Jahr</button><button class="musicKey">♫</button></header><main id="pxRoot"></main></div>';
  const main=root('#pxRoot');
  const cleanup=mountGardenView(main,state,{onPlotTap:()=>{if(mode!==0)finish()},onBind:bind,onVisitGift:visitGift,onMeet:meet,onHudUpdate:update,onOpenMath:learn,onOpenProfile:v=>{profile=v;secondary('profile')}});
  const card=root('.garden-card');
  const side=document.createElement('aside');side.className='pxSide';card.append(side);
  side.innerHTML='<div id="pxGoal"></div><div id="pxTools"></div><div id="pxStudy" hidden></div>';
  const tools=root('#pxTools');
  for(const id of ['gOutdoorDock','gIndoorDock','gSeedBar','gDecoBar'])tools.append(root('#'+id));
  tools.append(root('.garden-actions'));
  const world=document.createElement('section');world.className='pxWorld';
  card.prepend(world);
  for(const e of [...card.children])if(e!==world&&e!==side)world.append(e);
  const guide=document.createElement('div');guide.className='pxGuide';guide.innerHTML='<span>WASD / Pfeile · Laufen</span><span>E · Reden</span><span>Leertaste · Werkzeug</span><span>1–5 · Wechseln</span>';world.append(guide);
  const study=root('#pxStudy');
  
  root('#gSeasonSel').addEventListener('change',()=>orchestra.scan());
  function update(){
   const current=seasonOf(state.year?.selected??0);
   if(current!==seasonIndex){
    seasonIndex=current;const select=root('#gSeasonSel');select.value=seasons[current];select.dispatchEvent(new Event('change'))
   }
   refreshStock();paintHead();gardenSummary()
   for(const node of side.querySelectorAll('[data-wish-slot]')){
    const html=gardenWish(state,+node.dataset.wishSlot,node.dataset.place);
    if(node.innerHTML!==html)node.innerHTML=html
   }
  }
  function refreshStock(){
   root('#pxStock').setAttribute('aria-label',state.sun+' Sonnen, '+state.water+' Wasser, '+totalLP(state)+' Lernpunkte. Lernstand ansehen');
   root('#pxStock').innerHTML='<b>☀ '+state.sun+'</b><b>💧 '+state.water+'</b><b>◆ '+totalLP(state)+' LP</b>';
  }
  // Three destinations, one current learning session. Keep inputs mounted while away.
  const rail=document.createElement('nav');rail.className='farmNav';rail.setAttribute('aria-label','Hofbereiche');
  rail.innerHTML=['Garten','Lernweg','Menü'].map((name,i)=>'<button data-tab="'+i+'">'+ico(['herb','book','flag'][i])+name+'</button>').join('');
  root('#pxYear').replaceWith(rail);
  const tab=i=>rail.children[i],goal=root('#pxGoal');
  const section=(id)=>{const a=document.createElement('section');a.id=id;a.hidden=true;side.append(a);return a};
  const book=section('farmBook'),menu=section('farmMenu'),planner=section('seasonPlan'),shelf=section('giftCase');
  const banner=document.createElement('div');banner.className='pathHead';side.prepend(banner);
  let mode=0,lesson=-1,bookClean=null,oldIndex=-1,gate=false,last=0,returning=0,course=0,queued=null;
  state.year=yearState(state.year);
  const day=state.dayStory??=readDay(null);
  const dayPanel=section('dayPanel'),projectPanel=section('gardenProject');
  const projectNames=['Baumhaus','Kräuterkiste','Picknick','Sommerfest','Projektheft'];
  function visitProject(from){
   const n=state.summer?.scores.length||0;
   const chapter=Math.min(3,Math.floor(n/3)),host=hosts[chapter];
   function open(){
    change(9);
    if(!projectPanel.children.length||+projectPanel.dataset.chapter!==chapter||n===12){
     summer(projectPanel,state,{garden:show=>{finish();if(show)engine.revealProject()},visit:()=>{projectPanel.replaceChildren();visitProject()},refresh:update});
    }
    orchestra.scan()
   }
   if(from===host)return open();
   finish();approach(host,open)
  }
  const offerDay=()=>day.results.length<daySteps.length&&(!totalLP(state)||day.results.length>0||day.draft.length||day.help);
  function approach(id,arrive){
    if(!engine)return;
    if(window.scrollY>80)window.scrollTo(0,0);
    engine.walkTo(id,arrive)
  }
  function visitDayStep(){
    const current=daySteps[day.results.length];
    if(!current)return openDay();
    if(mode!==0)finish();
    if(engine?.mode==='indoor')engine.exitIndoor();
    approach(current.person,openDay)
  }
  function openDay(){
    if(engine?.mode==='indoor')engine.exitIndoor();
    change(8);
    dayView(dayPanel,state,{progress:showProgress,visit:visitDayStep,garden:finish,study:()=>run(recommended()),refresh:()=>{update();engine?.refreshHud()}});
    orchestra.scan()
  }
  const stall=document.createElement('section');
  stall.id='orchard';stall.hidden=true;side.append(stall);
  const talk=document.createElement('dialog');
  talk.className='courtyardTalk';
  talk.setAttribute('aria-labelledby','speakerName');
  app.append(talk);
  talk.onclose=()=>{if(!talk.open)engine?.releaseSpeaker()};
  talk.onclick=e=>{if(e.target===talk){const r=talk.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)talk.close()}};
  function shareHarvest(li){
   const w=wishStatus(state,li);
   if(!w||w.shared)return;
   finish();
   if(engine.mode==='indoor')engine.exitIndoor();
   if(w.action==='seed'){
    root('[data-gtool=seed]').click();
    root('#gSeedChips [data-crop="'+w.crop+'"]')?.click()
   }else if(w.action==='water')root('[data-gtool=water]').click();
   else if(w.action==='give'){
    const id=people[w.who];
    approach(id,()=>{
     if(talk.open||!contribute(state,li))return;
     logMilestone(state,'🌱',w.title+' mit '+w.who);
     saveState(state);engine.refreshHud();playSfx('win');
     talk.innerHTML='<div class="visitTop"><div class="visitArt">'+sprite(id)+'</div><div><small>'+w.who+'</small><h2 id="speakerName">'+w.title+'</h2></div></div><p>„'+w.memory+'“</p><p>Auf dem Gartentisch neben der Kita steht jetzt euer gemeinsames Werk.</p><div class="visitActions"><button data-close>Im Garten ansehen</button><button data-continue>Weiterlernen →</button></div>';
     talk.querySelector('[data-close]').onclick=()=>talk.close();
     talk.querySelector('[data-continue]').onclick=()=>{talk.close();learn()};
     talk.showModal()
    })
   }
  }
  side.addEventListener('click',e=>{
   const button=e.target.closest('[data-wish]');
   if(button)shareHarvest(Number(button.dataset.wish))
  });
  function visitFeast(){
   finish();
   if(engine.mode==='indoor')engine.exitIndoor();
   approach('kaya',()=>feast(talk,state,harvestActions))
  }
  const harvestActions={refresh:()=>{update();engine.refreshHud()},dinner:visitFeast,home:()=>{
   finish();
   if(engine.zoom)root('#gZoomBtn')?.click()
  }};
  const showProgress=()=>progress(talk,state,harvestActions);
  root('#pxStock').onclick=showProgress;
  function meet(id){
    if(talk.open||mode===7)return;
    if(id==='kaya')orchestra.chime(id);
    if(id==='kaya'&&state.soup==='served'&&nextDinner(state).open)return feast(talk,state,harvestActions);
    if(id==='kaya')return kitchen(talk,state,{home:finish,learn:()=>learn(),refresh:()=>{update();engine.refreshHud()}});
    const n=state.summer?.scores.length||0, step=Math.floor(n/3);
    const fox=id==='lumi',first=fox&&!state.metLumi;
    const title={mila:'Mila',sami:'Sami',nora:'Nora',lumi:'Lumi'}[id];
    const project=projectNames[step];
    const form=['Funke','Blattfuchs','Sonnenfuchs','Mondwächter','Sternenfuchs'][Math.floor((state.skyStars?.filter(Boolean).length||0)/4)];
    const lines={
      mila:['Von hier oben könnte ich bis zum Kirchturm sehen! Hilfst du mir, den Boden für unser Baumhaus zu planen?',
        'Mein Lieblingsplatz ist am Fenster. Sami möchte vor der Leseecke Minze pflanzen.',
        'Ich habe Äpfel eingepackt. Nora überlegt noch, wie viel Schorle wir brauchen.',
        'Ich halte die Schnur. Welcher Wimpel kommt als Nächstes dran?',
        'Siehst du die Lichter? Das schönste am Fest war die Geschichte unter unserer Eiche.'],
      sami:['In meinem Buch wohnt ein kleiner Fuchs. Ich glaube, ich habe seinen Schwanz am Teich gesehen. Mila plant eine Leseecke für uns.',
        'Wenn ich die Minze ganz an den Rand setze, passt noch eine Pflanze hinein. Zählst du mit?',
        'Die Minze duftet schon! Nora braucht Hilfe mit den Getränken fürs Picknick.',
        'Ich bringe das Buch mit. Mila hat schon die Wimpel ausgepackt.',
        'Heute lese ich vor. Hast du Lumi am Teich entdeckt?'],
      nora:['Mila möchte eine Leseecke in der Eiche. Lass uns prüfen, wie viel Platz wir brauchen.',
        'Unser Baumhaus steht. Sami hat die erste Kräuterkiste mitgebracht.',
        'Alle kommen zum Picknick. Hilfst du mir, die Getränke gerecht aufzuteilen?',
        'Ein letzter Blick aufs Budget, dann können wir die Lampions aufhängen.',
        'Alle vier Projekte sind fertig. Schau mal, was wir zusammen im Hof verändert haben.']
    };
    const delivery=wishes.find(w=>people[projects[w.level][2]]===id&&state.year.chapters[w.level].steps.length===3&&!state.year.chapters[w.level].shared&&f.basket[w.crop]>=2);
    const currentWish=wishStatus(state,active());
    const recollection=currentWish?.shared&&people[currentWish.who]===id?currentWish.memory+' ':'';
    const memory=recollection||(id==='mila'&&n>=3?'Gestern habe ich in „'+esc(state.summer.house)+'“ bis zum Abend gelesen. ':id==='sami'&&day.results.length>=2?'Die fünf Minztöpfe vom Morgen duften immer noch. ':id==='nora'&&state.soup==='served'?'Nach der Suppe waren alle Schüsseln leer. ':'');
    const line=fox?(first?'Unter dem raschelnden Schilf blitzt ein goldener Stern auf. Ein Fuchs schiebt dir ein Buch vor die Füße. Die erste Seite schwebt davon …':'Lumi stupst das Buch an. Auf der nächsten Seite warten die Himmelsgärten.') : memory+lines[id][step];
    const indoors=id==='nora'&&engine?.mode==='indoor';
    const currentDay=daySteps[day.results.length];
    const visitDay=id==='nora'||currentDay?.person===id;
    const dayLabel=currentDay?.title||'Unser Tisch am Teich';
    talk.innerHTML='<div class="visitTop"><div class="visitArt">'+sprite(id,fox?formOf(state):0)+'</div><div><small>'+(fox?form:indoors?'Kita · Gruppenraum':'Sommerfest · '+n+'/12')+'</small><h2 id="speakerName">'+title+'</h2></div><button aria-label="Schließen" data-close>×</button></div><p>'+line+'</p>'+
      '<div class="visitActions">'+(delivery?'<button data-deliver>'+delivery.title+' · 2 '+delivery.label+' geben</button>':'')+(visitDay?'<button data-day>'+dayLabel+' →</button>':'')+(indoors?'<button data-lesson>Im Kita-Jahr weiter →</button>':'')+
      '<button data-play>'+(fox?'Lumis Buch öffnen':step<4&&id!==hosts[step]?'Mit '+['Mila','Sami','Nora','Mila'][step]+' weiter':project+(step===4?' ansehen':n%3?' fortsetzen':' starten'))+' →</button>'+
      '<button data-close>Hierbleiben</button></div>';
    talk.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>talk.close());
    if(delivery)talk.querySelector('[data-deliver]').onclick=()=>{talk.close();shareHarvest(delivery.level)};
    talk.querySelector('[data-play]').onclick=()=>{talk.close();if(fox)secondary('book');else visitProject(id)};
    if(visitDay)talk.querySelector('[data-day]').onclick=()=>{talk.close();if(currentDay&&currentDay.person!==id)visitDayStep();else openDay()};
    if(indoors)talk.querySelector('[data-lesson]').onclick=()=>{talk.close();if(mode===0)resume();else if(mode!==1&&mode!==2)run(recommended())};
    talk.showModal();
    if(first){state.metLumi=true;saveState(state)}
    orchestra.chime(id)
  }
  function visitGift(k){
   if(k!==displayed(state.year,totalLP(state)))return;
   if(k!==1){collection();return}approach('mila',serve)
  }
  function serve(){
   remember(4);
   change(4);
   if(stall.childElementCount)return;
   stall.innerHTML='<div class="standHead">'+gift(1)+'<div><small>FREIES MISCHEN · OHNE LP</small><h2>Am Saftstand</h2><button id="leaveStall">Zum Garten</button></div></div>'+
    '<h3>Apfelschorle für die Gruppe</h3><p id="mixTask"></p><div class="mixPanel"><div class="mixJug"><i></i></div><div><b id="juiceMl"></b><br><span id="waterMl"></span></div></div>'+
    '<label for="juiceMix">Wie viel Apfelsaft kommt in den Krug?</label><input id="juiceMix" type="range" min="0" step="50"><div class="mixLabels"><span>Nur Wasser</span><span>Nur Saft</span></div>'+
    '<p role="status" id="mixResult"></p><div id="mixActions"><button id="mixTest">Mischung prüfen</button><button id="mixTrain">Weiter mit Mathe →</button></div>';
   const slider=root('#juiceMix'),msg=root('#mixResult'),test=root('#mixTest');
   let count=0,total=0,ratio=0,done=false;
   function pour(){
    const ml=+slider.value;
    root('#juiceMl').textContent=ml+' ml Saft';
    root('#waterMl').textContent=(total-ml)+' ml Wasser';
    root('.mixJug i').style.height=ml/total*100+'%';
    slider.setAttribute('aria-valuetext',ml+' Milliliter Apfelsaft');
    msg.textContent='';msg.className=''
   }
   function next(){
    const [cups,parts]=[[6,3],[5,1],[9,2],[8,3],[10,4],[12,2]][count++%6];if(count>1)remember(4);total=cups*200;ratio=parts;
    root('#mixTask').innerHTML='Mila braucht <b>'+cups+' Gläser mit je 200 ml</b>. Sie mischt einen Teil Apfelsaft mit <b>'+parts+(parts===1?' Teil':' Teilen')+' Wasser</b>.';
    done=false;stall.classList.remove('success');slider.disabled=false;slider.max=total;slider.value=0;test.textContent='Mischung prüfen';root('#mixTrain').textContent='Direkt zu Mathe →';pour()
   }
   slider.oninput=pour;
   test.onclick=()=>{
    if(done){next();slider.focus();return}
    const ml=+slider.value;
    if(ml*(1+ratio)!==total){
     msg.textContent=(ml*(1+ratio)>total?'Zu viel Saft. ':'Noch zu wenig Saft. ')+'Verteile die '+total+' ml auf '+(1+ratio)+' gleich große Teile.';return
    }
    done=true;stall.classList.add('success');slider.disabled=true;msg.className='mixed';
    msg.textContent='Passt! '+total+' ml ÷ '+(1+ratio)+' = '+ml+' ml Saft. Dazu kommen '+(total-ml)+' ml Wasser.';
    state.tasted=true;last=1;state.route=1;saveState(state);paintHead();test.textContent='Noch eine Mischung';root('#mixTrain').textContent='Weiter mit Mathe →';playSfx('point')
   };
   root('#mixTrain').onclick=practice;

   root('#leaveStall').onclick=finish;next()
  }

  function active(){
   let a=state.year.selected;
   return isLevelOpen(state,a)?a:Math.max(0,state.levels.findIndex((v,i)=>i<18&&isLevelOpen(state,i)&&levelLP(state,i)<12))
  }
  function stage(k=active()){
   if(!levelLP(state,k))return 1;
   if(state.year.chapters[k].steps.length<3)return 2;
   if(k===0&&!state.tasted)return 4;
   return 1
  }
  function remember(v){
   last=v;
   if(v===4&&active()!==0)return;
   state.route=v;saveState(state)
  }
  function stepOf(k){
   return Math.min(3,state.year.chapters[k].steps.length+1)
  }
  function recommended(){
   if(levelLP(state,active())<requiredLP(state.year.chapters[active()].steps.length))return 1;
   if(last)return last;
   if(state.route===4&&active()===0&&state.year.chapters[0].steps.length===3)return 4;
   if(state.route===2&&levelLP(state,active())>0&&state.year.chapters[active()].steps.length<3)return 2;
   if(state.route===1)return 1;
   return stage()
  }
  function animatePanel(el){
   if(el&&el.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    el.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'})
  }
  function paintHead(){
   const k=active(),[title,topic,who]=projects[k],lp=levelLP(state,k),steps=state.year.chapters[k].steps.length;
   banner.hidden=mode===3||mode>=5||(mode===0&&offerDay());
   if(banner.hidden)return;
   const mix=(k===0&&steps===3)||mode===4;
   const route=mode||recommended();
   const target=requiredLP(steps),unlocked=lp>=target;
   let html='<button id="pathPicker" title="Kita-Jahr und Level wählen">'+sprite(people[who])+'<span><small>'+lvlTag(k)+' · '+seasonNames[seasonOf(k)]+'</small><b>'+title+'</b></span><i>⌄</i></button>'+
    '<div class="trail"><button data-lane="1" class="'+(route===1?'here':'')+'"><i>'+lp+'/15</i> Mathe</button>'+
    '<button data-lane="2" '+(!unlocked?'disabled title="Ab '+target+' Lernpunkten"':'')+' class="'+(route===2?'here':'')+'"><i>'+(steps===3?'✓':unlocked?steps+'/3':'ab '+target+' LP')+'</i> Auftrag</button>'+
    (mix?'<button data-lane="4" class="'+(route===4?'here':'')+'">'+(state.tasted?'✓ ':'')+'Saftstand</button>':'')+'</div>';
   if(banner.dataset.last===html)return;
   banner.dataset.last=html;banner.innerHTML=html;
   root('#pathPicker').onclick=plan;
   banner.querySelectorAll('[data-lane]').forEach(x=>x.onclick=()=>{const v=+x.dataset.lane;if(v===mode)return;run(v)})
  }
  function gardenSummary(){
   const k=active(),lp=levelLP(state,k),route=recommended(),solved=state.year.chapters[k].steps.length===3;
   const headline=route===4?'Apfelschorle mischen':route===2?solved?'Auftrag geschafft':projects[k][2]+'s Auftrag · '+stepOf(k)+' von 3':projects[k][1];
   const subtitle=route===4?'Mische mit Mila am Saftstand.':route===2?solved?projects[k][5]:projects[k][3]:lp===0?'Mit dem ersten LP in diesem Level beginnt der Auftrag.':!solved&&lp<requiredLP(stepOf(k)-1)?'Auftrag '+stepOf(k)+' von 3 ab '+requiredLP(stepOf(k)-1)+' LP · jetzt '+lp+' LP':lp<12?'Noch '+(12-lp)+' LP bis zum Levelziel.':'Levelziel erreicht · '+lp+' von 15 LP';
   const next=lp>=12&&solved&&k<20&&isLevelOpen(state,k+1)&&route===1&&(!study.querySelector('#taskForm')||!!study.querySelector('#advanceLevel'));
   const cta=next?'Weiter mit '+projects[k+1][0]:route===4?'Zum Saftstand':route===2?solved?'Zum Abschluss':'Auftrag fortsetzen':!lp&&!last?(day.results.length?'Zum Lernweg · '+projects[k][1]:'Erste Aufgabe'):'Weiterlernen';
   const all=Object.values(f.plots).filter(p=>p.cropId),wet=all.filter(p=>p.moisture&&p.stage<4).length,ripe=all.filter(p=>p.stage>=4).length;
   const o=f.activeOrders.map(getOrderById).find(o=>o&&canFulfillOrder(o,f.basket,state))||getOrderById(f.activeOrders[0]);
   const ready=o&&canFulfillOrder(o,f.basket,state);
   const request=gardenWish(state,k,'garden');
   if(offerDay()&&!request){
    const current=daySteps[day.results.length];
    const berries=wishStatus(state,0);
    const tip=berries?.ripe&&!berries.shared&&berries.count<2?'Mila braucht für ihr Kompott zwei Erdbeeren. Tippe auf die reifen Pflanzen.':ripe+' erntereif. Tippe auf die Pflanzen.';
    const invitation='<section class="dayInvite"><div class="visitArt">'+sprite(current.person)+'</div><small>'+current.when+' · Dreisatz</small><h2>'+current.title+'</h2><p>'+['Nora hat für zwölf geplant. Sechs Kinder kommen dazu.','Wie viel Erde brauchen fünf Töpfe?','Diesmal füllen wir nur sechs Gläser.'][day.results.length]+'</p><button class="dayMain" id="dayStart">'+['Nora helfen','Mit Sami pflanzen','Schorle mischen'][day.results.length]+' →</button></section>'+
     (ripe?'<div class="plotTip">'+ico('herb')+'<span>'+tip+'</span></div>':'');
    if(goal.dataset.last!==invitation){goal.innerHTML=invitation;goal.dataset.last=invitation;root('#dayStart').onclick=visitDayStep}
    return
   }
   const soup=state.soup!=='served';
   const dinner=nextDinner(state);
   const party=!soup&&dinner.open;
   const stocked=(f.basket.strawberry||0)>=2||(f.basket.carrot||0)>=2;
   const html='<h2>'+headline+'</h2><p>'+subtitle+'</p><button id="pxSolve">'+cta+' →</button>'+
    (request||'<div class="plotTip">'+ico('herb')+'<span>'+(ripe?'<b>'+ripe+' erntereif.</b> Tippe auf die Pflanzen.':wet?'<b>'+wet+' gegossen.</b> Je Tropfen ein Wachstumsschritt.':'Einmal gießen reicht für drei richtige Lösungen.')+'</span></div>')+
    (soup?'<button id="pxOrder">'+sprite('kaya')+'<span>Suppe für 18<small>'+soupLabel(state)+'</small></span><em>›</em></button>':party?'<button id="pxOrder">'+sprite('kaya')+'<span>'+dinner.item.title+'<small>'+(stocked?'Mit Frau Kaya den Tisch decken':'2 Karotten oder 2 Erdbeeren ernten')+'</small></span><em>›</em></button>':o?'<button id="pxOrder">'+sprite(o.npcId)+'<span>'+esc(o.title)+'<small>'+(ready?'Jetzt liefern →':getScaledOrder(state,o).needs.map(n=>CROPS[n.cropId].name+' '+(f.basket[n.cropId]||0)+'/'+n.qty).join(' · '))+'</small></span><em>›</em></button>':'');
   if(goal.dataset.last!==html){goal.innerHTML=html;goal.dataset.last=html}
   root('#pxSolve').onclick=()=>next?selectLevel(k+1):run(route);
   if(soup){
    root('#pxOrder').onclick=()=>approach('kaya')
   }else if(party){root('#pxOrder').onclick=visitFeast}
   else if(o){root('#pxOrder').onclick=()=>{root('#kTabOrders').click();root('#gKitchenCard').scrollIntoView({block:'start',behavior:'smooth'})}}
  }
  function change(n){
   if(mode!==n)engine?.cancelVisit();
   const panels=[goal,study,book,menu,stall,planner,shelf,extras,dayPanel,projectPanel],prev=mode;
   if(mode===7&&n!==7)cleanExtra();
   if(n===9)world.dataset.focus=engine.mode==='indoor'?'inside':String(Math.min(3,Math.floor((state.summer?.scores.length||0)/3)));
   if(n===prev&&n!==0){paintHead();return}
   if(prev!==n)panels[prev].querySelectorAll('dialog[open]').forEach(d=>d.close());
   mode=n;stopSpeaking();side.classList.toggle('learning',n!==0);
   root('.px').dataset.mode=n;side.dataset.mode=n;
   panels.forEach((el,i)=>el.hidden=n!==i);tools.hidden=n!==0;
   [...rail.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===(n===0||n===8||n===9?0:n===3||n===6||n===7?2:1))));
   if(n===0)update();else paintHead();
   if(prev!==n)animatePanel(panels[n]);
   if(innerWidth<=880||window.scrollY>80)window.scrollTo(0,0);
   side.scrollTop=0;orchestra.scan()
  }
  function finish(){change(0)}
  function run(v){
   if(mode===0&&(v===2||v===4)){
    const who=v===4?'mila':people[projects[active()][2]];
    if(who)return approach(who,()=>openRoute(v))
   }
   openRoute(v)
  }
  function openRoute(v){
   if(!bank)return learn(undefined,undefined,v);
   if(v===4&&giftCount(state.year,totalLP(state))>1)return serve();
   if(v===2&&levelLP(state,active())>0)return mission();
   learn()
  }
  function practice(){
   const k=active();
   
   learn(k)
  }
  function selectLevel(k,desired){
   if(!isLevelOpen(state,k))return;
   if(k!==state.year.selected){
    state.year.selected=k;state.year.season=seasonOf(k);state.route=0;last=0;
    bookClean?.();bookClean=null;oldIndex=-1;lesson=-1;study.innerHTML='';gate=false;saveState(state);
   }
   update();run(desired||recommended())
  }
  function mission(){
   const k=active();
   if(levelLP(state,k)<requiredLP(state.year.chapters[k].steps.length))return learn(k);
   remember(2);change(2);
   if(bookClean&&oldIndex===k&&book.querySelector('#yr-form')&&state.year.chapters[k].steps.length<3){paintHead();return}
   bookClean?.();oldIndex=k;
   bookClean=yearView(book,state,bank,{checkTask:(level,step)=>generator.pickFreshTask(level,step),afterStep:()=>{
    if(state.year.chapters[k].steps.length===3){last=0;state.route=0;saveState(state);gardenSummary()}
    side.scrollTop=0;if(innerWidth<=880)window.scrollTo(0,0);animatePanel(book)
   },refresh:()=>{update();engine?.refreshHud()},go:d=>{
    if(d==='garden')return finish();if(d==='feast')return visitFeast();if(d==='mix')return serve();
    if(d==='home')return plan();if(d==='nextLevel')return selectLevel(k+1);
    secondary(d)
   },train:practice},'mission');
   paintHead();orchestra.scan()
  }
  function learn(which,sub,fromGate){
   const idx=typeof which==='number'?which:active();
   if(!isLevelOpen(state,idx))return plan();
   if(!bank){
    queued=()=>typeof fromGate==='function'?fromGate():fromGate&&fromGate!==1?run(fromGate):learn(idx,sub);
    change(1);if(gate)return;
    gate=true;
    renderGateView(study,vault,code=>{const unlocked=decryptVault(vault,code);if(!unlocked)return false;bank=unlocked;gate=false;try{localStorage.setItem(KEY_CODE,code.trim().toUpperCase())}catch{}study.innerHTML='';const action=queued;queued=null;action();return true},finish);
    root('#preview').textContent='Zurück zum Garten';return
   }
   remember(1);change(1);
   if(lesson===idx&&sub===undefined&&root('#pxLesson')){
    if(root('#nextTaskBtn'))root('#nextTaskBtn').click();return
   }
   lesson=idx;state.year.selected=idx;state.year.season=seasonOf(idx);saveState(state);
   study.innerHTML='<div id="pxLesson"></div>';
   renderTaskView(root('#pxLesson'),bank,state,generator,idx,sub,{onBack:finish,onMission:mission,onYard:collection,onOpenGlossary:()=>secondary('glossary'),onOpenGarden:finish,onProceed:()=>selectLevel(idx+1),onStay:()=>remember(1),onSolved:(go,advance)=>{if(go)remember(2);if(advance){last=0;state.route=0;saveState(state)}gardenSummary()},onLayout:fresh=>{
     if(fresh){
      const article=study.querySelector('.ys-work .card'),tray=document.createElement('details');
      tray.className='lessonTools';tray.innerHTML='<summary>Werkzeuge & Teilthemen</summary>';
      for(const row of study.querySelectorAll('.ys-work>.row,.otherTopics,.praxis,.drawer'))tray.append(row);
      article.append(tray)
     }
     side.scrollTop=0;if(innerWidth<=880)window.scrollTo(0,0);animatePanel(study)},onHudUpdate:()=>{update();engine?.refreshHud();orchestra.scan()}});
   update();study.scrollTop=0;orchestra.scan()
  }
  function resume(){if(mode===0&&root('#pxSolve')){root('#pxSolve').click();return}run(recommended())}
  function back(){
   if(mode===7)return returnExtra();if(mode===5||mode===6){
    if(returning===3)return more();
    if(returning>0&&returning<=4){change(returning);return}
   }
   if(mode===3&&course>0){change(course);return}
   finish()
  }
  function plan(){
   if(mode!==5)returning=mode===7?3:mode;
   change(5);
   const current=active();
   planner.innerHTML='<div class="drawerTitle"><h2>Dein Kita-Jahr</h2><button class="dismiss" aria-label="Zurück">×</button></div><div class="seasonRow">'+seasonNames.map((s,i)=>'<button data-season="'+i+'">'+s+'</button>').join('')+'</div><input type="search" id="findLevel" placeholder="Thema oder Auftrag suchen" aria-label="Alle Level durchsuchen"><div id="levelList"></div><label class="freeStudy"><input type="checkbox" id="allowAll" '+(state.freeMode?'checked':'')+'> Alle Level frei üben</label>';
   let season=seasonOf(current);const search=root("#findLevel");
   const draw=()=>{
    const phrase=search.value.toLocaleLowerCase('de').trim();
    planner.querySelectorAll('[data-season]').forEach(b=>b.setAttribute('aria-pressed',String(!phrase&&season===+b.dataset.season)));
    root('#levelList').innerHTML=projects.map(([title,topic],i)=>(phrase?![title,topic,lvlTag(i),...(bank?.bank[i]?.tasks||[]).map(t=>t[0].name)].join(' ').toLocaleLowerCase('de').includes(phrase):seasonOf(i)!==season)?'':'<button data-index="'+i+'" '+(isLevelOpen(state,i)?'':'disabled')+' aria-current="'+(i===current)+'"><i>'+String(i+1).padStart(2,'0')+'</i><span>'+title+'<small>'+topic+(state.year.chapters[i].shared?' · Gemeinsam geschafft':state.year.chapters[i].steps.length===3&&wishes.some(w=>w.level===i)?' · Ernte nachreichen':'')+'</small></span><b>'+(isLevelOpen(state,i)?levelLP(state,i)+' LP':i<18?'12 LP in '+lvlTag(i-1):'12 Level')+'</b></button>').join('');
    if(!root('#levelList').childElementCount)root('#levelList').innerHTML='<p>Kein Treffer im Kita-Jahr.</p>';
    planner.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{
     const li=+b.dataset.index,w=wishStatus(state,li);
     selectLevel(li,w?.finished&&!w.shared?2:undefined)
    })
   };
   search.oninput=draw;planner.querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>{search.value='';season=+b.dataset.season;draw()});
   root('#allowAll').onchange=e=>{state.freeMode=e.target.checked;saveState(state);draw();if(!isLevelOpen(state,current)){returning=0;last=0;state.route=0;state.year.selected=active();saveState(state);update()}};
   planner.querySelector('.dismiss').onclick=back;draw()
  }
  function collection(){
   if(mode!==6)returning=mode===7?3:mode;change(6);
   const k=giftCount(state.year,totalLP(state)),E=displayed(state.year,totalLP(state));
   shelf.innerHTML='<div class="drawerTitle"><h2>Fundstücke · '+k+'/9</h2><button class="dismiss" aria-label="Zurück">×</button></div><p>Wähle ein Fundstück für den Platz neben dem Haus.</p><div class="ys-shelf">'+gifts.map((z,L)=>'<button data-item="'+L+'" aria-pressed="'+(E===L)+'" '+(L>=k?'disabled':'')+'>'+gift(L)+z+'<small>'+(L===E?'Im Hof':L<k?'Aufstellen':L?unlocks[L]+(L===1?' Auftrag':' Aufträge'):'1 Lernpunkt')+'</small></button>').join('')+'</div>';
   shelf.querySelectorAll('[data-item]').forEach(x=>x.onclick=()=>{state.year.display=+x.dataset.item;saveState(state);playSfx('seed');finish()});
   shelf.querySelector('.dismiss').onclick=back
  }
  // Supporting views share the navigation and never tear down a pending lesson.
  const extras=document.createElement('section');
  extras.id='extraView';extras.hidden=true;main.after(extras);
  let stopExtra=null,extraOrigin=3,shown='',scrollBack=0;

  function cleanExtra(){

   if(!shown)return;
   for(const d of extras.querySelectorAll('dialog[open]')){d.onclose=null;d.close()}
   if(typeof stopExtra==='function')stopExtra();
   stopExtra=null;shown='';extras.hidden=true;extras.innerHTML='';
   main.hidden=false;update()
  }
  function returnExtra(){
   const dest=extraOrigin;
   cleanExtra();
   if(dest===3)more();else if([0,1,2,4,5,6,8].includes(dest))change(dest);else finish();
   if(dest===1||dest===2||dest===4){
    side.scrollTop=scrollBack;
    if(innerWidth<=880)window.scrollTo(0,scrollBack)
   }
  }
  function secondary(id){
   if(id==='record')return showProgress();
   if(id==='summer')return visitProject();
   if(id==='day'){visitDayStep();return}
   if(id==='collection'){cleanExtra();return collection()}
   if(id==='year'){cleanExtra();return plan()}
   if(!bank&&id!=='book')return learn(undefined,undefined,()=>{finish();secondary(id)});
   if(mode!==7){extraOrigin=mode;scrollBack=innerWidth<=880?window.scrollY:side.scrollTop}
   cleanExtra();
   change(7);
   main.hidden=true;extras.hidden=false;shown=id;
   const labels={path:'Lernstand',plan:'Wochenpaket',practice:'Üben & Prüfung',profile:'Profil & Sicherung',glossary:'Begriffe',book:'Lumis Buch'};
   extras.innerHTML='<div class="extraBar"><button id="leaveExtra">← '+(extraOrigin===3?'Menü':extraOrigin===0?'Garten':'Zurück')+'</button><b>'+labels[id]+'</b></div><div class="extraPane main-pane"></div>';
   const dest=extras.querySelector('.extraPane');root('#leaveExtra').onclick=returnExtra;
   const shared={
    onOpenLevel:(k,sub)=>{
     cleanExtra();
     if(!isLevelOpen(state,k))return plan();
     if(k!==active()){lesson=-1;oldIndex=-1;bookClean?.();bookClean=null;state.year.selected=k;state.year.season=seasonOf(k)}
     learn(k,sub)
    },
    onOpenGarden:finish,onHudUpdate:()=>{update();engine?.refreshHud()},
    onOpenProfile:v=>{profile=v;secondary('profile')},onRerender:()=>secondary(id),
    onStateReplaced:start,onRestart:askRestart,onLock:()=>{try{localStorage.removeItem(KEY_CODE)}catch{}bank=null;start()}
   };
   if(id==='profile')renderProfileView(dest,vault,bank,state,profile,shared);
   if(id==='glossary')renderGlossaryView(dest,bank);
   if(id==='practice')stopExtra=renderPracticeView(dest,bank,state,generator,shared);
   if(id==='path'||id==='plan'){
    renderPathView(dest,bank,state,shared);
    if(id==='plan'){const hw=dest.querySelector('.hw-box');if(hw)dest.prepend(hw)}
   }
   if(id==='book'){state.metLumi=true;saveState(state);stopExtra=mountSky(dest,state,returnExtra,refreshStock,root('#leaveExtra').textContent)}
   animatePanel(extras);orchestra.scan()
  }

  function askRestart(){
   if(document.querySelector('dialog[open]'))return;
   const dialog=document.createElement('dialog');
   dialog.className='restartPrompt';
   dialog.setAttribute('aria-labelledby','restartTitle');
   dialog.setAttribute('aria-describedby','restartText');
   dialog.innerHTML='<h2 id="restartTitle">Wirklich neu starten?</h2>'+
    '<p id="restartText">Dein Lernfortschritt, dein Garten und alle Aufträge auf diesem Gerät werden gelöscht. Du beginnst wieder bei Level 1.</p>'+
    '<div><button autofocus data-no>Nein</button><button data-yes>Ja, neu starten</button></div>';
   app.append(dialog);
   dialog.onclose=()=>dialog.remove();
   dialog.querySelector('[data-no]').onclick=()=>dialog.close();
   dialog.querySelector('[data-yes]').onclick=()=>{
    if(!dialog.open)return;
    dialog.close();
    start(freshState())
   };
   dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
   };
   dialog.showModal()
  }
  function more(){
   if(mode!==3)course=mode===8||mode===9||mode<5?mode:0;
   change(3);
   const group=(title,links)=>'<h3>'+title+'</h3><div class="quickList">'+links.map(([id,label,icon])=>'<button data-page="'+id+'">'+ico(icon)+'<span>'+label+'</span><b>›</b></button>').join('')+'</div>';
   menu.innerHTML='<div class="drawerTitle"><h2>Menü</h2><button class="dismiss" aria-label="Zurück">×</button></div>'+
    group('Lernen',[['record','Mein Lernstand · Übersicht','note'],['year','Kita-Jahr · Level wählen','book'],['practice','Üben & Prüfung','note'],['plan','Wochenpaket','flag'],['glossary','Begriffe','book'],['path','Lerngebiete im Detail','sun']])+
    group('Auf dem Hof',[['day',day.results.length===3?'Unser Tisch am Teich':'Ein Tag am Teich','jug'],['collection','Fundstücke','herb'],['summer',projectNames[Math.floor((state.summer?.scores.length||0)/3)],'sun'],['book','Lumis Buch','book']])+
    '<details class="animalBook"><summary>Tieralbum · '+f.spottedWildlife.length+'/4</summary><div class="wildList">'+WILDLIFE_IDS.map(id=>'<div class="'+(f.spottedWildlife.includes(id)?'seen':'')+'"><i style="background-image:url('+'./assets/wildlife_hd.png'+');background-position:'+WILDLIFE_IDS.indexOf(id)*100/3+'% 0"></i>'+WILDLIFE[id].shortName+'</div>').join('')+'</div><p>Nach acht gelösten Aufgaben kann ein Wildtier vorbeikommen. Zwischen Besuchen liegen mindestens zehn Minuten.</p></details>'+
    '<button id="settings">Profil & Sicherung →</button><button id="restartGame">Spiel neu starten</button>';
   menu.querySelector('.dismiss').onclick=back;
   root('#restartGame').onclick=askRestart;
   root('#settings').onclick=()=>secondary('profile');
   menu.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>secondary(b.dataset.page))
  }
  tab(0).onclick=finish;tab(1).onclick=()=>{if(mode===1||mode===2||mode===4)return;if(mode===7&&[1,2,4].includes(extraOrigin))return returnExtra();resume()};tab(2).onclick=()=>mode===3?back():more();
  const onEscape=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&mode)back()};
  window.addEventListener('keydown',onEscape);
  change(0);

  function keys(e){
   if(mode||talk.open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
   if(e.key.startsWith('Arrow'))e.preventDefault();
   if(/^[1-5]$/.test(e.key)&&engine?.mode==='outdoor')root('#gOutdoorDock').children[+e.key-1].click()
  }
  window.addEventListener('keydown',keys);
  update();orchestra.scan();
  dispose=()=>{talk.remove();window.removeEventListener('keydown',keys);window.removeEventListener('keydown',onEscape);if(typeof stopExtra==='function')stopExtra();bookClean?.();cleanup();engine=null}
 }
 function bind(e){engine=e}
 function growing(st){
  let count=0;
  for(const [key,p] of Object.entries(st.farm32.plots)){
   if(!p.cropId||p.stage>=4||!p.moisture)continue;
   count++;if(engine&&engine.st===st){const [x,y]=key.split(',').map(Number);engine.showGrowth(x,y,p.stage===3)}
  }
  return count
 }
 return {start,bind,growing}
})();




window.addEventListener('garden-growth',()=>grove.growing(state));
async function boot() {
  try {
    const res = await fetch('./content/vault.json');
    vault = (await res.json());
    let savedCode = '';
    try { savedCode = localStorage.getItem(KEY_CODE) || ''; } catch {}
    if (savedCode) {
      const dec = decryptVault(vault, savedCode);
      if (dec) {
        bank = dec;
        grove.start();
        return;
      }
    }
    grove.start();
  } catch (err) {
    app.innerHTML = `<div class="app-shell"><div class="main-pane"><div class="card"><h2>Startfehler</h2><p class="small">Die verschlüsselte Lernwelt (<code>content/vault.json</code>) konnte nicht geladen werden.</p></div></div></div>`;
    console.error(err);
  }
}

void boot();
