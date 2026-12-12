import {displayed,gifts} from '../core/year';
import {totalLP} from '../core/state';
import {chapters,checkSummer,de,summerTasks,summerState} from '../core/summer';
import {markActiveDay,saveState,logMilestone} from '../core/state';
import {playSfx,setSoundEnabled} from '../core/audio';
import type {SaveState} from '../types';
import './summer.css';

const icons:Record<string,string>={
 sun:'<circle cx="12" cy="12" r="5" fill="#ffcc5d"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 book:'<path d="M12 7Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 2v13"/>',
 note:'<rect x="4" y="4" width="16" height="18" rx="3"/><path d="M9 2h6v4H9zM8 11h8m-8 5h6"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4"/>',
 tree:'<path d="M12 22V10m0 6-4-4m4 2 4-4M7 17a6 6 0 0 1-2-11 7.5 7.5 0 0 1 14 0 6 6 0 0 1-2 11"/>',
 herb:'<path d="M11 22Q9 12 18 7M12 15Q7 5 22 3q0 14-10 12M10 17Q2 17 2 8q8 1 8 9"/>',
 jug:'<path d="M5 3h10v4l2 12q0 2-2 2H5q-2 0-2-2L7 7zM16 8q10-2 1 9M6 13h9"/>',
 flag:'<path d="M4 22V3q5-3 9 0t8 0v11q-5 3-9 0t-8 0"/>'
};
export const ico=(k:string)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`;
const people=['mila','sami','nora','mila'];
const things=['hut','bed','basket','flags'];
const glyphs=['tree','herb','jug','flag'];
export const sprite=(name:string)=>`<i class="sw-art ${name}" aria-hidden="true"></i>`;
type Callbacks={garden:()=>void;book:()=>void;school:()=>void;collection:()=>void;logged:boolean};
export function summer(root:HTMLElement,st:SaveState,cb:Callbacks){
  const s=st.summer=summerState(st.summer);
  const el=<T extends HTMLElement=HTMLElement>(id:string)=>root.querySelector<T>('#sw-'+id)!;
  const listen=(id:string,fn:()=>void)=>{const a=el(id);if(a)a.onclick=fn};
  let page:'intro'|'task'|'success'|'finished'=s.scores.length===12?'finished':s.scores.length%3||s.hints||s.errors?'task':'intro';
  let last=0;
  let previous=-1;
  let dialog:HTMLDialogElement;
  const popup=(text:string)=>{
    dialog.innerHTML=`<button class="sw-close" aria-label="Schließen">×</button>${text}`;
    dialog.querySelector('button')!.onclick=()=>dialog.close();
    if(!dialog.open)dialog.showModal();
  };
  function journal(){
    popup(`<div class="sw-tag">Kita Sonnenwinkel</div><h2>Dein Projektheft</h2>
      <p>${s.scores.length} von 12 Aufgaben · ${s.scores.reduce((a,b)=>a+b,0)} von 36 Sternen</p>
      ${chapters.map(([title,,subject],i)=>`<section class="sw-entry">${sprite(things[i])}<div><b>${title}</b><small>${subject}</small><div>${[0,1,2].map(j=>`<span>${'★'.repeat(s.scores[3*i+j]||0)}${'☆'.repeat(3-(s.scores[3*i+j]||0))}</span>`).join(' ')}</div></div></section>`).join('')}
      <p>Beim ersten Versuch gibt es drei Sterne, nach einer Korrektur oder einem Tipp zwei und mit Rechenweg einen. Jede gelöste Aufgabe zählt.</p>
      ${s.scores.length?`<details><summary>Rechenwege nachlesen</summary>${summerTasks(s.plan).slice(0,s.scores.length).map(q=>`<p><b>${q.title}</b><br>${q.work}</p>`).join('')}</details>`:''}
      <p>Die Sterne gehören zum Sommerfest. Lernpunkte für den Abschluss sammelst du im Lernpfad.</p>`);
  }
  function draw(){
    const n=s.scores.length, completed=page==='success', end=page==='finished';
    const index=Math.min(11,completed?n-1:n), chapter=Math.floor(index/3), part=index%3;
    const [title,who,subject,outro]=chapters[chapter], q=summerTasks(s.plan)[index];
    const ready=completed&&part===2;
    const next=()=>{page=s.scores.length===12?'finished':ready?'intro':'task';draw()};
    const display=st.year?displayed(st.year,totalLP(st)):-1;
    const steps=['Baumhaus','Kräuter','Picknick','Sommerfest'];
    const obj=(k:string,alt:string)=>`<button id="sw-${k}" class="sw-prop obj-${k}" aria-label="${alt}">${sprite(k)}</button>`;
    const action=(id:string,text:string)=>`<button class="sw-action" id="sw-${id}">${text} <span>→</span></button>`;
    root.innerHTML=`<main class="sw">
    <header><div class="sw-word">${ico('sun')}<div>Matholia<small>Kita Sonnenwinkel</small></div></div>
    <nav><button id="sw-journal">${ico('note')}Projektheft</button><button id="sw-audio" aria-label="Ton ${st.sound?'aus':'ein'}schalten">${ico(st.sound?'sound':'mute')}</button><button id="sw-school">${ico('book')}Zurück</button></nav></header>
    <div class="sw-content">
    <section class="sw-left">
    <div class="sw-scene ${ready?'unveil':''} ${n===12?'party':''}" role="group" aria-label="Hof der Kita Sonnenwinkel">
    ${n>=3?obj('hut','Unser Baumhaus'):''}
    ${n>=12?obj('flags','Die Wimpelkette'):''}
    ${n>=6?obj('bed','Die Kräuterkiste'):''}
    ${n>=9?obj('basket','Unser Picknick'):''}
    ${display<0?'':`<button id="sw-decor" aria-label="${gifts[display]} · Fundstück wechseln" class="sw-prop obj-collect"><i class="ys-gift" style="background-position:${display%3*50}% ${Math.floor(display/3)*50}%"></i></button>`}
    ${obj('nora','Erzieherin Nora')}${obj('sami','Sami')}${obj('mila','Mila')}${obj('lumi','Lumis Bilderbuch')}
    <button id="sw-spot" class="spot spot-${chapter}" aria-label="Auftrag ansehen">${n===12?'✓':ico(glyphs[chapter])}</button>
    ${Array.from({length:12},(_,i)=>`<i class="sunfleck" style="left:${(i*47)%94}%;top:${(i*29)%77+13}%;animation-delay:-${i*.47}s"></i>`).join('')}
    </div>
    <div class="sw-route">${steps.map((name,i)=>`<button data-ch="${i}" class="${n>=3*(i+1)?'done':i===chapter?'current':''}">${ico(glyphs[i])}<span>${name}</span>${n>=3*(i+1)?'✓':''}</button>`).join('')}</div>
    </section>
    <section class="sw-paper">
    <div class="sw-tag">${end?'Dein Erinnerungsalbum':`Projekt 0${chapter+1} 　/　04`}</div>
    <h1>${end?'Unser Sommerfest':page==='intro'?title:ready?'Geschafft!':q.title}</h1>
    ${!end?`<div class="sw-dots">${[0,1,2].map(i=>`<i class="${i+chapter*3<n?'fill':part===i?'live':''}"></i>`).join('')}<small>${part+1} / 3</small></div>`:''}
    ${page==='intro'?`
    <div class="sw-talk"><div>${sprite(people[chapter])}</div><p><b>${who}</b>${['„Kannst du uns unter der Eiche ein Baumhaus planen? Dann können Sami und ich auch bei Regen draußen lesen.“','„Unsere Minze braucht ein eigenes Beet. Können wir zusammen herausfinden, wie viel Erde da reinpasst?“','„Die ganze Gruppe hat beim Pflanzen geholfen. Jetzt machen wir eine Pause mit Apfelschorle und Obst.“','„Zum Sommerfest möchte ich eine Wimpelkette von der Kita bis zum Baumhaus spannen. Hilfst du mir?“'][chapter]}</p></div>
    <div class="sw-caption">${ico(glyphs[chapter])}<div><small>Gemeinsam üben</small><b>${subject}</b></div></div>
    ${action('start',['Bauplan öffnen','Beet planen','Picknick vorbereiten','Fest planen'][chapter])}`:
    end?`<div class="sw-talk"><div>${sprite('nora')}</div><p><b>Nora</b>„Aus Milas Idee ist ein ganzes Fest geworden. Heute lesen wir zum ersten Mal im Baumhaus ${s.house}.“</p></div>
    <p>12 Aufgaben · ${s.scores.reduce((a,b)=>a+b,0)} von 36 Sternen</p>
    ${action('read','Lumis Bilderbuch öffnen')}
    <button id="sw-print" class="sw-link">Erinnerungsblatt drucken</button>
    <button id="sw-replay" class="sw-link">Mit neuen Maßen spielen</button>`:
    completed?`<div class="sw-win">${'★'.repeat(last)}${'☆'.repeat(3-last)}<b>${ready?title+' ist fertig!':'Das stimmt!'}</b></div>
    <p>${q.work}</p>${ready?`<p>${outro}</p>`:''}
    ${n===3?`<label class="sw-name">Name des Baumhauses<select id="sw-name"><option>Eulennest</option><option>Wolkenburg</option><option>Blätterdach</option></select></label>`:''}
    ${ready?'<button id="sw-garden" class="sw-link">Im Garten ansehen →</button>':''}
    ${action('next',n===12?'Fest feiern':ready?'Nächstes Projekt':'Weiter')}`:
    `<p class="sw-quote">${who} · „${q.line}“</p><p class="sw-prompt">${q.prompt}</p>
    <form id="sw-form" novalidate>
    <div id="sw-tools"></div>
    <div role="status" id="sw-status"></div>
    <div class="sw-buttons"><button type="button" class="sw-hint" id="sw-hint">${ico('bulb')}${s.hints?'Rechenweg':'Tipp'}</button><button class="sw-action" type="submit">Prüfen <span>→</span></button></div></form>`}
    </section></div>
    <footer><button id="sw-book">${sprite('lumi')}<span><b>Lumis Bilderbuch</b><small>Himmelsgärten · ${(st.skyStars||[]).filter(Boolean).length} / 16</small></span> →</button>
    <span>${ico('sun')} ${st.sun} Sonnen</span></footer>
    ${end?`<aside class="sw-record"><h2>Mein Projektheft · ${s.house}</h2><p>Name ____________________________ 　 Datum _______________</p>
    ${chapters.map(([name,,topic],i)=>`<div><b>${name}</b><span>${topic}</span><b>${s.scores.slice(i*3,i*3+3).reduce((a,b)=>a+b,0)} / 9</b></div>`).join('')}
    <p>Wie würdest du einem Kind erklären, warum es mehr Pflanzen als Abstände gibt?</p><hr><hr>
    <p>Welchen Rechenweg würdest du beim nächsten Fest wieder verwenden?</p><hr><hr></aside>`:''}
    <dialog aria-label="Sonnenwinkel" id="sw-dialog"></dialog></main>`;
    dialog=el<HTMLDialogElement>('dialog');
    listen('school',cb.school);listen('garden',cb.garden);
    listen('decor',cb.collection);
    listen('audio',()=>{st.sound=!st.sound;setSoundEnabled(st.sound);saveState(st);el('audio').innerHTML=ico(st.sound?'sound':'mute');el('audio').setAttribute('aria-label',st.sound?'Ton ausschalten':'Ton einschalten');playSfx('pet')});
    listen('journal',journal);
    for(const id of ['book','lumi','read'])listen(id,cb.book);
    for(const [k,text] of Object.entries({nora:'Nora begleitet die Gruppe. Im Projektheft sammelt sie deine Rechenwege.',mila:n>=3?'Mein Lieblingsplatz ist am Fenster im Baumhaus!':'Ich will von oben bis zum Kirchturm sehen!',sami:'In meinem Buch springt Lumi von Wolke zu Wolke. Tippe auf den kleinen Fuchs!',hut:'Im Baumhaus „'+s.house+'“ ist heute Vorlesestunde.',bed:'Die Kinder zerreiben ein Minzblatt zwischen den Fingern. Wie das duftet!',basket:'Zwei Apfelviertel pro Kind. Das ist genau ein halber Apfel.',flags:'Jeder vierte Wimpel ist sonnengelb.'})){
      listen(k,()=>popup(`<div class="sw-story">${sprite(k)}<p>${text}</p></div>`));
    }
    const start=()=>{page='task';playSfx('seed');draw()};
    listen('start',start);
    listen('spot',()=>{if(page==='intro')start();else if(page==='task')el('tools').scrollIntoView({block:'center'});else journal()});
    listen('next',next);
    if(el('name'))el<HTMLSelectElement>('name').onchange=e=>{s.house=(e.target as HTMLSelectElement).value;saveState(st)};
    listen('print',()=>window.print());
    listen('replay',()=>{
      popup(`<h2>Neuer Sommer?</h2><p>Deine vier Projekte und Sterne im Sommerheft werden zurückgesetzt. Die Aufgaben haben neue Zahlen. Dein Lernpfad, deine Sonnen und Lumis Fortschritt bleiben erhalten.</p>${action('confirm','Neu beginnen')}`);
      listen('confirm',()=>{dialog.close();Object.assign(s,summerState({plan:(s.plan+1)%3,replay:s.replay+1}));saveState(st);page='intro';draw()});
    });
    root.querySelectorAll<HTMLButtonElement>('[data-ch]').forEach(b=>b.onclick=()=>{
      const i=Number(b.dataset.ch);
      if(i===chapter&&page==='intro')return start();
      if(n>=(i+1)*3)return journal();
      if(i===chapter){root.querySelector('.sw-paper')!.scrollIntoView({block:'nearest'});return}
      popup(`<h2>${chapters[i][0]}</h2><p>${chapters[i][2]} übst du, sobald du das vorherige Projekt abgeschlossen hast.</p>`);
    });
    if(page==='task'){
      let value='',tiles=new Set<number>();
      const tools=el('tools'),status=el('status');
      const count=(num:number)=>{value=String(num);el('count').textContent=de(num)+' '+q.unit};
      if(q.kind==='tiles'){
        const cols=s.plan+4;
        tools.innerHTML=`<div class="sw-grid" style="grid-template-columns:repeat(${cols},1fr)">${Array.from({length:cols*3},(_,i)=>`<button type="button" aria-label="Reihe ${1+Math.floor(i/cols)}, Feld ${1+i%cols}" aria-pressed="false"></button>`).join('')}</div><div class="sw-measure"><span>1 Feld = 1 m²</span><b id="sw-count"></b></div>`;
        tools.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(tiles.has(i))tiles.delete(i);else tiles.add(i);b.setAttribute('aria-pressed',String(tiles.has(i)));count(tiles.size);if(!tiles.size)value="";playSfx('seed')});
        count(0);value="";
      }else if(q.kind==='count'||q.kind==='mix'){
        const mix=q.kind==='mix',max=mix?q.answer*4:12;
        tools.innerHTML=`<div id="sw-model"></div><input aria-label="${q.unit}" id="sw-range" type="range" min="0" max="${max}" step="${mix?.25:1}" value="0"><div class="sw-measure"><b id="sw-count"></b><span id="sw-rest"></span></div>`;
        const slider=el<HTMLInputElement>('range');
        const refresh=()=>{
          const num=Number(slider.value);count(num);
          el('model').innerHTML=mix?`<div class="sw-glass" style="--pct:${num/max*100}%"></div>`:`<div class="sw-plants">${ico('herb').repeat(num)}</div>`;
          el('rest').textContent=mix?de(max-num)+' l Wasser':num?((num-1)*20)+' cm Spannweite':'0 cm';
        };
        slider.oninput=refresh;refresh();value="";
      }else if(q.options){
        tools.innerHTML=`<div class="sw-options">${q.options.map(o=>`<button type="button" aria-pressed="false">${o}</button>`).join('')}</div>`;
        tools.querySelectorAll('button').forEach(b=>b.onclick=()=>{value=b.textContent!.split(' ')[0];tools.querySelectorAll('button').forEach(a=>a.setAttribute('aria-pressed',String(a===b)))});
      }else{
        tools.innerHTML=`<label class="sw-input"><input inputmode="decimal" autocomplete="off" placeholder="Ergebnis" aria-label="Ergebnis in ${q.unit}"><b>${q.unit}</b></label>`;
        tools.querySelector('input')!.oninput=e=>value=(e.target as HTMLInputElement).value;
      }
      const showHint=()=>{status.textContent=s.hints===2?q.work:q.hint;el('hint').textContent=s.hints===2?'Lösung':'Rechenweg'};
      if(s.hints)showHint();
      listen('hint',()=>{s.hints=Math.min(2,s.hints+1);showHint();saveState(st)});
      el('form').onsubmit=e=>{
        e.preventDefault();
        if(!value.trim()){status.textContent='Gib zuerst dein Ergebnis ein.';return}
        let err=checkSummer(q,value);
        if(q.kind==='tiles' && tiles.size>q.answer)err='Du hast zu viele Matten. Baue zwei Reihen mit je '+(s.plan+3)+' Matten.';
        if(!err&&q.kind==='tiles'){
          const cols=s.plan+4;
          const xs=[...tiles].map(i=>i%cols),ys=[...tiles].map(i=>Math.floor(i/cols));
          if(Math.max(...xs)-Math.min(...xs)!==cols-2||Math.max(...ys)-Math.min(...ys)!==1)err='Die Anzahl stimmt. Lege die Matten als Rechteck in zwei Reihen direkt nebeneinander.';
        }
        if(err){s.errors++;status.textContent=err;saveState(st);return}
        if(s.scores.length!==index)return;
        last=s.hints===2?1:s.hints||s.errors?2:3;
        s.scores.push(last);s.hints=0;s.errors=0;markActiveDay(st);
        if(!s.replay)st.sun+=last;
        if(part===2)logMilestone(st,'☀',title+' in Sonnenwinkel abgeschlossen');
        saveState(st);playSfx(part===2?'win':'harvest');page='success';draw();
      };
    }
    if(previous!==chapter||ready||end)window.scrollTo(0,0);
    previous=chapter;
  }
  draw();
  return ()=>{dialog.close();root.innerHTML=''};
}
