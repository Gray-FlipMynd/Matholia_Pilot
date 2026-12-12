import {stage} from './Year';
import {projects} from '../core/year';
import type { SaveState, TaskItem, VaultPayload } from '../types';
import type { TaskGenerator } from '../core/taskGen';
import { playSfx } from '../core/audio';
import { diagnoseWrongField, matchField } from '../core/mathEval';
import { hapticSuccess, hapticWarning } from '../core/native';
import {
  isLevelOpen, LVL_MAX, LVL_PASS, SUB_MAX,
  addRetryEntry, advanceWateredCrops, clearRetryEntry, ensureDaily, formatDateDE, levelLP,
  logMilestone, lvlTag, markActiveDay, recordTodayStat, saveState, todayKey, totalLP
} from '../core/state';
import { recordSrsReview } from '../core/srs';
import { bindSpeakButton, stopSpeaking } from '../core/speech';
import { bumpWeeklyMotto } from '../garden/landmarksAndMottos';
import { bindScratchpad, bindTouchKeypad, esc, renderKeypadHTML, renderScratchpadHTML, scrollFeedbackIntoView } from '../ui/helpers';
import { mountMiniCalculator } from '../ui/miniCalc';

export interface TaskCallbacks {
  onBack: () => void;
  onMission:()=>void;
  onYard:()=>void;
  onOpenGlossary: () => void;
  onOpenGarden: () => void;
  onLayout:(fresh?:boolean)=>void;
  onSolved:(mission:boolean,advance:boolean)=>void;
  onProceed:()=>void;
  onStay:()=>void;
  onHudUpdate: () => void;
}

