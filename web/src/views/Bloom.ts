import { diagnoseWrongField, matchField } from '../core/mathEval';
import { createTaskGenerator } from '../core/taskGen';
import { freshState } from '../core/state';
import type { LevelData, TaskItem } from '../types';

export const landscape = `<div class="meadow" aria-hidden="true">
<svg viewBox="0 0 480 190" preserveAspectRatio="none">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#93d6e0"/><stop offset=".74" stop-color="#fff3c9"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0H480V190H0Z"/>
<circle cx="345" cy="51" r="32" fill="#fff5bb"/><circle cx="345" cy="51" r="41" fill="#fff5bb" opacity=".22"/>
<path class="cloud" fill="#fffdf0" d="M-20 58h148q-7-13-32-12Q77 11 50 38Q21 27 13 49Q0 47-20 58M265 74H410q-14-14-42-10Q347 51 325 64Q288 58 265 74"/>
<path d="M0 93Q60 64 132 94T290 100T480 80V190H0" fill="#93b9a2"/>
<path d="M0 96Q100 150 250 110T480 117V190H0" fill="#7fa680"/>
<path d="M0 134Q92 101 242 126T480 111V190H0" fill="#adce75"/>
<path d="M0 163Q125 129 262 148T480 136V190H0" fill="#84b563"/>
<path d="M231 133Q285 152 232 165T180 190H285Q249 182 276 171T253 133" fill="#f3d599"/>
<path d="M104 44q6-3 10 3 4-6 10-4m6-11q4-2 8 3 3-5 8-3" stroke="#426960" fill="none" stroke-width="2"/>
</svg><i class="tree left"></i><i class="tree right"></i><i class="hut"></i><i class="cat"></i>
${[4,14,26,34,69,79,91,97].map((x,i)=>`<i class="daisy" style="left:${x}%;bottom:${5+i*13%21}px"></i>`).join('')}</div>`;

// Guest play uses only procedural templates, never the licensed task bank or saved progress.
export function trial(root: HTMLElement, back: () => void) {
  const levels: LevelData[] = [];
  const state = freshState();
  const gen = createTaskGenerator(()=>levels,()=>state);
  const rounds = [[1,0,1],[1,2,3],[8,3,3]];
  const names = ['Die Saftbar','Das Hochbeet','Der Gartenzaun'];
  let step = 0;
  let independent = 0;
  function show() {
    const [li,si,tier] = rounds[step];
    const tasks: TaskItem[][] = [];
    tasks[si] = [{name:names[step],ask:'',hint:'',sol:'',f:[]}];
    levels[li] = {tasks} as LevelData;
    const q = gen.pickFreshTask(li,si,tier);
    let assisted = false;
    let solved = false;
    root.innerHTML = `<main class="bloom"><article class="welcome trial">
      ${landscape}<div class="inside">
      <div class="row"><span class="eyebrow">Proberunde · ${step+1} von 3</span><button id="leave">Beenden</button></div>
      <h1>${q.name}</h1>
      <p>${step===0?'Ein Glas enthält einen Teil eines Liters Saft. ':''}${q.ask}</p>
      <form><div class="fields">${q.f.map(f=>`<label class="field-lbl">${f.label}<input class="field-in" autocomplete="off" inputmode="${f.kind==='f'?'text':'decimal'}" placeholder="${f.kind==='f'?'Zähler/Nenner':'Ergebnis'}"></label>`).join('')}</div>
      <div role="status"></div><button class="btn" type="submit">Antwort prüfen</button></form>
      <button class="demo" id="tip">Tipp anzeigen</button>
      </div></article></main>`;
    root.querySelector('#leave')!.addEventListener('click',back);
    const feedback = root.querySelector<HTMLElement>('[role=status]')!;
    const inputs = Array.from(root.querySelectorAll('input'));
    const tip = root.querySelector<HTMLButtonElement>('#tip')!;
    let hinted = false;
    tip.onclick=()=>{
      assisted=true;
      feedback.textContent = hinted ? q.sol : q.hint;
      if(hinted) tip.hidden=true;
      tip.textContent='Lösung anzeigen';
      hinted=true;
    };
    root.querySelector('form')!.onsubmit=e=>{
      e.preventDefault();
      if(solved){
        if(++step<3) return show();
        root.innerHTML=`<main class="bloom"><article class="welcome">${landscape}<div class="inside"><span class="eyebrow">Proberunde abgeschlossen</span><h1>Dein Garten blüht!</h1><p>Du hast alle drei Aufgaben gelöst, davon ${independent} ohne Tipp oder Lösung. Die Proberunde verändert deinen Lernstand nicht.</p><button class="btn">Zurück zum Start</button><button class="demo">Neue Runde</button></div></article></main>`;
        root.querySelector('.btn')!.addEventListener('click',back);
        root.querySelector('.demo')!.addEventListener('click',()=>trial(root,back));
        return;
      }
      const wrong=q.f.findIndex((f,i)=>!matchField(f,inputs[i].value));
      if(wrong>=0){
        feedback.textContent=diagnoseWrongField(q.f[wrong],inputs[wrong].value);
        inputs[wrong].focus();
        return;
      }
      solved=true;
      if(!assisted) independent++;
      inputs.forEach(input=>input.readOnly=true);
      tip.hidden=true;
      feedback.textContent='Richtig! '+q.sol;
      feedback.className='correct';
      root.querySelector('.btn')!.textContent=step===2?'Ergebnis ansehen →':'Weiter →';
    };
  }
  show();
}
