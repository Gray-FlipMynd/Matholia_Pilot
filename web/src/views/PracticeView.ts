import type { SaveState, VaultPayload } from '../types';
import type { TaskGenerator } from '../core/taskGen';
import { playSfx } from '../core/audio';
import { type ExamMode, buildExamQuestions, evaluateExam } from '../core/examSim';
import { diagnoseWrongField, matchField } from '../core/mathEval';
import { hapticLight, hapticSuccess, hapticWarning } from '../core/native';
import { bindSpeakButton, stopSpeaking } from '../core/speech';
import { DAILY_SRS_CAP, getAllSrsItems, getSrsOverview, recordSrsReview } from '../core/srs';
import {
  advanceRetryEntry, advanceWateredCrops, formatDateDE,
  logMilestone, lvlTag, markActiveDay, saveState
} from '../core/state';
import { bumpWeeklyMotto } from '../garden/landmarksAndMottos';
import {
  bindScratchpad, bindTouchKeypad, esc, renderKeypadHTML, renderScratchpadHTML, scrollFeedbackIntoView
} from '../ui/helpers';

export interface PracticeCallbacks {
  onHudUpdate: () => void;
  onOpenGarden: () => void;
  onOpenLevel: (li: number) => void;
}

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function renderPracticeView(
  container: HTMLElement,
  payload: VaultPayload,
  st: SaveState,
  gen: TaskGenerator,
  cb: PracticeCallbacks
): () => void {
  let breatheTimer: number | null = null;
  let examTimer: number | null = null;

  const clearTimers = () => {
    stopSpeaking();
    if (breatheTimer) { window.clearInterval(breatheTimer); breatheTimer = null; }
    if (examTimer) { window.clearInterval(examTimer); examTimer = null; }
  };

  const renderHub = () => {
    clearTimers();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    const srs = getSrsOverview(st);
    const dueNow = srs.dailyQueue;
    const allTracked = getAllSrsItems(st);
    const recentExams = Array.isArray(st.farm32.examHistory) ? st.farm32.examHistory.slice(0, 3) : [];

    container.innerHTML = `
      <div class="card">
        <span class="kicker">Praxis, Didaktik &amp; Prüfungsruhe</span>
        <h2 style="font-size:21px;margin:4px 0">Praxis &amp; Check</h2>
        <p class="small">Trainiere gezielt nach wissenschaftlichem Gedächtnis-Rhythmus (Spaced Repetition), teste dich in einer echten MBA-Probeprüfung und sammle dabei Wasser &amp; Münzen für deinen Kita-Garten!</p>
      </div>

      <!-- 1. INTELLIGENTE FEHLER- & AUFFRISCH-WERKSTATT (FSRS-LITE SPACED REPETITION) -->
      <div class="card ${dueNow.length > 0 ? 'highlight-card' : ''}">
        <div class="row">
          <div>
            <span class="kicker">Wissenschaftliches Spaced Repetition (FSRS) · +1 Extra-💧</span>
            <h3 style="font-size:18px;margin-top:2px">🧠 Fehler- &amp; Auffrisch-Werkstatt</h3>
          </div>
          <span class="badge ${dueNow.length > 0 ? 'warm' : 'soft'}">
            ${dueNow.length > 0 ? `💧 ${dueNow.length} heute fällig` : srs.trackedCount > 0 ? `🌿 ${srs.avgFreshnessPct} % frisch` : 'Noch leer'}
          </span>
        </div>
        ${allTracked.length > 0 ? `
          <div class="links" style="margin:6px 0 8px;gap:6px">
            <span class="badge soft">📊 ${srs.trackedCount} Themen im Plan</span>
            <span class="badge soft">🌳 ${srs.strongCount} Langzeit-sicher</span>
            <span class="badge soft">💧 Frische: ${srs.avgFreshnessPct} %</span>
          </div>
          <p class="small">Die App berechnet pro Teilthema deine persönliche Vergessenskurve (und dein Prüfungsdatum) – und erstellt immer <b>frische Zahlen</b> genau dann, wenn ein Thema droht zu verblassen (max. ${DAILY_SRS_CAP} pro ruhiger Runde).</p>
          <div class="links" style="margin-top:8px">
            <button type="button" class="btn" id="startWerkstattBtn">
              ${dueNow.length > 0 ? `💧 Fällige Themen auffrischen (${dueNow.length}) →` : `🌿 Schwächste Themen festigen (${Math.min(DAILY_SRS_CAP, allTracked.length)}) →`}
            </button>
          </div>
        ` : `
          <p class="small">Sobald du die ersten Aufgaben im Lernpfad oder in einer Probeprüfung löst, plant deine Gedächtnis-Werkstatt automatisch optimale Auffrischungs-Abstände (1 → 3 → 7 → 16 → 30 Tage) mit Extra-💧-Bonus!</p>
        `}
      </div>

      <!-- 2. ECHTER MBA-PROBEPRÜFUNGS-MODUS -->
      <div class="card">
        <div class="row">
          <div>
            <span class="kicker">Ohne Sofort-Lösung · Note + Top-2-Notensprung</span>
            <h3 style="font-size:18px;margin-top:2px">🎯 Echte MBA-Probeprüfung</h3>
          </div>
          <span class="badge">${st.examsDone}× absolviert</span>
        </div>
        <p class="small">Ausgewogener Mix aus allen MBA-Gebieten mit ruhiger Stoppuhr, Finger-Schmierblatt, Vorlese-Hilfe, realistischer Noten-Auswertung und deinen 2 stärksten Förder-Themen.</p>
        <div class="links" style="margin-top:8px">
          <button type="button" class="btn" id="startShortExamBtn" style="flex:1">📝 Kurz-Check (8 Aufg. · 15 Min)</button>
          <button type="button" class="aux" id="startFullExamBtn" style="flex:1">🎓 Vollprüfung (12 Aufg. · 30 Min)</button>
        </div>
        ${recentExams.length > 0 ? `
          <div style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--border)">
            <div class="small" style="font-weight:700;margin-bottom:4px">Letzte Probeprüfungen:</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${recentExams.map(e => `<span class="badge soft">${formatDateDE(e.date)} · ${e.score}/${e.total} · Note ${esc(e.grade)}</span>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <!-- 3. FINDE DEN FEHLER -->
      <div class="card">
        <div class="row">
          <div>
            <span class="kicker">Erzieherinnen-Perspektive · 12 Fälle</span>
            <h3 style="font-size:18px;margin-top:2px">🔍 Finde den Fehler!</h3>
          </div>
          <span class="badge">${st.errorsDone}× gelöst</span>
        </div>
        <p class="small">Erkenne typische Rechenfehler in Schüler-Rechenwegen und wähle die freundlich-fachliche Erklärung.</p>
        <button type="button" class="aux" id="startErrBtn" style="margin-top:4px">Fehler-Detektiv starten (3 Fälle) →</button>
      </div>

      <!-- 4. TEXTAUFGABEN-MARKIERER -->
      <div class="card">
        <div class="row">
          <div>
            <span class="kicker">Textaufgaben-Kompetenz · 6 Kita-Fälle</span>
            <h3 style="font-size:18px;margin-top:2px">🖍️ Textaufgaben-Markierer</h3>
          </div>
          <span class="badge">${st.markersDone}× gelöst</span>
        </div>
        <p class="small">Markiere zuerst <b>🟢 Gegeben</b> und <b>🔴 Gesucht</b>, ignoriere den Ablenker und berechne dann das Ergebnis (mit Vorlese-Button &amp; Schmierblatt).</p>
        <button type="button" class="aux" id="startWmBtn" style="margin-top:4px">Markier-Training starten →</button>
      </div>

      <!-- 5. KITA-PRAXIS-MISSIONEN -->
      <div class="card">
        <span class="kicker">Realitätsnahe Projekte · ${st.missions.length} / ${payload.missions.length} geschafft</span>
        <h3 style="font-size:18px;margin:2px 0 8px">⭐ Kita-Praxis-Missionen</h3>
        <div class="lvl-grid">
          ${payload.missions.map((m, idx) => {
            const done = st.missions.includes(m.id);
            return `<button type="button" class="lvl-item ${done ? 'done' : ''}" data-mission="${idx}">
              <div>
                <div class="lvl-tag">${esc(m.chapter)} ${done ? '✓ Erledigt' : '· +20 ✦ · +2 💧'}</div>
                <div style="font-weight:750">${esc(m.title)}</div>
              </div>
              <span class="badge">${done ? '★' : 'Start →'}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelector('#startWerkstattBtn')?.addEventListener('click', startMistakeWerkstatt);
    container.querySelector('#startShortExamBtn')?.addEventListener('click', () => startBreatheAndExam('short'));
    container.querySelector('#startFullExamBtn')?.addEventListener('click', () => startBreatheAndExam('full'));
    container.querySelector('#startErrBtn')?.addEventListener('click', startErrorDet);
    container.querySelector('#startWmBtn')?.addEventListener('click', startWordMarker);
    container.querySelectorAll<HTMLButtonElement>('[data-mission]').forEach(b => {
      b.addEventListener('click', () => startMission(Number(b.dataset.mission)));
    });
  };

  /* =========================================================
     1. INTELLIGENTE FEHLER- & AUFFRISCH-WERKSTATT (FSRS-LITE)
     ========================================================= */
  const startMistakeWerkstatt = () => {
    clearTimers();
    const all = getAllSrsItems(st).filter(m => payload.bank[m.li]?.tasks[m.si]);
    const dueFirst = all.slice(0, DAILY_SRS_CAP);
    if (!dueFirst.length) { renderHub(); return; }

    let idx = 0;
    let solvedCount = 0;
    let strongCount = 0;

    const drawStep = () => {
      stopSpeaking();
      const entry = dueFirst[idx];
      const lvl = payload.bank[entry.li];
      const q = gen.pickFreshTask(entry.li, entry.si);
      const hasOnlySelect = q.f.every(f => Array.isArray(f.opts) && f.opts.length > 0);
      let done = false;
      let hadWrong = false;
      let usedRule = false;

      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      container.innerHTML = `
        <div class="row">
          <button type="button" class="ghost" id="fwBack">← Praxis &amp; Check</button>
          <span class="badge warm">🧠 Auffrischung ${idx + 1} / ${dueFirst.length}</span>
        </div>
        <div class="card">
          <div class="row" style="flex-wrap:nowrap">
            <div>
              <span class="kicker">${lvlTag(entry.li)} · ${esc(lvl.title)}</span>
              <h3 style="font-size:18px;margin-top:2px">${esc(q.name)}</h3>
            </div>
            <button type="button" class="aux" id="fwSpeakBtn" style="min-height:30px;padding:3px 9px;font-size:12px;flex-shrink:0">🔊 Vorlesen</button>
          </div>
          <div class="links" style="margin-top:6px">
            <span class="badge soft">${entry.statusIcon} ${entry.statusLabel} · Frische ${entry.freshnessPct} %</span>
            <span class="badge warm">Extra-Bonus: +6 ✦ · +2 💧</span>
          </div>
          <div class="ask-box">${q.ask}</div>
          ${q.art ? `<div class="art-box">${q.art}</div>` : ''}
          <form id="fwForm" novalidate>
            <div class="fields">
              ${q.f.map((f, i) => Array.isArray(f.opts) && f.opts.length > 0
                ? `<label class="field-lbl">${esc(f.label)}<select class="field-in" id="fw_${i}"><option value="">Bitte wählen …</option>${f.opts.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select></label>`
                : `<label class="field-lbl">${esc(f.label)}<input class="field-in ${i === 0 ? 'active-in' : ''}" id="fw_${i}" type="text" inputmode="none" autocomplete="off" placeholder="Ergebnis eingeben"></label>`
              ).join('')}
            </div>
            ${!hasOnlySelect ? renderKeypadHTML() : '<div class="links"><button type="submit" class="btn" style="flex:1">Prüfen ✓</button></div>'}
            <div class="links" style="margin-top:8px">
              <button type="button" class="aux" id="fwRuleBtn" style="min-height:36px;font-size:12.5px">💡 Regel-Merker</button>
              <button type="button" class="ghost" id="fwSkipBtn" style="min-height:36px;font-size:12.5px">Später üben →</button>
            </div>
          </form>
          <div id="fwFeed"></div>
          ${renderScratchpadHTML()}
        </div>
      `;

      const inputs = Array.from(container.querySelectorAll<HTMLInputElement>('#fwForm input.field-in'));
      let activeIn: HTMLInputElement | null = inputs[0] || null;
      inputs.forEach(inp => inp.addEventListener('focus', () => {
        activeIn = inp;
        inputs.forEach(x => x.classList.toggle('active-in', x === inp));
      }));

      bindScratchpad(container);
      bindSpeakButton(container.querySelector<HTMLButtonElement>('#fwSpeakBtn'), `${q.name}. ${q.ask}`);
      container.querySelector('#fwBack')?.addEventListener('click', renderHub);

      container.querySelector('#fwRuleBtn')?.addEventListener('click', () => {
        usedRule = true;
        const feed = container.querySelector<HTMLElement>('#fwFeed')!;
        feed.innerHTML = `<div class="feed-hint" style="background:#eef5f0;border-color:#9dc5ad;border-left-color:var(--primary)">
          <b>💡 Regel:</b> ${esc(lvl.card.rule)}<div class="small" style="margin-top:4px"><b>Ansatz:</b> ${q.hint}</div>
        </div>`;
        scrollFeedbackIntoView(feed);
      });

      const goNext = () => {
        if (idx < dueFirst.length - 1) {
          idx++;
          drawStep();
        } else {
          stopSpeaking();
          const after = getSrsOverview(st);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          container.innerHTML = `<div class="card">
            <span class="kicker">🧠 Auffrisch-Runde abgeschlossen</span>
            <h2 style="font-size:21px;margin:4px 0">${solvedCount} von ${dueFirst.length} Themen frisch gegossen!</h2>
            <p class="small">${strongCount > 0 ? `🌳 <b>${strongCount}</b> Thema/Themen sind jetzt <b>Langzeit-sicher</b>! ` : ''}Deine durchschnittliche Gedächtnis-Frische liegt jetzt bei <b>${after.avgFreshnessPct} %</b> – die nächsten Wiederholungs-Zeitpunkte sind automatisch nach deiner Vergessenskurve geplant.</p>
            <div class="links">
              <button type="button" class="btn" id="fwDoneHub">Zurück zu Praxis &amp; Check</button>
              <button type="button" class="aux" id="fwDoneGarden">🏡 Zum Garten</button>
            </div>
          </div>`;
          container.querySelector('#fwDoneHub')?.addEventListener('click', renderHub);
          container.querySelector('#fwDoneGarden')?.addEventListener('click', cb.onOpenGarden);
        }
      };

      container.querySelector('#fwSkipBtn')?.addEventListener('click', goNext);

      const submitFW = () => {
        if (done) return;
        const vals = q.f.map((_, i) => (container.querySelector<HTMLInputElement | HTMLSelectElement>(`#fw_${i}`)?.value || '').trim());
        const feed = container.querySelector<HTMLElement>('#fwFeed')!;
        if (vals.some(v => !v)) {
          feed.innerHTML = '<div class="feed-hint">Bitte gib dein Ergebnis ein.</div>';
          scrollFeedbackIntoView(feed);
          return;
        }
        const bad = q.f.findIndex((f, i) => !matchField(f, vals[i]));
        if (bad !== -1) {
          hapticWarning();
          if (!hadWrong) {
            hadWrong = true;
            recordSrsReview(st, entry.li, entry.si, 'again');
            saveState(st);
          }
          feed.innerHTML = `<div class="feed-hint"><b>Fast!</b> ${esc(diagnoseWrongField(q.f[bad], vals[bad]))}<div class="small" style="margin-top:4px">Schau kurz in <b>💡 Regel-Merker</b> oder nutze das Schmierblatt.</div></div>`;
          scrollFeedbackIntoView(feed);
          return;
        }

        done = true;
        solvedCount++;
        advanceRetryEntry(st, entry.li, entry.si);
        const rating = hadWrong || usedRule ? 'hard' : (entry.card.reps >= 2 ? 'easy' : 'good');
        const outcome = recordSrsReview(st, entry.li, entry.si, rating);
        if (outcome.card.s >= 14) strongCount++;

        st.sun += 6;
        st.water += 2; // Extra-💧 Bonus!
        markActiveDay(st);
        bumpWeeklyMotto(st, 'math', 1);
        advanceWateredCrops(st);
        if (outcome.card.s >= 14) {
          logMilestone(st, '🌳', `Gedächtnis-Werkstatt: ${lvlTag(entry.li)} „${q.name}“ jetzt Langzeit-sicher!`);
        }
        saveState(st);
        cb.onHudUpdate();
        playSfx('win');
        hapticSuccess();

        const dayLbl = outcome.intervalDays === 1 ? '1 Tag' : `${outcome.intervalDays} Tagen`;
        const examHint = outcome.examCapped ? ' (automatisch vor deinem Prüfungstermin eingeplant!)' : '';
        const stageNote = `${outcome.statusIcon} <b>${outcome.statusLabel}!</b> Nächste kurze Auffrischung in <b>${dayLbl}</b> (${formatDateDE(outcome.nextDue)})${examHint}.`;

        feed.innerHTML = `<div class="feed-ok">
          <b>✓ Stark aufgefrischt! (+6 ✦ · +2 💧 Extra-Bonus)</b>
          <div class="small" style="margin-top:4px">${stageNote}</div>
          <div class="small" style="margin-top:4px">${q.sol}</div>
          <div class="links"><button type="button" class="btn" id="fwNextBtn">${idx === dueFirst.length - 1 ? 'Auswertung ansehen →' : 'Nächstes Thema →'}</button></div>
        </div>`;
        scrollFeedbackIntoView(feed, { blur: true });
        container.querySelector('#fwNextBtn')?.addEventListener('click', goNext);
      };

      container.querySelector('#fwForm')?.addEventListener('submit', e => { e.preventDefault(); submitFW(); });
      bindTouchKeypad(container, () => activeIn, submitFW);
    };

    drawStep();
  };

  /* =========================================================
     2. 30-SEKUNDEN-RUHEANKER + ECHTER MBA-PROBEPRÜFUNGS-MODUS
     ========================================================= */
  const startBreatheAndExam = (mode: ExamMode) => {
    clearTimers();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    let sec = 24;
    const label = mode === 'full' ? 'Volle MBA-Probeprüfung (12 Aufgaben · 30 Min)' : 'Kurz-Probeprüfung (8 Aufgaben · 15 Min)';
    container.innerHTML = `
      <div class="card" style="text-align:center;padding:22px 18px">
        <span class="kicker">Vor dem Start · 30-Sekunden-Ruheanker (optional)</span>
        <h2 style="font-size:20px;margin:4px 0">Kurz ankommen &amp; durchatmen</h2>
        <p class="small"><b>${label}</b><br>Keine Sofort-Auflösung nach jeder Aufgabe – genau wie im echten MBA. Am Ende bekommst du Note, Musterlösungen &amp; deine 2 größten Notensprung-Themen.</p>
        <div class="breathe-orb" id="bOrb">Einatmen …</div>
        <div class="small" id="bSec">Noch ${sec} Sekunden</div>
        <div class="links" style="justify-content:center;margin-top:16px">
          <button type="button" class="btn" id="skipBreatheBtn">Direkt starten →</button>
          <button type="button" class="ghost" id="cancelBreatheBtn">Abbrechen</button>
        </div>
      </div>
    `;
    container.querySelector('#skipBreatheBtn')?.addEventListener('click', () => { clearTimers(); runProbeExam(mode); });
    container.querySelector('#cancelBreatheBtn')?.addEventListener('click', renderHub);
    breatheTimer = window.setInterval(() => {
      sec--;
      const orb = container.querySelector<HTMLElement>('#bOrb');
      const lbl = container.querySelector<HTMLElement>('#bSec');
      if (orb) orb.textContent = (sec % 8 >= 4) ? 'Einatmen …' : 'Ausatmen …';
      if (lbl) lbl.textContent = sec > 0 ? `Noch ${sec} Sekunden` : 'Bereit!';
      if (sec <= 0) { clearTimers(); runProbeExam(mode); }
    }, 1000);
  };

  const runProbeExam = (mode: ExamMode) => {
    clearTimers();
    const questions = buildExamQuestions(gen, mode);
    let idx = 0;
    let remainingSec = mode === 'full' ? 30 * 60 : 15 * 60;
    let paused = false;

    const saveCurrentInputs = () => {
      const cur = questions[idx];
      if (!cur) return;
      cur.q.f.forEach((_, i) => {
        const el = container.querySelector<HTMLInputElement | HTMLSelectElement>(`#ex_${i}`);
        if (el) cur.answers[i] = el.value;
      });
    };

    const submitWholeExam = () => {
      saveCurrentInputs();
      clearTimers();
      const res = evaluateExam(st, payload, questions, mode);
      st.examsDone += 1;
      const sunBonus = (mode === 'full' ? 16 : 10) + res.score * 2;
      const waterBonus = mode === 'full' ? 3 : 2;
      st.sun += sunBonus;
      st.water += waterBonus;
      markActiveDay(st);
      bumpWeeklyMotto(st, 'math', Math.max(1, res.score));
      advanceWateredCrops(st);
      logMilestone(st, '🎯', `MBA-Probeprüfung (${mode === 'full' ? '12' : '8'} Aufg.) abgeschlossen: ${res.score}/${res.total} · Note ${res.grade}!`);
      saveState(st);
      cb.onHudUpdate();
      playSfx('win');
      hapticSuccess();

      window.scrollTo({ top: 0, behavior: 'smooth' });
      container.innerHTML = `
        <div class="card">
          <span class="kicker">🎯 MBA-Probeprüfung ausgewertet</span>
          <div class="exam-grade-hero">
            <div class="exam-grade-badge">
              <div style="font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.85">Orientierungs-Note</div>
              <div style="font-size:34px;font-weight:900;line-height:1.05">${esc(res.grade)}</div>
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:20px;font-weight:850">${res.score} von ${res.total} richtig (${res.pct} %)</div>
              <p class="small" style="margin:3px 0 6px;color:var(--ink)">${esc(res.verdict)}</p>
              <span class="badge warm">+${sunBonus} ✦ · +${waterBonus} 💧</span>
            </div>
          </div>

          <div class="exam-boost-box">
            <div style="font-weight:850;font-size:14px;color:var(--primary);margin-bottom:6px">
              🚀 Deine 2 größten Notensprung-Empfehlungen vor dem MBA:
            </div>
            <div style="display:grid;gap:8px">
              ${res.topRecommendations.map((rec, ri) => `
                <div class="exam-boost-row">
                  <div style="min-width:0;flex:1">
                    <div style="font-weight:800;font-size:14px">${ri + 1}. ${lvlTag(rec.li)} · ${esc(rec.title)}</div>
                    <div class="small" style="font-size:12px">${esc(rec.reason)}</div>
                  </div>
                  <button type="button" class="btn" data-boost-lvl="${rec.li}" style="min-height:36px;padding:6px 11px;font-size:12.5px;white-space:nowrap">Jetzt üben →</button>
                </div>
              `).join('')}
            </div>
          </div>

          ${res.score < res.total ? `<p class="small" style="margin-top:8px">🔁 Alle nicht gelösten Aufgaben wurden automatisch in deine <b>Fehler-Werkstatt</b> gelegt.</p>` : ''}

          <div class="links" style="margin-top:10px">
            <button type="button" class="btn" id="exResHub">Zurück zu Praxis &amp; Check</button>
            <button type="button" class="aux" id="exResGarden">🏡 Zum Garten</button>
          </div>
        </div>

        <div class="card">
          <span class="kicker">Vollständiger Lösungs-Rückblick</span>
          <h3 style="font-size:17px;margin:2px 0 10px">Alle ${res.total} Aufgaben im Überblick</h3>
          <div style="display:grid;gap:8px">
            ${res.perQuestion.map((item, qi) => `
              <details class="drawer" ${!item.ok ? 'open' : ''}>
                <summary style="display:flex;justify-content:space-between;gap:8px;align-items:center">
                  <span>${item.ok ? '✅' : '❌'} <b>${qi + 1}. ${lvlTag(item.li)}</b> · ${esc(item.q.name)}</span>
                </summary>
                <div style="margin-top:8px">
                  <div class="small" style="color:var(--ink)">${item.q.ask}</div>
                  <div class="small" style="margin-top:5px"><b>Deine Eingabe:</b> ${esc(item.answers.filter(Boolean).join(' / ') || '(leer gelassen)')}</div>
                  <div class="small" style="margin-top:4px;color:var(--primary)"><b>Musterlösung:</b> ${item.q.sol}</div>
                </div>
              </details>
            `).join('')}
          </div>
        </div>
      `;

      container.querySelectorAll<HTMLButtonElement>('[data-boost-lvl]').forEach(btn => {
        btn.addEventListener('click', () => cb.onOpenLevel(Number(btn.dataset.boostLvl)));
      });
      container.querySelector('#exResHub')?.addEventListener('click', renderHub);
      container.querySelector('#exResGarden')?.addEventListener('click', cb.onOpenGarden);
    };

    // Start calm 1-second exam countdown timer
    examTimer = window.setInterval(() => {
      if (paused) return;
      remainingSec--;
      const clk = container.querySelector<HTMLElement>('#exClockLbl');
      if (clk) clk.textContent = `⏱️ ${fmtClock(remainingSec)}`;
      if (remainingSec <= 0) {
        submitWholeExam();
      }
    }, 1000);

    const drawQ = () => {
      stopSpeaking();
      const cur = questions[idx];
      const q = cur.q;
      const hasOnlySelect = q.f.every(f => Array.isArray(f.opts) && f.opts.length > 0);
      const answeredCount = questions.filter(x => x.answers.some(a => a.trim().length > 0)).length;

      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      container.innerHTML = `
        <div class="row" style="flex-wrap:nowrap">
          <button type="button" class="ghost" id="exCancelBtn" style="padding:6px 8px">← Abbrechen</button>
          <div style="display:flex;gap:6px;align-items:center">
            <button type="button" class="aux" id="exPauseBtn" style="min-height:32px;padding:4px 9px;font-size:12px" aria-label="Timer pausieren">
              <span id="exClockLbl">⏱️ ${fmtClock(remainingSec)}</span> ${paused ? '▶' : '⏸'}
            </button>
            <button type="button" class="btn" id="exFinishTopBtn" style="min-height:32px;padding:4px 10px;font-size:12px">Abgeben (${answeredCount}/${questions.length})</button>
          </div>
        </div>

        <!-- Exam Question Navigator Pills -->
        <div class="sub-strip" style="margin:8px 0">
          ${questions.map((item, qi) => {
            const filled = item.answers.some(a => a.trim().length > 0);
            return `<button type="button" class="sub-pill ${qi === idx ? 'on' : ''} ${filled ? 'done' : ''}" data-exq="${qi}" style="min-width:38px;justify-content:center">
              ${qi + 1}${filled ? ' ✓' : ''}
            </button>`;
          }).join('')}
        </div>

        <div class="card">
          <div class="row" style="flex-wrap:nowrap">
            <div>
              <span class="kicker">🎯 MBA-Probeprüfung · Aufgabe ${idx + 1} / ${questions.length}</span>
              <h3 style="font-size:18px;margin:2px 0">${lvlTag(cur.li)} · ${esc(q.name)}</h3>
            </div>
            <button type="button" class="aux" id="exSpeakBtn" style="min-height:30px;padding:3px 9px;font-size:12px;flex-shrink:0">🔊 Vorlesen</button>
          </div>

          <div class="ask-box">${q.ask}</div>
          ${q.art ? `<div class="art-box">${q.art}</div>` : ''}

          <form id="exForm" novalidate>
            <div class="fields">
              ${q.f.map((f, i) => Array.isArray(f.opts) && f.opts.length > 0
                ? `<label class="field-lbl">${esc(f.label)}<select class="field-in" id="ex_${i}"><option value="">Bitte wählen …</option>${f.opts.map(o => `<option value="${esc(o)}" ${cur.answers[i] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`
                : `<label class="field-lbl">${esc(f.label)}<input class="field-in ${i === 0 ? 'active-in' : ''}" id="ex_${i}" type="text" inputmode="none" autocomplete="off" value="${esc(cur.answers[i] || '')}" placeholder="Ergebnis notieren"></label>`
              ).join('')}
            </div>

            ${!hasOnlySelect ? renderKeypadHTML() : ''}

            <div class="links" style="margin-top:10px">
              ${idx > 0 ? '<button type="button" class="aux" id="exPrevBtn">← Zurück</button>' : ''}
              ${idx < questions.length - 1
                ? '<button type="button" class="btn" id="exNextBtn" style="flex:1">Speichern &amp; Weiter →</button>'
                : '<button type="button" class="btn" id="exSubmitEndBtn" style="flex:1">🎓 Prüfung jetzt abgeben ✓</button>'}
            </div>
          </form>

          ${renderScratchpadHTML('✍️ Kariertes Prüfungs-Schmierblatt (Nebenrechnung)')}
        </div>
      `;

      const inputs = Array.from(container.querySelectorAll<HTMLInputElement>('#exForm input.field-in'));
      let activeIn: HTMLInputElement | null = inputs[0] || null;
      inputs.forEach(inp => inp.addEventListener('focus', () => {
        activeIn = inp;
        inputs.forEach(x => x.classList.toggle('active-in', x === inp));
      }));

      bindScratchpad(container);
      bindSpeakButton(container.querySelector<HTMLButtonElement>('#exSpeakBtn'), `${q.name}. ${q.ask}`);

      const stepForward = () => {
        saveCurrentInputs();
        hapticLight();
        if (idx < questions.length - 1) {
          idx++;
          drawQ();
        } else {
          submitWholeExam();
        }
      };

      container.querySelector('#exCancelBtn')?.addEventListener('click', renderHub);
      container.querySelector('#exPauseBtn')?.addEventListener('click', () => {
        paused = !paused;
        const btn = container.querySelector<HTMLButtonElement>('#exPauseBtn');
        if (btn) btn.innerHTML = `<span id="exClockLbl">⏱️ ${fmtClock(remainingSec)}</span> ${paused ? '▶' : '⏸'}`;
      });
      container.querySelector('#exFinishTopBtn')?.addEventListener('click', submitWholeExam);
      container.querySelector('#exPrevBtn')?.addEventListener('click', () => { saveCurrentInputs(); idx--; drawQ(); });
      container.querySelector('#exNextBtn')?.addEventListener('click', stepForward);
      container.querySelector('#exSubmitEndBtn')?.addEventListener('click', submitWholeExam);
      container.querySelectorAll<HTMLButtonElement>('[data-exq]').forEach(btn => {
        btn.addEventListener('click', () => {
          saveCurrentInputs();
          idx = Number(btn.dataset.exq);
          drawQ();
        });
      });

      container.querySelector('#exForm')?.addEventListener('submit', e => { e.preventDefault(); stepForward(); });
      bindTouchKeypad(container, () => activeIn, stepForward);
    };

    drawQ();
  };

  /* =========================================================
     3. FINDE DEN FEHLER
     ========================================================= */
  const startErrorDet = () => {
    const pool = [...payload.errorCases].sort(() => Math.random() - 0.5).slice(0, 3);
    let idx = 0;
    let score = 0;

    const drawStep = () => {
      stopSpeaking();
      const c = pool[idx];
      let hadWrong = false;
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      container.innerHTML = `
        <button type="button" class="ghost" id="errBack">← Zurück zu Praxis &amp; Check</button>
        <div class="card">
          <div class="row">
            <span class="kicker">🔍 Finde den Fehler · Fall ${idx + 1} von ${pool.length}</span>
            <span class="badge">${esc(c.lvl)}</span>
          </div>
          <h2 style="font-size:18px;margin:6px 0 8px">${esc(c.persona)}</h2>
          <p class="small"><b>Schritt 1:</b> Tippe die Zeile an, in der der Fehler steckt:</p>
          <div id="errLines">
            ${c.lines.map((ln, i) => {
              const clean = ln.trim().replace(/^Zeile\s*\d+\s*:\s*/i, '');
              return `<button type="button" class="err-line" data-li="${i}"><b>Zeile ${i + 1}:</b> ${esc(clean)}</button>`;
            }).join('')}
          </div>
          <div id="errStep2"></div>
          <div id="errFeed"></div>
        </div>
      `;
      container.querySelector('#errBack')?.addEventListener('click', renderHub);
      container.querySelectorAll<HTMLButtonElement>('#errLines [data-li]').forEach(btn => {
        btn.addEventListener('click', () => {
          const picked = Number(btn.dataset.li);
          const feed = container.querySelector<HTMLElement>('#errFeed')!;
          if (picked !== c.wrongLine) {
            hadWrong = true;
            hapticWarning();
            btn.classList.add('wrong');
            feed.innerHTML = '<div class="feed-hint">Diese Zeile stimmt noch! Schau noch einmal genau hin.</div>';
            scrollFeedbackIntoView(feed);
            return;
          }
          btn.classList.add('right');
          container.querySelectorAll<HTMLButtonElement>('#errLines button').forEach(x => { x.disabled = true; });
          feed.innerHTML = '';
          const step2 = container.querySelector<HTMLElement>('#errStep2')!;
          step2.innerHTML = `<p class="small" style="margin-top:10px"><b>✓ Gefunden! Schritt 2:</b> Wie erklärst du den Fehler fachlich &amp; freundlich?</p>
            ${c.choices.map((ch, ci) => `<button type="button" class="err-line" data-ci="${ci}">${esc(ch)}</button>`).join('')}`;
          scrollFeedbackIntoView(step2);
          step2.querySelectorAll<HTMLButtonElement>('[data-ci]').forEach(cbBtn => {
            cbBtn.addEventListener('click', () => {
              const ci = Number(cbBtn.dataset.ci);
              if (ci !== c.rightChoice) {
                hapticWarning();
                cbBtn.classList.add('wrong');
                feed.innerHTML = '<div class="feed-hint">Fast – lies die drei Erklärungen noch einmal ruhig durch.</div>';
                scrollFeedbackIntoView(feed);
                return;
              }
              cbBtn.classList.add('right');
              step2.querySelectorAll<HTMLButtonElement>('button').forEach(x => { x.disabled = true; });
              if (!hadWrong) score++;
              playSfx('point');
              hapticSuccess();
              const last = idx === pool.length - 1;
              feed.innerHTML = `<div class="feed-ok">
                <b>Perfekt erklärt!</b>
                <div class="small" style="margin-top:4px">${esc(c.takeaway)}</div>
                <div class="links"><button type="button" class="btn" id="errNextBtn">${last ? 'Abschluss ansehen →' : 'Nächster Fall →'}</button></div>
              </div>`;
              scrollFeedbackIntoView(feed);
              container.querySelector('#errNextBtn')?.addEventListener('click', () => {
                if (last) {
                  st.errorsDone += 1;
                  st.sun += 8;
                  st.water += 1;
                  markActiveDay(st);
                  bumpWeeklyMotto(st, 'math', 1);
                  advanceWateredCrops(st);
                  logMilestone(st, '🔍', `Fehler-Detektiv gemeistert (${score}/${pool.length} auf Anhieb)!`);
                  saveState(st);
                  cb.onHudUpdate();
                  playSfx('win');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  container.innerHTML = `<div class="card">
                    <span class="kicker">🔍 Fehler-Detektiv abgeschlossen</span>
                    <h2 style="font-size:21px;margin:4px 0">Stark analysiert! (+8 ✦ · +1 💧)</h2>
                    <p class="small">${score} von ${pool.length} Fällen hast du beim ersten Versuch entdeckt. Deine gegossenen Beete im Garten sind gewachsen!</p>
                    <div class="links">
                      <button type="button" class="btn" id="errDoneBack">Zurück zu Praxis &amp; Check</button>
                      <button type="button" class="aux" id="errDoneGarden">🏡 Zum Garten</button>
                    </div>
                  </div>`;
                  container.querySelector('#errDoneBack')?.addEventListener('click', renderHub);
                  container.querySelector('#errDoneGarden')?.addEventListener('click', cb.onOpenGarden);
                } else {
                  idx++;
                  drawStep();
                }
              });
            });
          });
        });
      });
    };
    drawStep();
  };

  /* =========================================================
     4. TEXTAUFGABEN-MARKIERER (+ Vorlesen & Schmierblatt!)
     ========================================================= */
  const startWordMarker = () => {
    const item = payload.wordMarkers[Math.floor(Math.random() * payload.wordMarkers.length)];
    let mode: 'given' | 'asked' = 'given';
    const tags: Record<number, '' | 'given' | 'asked'> = {};
    const fullStory = item.tokens.map(tk => tk.t).join(' ');

    const drawWM = () => {
      stopSpeaking();
      container.innerHTML = `
        <button type="button" class="ghost" id="wmBack">← Zurück zu Praxis &amp; Check</button>
        <div class="card">
          <div class="row" style="flex-wrap:nowrap">
            <div>
              <span class="kicker">🖍️ Textaufgaben-Markierer · ${esc(item.lvl)}</span>
              <h2 style="font-size:19px;margin:4px 0">${esc(item.title)}</h2>
            </div>
            <button type="button" class="aux" id="wmSpeakBtn" style="min-height:30px;padding:3px 9px;font-size:12px;flex-shrink:0">🔊 Vorlesen</button>
          </div>
          <p class="small">Wähle eine Farbe und tippe die passenden Satzteile an. <b>Nochmal antippen entfernt die Markierung sofort.</b> Ablenker bleiben unmarkiert!</p>
          <div class="links" style="margin:8px 0">
            <button type="button" class="${mode === 'given' ? 'btn' : 'aux'}" id="wmGiven" style="min-height:38px;font-size:13px">🟢 Gegeben</button>
            <button type="button" class="${mode === 'asked' ? 'btn' : 'aux'}" id="wmAsked" style="min-height:38px;font-size:13px">🔴 Gesucht</button>
          </div>
          <div style="padding:10px;border-radius:13px;background:var(--soft);border:1px solid var(--border)">
            ${item.tokens.map((tk, i) => `<button type="button" class="wm-tok ${tags[i] || ''}" data-ti="${i}">${esc(tk.t)}</button>`).join('')}
          </div>
          <div class="links">
            <button type="button" class="btn" id="wmCheckBtn">Markierung prüfen ✓</button>
          </div>
          <div id="wmFeed"></div>
          <div id="wmCalc"></div>
          ${renderScratchpadHTML()}
        </div>
      `;
      bindScratchpad(container);
      bindSpeakButton(container.querySelector<HTMLButtonElement>('#wmSpeakBtn'), `${item.title}. ${fullStory}`);
      container.querySelector('#wmBack')?.addEventListener('click', renderHub);
      container.querySelector('#wmGiven')?.addEventListener('click', () => { mode = 'given'; drawWM(); });
      container.querySelector('#wmAsked')?.addEventListener('click', () => { mode = 'asked'; drawWM(); });
      container.querySelectorAll<HTMLButtonElement>('[data-ti]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.ti);
          tags[i] = tags[i] ? '' : mode;
          drawWM();
        });
      });
      container.querySelector('#wmCheckBtn')?.addEventListener('click', () => {
        let wrongExtra = false, missGiven = false, missAsked = false;
        item.tokens.forEach((tk, i) => {
          const tg = tags[i] || '';
          if (tk.r === 'extra' && tg) wrongExtra = true;
          if (tk.r === 'given' && tg !== 'given') missGiven = true;
          if (tk.r === 'asked' && tg !== 'asked') missAsked = true;
        });
        const feed = container.querySelector<HTMLElement>('#wmFeed')!;
        if (wrongExtra || missGiven || missAsked) {
          hapticWarning();
          const hints = [];
          if (wrongExtra) hints.push('Du hast den Ablenker mitmarkiert – tippe ihn einmal an zum Entfernen.');
          if (missGiven) hints.push('Markiere alle wichtigen gegebenen Zahlen mit 🟢 Gegeben.');
          if (missAsked) hints.push('Markiere die eigentliche Frage mit 🔴 Gesucht.');
          feed.innerHTML = `<div class="feed-hint"><b>Noch kurz feinschleifen:</b> ${hints.join(' ')}</div>`;
          scrollFeedbackIntoView(feed);
          return;
        }
        playSfx('point');
        hapticSuccess();
        feed.innerHTML = '<div class="feed-ok"><b>✓ Perfekt herausgefiltert!</b> Jetzt berechne das Ergebnis:</div>';
        const calc = container.querySelector<HTMLElement>('#wmCalc')!;
        calc.innerHTML = `<form id="wmCalcForm" style="margin-top:10px" novalidate>
          <p style="font-weight:700">${esc(item.ask)}</p>
          <div class="fields">${item.f.map((f, i) => `<label class="field-lbl">${esc(f.label)}<input class="field-in ${i === 0 ? 'active-in' : ''}" id="wmf_${i}" type="text" inputmode="none" autocomplete="off" placeholder="Ergebnis eingeben"></label>`).join('')}</div>
          ${renderKeypadHTML()}
        </form><div id="wmCalcFeed"></div>`;
        scrollFeedbackIntoView(calc);

        const inputs = Array.from(calc.querySelectorAll<HTMLInputElement>('input.field-in'));
        let activeIn: HTMLInputElement | null = inputs[0] || null;
        inputs.forEach(inp => inp.addEventListener('focus', () => {
          activeIn = inp;
          inputs.forEach(x => x.classList.toggle('active-in', x === inp));
        }));

        const submitWM = () => {
          const vals = item.f.map((_, i) => (calc.querySelector<HTMLInputElement>(`#wmf_${i}`)?.value || '').trim());
          const cf = calc.querySelector<HTMLElement>('#wmCalcFeed')!;
          const bad = item.f.findIndex((f, i) => !matchField(f, vals[i]));
          if (bad !== -1) {
            hapticWarning();
            cf.innerHTML = `<div class="feed-hint">${esc(diagnoseWrongField(item.f[bad], vals[bad]))}</div>`;
            scrollFeedbackIntoView(cf);
            return;
          }
          st.markersDone += 1;
          st.sun += 8;
          st.water += 1;
          markActiveDay(st);
          bumpWeeklyMotto(st, 'math', 1);
          advanceWateredCrops(st);
          logMilestone(st, '🖍️', `Textaufgabe „${item.title}“ geknackt!`);
          saveState(st);
          cb.onHudUpdate();
          playSfx('win');
          hapticSuccess();
          cf.innerHTML = `<div class="feed-ok"><b>★ Geschafft! (+8 ✦ · +1 💧)</b><div class="small">${esc(item.sol)}</div>
            <div class="links"><button type="button" class="btn" id="wmNext">Nächster Text →</button><button type="button" class="aux" id="wmHub">Zurück</button></div></div>`;
          scrollFeedbackIntoView(cf, { blur: true });
          cf.querySelector('#wmNext')?.addEventListener('click', startWordMarker);
          cf.querySelector('#wmHub')?.addEventListener('click', renderHub);
        };
        calc.querySelector('#wmCalcForm')?.addEventListener('submit', e => { e.preventDefault(); submitWM(); });
        bindTouchKeypad(calc, () => activeIn, submitWM);
      });
    };
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    drawWM();
  };

  /* =========================================================
     5. KITA-PRAXIS-MISSIONEN (+ Vorlesen & Schmierblatt!)
     ========================================================= */
  const startMission = (mi: number) => {
    const m = payload.missions[mi];
    let step = 0;
    const drawM = () => {
      stopSpeaking();
      const s = m.steps[step];
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      container.innerHTML = `
        <button type="button" class="ghost" id="mBack">← Zurück</button>
        <div class="card">
          <div class="row" style="flex-wrap:nowrap">
            <div>
              <span class="kicker">⭐ Kita-Mission · Schritt ${step + 1} von ${m.steps.length}</span>
              <h2 style="font-size:19px;margin:4px 0">${esc(m.title)}</h2>
            </div>
            <button type="button" class="aux" id="mSpeakBtn" style="min-height:30px;padding:3px 9px;font-size:12px;flex-shrink:0">🔊 Vorlesen</button>
          </div>
          <p class="small">${esc(m.story)}</p>
          <div class="ask-box"><b>${esc(s.name)}:</b> ${s.ask}</div>
          <form id="mForm" novalidate>
            <div class="fields">${s.f.map((f, i) => `<label class="field-lbl">${esc(f.label)}<input class="field-in ${i === 0 ? 'active-in' : ''}" id="mf_${i}" type="text" inputmode="none" autocomplete="off" placeholder="Ergebnis"></label>`).join('')}</div>
            ${renderKeypadHTML()}
            <div class="links" style="margin-top:8px">
              <button type="button" class="aux" id="mHintBtn" style="min-height:38px;font-size:13px">💡 Hinweis</button>
            </div>
          </form>
          <div id="mFeed"></div>
          ${renderScratchpadHTML()}
        </div>
      `;

      const inputs = Array.from(container.querySelectorAll<HTMLInputElement>('#mForm input.field-in'));
      let activeIn: HTMLInputElement | null = inputs[0] || null;
      inputs.forEach(inp => inp.addEventListener('focus', () => {
        activeIn = inp;
        inputs.forEach(x => x.classList.toggle('active-in', x === inp));
      }));

      bindScratchpad(container);
      bindSpeakButton(container.querySelector<HTMLButtonElement>('#mSpeakBtn'), `${m.title}. ${m.story} ${s.ask}`);
      container.querySelector('#mBack')?.addEventListener('click', renderHub);
      container.querySelector('#mHintBtn')?.addEventListener('click', () => {
        const feed = container.querySelector<HTMLElement>('#mFeed')!;
        feed.innerHTML = `<div class="feed-hint"><b>Hinweis:</b> ${s.hint}</div>`;
        scrollFeedbackIntoView(feed);
      });

      const submitM = () => {
        const vals = s.f.map((_, i) => (container.querySelector<HTMLInputElement>(`#mf_${i}`)?.value || '').trim());
        const feed = container.querySelector<HTMLElement>('#mFeed')!;
        const bad = s.f.findIndex((f, i) => !matchField(f, vals[i]));
        if (bad !== -1) {
          hapticWarning();
          feed.innerHTML = `<div class="feed-hint">${esc(diagnoseWrongField(s.f[bad], vals[bad]))}</div>`;
          scrollFeedbackIntoView(feed);
          return;
        }
        playSfx('point');
        hapticSuccess();
        const last = step === m.steps.length - 1;
        feed.innerHTML = `<div class="feed-ok"><b>✓ Richtig!</b><div class="small">${s.sol}</div>
          <div class="links"><button type="button" class="btn" id="mNextBtn">${last ? 'Mission abschließen ★' : 'Nächster Schritt →'}</button></div></div>`;
        scrollFeedbackIntoView(feed, { blur: true });
        container.querySelector('#mNextBtn')?.addEventListener('click', () => {
          if (last) {
            if (!st.missions.includes(m.id)) {
              st.missions.push(m.id);
              st.sun += 20;
              st.water += 2;
              logMilestone(st, '⭐', `Kita-Mission „${m.title}“ abgeschlossen (+20 ✦)!`);
            } else {
              st.sun += 6;
              st.water += 1;
            }
            markActiveDay(st);
            bumpWeeklyMotto(st, 'math', 2);
            advanceWateredCrops(st);
            saveState(st);
            cb.onHudUpdate();
            playSfx('win');
            renderHub();
          } else {
            step++;
            drawM();
          }
        });
      };

      container.querySelector('#mForm')?.addEventListener('submit', e => { e.preventDefault(); submitM(); });
      bindTouchKeypad(container, () => activeIn, submitM);
    };
    drawM();
  };

  renderHub();
  return clearTimers;
}