export function renderTaskView(
  container: HTMLElement,
  payload: VaultPayload,
  st: SaveState,
  gen: TaskGenerator,
  li: number,
  initialSi: number | undefined,
  cb: TaskCallbacks
): void {
  const lvl = payload.bank[li];
  const lpState = st.levels[li];
  lpState.seen = 1;

  // Start cleanly at the first incomplete subtopic when entering a level, then rotate smoothly on Next
  const pickFirstOpen = (): number => {
    const idx = [0, 1, 2, 3, 4].sort((a,b)=>lpState.stars[a]-lpState.stars[b]).find(i => lpState.stars[i] < SUB_MAX);
    return idx !== undefined ? idx : 0;
  };
  const pickNextSub = (exclude: number): number => {
    const open = [0, 1, 2, 3, 4].filter(i => lpState.stars[i] < SUB_MAX && i !== exclude);
    if (open.length) return open.sort((a,b)=>lpState.stars[a]-lpState.stars[b])[0];
    const any = [0, 1, 2, 3, 4].filter(i => lpState.stars[i] < SUB_MAX);
    return any.length ? any[0] : (exclude + 1) % 5;
  };

  let si = initialSi !== undefined ? initialSi : pickFirstOpen();
  let curTask: TaskItem = gen.pickFreshTask(li, si);
  let usedHelp = false;
  let hadWrongTry = false;
  let solutionRevealed = false;
  let solved = false;
  let useKeypad = false;
  let activeInput: HTMLInputElement | null = null;

  const draw = () => {
    stopSpeaking();
    container.classList.remove('answered');
    const subStars = lpState.stars[si];
    const lvlScore = levelLP(st, li);
    const hasOnlySelect = curTask.f.every(f => Array.isArray(f.opts) && f.opts.length > 0);

    container.classList.add('ys-task');
    container.innerHTML = `
      <aside class="ys-side">${stage(li,st)}<div><span class="kicker">${lvlTag(li)} · ${esc(lvl.title)}</span><h2>${projects[li][0]}</h2><p>${projects[li][2]} · „${projects[li][3]}“</p>
      <button class="aux" id="sideStory" ${lvlScore?'':'disabled'}>${lvlScore?'Zum Auftrag →':'Auftrag ab 1 Lernpunkt'}</button></div></aside>
      <section class="ys-work">
      <div class="row">
        <button type="button" class="ghost" id="backPathBtn">← Kita-Jahr</button>
        <div style="display:flex;gap:6px;align-items:center">
          <button type="button" class="aux" id="rerollBtn" style="min-height:36px;padding:5px 10px;font-size:12.5px">↻ Neue Zahlen</button>
          <button type="button" class="aux" id="glossBtn" style="min-height:36px;padding:5px 10px;font-size:12.5px">📖 Begriffe</button>
        </div>
      </div>

      <article class="card">
        <div class="row" style="flex-wrap:nowrap;align-items:flex-start">
          <div style="min-width:0">
            <span class="kicker">${lvlTag(li)} · ${esc(lvl.title)}</span>
            <h2 style="font-size:19px;margin-top:2px">${esc(curTask.name)}</h2>
          </div>
          <span class="badge" id="taskSubStars">${subStars}/${SUB_MAX} ★</span>
        </div>

        <div class="links" style="margin-top:8px">
          ${curTask.tierLabel ? `<span class="badge warm">${esc(curTask.tierLabel)}</span>` : ''}
          <span class="badge soft" id="taskLvlLP">Level ${lvlScore}/${LVL_MAX} LP</span>
          ${lvl.calc ? '<span class="badge soft">🧮 TR erlaubt</span>' : '<span class="badge soft">🧠 Kopfrechnen</span>'}
          <button type="button" class="aux" id="speakTaskBtn" style="min-height:30px;padding:3px 9px;font-size:12px">🔊 Vorlesen</button>
        </div>

        <details class="otherTopics"><summary>Teilthema wechseln</summary>
        <div class="sub-strip" style="margin-top:10px">
          ${lvl.tasks.map((arr, idx) => `
            <button type="button" class="sub-pill ${idx === si ? 'on' : ''} ${lpState.stars[idx] >= SUB_MAX ? 'done' : ''}" data-sub="${idx}">
              ${idx + 1}. ${esc(arr[0].name)} (${lpState.stars[idx]}/${SUB_MAX})
            </button>
          `).join('')}
        </div>

        </details><details class="praxis"><summary>Aus der Kita</summary><div class="small task-context" style="margin-top:10px;background:var(--soft);padding:8px 11px;border-radius:11px">
          <b>Kita-Praxis:</b> ${esc(lvl.kita)}
        </div>

        </details><div class="ask-box">${curTask.ask}</div>
        ${curTask.art ? `<div class="art-box">${curTask.art}</div>` : ''}

        <form id="taskForm" novalidate>
          <div class="fields">
            ${curTask.f.map((f, idx) => {
              if (Array.isArray(f.opts) && f.opts.length > 0) {
                return `<label class="field-lbl">${esc(f.label)}
                  <select class="field-in" id="f_${idx}">
                    <option value="">Bitte wählen …</option>
                    ${f.opts.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
                  </select>
                </label>`;
              }
              return `<label class="field-lbl">${esc(f.label)}
                <input class="field-in ${idx === 0 ? 'active-in' : ''}" id="f_${idx}" type="text"
                  ${useKeypad ? 'inputmode="none"' : f.kind === 'f' ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off"
                  placeholder="${f.kind === 'f' ? 'z. B. 3/4 oder 1' : 'Ergebnis eingeben'}">
              </label>`;
            }).join('')}
          </div>

          <div id="answerActions">${!hasOnlySelect && useKeypad ? renderKeypadHTML() : `
            <div class="links">
              <button type="submit" class="btn" style="flex:1">Ergebnis prüfen ✓</button>
            </div>
          `}
          </div>
        </form>

        <div class="links" style="margin-top:10px">
          ${!hasOnlySelect ? `<button type="button" class="ghost" id="toggleKbBtn">${useKeypad ? '⌨️ Handy-Tastatur' : '🔢 Mathe-Tastenfeld'}</button>` : ''}
          ${lvl.calc ? `<button type="button" class="aux" id="calcToggleBtn" style="min-height:38px;font-size:13px">🧮 Rechner</button>` : ''}
          <button type="button" class="aux" id="scafBtn" style="min-height:38px;font-size:13px">🧩 Schritte</button>
          <button type="button" class="aux" id="hintBtn" style="min-height:38px;font-size:13px">💡 Tipp 1: Regel</button>
        </div>

        <div id="calcArea" style="display:none;margin-top:10px"></div>
        <div id="scafArea"></div>
        <div id="feedArea"></div>

        <!-- Finger / Apple Pencil Graph-Paper Scratchpad -->
        ${renderScratchpadHTML()}

        <!-- Built-in Pilot Feedback -->
        <details class="drawer">
          <summary>💬 Pilot-Feedback · War hier etwas unklar?</summary>
          <p class="small" style="margin:6px 0">Wird privat in deinem Spielstand für deine Lehrkraft vermerkt.</p>
          <div class="fb-chips" id="fbChips">
            ${['Aufgabenstellung unklar', 'Rechenweg zu schnell', 'Zu schwer', 'Zu leicht', 'Tolle Aufgabe!'].map(t => `<button type="button" class="fb-chip" data-fb="${t}">${t}</button>`).join('')}
          </div>
          <div class="input-row">
            <input type="text" id="fbNote" class="txt-in" maxlength="140" placeholder="Optionaler Kurzkommentar …">
            <button type="button" class="aux" id="saveFbBtn">Merken</button>
          </div>
          <div id="fbMsg" class="small" style="color:var(--primary);font-weight:700;margin-top:5px"></div>
        </details>
      </article></section>
    `;
    container.querySelector('#sideStory')?.addEventListener('click',cb.onMission);

    // Focus tracking for Touch Math Keypad & Mini Calculator
    const inputs = Array.from(container.querySelectorAll<HTMLInputElement>('input.field-in'));
    activeInput = inputs[0] || null;
    inputs.forEach(inp => {
      inp.addEventListener('focus', () => {
        activeInput = inp;
        inputs.forEach(x => x.classList.toggle('active-in', x === inp));
      });
    });

    // Optional In-App MBA Mini-Calculator (only shown in calculator-permitted levels!)
    if (lvl.calc) {
      let calcMounted = false;
      const calcArea = container.querySelector<HTMLElement>('#calcArea')!;
      container.querySelector('#calcToggleBtn')?.addEventListener('click', e => {
        const open = calcArea.style.display === 'none';
        calcArea.style.display = open ? 'block' : 'none';
        (e.currentTarget as HTMLButtonElement).classList.toggle('kitchen-ready-btn', open);
        if (open && !calcMounted) {
          calcMounted = true;
          mountMiniCalculator(calcArea, val => {
            if (activeInput) {
              activeInput.value = val;
              activeInput.focus();
            }
          });
        }
        if (open) scrollFeedbackIntoView(calcArea);
      });
    }

    let hintStep = 0;

    const submitTask = () => {
      if (solved) return;
      const feed = container.querySelector<HTMLElement>('#feedArea')!;
      if (solutionRevealed) {
        hapticWarning();
        feed.innerHTML = `<div class="feed-hint">
          <b>Lösungsweg bereits angesehen – keine Punkte mehr für diese Aufgabe.</b>
          <div class="small" style="margin-top:4px">Starte eine neue Variante mit frischen Zahlen, um wieder volle Punkte (LP, ✦ &amp; 💧) zu sammeln!</div>
          <div class="links" style="margin-top:8px">
            <button type="button" class="btn" id="guardFreshBtn" style="min-height:36px;font-size:13px">Neue Variante ohne Hilfe →</button>
          </div>
        </div>`;
        scrollFeedbackIntoView(feed, { blur: true });
          container.querySelector('#guardFreshBtn')?.addEventListener('click', () => {
          curTask = gen.pickFreshTask(li, si);
          usedHelp = false;
          hadWrongTry = false;
          solutionRevealed = false;
          solved = false;
          draw();
        });
        return;
      }
      const vals = curTask.f.map((_, idx) => {
        const el = container.querySelector<HTMLInputElement | HTMLSelectElement>(`#f_${idx}`);
        return (el?.value || '').trim();
      });
      if (vals.some(v => !v)) {
        feed.innerHTML = '<div class="feed-hint">Bitte fülle alle Ergebnisfelder aus.</div>';
        scrollFeedbackIntoView(feed);
        return;
      }

      const badIdx = curTask.f.findIndex((f, idx) => !matchField(f, vals[idx]));
      if (badIdx !== -1) {
        hapticWarning();
        addRetryEntry(st, li, si);
        if (!hadWrongTry) {
          hadWrongTry = true;
          recordSrsReview(st, li, si, 'again');
        }
        saveState(st);
        const diag = diagnoseWrongField(curTask.f[badIdx], vals[badIdx]);
        feed.innerHTML = `<div class="feed-hint"><b>Noch nicht ganz:</b> ${esc(diag)}<div class="small" style="margin-top:4px">Tipp: Schau erst in <b>💡 Tipp 1: Regel</b> – das Thema ist auch in deiner Gedächtnis-Gießkanne vorgemerkt.</div></div>`;
        scrollFeedbackIntoView(feed);
        return;
      }

      // CORRECT! Connect directly to LP, Daily Impulse, Retry Mastery, FSRS, HwPack AND Kita-Garten!
      solved = true;
      ensureDaily(st);
      markActiveDay(st);
      const prevTotal = totalLP(st);
      const prevLvl = levelLP(st, li);

      let lpGain = 0;
      let sunGain = 2;
      let waterGain = 1;

      if (!usedHelp && lpState.stars[si] < SUB_MAX) {
        lpState.stars[si] += 1;
        lpGain = 1;
        sunGain = 5;
        waterGain = 1;
      } else if (usedHelp) {
        lpState.trained[si] = 1;
        sunGain = 1;
        waterGain = 1;
      }

      st.sun += sunGain;
      st.water += waterGain;
      st.daily.count += 1;
      lpState.last = todayKey();
      let earnedTotalSun = sunGain;
      let justCompletedDaily = false;

      // Update FSRS-Lite Spaced Repetition schedule automatically from solve quality
      const srsRating = (usedHelp || hadWrongTry) ? 'hard' : (lpState.stars[si] >= SUB_MAX ? 'easy' : 'good');
      const srsOut = recordSrsReview(st, li, si, srsRating);

      let bonusMsg = '';
      const retry = st.farm32.retryQueue.find(r => r.li === li && r.si === si);
      if (!usedHelp && !hadWrongTry && retry && (retry.stage ?? 0) >= 1 && clearRetryEntry(st, li, si)) {
        st.sun += 4;
        st.water += 1;
        earnedTotalSun += 4;
        bonusMsg += ' · 🔁 Jetzt sitzt es! (+4 ✦, +1 💧)';
        logMilestone(st, '🔁', `${lvlTag(li)} „${lvl.tasks[si][0].name}“ bei der Wiederholung selbstständig gelöst!`);
      }
      if (!usedHelp && retry && !retry.stage) {
        clearRetryEntry(st, li, si);
        bonusMsg += ' · In zwei Tagen kannst du das Thema noch einmal festigen.';
      }
      if (st.daily.count >= 5 && !st.daily.claimed) {
        st.daily.claimed = true;
        st.sun += 12;
        st.water += 2;
        earnedTotalSun += 12;
        justCompletedDaily = true;
        bonusMsg += ' · ☀️ Tages-Impuls (5/5) geschafft (+12 ✦, +2 💧)!';
        logMilestone(st, '☀️', 'Tages-Impuls (5 Aufgaben) erfolgreich abgeschlossen!');
      }
      if (st.hwPack && st.hwPack.lvls.includes(li)) {
        st.hwPack.done += 1;
        if (st.hwPack.done >= st.hwPack.target && !st.hwPack.claimed) {
          st.hwPack.claimed = true;
          st.sun += 20;
          st.water += 3;
          earnedTotalSun += 20;
          bonusMsg += ` · 📦 Wochenpaket ${st.hwPack.code} fertig (+20 ✦, +3 💧)!`;
          logMilestone(st, '📦', `Wochenpaket ${st.hwPack.code} komplett abgeschlossen!`);
        }
      }
      recordTodayStat(st, { tasks: 1, sunEarned: earnedTotalSun });
      bumpWeeklyMotto(st, 'math', 1);
      if (prevTotal === 0 && totalLP(st) > 0) {
        logMilestone(st, '🌱', 'Ersten offiziellen MBA-Lernpunkt gesammelt!');
      }
      if (prevLvl < LVL_PASS && levelLP(st, li) >= LVL_PASS) {
        logMilestone(st, '🏆', `${lvlTag(li)} „${lvl.title}“ gemeistert (${levelLP(st, li)}/${LVL_MAX} LP)!`);
      }

      // Advance watered crops & weather in the Kita-Garten!
      const { grew, ripeNow, rainWatered, pondWater } = advanceWateredCrops(st);
      saveState(st);
      cb.onHudUpdate();
      const storyButton=container.querySelector<HTMLButtonElement>('#sideStory')!;
      if(levelLP(st,li)>0){storyButton.disabled=false;storyButton.textContent='Zum Auftrag →'}
      playSfx(lpGain > 0 ? 'win' : 'point');
      hapticSuccess();

      // Immediately update local card header & subtopic pill so progress is never stale!
      const subEl = container.querySelector<HTMLElement>('#taskSubStars');
      const lvlEl = container.querySelector<HTMLElement>('#taskLvlLP');
      const pillEl = container.querySelector<HTMLButtonElement>(`[data-sub="${si}"]`);
      if (subEl) subEl.textContent = `${lpState.stars[si]}/${SUB_MAX} ★`;
      if (lvlEl) lvlEl.textContent = `Level ${levelLP(st, li)}/${LVL_MAX} LP`;
      if (pillEl) {
        pillEl.textContent = `${si + 1}. ${lvl.tasks[si][0].name} (${lpState.stars[si]}/${SUB_MAX})`;
        if (lpState.stars[si] >= SUB_MAX) pillEl.classList.add('done');
      }

      const rainNote = rainWatered
        ? '<br>🌧️ <b>Regen-Glück im Kita-Garten!</b> Alle Beete wurden heute gratis gegossen!'
        : '';
      const pondNote = pondWater
        ? '<br>🌊 <b>Seerosen-Gartenteich:</b> +1 Extra-💧 Gießwasser für den neuen Gartentag!'
        : '';
      const gardenLine = (ripeNow > 0
        ? `🏡 In deinem Kita-Garten sind <b>${grew} Beet(e) gewachsen</b> – <b>${ripeNow} jetzt erntereif</b>!`
        : grew > 0
          ? `🏡 In deinem Kita-Garten sind <b>${grew} gegossene Pflanze(n) gewachsen</b>!`
          : '🏡 Tipp: Gieße im <b>Kita-Garten</b> deine Beete mit 💧, damit sie mit jeder Aufgabe wachsen!') + rainNote + pondNote;

      const srsDaysLbl = srsOut.intervalDays === 1 ? '1 Tag' : `${srsOut.intervalDays} Tagen`;
      const srsLine = `🧠 <b>Gedächtnis-Plan:</b> ${srsOut.statusIcon} ${srsOut.statusLabel} · nächste Auffrischung in <b>${srsDaysLbl}</b> (${formatDateDE(srsOut.nextDue)})${srsOut.examCapped ? ' · vor deinem Prüfungstermin!' : ''}`;

      const weatherLabel = st.farm32.tomorrowWeather === 'rain'
        ? '🌧️ Morgen Regen-Glück (Beete automatisch gegossen!)'
        : st.farm32.tomorrowWeather === 'breeze'
          ? '🍃 Morgen sanfter Blüten-/Blätterwind'
          : '☀️ Morgen sonniges Gartenwetter';

      const bilanzHtml = justCompletedDaily
        ? `<div class="day-recap" style="margin-top:10px">
            <div style="font-weight:800;font-size:13.5px;margin-bottom:4px">🌙 Deine Kita-Tagesbilanz (5/5 geschafft!)</div>
            <div class="small" style="color:var(--ink)">
              🧮 ${st.farm32.todayStats.tasks} Aufgaben · 🧺 ${st.farm32.todayStats.harvests} Ernten · 🍳 ${st.farm32.todayStats.orders} Kita-Wünsche · ✦ +${st.farm32.todayStats.sunEarned} verdient
            </div>
            <div class="small" style="margin-top:4px;color:var(--primary);font-weight:700">👴 Opa Karls Wetterblick: ${weatherLabel}</div>
          </div>`
        : '';

      const missionNext=levelLP(st,li)>0 && (st.year?.chapters[li].steps.length??0)<3;
      const advanceNext=!missionNext&&levelLP(st,li)>=LVL_PASS&&li<20&&isLevelOpen(st,li+1);
      container.classList.add('answered');
      feed.innerHTML = `
        <div class="feed-ok" role="status">
          <b>✓ Richtig gelöst!</b>
          <div style="font-weight:700">${lpGain ? '+1 LP · ' : ''}+${sunGain} Sonnen · +${waterGain} Wasser${esc(bonusMsg)}</div>
          <div style="margin-top:5px">${curTask.sol}</div>
          ${!prevTotal&&lpGain?'<button id="jumpYard" class="ys-found"><i class="ys-gift gift-0"></i><span>Deine ersten Sonnenblumen!<b>Im Hof ansehen →</b></span></button>':''}
          ${grew?`<div class="growNote">🌱 Gewachsen · ${grew} · Erntereif · ${ripeNow}</div>`:""}
          <details class="ys-review"><summary>Wiederholung & Garten</summary><p>${srsLine}</p><p>${gardenLine}</p></details>
          ${bilanzHtml}
          <div class="links nextChoices">
            ${missionNext?'<button class="btn" id="storyBtn">Weiter mit '+projects[li][2]+' →</button>':advanceNext?'<button class="btn" id="advanceLevel">Weiter zu '+projects[li+1][0]+' →</button>':''}
            <button class="${missionNext||advanceNext?'ghost':'btn'}" id="nextTaskBtn">${missionNext||advanceNext?'Hier weiterüben':'Nächste Aufgabe →'}</button>
          </div>
        </div>`;
      cb.onLayout(); cb.onSolved(missionNext,advanceNext);
      container.querySelector('#advanceLevel')?.addEventListener('click',cb.onProceed);
      container.querySelector('#nextTaskBtn')?.addEventListener('click', () => {
        cb.onStay();
        si = pickNextSub(si);
        curTask = gen.pickFreshTask(li, si);
        usedHelp = false;
        hadWrongTry = false;
        solutionRevealed = false;
        solved = false;
        draw();
      });
      container.querySelector('#storyBtn')?.addEventListener('click',cb.onMission);
      container.querySelector('#jumpYard')?.addEventListener('click',cb.onOpenGarden);
      container.querySelector('#jumpGardenBtn')?.addEventListener('click', () => { stopSpeaking(); cb.onOpenGarden(); });
    };

    container.querySelector('#taskForm')?.addEventListener('submit', e => { e.preventDefault(); submitTask(); });
    bindTouchKeypad(container, () => activeInput, submitTask);
    bindScratchpad(container);
    bindSpeakButton(
      container.querySelector<HTMLButtonElement>('#speakTaskBtn'),
      `${curTask.name}. ${curTask.ask}`
    );

    container.querySelector('#backPathBtn')?.addEventListener('click', cb.onBack);
    container.querySelector('#glossBtn')?.addEventListener('click', cb.onOpenGlossary);
    container.querySelector('#rerollBtn')?.addEventListener('click', () => {
      curTask = gen.pickFreshTask(li, si);
      usedHelp = false;
      hadWrongTry = false;
      solutionRevealed = false;
      solved = false;
      draw();
    });
    container.querySelector('#toggleKbBtn')?.addEventListener('click', () => {
      if(solutionRevealed||solved)return;
      useKeypad = !useKeypad;
      const actions=container.querySelector<HTMLElement>('#answerActions')!;
      actions.innerHTML=useKeypad?renderKeypadHTML():'<div class="links"><button type="submit" class="btn" style="flex:1">Ergebnis prüfen ✓</button></div>';
      if(useKeypad)bindTouchKeypad(actions,()=>activeInput,submitTask);
      container.querySelectorAll<HTMLInputElement>('input.field-in').forEach(input=>{
        const i=Number(input.id.slice(2));
        input.inputMode=useKeypad?'none':curTask.f[i].kind==='f'?'text':'decimal';
      });
      container.querySelector('#toggleKbBtn')!.textContent=useKeypad?'⌨️ Handy-Tastatur':'🔢 Mathe-Tastenfeld';
    });
    container.querySelectorAll<HTMLButtonElement>('[data-sub]').forEach(b => {
      b.addEventListener('click', () => {
        si = Number(b.dataset.sub);
        curTask = gen.pickFreshTask(li, si);
        usedHelp = false;
        hadWrongTry = false;
        solutionRevealed = false;
        solved = false;
        draw();
      });
    });
    container.querySelector('#scafBtn')?.addEventListener('click', () => {
      const steps = lvl.steps[si] || [];
      const area = container.querySelector<HTMLElement>('#scafArea')!;
      area.innerHTML = `<div class="feed-hint" style="background:var(--soft);border-color:var(--border)">
        <b>🧩 Schritt-für-Schritt-Plan zum Abhaken:</b>
        <div style="display:grid;gap:6px;margin-top:6px">
          ${steps.map((s, idx) => `<label style="display:flex;gap:8px;align-items:flex-start;font-size:13.5px"><input type="checkbox" style="margin-top:3px;accent-color:var(--primary)"><span><b>Schritt ${idx + 1}:</b> ${esc(s)}</span></label>`).join('')}
        </div>
      </div>`;
      scrollFeedbackIntoView(area);
    });

    // 2-step gentle help: Step 1 = Rule reminder (NO LP loss!), Step 2 = Task-specific hint (usedHelp + retryQueue)
    const hintBtn = container.querySelector<HTMLButtonElement>('#hintBtn');
    hintBtn?.addEventListener('click', () => {
      const feed = container.querySelector<HTMLElement>('#feedArea')!;
      if (hintStep === 0) {
        hintStep = 1;
        hintBtn.textContent = '💡 Tipp 2: Ansatz';
        feed.innerHTML = `<div class="feed-hint" style="background:#eef5f0;border-color:#9dc5ad;border-left-color:var(--primary)">
          <b>💡 Tipp 1 – Regel-Erinnerung (kein LP-Abzug!):</b>
          <div class="small" style="margin-top:4px;color:var(--ink)">${esc(lvl.card.rule)}</div>
          <div class="small" style="margin-top:3px"><b>Merke:</b> ${esc(lvl.card.tip)}</div>
        </div>`;
        scrollFeedbackIntoView(feed);
      } else {
        hintStep = 2;
        usedHelp = true;
        lpState.help[si] = 1;
        addRetryEntry(st, li, si);
        saveState(st);
        feed.innerHTML = `<div class="feed-hint">
          <b>💡 Tipp 2 – Konkreter Ansatz:</b> ${curTask.hint}
          <div class="links" style="margin-top:8px">
            <button type="button" class="aux" id="showSolBtn" style="min-height:36px;font-size:13px">Lösungsweg zeigen (keine Punkte)</button>
          </div>
        </div>`;
        scrollFeedbackIntoView(feed);
        container.querySelector('#showSolBtn')?.addEventListener('click', () => {
          solutionRevealed = true;
          usedHelp = true;
          lpState.trained[si] = 1;
          if (!hadWrongTry) {
            hadWrongTry = true;
            recordSrsReview(st, li, si, 'again');
          }
          saveState(st);
          // Lock answer inputs & keypad for this task so no points can be claimed after seeing the solution
          container.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>(
            '#taskForm input, #taskForm select, #taskForm button'
          ).forEach(el => { el.disabled = true; });
          feed.innerHTML = `<div class="feed-hint">
            <b>Lösungsweg:</b> ${curTask.sol}
            <div class="small" style="margin-top:5px"><b>Hinweis:</b> Nach dem Anzeigen des Lösungswegs gibt es für diese Aufgabe keine Punkte mehr. Das Thema wurde automatisch für deine Gedächtnis-Werkstatt vorgemerkt!</div>
            <div class="links" style="margin-top:8px">
              <button type="button" class="btn" id="freshNoHelpBtn" style="min-height:36px;font-size:13px">Neue Variante ohne Hilfe →</button>
            </div>
          </div>`;
          scrollFeedbackIntoView(feed, { blur: true });
          container.querySelector('#freshNoHelpBtn')?.addEventListener('click', () => {
            curTask = gen.pickFreshTask(li, si);
            usedHelp = false;
            hadWrongTry = false;
            solutionRevealed = false;
            solved = false;
            draw();
          });
        });
      }
    });

    // Pilot Feedback chips
    container.querySelectorAll<HTMLButtonElement>('#fbChips .fb-chip').forEach(ch => {
      ch.addEventListener('click', () => {
        container.querySelectorAll('#fbChips .fb-chip').forEach(x => x.classList.remove('on'));
        ch.classList.add('on');
      });
    });
    container.querySelector('#saveFbBtn')?.addEventListener('click', () => {
      const picked = container.querySelector<HTMLButtonElement>('#fbChips .fb-chip.on');
      const note = (container.querySelector<HTMLInputElement>('#fbNote')?.value || '').trim().slice(0, 140);
      const msg = container.querySelector<HTMLElement>('#fbMsg')!;
      if (!picked && !note) { msg.textContent = 'Wähle kurz ein Stichwort oder schreibe einen Hinweis.'; return; }
      st.feedback.push({ d: todayKey(), l: li, s: si, tag: picked?.dataset.fb || 'Hinweis', note });
      if (st.feedback.length > 80) st.feedback.shift();
      saveState(st);
      msg.textContent = '✓ Danke! Für deine Lehrkraft im Spielstand gespeichert.';
      const inp = container.querySelector<HTMLInputElement>('#fbNote');
      if (inp) inp.value = '';
    });
    cb.onLayout(true);
  };
  draw();
}
