import {workbench,attachBench} from './Workbench';
import {projects,yearState,seasonOf,seasons,places,correct,done,giftCount,displayed,gifts,unlocks} from '../core/year';
import {levelLP,lvlTag,totalLP,isLevelOpen,masteredMBA,saveState,markActiveDay,logMilestone,recordTodayStat,LVL_PASS} from '../core/state';
import {getSrsOverview} from '../core/srs';
import {playSfx,setSoundEnabled} from '../core/audio';
import type {SaveState,VaultPayload} from '../types';
import {esc} from '../ui/helpers';
import {ico,sprite} from './Summer';
import './year.css';

export type Route='path'|'practice'|'profile'|'glossary'|'garden'|'home'|'summer'|'book'|'collection'|'level'|'mission'|'plan';
type Links={go:(route:Route)=>void, train:(li:number,si?:number)=>void};
export const gift=(i:number)=>`<i class="ys-gift gift-${i}" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%" aria-hidden="true"></i>`;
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
  const y=st.year=yearState(st.year);
  const el=<T extends HTMLElement=HTMLElement>(id:string)=>root.querySelector<T>('#yr-'+id)!;
  const listen=(id:string,fn:()=>void)=>{if(el(id))el(id).onclick=fn};
  let message='',reward=-1;
  let dialog:HTMLDialogElement;
  const popup=(text:string)=>{
    dialog.innerHTML=`<button class="sw-close" aria-label="Schließen">×</button>${text}`;
    dialog.querySelector('button')!.onclick=()=>dialog.close();
    if(!dialog.open)dialog.showModal();
  };
  function choose(i:number){
    y.selected=i;y.season=seasonOf(i);saveState(st);mode='home';message='';reward=-1;
    if(dialog?.open){dialog.onclose=null;dialog.close();}
    draw();window.scrollTo(0,0);
  }
  function all(){
    popup(`<div class="sw-tag">18 MBA-Level · 3 Vertiefungen</div><h2>Dein Lernplan</h2>
      <label class="ys-free"><input type="checkbox" id="yr-free" ${st.freeMode?'checked':''}> Alle Level frei üben</label>
      <input id="yr-find" class="txt-in" placeholder="Thema oder Auftrag suchen" aria-label="Thema oder Auftrag suchen">
      <div id="yr-results"></div>`);
    const search=el<HTMLInputElement>('find');
    const fill=()=>{
      const q=search.value.toLowerCase().trim();
      el('results').innerHTML=projects.map(([name,topic],i)=>{
        const subs=data?.bank[i].tasks.map(t=>t[0].name)||[];
        if(![name,topic,lvlTag(i),...subs].join(' ').toLowerCase().includes(q))return '';
        const sub=q?subs.findIndex(t=>t.toLowerCase().includes(q)):-1;
        return `<button data-index="${i}"><strong>${lvlTag(i)}</strong><span>${esc(data?.bank[i].title||topic)}<small>${sub<0?name:esc(subs[sub])}</small></span><b>${isLevelOpen(st,i)?levelLP(st,i)+'/15':'Zu'}</b></button>`;
      }).join('')||'<p>Kein Treffer. Versuche ein kürzeres Wort.</p>';
      dialog.querySelectorAll<HTMLButtonElement>('[data-index]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.index)));
    };
    search.oninput=fill;
    el<HTMLInputElement>('free').onchange=e=>{st.freeMode=(e.target as HTMLInputElement).checked;saveState(st);fill();};
    const current=dialog;current.onclose=()=>{if(root.contains(current))draw()};
    fill();
  }
  function collection(){
    const available=giftCount(y,totalLP(st)),shown=displayed(y,totalLP(st));
    popup(`<div class="sw-tag">${available} von 9 Dingen gefunden</div><h2>Dein Hof</h2>
      <p>Wähle ein Fundstück für den Platz am Weg. Dein erster Lernpunkt bringt dir Sonnenblumen. Weitere Dinge bekommst du für abgeschlossene Aufträge.</p>
      <div class="ys-shelf">${gifts.map((g,i)=>`<button data-item="${i}" aria-pressed="${shown===i}" ${i>=available?'disabled':''}>${gift(i)}${g}<small>${i===shown?'Im Hof':i<available?'Aufstellen':i?unlocks[i]+(i===1?' Auftrag':' Aufträge'):'1 Lernpunkt'}</small></button>`).join('')}</div>
      <button class="sw-action" id="yr-visit">Zum Hof →</button>`);
    listen('visit',()=>cb.go('summer'));
    dialog.querySelectorAll<HTMLButtonElement>('[data-item]').forEach(b=>b.onclick=()=>{y.display=Number(b.dataset.item);saveState(st);playSfx('seed');cb.go('summer')});
  }
  function draw(){
    const li=y.selected,season=seasonOf(li),project=projects[li],chapter=y.chapters[li],step=chapter.steps.length;
    const [name,topic,who,line,tasks,conclusion]=project;
    const lp=levelLP(st,li),total=totalLP(st),open=isLevelOpen(st,li);
    const inMission=mode==='mission'&&lp>0&&!!data;
    const finished=step===3;
    const due=getSrsOverview(st).dailyQueue.length;
    const count=giftCount(y,total),item=displayed(y,total);
    const button=(id:string,text:string)=>`<button class="sw-action" id="yr-${id}">${text} <span>→</span></button>`;
    const list=projects.map((p,i)=>seasonOf(i)===season?`<button data-select="${i}" aria-pressed="${li===i}"><b>${lvlTag(i)}</b><span>${p[0]}<small>${p[1]}</small></span><small>${y.chapters[i].steps.length===3?'✓ ':''}${levelLP(st,i)}/15</small></button>`:'').join('');
    const lock=li<18?'Du brauchst 12 Lernpunkte in '+lvlTag(li-1)+'.':'Meistere zuerst 12 MBA-Level.';
    const overview=`
      <div class="ys-talk"><div>${sprite(people[who])}</div><p><b>${who}</b>„${line}“</p></div>
      <div class="ys-stat"><b>${topic}</b><span>${lp} / 15 LP</span></div>${meter(lp,15)}
      <small>${!open?lock:lp===0?'Dein erster Lernpunkt öffnet den Auftrag.':lp<12?(12-lp)+' LP bis zum Levelziel.':'Levelziel erreicht · '+(lp===15?'alle Sterne gesammelt':'Vertiefung möglich')}</small>
      ${open&&data?`<details class="ys-notes"><summary>Teilthema auswählen</summary>${data.bank[li].tasks.map((v,i)=>`<button data-train="${i}">${esc(v[0].name)}<b>${st.levels[li].stars[i]} / 3 ★</b></button>`).join('')}</details>`:''}
      <div class="ys-bottom">
      ${!open?button('plan','Lernplan öffnen'):lp&&!finished?button('mission',step?'Auftrag fortsetzen':'Auftrag starten'):button('train',lp===15?'Weiter üben':lp?'Training fortsetzen':'Erste Übung starten')}
      ${open&&lp?`<button class="ys-secondary" id="yr-${finished?'mission':'train'}">${finished?'✓ Auftrag ansehen':'Mathe üben · 5 Teilthemen'}</button>`:''}
      ${!open?'<button id="yr-freeone" class="ys-secondary">Freies Üben aktivieren</button>':''}
      ${open&&lp>=12&&li<20?`<button id="yr-follow" class="ys-secondary">Weiter zu ${lvlTag(li+1)} →</button>`:''}
      </div>`;
    const t=tasks[step];
    const notes=step?`<details class="ys-notes"><summary>Bisherige Angaben und Rechnungen</summary>${tasks.slice(0,step).map(v=>`<p>${v[0]}<br><b>${v[4]}</b></p>`).join('')}</details>`:'';
    const brief=`<div class="ys-brief"><b>${who}</b> „${line}“</div>`;
    const mission=`<div class="ys-stat"><b>${finished?'Auftrag erledigt':'Auftrag · Schritt '+(step+1)+' von 3'}</b><span>${chapter.steps.reduce((a,b)=>a+b,0)} ★</span></div>${meter(step,3)}
    ${message?`<p class="ys-good" role="status">${message}</p>`:''}
    ${finished?`<p>${conclusion}</p>${done(y)===21?'<strong>Alle 21 Aufträge im Kita-Jahr geschafft!</strong>':''}${reward>=0?`<button id="yr-reward" class="ys-found">${gift(reward)}<span>Neu im Hof<b>${gifts[reward]} →</b></span></button>`:''}
      <details class="ys-review"><summary>Rechenwege ansehen</summary>${brief}${tasks.map((v,i)=>`<p>${i+1}. ${v[0]}<br><b>${v[4]}</b></p>`).join('')}</details>
      ${button('train',lp>=12?'Weitere Übung':'Weiterlernen · '+lp+'/15 LP')}`:
      `${brief}${notes}<form id="yr-form"><p>${t[0]}</p>${workbench(li,step)}${t[5]?`<div class="ys-choice">${t[5].map((o,i)=>`<label><input type="radio" name="answer" value="${i}">${o}</label>`).join('')}</div>`:
      `<label class="sw-input"><input aria-label="Ergebnis" inputmode="decimal" autocomplete="off" name="answer" placeholder="Ergebnis"><b>${t[2]}</b></label>`}
      <div id="yr-feedback" role="status">${chapter.help===2?t[4]:chapter.help?t[3]:''}</div>
      <div class="sw-buttons"><button type="button" class="sw-hint" id="yr-help">${chapter.help?'Rechenweg':'Tipp'}</button><button type="submit" class="sw-action">Prüfen →</button></div>
      </form>`}
      <button id="yr-back" class="ys-secondary">Zurück zum Level</button>`;
    root.innerHTML=`<main class="sw ys">
      <header><div class="sw-word">${ico('sun')}<div>Matholia<small>Kita Sonnenwinkel</small></div></div>
      <nav><button id="yr-plan-top">${ico('note')}Lernplan</button><button id="yr-shelf">${ico('herb')}Fundstücke</button><button id="yr-audio" aria-label="Ton umschalten" aria-pressed="${st.sound}">${ico(st.sound?'sound':'mute')}</button><button id="yr-school">${ico('book')}${data?'Mein Profil':'Klassencode'}</button></nav></header>
      <div class="sw-content">
        <section class="sw-left">${stage(li,st)}
          <div class="ys-seasons">${seasons.map((v,i)=>`<button data-season="${i}" aria-pressed="${i===season}"><i></i>${v}</button>`).join('')}</div>
        </section>
        <section class="sw-paper"><div class="sw-tag">${seasons[season]}　 /　 ${lvlTag(li)}　 ·　 ${li<18?'MBA':'Vertiefung'}</div>
          <h1>${name}</h1>${inMission?mission:overview}
        </section>
      </div>
      <div class="ys-tools">
       <button id="yr-yard">${item>=0?gift(item):sprite('hut')}<span>Mein Hof<small>${item>=0?gifts[item]:'Sommerfest'}</small></span></button>
       <button id="yr-book">${sprite('lumi')}<span>Lumis Buch<small>${(st.skyStars||[]).filter(Boolean).length}/16 Rätsel</small></span></button>
       <button id="yr-hw">${ico('note')}<span>Wochenpaket<small>${st.hwPack?Math.min(st.hwPack.done,st.hwPack.target)+' / '+st.hwPack.target+' gelöst':'Code eingeben'}</small></span></button>
       <button id="yr-practice">${ico('book')}<span>Prüfung & Übung<small>${due?due+' zur Wiederholung':'Probeprüfung'}</small></span></button>
       <button id="yr-garden">${ico('herb')}<span>Kita-Garten<small>${st.sun} Sonnen · ${st.water} Wasser</small></span></button>
      </div>
      <div class="ys-overview">
        <section><div class="ys-stat"><h2>${seasons[season]}</h2><button id="yr-all">Alle 21 Level →</button></div><div class="ys-rows">${list}</div></section>
        <section><div class="ys-stat"><h2>Dein Kita-Jahr</h2>${done(y)}/21 Aufträge</div>
          ${meter(done(y),21)}<p>${masteredMBA(st)} von 18 MBA-Leveln gemeistert · ${total} / 315 LP</p>
          <button class="ys-found" id="yr-collection">${gift(Math.min(8,count))}<span>${count===9?'Sammlung vollständig':count===0?'Für deinen ersten Lernpunkt':'Nach '+unlocks[count]+(count===1?' Auftrag':' Aufträgen')}<b>${gifts[Math.min(8,count)]} →</b></span></button>
          <p>Pro Teilthema kannst du drei Lernpunkte verdienen. Mit 12 von 15 Punkten meisterst du ein Level. Die drei Zusatzlevel öffnen sich nach zwölf gemeisterten MBA-Leveln.</p>
          <button id="yr-progress" class="ys-secondary">Lernstand & Wochenziel →</button>
        </section>
      </div>
      <dialog id="yr-dialog" aria-label="Kita-Jahr"></dialog></main>`;
    dialog=el<HTMLDialogElement>('dialog');
    root.querySelectorAll<HTMLButtonElement>('[data-select]').forEach(b=>b.onclick=()=>choose(+b.dataset.select!));
    root.querySelectorAll<HTMLButtonElement>('[data-season]').forEach(b=>b.onclick=()=>{
      const entries=projects.map((_,i)=>i).filter(i=>seasonOf(i)===+b.dataset.season!);
      choose(entries.find(i=>levelLP(st,i)<LVL_PASS&&isLevelOpen(st,i))??entries[0]);
    });
    for(const id of ['all','plan-top','plan'])listen(id,all);
    for(const id of ['shelf','collection'])listen(id,collection);
    listen('freeone',()=>{st.freeMode=true;saveState(st);draw()});
    listen('audio',()=>{st.sound=!st.sound;setSoundEnabled(st.sound);saveState(st);playSfx('pet');draw()});
    listen('school',()=>cb.go(data?'profile':'level'));
    listen('progress',()=>cb.go('path'));
    listen('hw',()=>cb.go('plan'));
    listen('practice',()=>cb.go('practice'));
    listen('garden',()=>cb.go('garden'));
    listen('yard',()=>cb.go('summer'));
    listen('book',()=>cb.go('book'));
    root.querySelectorAll<HTMLButtonElement>('[data-train]').forEach(b=>b.onclick=()=>cb.train(li,+b.dataset.train!));
    listen('train',()=>cb.train(li));
    listen('follow',()=>choose(li+1));
    listen('back',()=>choose(li));
    listen('mission',()=>cb.go('mission'));
    listen('reward',()=>cb.go('summer'));
    if(!inMission||finished)return;
    const form=el<HTMLFormElement>('form');
    attachBench(form,li,step);
    listen('help',()=>{
      chapter.help=Math.min(2,chapter.help+1);saveState(st);
      el('feedback').textContent=chapter.help===1?t[3]:t[4];el('help').textContent='Rechenweg';
    });
    form.onsubmit=e=>{
      e.preventDefault();
      if(chapter.steps.length!==step)return;
      const answer=String(new FormData(form).get('answer')??'');
      if(!answer.trim()){el('feedback').textContent='Gib zuerst eine Antwort ein.';return}
      if(!correct(t,answer)){
        chapter.mistakes=Math.min(999,chapter.mistakes+1);saveState(st);
        el('feedback').textContent='Versuch es noch einmal. '+t[3];return;
      }
      const stars=chapter.help===2?1:chapter.mistakes||chapter.help?2:3;
      chapter.steps.push(stars);chapter.help=0;chapter.mistakes=0;
      st.sun+=stars;markActiveDay(st);recordTodayStat(st,{tasks:1,sunEarned:stars});
      message='✓ '+t[4]+'　+'+stars+' ☀';
      if(step===2){
        logMilestone(st,'☀',name+' abgeschlossen');
        if(giftCount(y,total)>count){reward=count;y.display=reward;}
      }
      saveState(st);playSfx(step===2?'win':'point');draw();
      root.querySelector('.sw-paper')?.scrollIntoView({block:'nearest'});
    };
  }
  draw();
  if(mode==='collection')collection();
  return ()=>{dialog.onclose=null;dialog.close();root.innerHTML=''};
}
