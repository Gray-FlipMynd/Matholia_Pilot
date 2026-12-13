import {gardenWish} from './Wish';
import {wishStatus} from '../core/wishes';
import {nextDinner} from '../core/harvest.ts';
import {findIcon} from '../garden/Finds.ts';
import {advanceWateredCrops} from '../core/state';
import {matchField} from '../core/mathEval';
import type {TaskItem} from '../types';
import {workbench,attachBench} from './Workbench';
import {requiredLP,projects,yearState,seasonOf,seasons,places,correct,done,giftCount,displayed,gifts,unlocks} from '../core/year';
import {levelLP,lvlTag,totalLP,isLevelOpen,masteredMBA,saveState,markActiveDay,logMilestone,recordTodayStat,LVL_PASS} from '../core/state';
import {getSrsOverview} from '../core/srs';
import {playSfx,setSoundEnabled} from '../core/audio';
import type {SaveState,VaultPayload} from '../types';
import {esc} from '../ui/helpers';
import {ico,sprite} from './Summer';
import './year.css';

export type Route='feast'|'mix'|'nextLevel'|'path'|'practice'|'profile'|'glossary'|'garden'|'home'|'summer'|'book'|'collection'|'level'|'mission'|'plan';
type Links={refresh:()=>void,afterStep:()=>void,checkTask:(level:number,step:number)=>TaskItem,go:(route:Route)=>void, train:(li:number,si?:number)=>void};
export const gift=(i:number)=>`<i class="ys-gift gift-${i}" style="background-image:url(${findIcon(i)})" aria-hidden="true"></i>`;
const people:Record<string,string>={Mila:'mila',Sami:'sami',Nora:'nora'};
export function stage(li:number,st:SaveState){
  const season=seasonOf(li),[name,,who]=projects[li];
  const count=st.year?.chapters[li]?.steps.length||0;
  return `<div class="ys-picture place-${season}" role="img" aria-label="${places[season]} · ${name}">
      <span class="ys-plaque">${ico(season===3?'sun':'herb')}${places[season]}</span>
      <span class="ys-actor">${sprite(people[who])}</span>
      <span class="ys-friend">${sprite(who==='Sami'?'mila':'sami')}</span>
      <span class="ys-pet">${sprite('lumi')}</span>
      ${count===3?`<span class="ys-trophy">${gift([2,3,5,7][season])}</span>`:''}
      ${Array.from({length:season===1?22:9},(_,i)=>`<i class="mote" style="left:${(i*41)%98}%;top:${(i*19)%72}%;animation-delay:-${i*.64}s"></i>`).join('')}
    </div>`;
}
function meter(v:number,max:number){return `<span class="ys-bar"><i style="width:${100*v/max}%"></i></span>`;}
export function yearView(root:HTMLElement,st:SaveState,data:VaultPayload|null,cb:Links,mode:Route){
  const y=st.year??=yearState(null);
  const el=<T extends HTMLElement=HTMLElement>(id:string)=>root.querySelector<T>('#yr-'+id)!;
  const listen=(id:string,fn:()=>void)=>{if(el(id))el(id).onclick=fn};
  let message='',reward=-1;
  function draw(){
    const li=y.selected,season=seasonOf(li),project=projects[li],chapter=y.chapters[li],step=chapter.steps.length;
    const [name,topic,who,line,tasks,conclusion]=project;
    const lp=levelLP(st,li),total=totalLP(st),open=isLevelOpen(st,li);
    const inMission=mode==='mission'&&lp>0&&!!data;
    const finished=step===3;
    const target=requiredLP(step);
    const locked=lp<target;
    const count=giftCount(y,total),invitation=nextDinner(st);
    const button=(id:string,text:string)=>`<button class="sw-action" id="yr-${id}">${text} <span>→</span></button>`;
    const t=tasks[step];
    const notes=step?`<details class="ys-notes"><summary>Bisherige Angaben und Rechnungen</summary>${tasks.slice(0,step).map(v=>`<p>${v[0]}<br><b>${v[4]}</b></p>`).join('')}</details>`:'';
    const wish=wishStatus(st,li);
    const harvest=`<div data-wish-slot="${li}" data-place="mission">${gardenWish(st,li,'mission')}</div>`;
    const brief=step?'':`<div class="ys-brief"><b>${who}</b> „${line}${wish?" "+wish.ask:""}“</div>`;
    const mission=`<div class="ys-stat"><b>${finished?'Auftrag erledigt':'Auftrag · Schritt '+(step+1)+' von 3'}</b><span>${chapter.steps.reduce((a,b)=>a+b,0)} ★</span></div>${meter(step,3)}
    ${message?`<p class="ys-good" role="status">${message}</p>`:''}
    ${!finished?harvest:""}
    ${locked?`<p>Schritt ${step+1} beginnt bei ${target} Lernpunkten. Dir fehlen noch ${target-lp} LP in diesem Level.</p>${button('train','Zum Lernweg')}`:finished?`<p>${conclusion}</p>${harvest}${done(y)===21?'<strong>Alle 21 Aufträge im Kita-Jahr geschafft!</strong>':''}${reward>=0?`<button id="yr-reward" class="ys-found">${gift(reward)}<span>Neu im Garten<b>${gifts[reward]} →</b></span></button>`:''}
      ${invitation.open&&invitation.completed===invitation.item.at&&(!wish||wish.shared)?`<button id="yr-feast" class="ys-secondary">${invitation.item.title} · Frau Kaya besuchen →</button>`:''}
      <details class="ys-review"><summary>Rechenwege ansehen</summary>${brief}${tasks.map((v,i)=>`<p>${i+1}. ${v[0]}<br><b>${v[4]}</b></p>`).join('')}</details>
      ${li===0&&!st.tasted?button('mix','Am Saftstand mischen')+'<button id="yr-train" class="ys-secondary">Direkt zu Mathe</button>':lp>=12&&li<20&&isLevelOpen(st,li+1)?button('advance','Weiter zu '+projects[li+1][0]):button('train','Weiter mit Mathe')}`:
      `${brief}${notes}<form id="yr-form"><p>${t[0]}</p>${workbench(li,step)}${t[5]?`<div class="ys-choice">${t[5].map((o,i)=>`<label><input type="radio" name="answer" value="${i}">${o}</label>`).join('')}</div>`:
      `<label class="sw-input"><input aria-label="Ergebnis" inputmode="decimal" autocomplete="off" name="answer" placeholder="Ergebnis"><b>${t[2]}</b></label>`}
      <div id="yr-feedback" role="status">${chapter.help===2?t[4]:chapter.help?t[3]:''}</div>
      <div class="sw-buttons"><button type="button" class="sw-hint" id="yr-help">${chapter.help?'Rechenweg':'Tipp'}</button><button type="submit" class="sw-action">Prüfen →</button></div>
      </form>`}
`;
    root.innerHTML=`<main class="sw ys"><section class="sw-paper">${mission}</section></main>`;

    cb.refresh();
    listen('feast',()=>cb.go('feast'));
    listen('train',()=>cb.train(li));
    listen('advance',()=>cb.go('nextLevel'));
    listen('mix',()=>cb.go('mix'));
    listen('reward',()=>cb.go(reward===1?'mix':'garden'));
    if(!inMission||finished||locked)return;
    const form=el<HTMLFormElement>('form');
    attachBench(form,li,step);
    let check:TaskItem|undefined;
    function control(){
      const task=check=cb.checkTask(li,step);
      form.innerHTML=`<p><b>Jetzt selbst probieren</b></p>
        <p>Der Rechenweg ist offen. Löse eine neue Aufgabe aus diesem Level, um den Schritt abzuschließen.</p>
        <details><summary>Rechenweg ansehen</summary>${t[4]}</details>
        <div class="ask-box">${task.ask}</div>${task.art||''}
        ${task.f.map((field,i)=>`<label class="sw-input">${esc(field.label)}
        ${field.opts?.length?`<select name="check${i}"><option value="">Bitte wählen</option>${field.opts.map(v=>`<option>${esc(v)}</option>`).join('')}</select>`:`<input autocomplete="off" name="check${i}">`}</label>`).join('')}
        <div id="yr-feedback" role="status"></div><button class="sw-action" type="submit">Prüfen →</button>`;
    }
    if(chapter.help===2)control();
    else listen('help',()=>{
      if(chapter.help===1){chapter.help=2;saveState(st);control();return}
      chapter.help=1;saveState(st);
      el('feedback').textContent=t[3];el('help').textContent='Rechenweg';
    });
    form.onsubmit=e=>{
      e.preventDefault();
      if(chapter.steps.length!==step||!root.contains(form))return;
      const values=new FormData(form);
      const keys=check?check.f.map((_,i)=>"check"+i):["answer"];
      if(keys.some(key=>!String(values.get(key)??"").trim())){
        el("feedback").textContent="Gib zuerst eine Antwort ein.";
        return;
      }
      const accepted=check?check.f.every((field,i)=>matchField(field,String(values.get('check'+i)||''))):correct(t,String(values.get('answer')||''));
      if(!accepted){
        chapter.mistakes=Math.min(999,chapter.mistakes+1);saveState(st);
        el('feedback').textContent=check?'Prüfe deine Rechnung noch einmal.':'Versuch es noch einmal. '+t[3];return;
      }
      const {rainWatered}=advanceWateredCrops(st);
      const stars=chapter.help===2?1:chapter.mistakes||chapter.help?2:3;
      chapter.steps.push(stars);chapter.help=0;chapter.mistakes=0;
      st.sun+=stars;markActiveDay(st);recordTodayStat(st,{tasks:1,sunEarned:stars});
      message='✓ '+(check?'Kontrollaufgabe gelöst.':t[4])+'　+'+stars+' ☀';
      if(rainWatered)message+=' · Regen hat die Beete wieder aufgefüllt.';
      if(step===2){
        logMilestone(st,'☀',name+' abgeschlossen');
        if(giftCount(y,total)>count){reward=count;y.display=reward;}
      }
      saveState(st);playSfx(step===2?'win':'point');draw();
      cb.afterStep();
    };
  }
  draw();
  return ()=>{root.innerHTML=''};
}
