
import type { SaveState, VaultPayload } from '../types';
import { playSfx } from '../core/audio';
import { hapticSuccess } from '../core/native';
import { getLevelFreshness, getSrsOverview } from '../core/srs';
import {
  GROUPS, LVL_MAX, LVL_PASS, TOTAL_LP_MAX,
  ensureDaily, getCurrentWeekDays, isLevelOpen, isoWeekKey, levelLP, logMilestone,
  lvlTag, masteredMBA, parseHwCode, recordTodayStat, saveState, totalLP
} from '../core/state';
import { esc } from '../ui/helpers';

export interface PathCallbacks {
  onOpenLevel: (li: number, si?: number) => void;
  onOpenGarden: () => void;
  onOpenProfile: (sub: 'vitrine' | 'look') => void;
  onRerender: () => void;
}

export function renderPathView(
  container: HTMLElement,
  payload: VaultPayload,
  st: SaveState,
  cb: PathCallbacks
): void {
  ensureDaily(st);
  const lp = totalLP(st);
  const wins = masteredMBA(st);
  const pct = Math.round((lp / TOTAL_LP_MAX) * 100);
  const dailyCnt = Math.min(5, st.daily.count);
  const openBelow = (min: number) => payload.bank.findIndex((_, i) => isLevelOpen(st, i) && levelLP(st, i) < min);
  const pending = openBelow(LVL_PASS);
  const nextOpen = pending < 0 ? Math.max(0, openBelow(LVL_MAX)) : pending;
  const ripeCount = Object.values(st.farm32.plots).filter(p => p.cropId && p.stage >= 4).length;

  // 7-day calm weekly rhythm (Mo–So, 3 active days -> weekly gift!)
  const weekDays = getCurrentWeekDays();
  const activeWeekCount = weekDays.filter(d => st.days.includes(d.iso)).length;
  const curWeek = isoWeekKey();
  const weekClaimed = st.farm32.weeklyRewardWeek === curWeek;
  const canClaimWeek = activeWeekCount >= 3 && !weekClaimed;

  const weekHTML = `
    <div class="card" style="padding:13px 14px">
      <div class="row" style="margin-bottom:8px">
        <div>
          <span class="kicker">📅 Dein ruhiger Wochenrhythmus</span>
          <b style="font-size:14.5px">${activeWeekCount} / 3 Lerntage diese Woche</b>
        </div>
        ${weekClaimed
          ? '<span class="badge">✓ Wochen-Geschenk geholt</span>'
          : canClaimWeek
            ? '<button type="button" class="btn" id="claimWeekBtn" style="min-height:34px;padding:4px 10px;font-size:12px">🎁 Abholen (+10 ✦ · +2 💧)</button>'
            : '<span class="badge soft">Ab 3 Tagen: +10 ✦ · +2 💧</span>'}
      </div>
      <div class="week-strip" role="list" aria-label="Wochenkalender Montag bis Sonntag">
        ${weekDays.map(d => {
          const hit = st.days.includes(d.iso);
          return `<div class="week-day ${hit ? 'hit' : ''} ${d.isToday ? 'today' : ''}" role="listitem">
            <span>${d.label}</span>
            <b>${hit ? '✓' : '·'}</b>
          </div>`;
        }).join('')}
      </div>
    </div>
  `;

  // FSRS-Lite Spaced Repetition: calm anti-burnout daily refresh box (max 5 due items)
  const srs = getSrsOverview(st);
  const dueItems = srs.dailyQueue.filter(r => payload.bank[r.li]?.tasks[r.si]);
  const retryHTML = dueItems.length > 0
    ? `<div class="retry-box">
        <div class="row" style="margin-bottom:6px">
          <div>
            <span class="kicker" style="color:#8a4f11">🧠 Gedächtnis-Gießkanne · Spaced Repetition</span>
            <b style="font-size:14.5px">${dueItems.length === 1 ? '1 Thema freut sich heute auf eine kurze Auffrischung' : `${dueItems.length} Themen freuen sich heute auf eine kurze Auffrischung`}</b>
          </div>
          <span class="badge warm">Frische ${srs.avgFreshnessPct} %</span>
        </div>
        <div class="small" style="margin-bottom:8px">Wissenschaftlich getaktete Wiederholung mit <b>frischen Zahlen</b> – kurz lösen, dann wächst dein Langzeit-Abstand automatisch:</div>
        <div class="retry-chips">
          ${dueItems.map(r => {
            const l = payload.bank[r.li];
            const subName = l.tasks[r.si]?.[0]?.name || `Teil ${r.si + 1}`;
            return `<button type="button" class="aux retry-pill" data-retry-li="${r.li}" data-retry-si="${r.si}">
              ${r.statusIcon} ${lvlTag(r.li)}: ${esc(subName)} (${r.freshnessPct} %) →
            </button>`;
          }).join('')}
        </div>
      </div>`
    : (srs.trackedCount > 0
      ? `<div class="card" style="padding:11px 14px">
          <div class="row">
            <div>
              <span class="kicker">🧠 Gedächtnis-Gießkanne · Alles frisch!</span>
              <div class="small" style="margin:2px 0 0">Alle ${srs.trackedCount} geübten Themen sitzen stabil${srs.strongCount > 0 ? ` (${srs.strongCount}× 🌳 Langzeit-sicher)` : ''}.</div>
            </div>
            <span class="badge">🌿 ${srs.avgFreshnessPct} %</span>
          </div>
        </div>`
      : '');

  const hw = st.hwPack;
  const hwHTML = hw
    ? `<div class="hw-box">
        <div class="row">
          <div>
            <span class="kicker">📦 Wochenpaket aktiv · ${esc(hw.code)}</span>
            <b>${Math.min(hw.done, hw.target)} / ${hw.target} Aufgaben geschafft</b>
            <div class="small">Themen: ${hw.lvls.map(li => `${lvlTag(li)} ${esc(payload.bank[li].title)}`).join(', ')}</div>
          </div>
          ${hw.claimed ? '<span class="badge warm">★ Bonus erhalten</span>' : `<span class="badge">${Math.round((Math.min(hw.done, hw.target) / hw.target) * 100)} %</span>`}
        </div>
        <div class="links" style="margin-top:10px">
          ${hw.lvls.map(li => `<button type="button" class="btn" style="min-height:38px;font-size:13px" data-hw-open="${li}">${lvlTag(li)} üben →</button>`).join('')}
          <button type="button" class="ghost" id="clearHwBtn">Beenden</button>
        </div>
      </div>`
    : `<div class="hw-box">
        <span class="kicker">📦 Wochenpaket der Lehrkraft (optional)</span>
        <div class="small">Gib den Tafel-Code deiner Lehrkraft ein (z. B. <code>L04L05-8</code>), um gezielt zu trainieren.</div>
        <div class="input-row">
          <input id="hwInput" class="txt-in" type="text" placeholder="Code z. B. L04L05-8" style="text-transform:uppercase">
          <button type="button" class="btn" id="applyHwBtn">Starten</button>
        </div>
        <div id="hwErr" class="small" style="color:#b83a2d;margin-top:4px"></div>
      </div>`;

  const groupsHTML = GROUPS.map(([gName, start, end]) => {
    const items = [];
    for (let li = start; li < end; li++) {
      const l = payload.bank[li];
      const sc = levelLP(st, li);
      const open = isLevelOpen(st, li);
      const done = sc >= LVL_PASS;
      const untouched=l.tasks.filter((_,k)=>!st.levels[li].stars[k]).map(t=>esc(t[0].name));
      const barPct = Math.round((sc / LVL_MAX) * 100);
      const fresh = getLevelFreshness(st, li);
      const freshTag = fresh ? ` · ${fresh.icon} ${fresh.avgPct}%` : '';
      items.push(`
        <button type="button" class="lvl-item ${done ? 'done' : ''} ${!open ? 'locked' : ''}" data-lvl="${li}" ${!open ? 'disabled' : ''}>
          <div style="flex:1;min-width:0">
            <div class="lvl-tag">${lvlTag(li)} ${done ? '✓ Punkteziel erreicht' : open ? '' : li >= 18 ? '🔒 Nach 12 MBA-Leveln' : '🔒 Ab 12 LP im Vorlevel'}${freshTag}</div>
            <div style="font-weight:750;font-size:15px">${esc(l.title)}</div>
            <div class="lvl-desc">${esc(l.kita)}</div>
            ${done && untouched.length?'<div class="lvl-desc"><b>Noch ohne LP · '+untouched.join(', ')+'</b></div>':''}
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div style="font-weight:800;font-size:13.5px;font-variant-numeric:tabular-nums">${sc}/${LVL_MAX} LP</div>
            <div class="lvl-bar"><i style="width:${barPct}%"></i></div>
          </div>
        </button>
      `);
    }
    return `<section class="card">
      <div class="row" style="margin-bottom:6px">
        <h2 style="font-size:18px">${esc(gName)}</h2>
        <span class="small">${end - start} Level</span>
      </div>
      <div class="lvl-grid">${items.join('')}</div>
    </section>`;
  }).join('');

  container.innerHTML = `
    <section class="hero-card bloom-path"><div class="sw-scene"></div>
      <span class="kicker">Dein Lernpfad · ${st.name ? esc(st.name) : 'Erzieherausbildung'}</span>
      <h1 style="font-size:23px;margin:4px 0">Punkteziel in ${wins} von 18 MBA-Leveln erreicht</h1>
      <p>Heute <b>${dailyCnt} / 5 Aufgaben</b>${st.daily.claimed ? ' ✓ Bonus geholt!' : ' · Jede gelöste Aufgabe lässt deinen Kita-Garten wachsen!'}</p>
      <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
      <div class="row" style="font-size:12.5px;color:#dcebe3">
        <span>◆ ${lp} / ${TOTAL_LP_MAX} Lernpunkte (${pct} %)</span>
        <span>📅 ${st.days.length} Lerntage</span>
      </div>
      <div class="links">
        <button type="button" class="btn" id="continueBtn" style="background:#f2be54;color:#2c1d07">Weiterlernen (${lvlTag(nextOpen)}) →</button>
        <button type="button" class="aux" id="goGardenBtn" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.3)">
          🏡 Garten${ripeCount ? ` (${ripeCount} reif!)` : ''}
        </button>
        <button type="button" class="aux" id="goVitrineBtn" style="background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.28)">
          🏆 Vitrine
        </button>
      </div>
    </section>

    ${weekHTML}
    ${retryHTML}
    ${hwHTML}

    <div class="row" style="padding:0 4px">
      <h2 style="font-size:19px">18 MBA-Level & 3 Vertiefungen</h2>
      <label class="small" style="display:inline-flex;align-items:center;gap:6px;font-weight:700;cursor:pointer">
        <input type="checkbox" id="freeModeChk" ${st.freeMode ? 'checked' : ''} style="accent-color:var(--primary);width:17px;height:17px">
        Alle Level frei öffnen
      </label>
    </div>

    ${groupsHTML}
  `;

  container.querySelector('#continueBtn')?.addEventListener('click', () => cb.onOpenLevel(nextOpen));
  container.querySelector('#goGardenBtn')?.addEventListener('click', () => cb.onOpenGarden());
  container.querySelector('#goVitrineBtn')?.addEventListener('click', () => cb.onOpenProfile('vitrine'));
  container.querySelector('#claimWeekBtn')?.addEventListener('click', () => {
    st.farm32.weeklyRewardWeek = curWeek;
    st.sun += 10;
    st.water += 2;
    recordTodayStat(st, { sunEarned: 10 });
    logMilestone(st, '📅', 'Wochenrhythmus (3 Lerntage) geschafft – Geschenk von Opa Karl erhalten!');
    saveState(st);
    playSfx('win');
    hapticSuccess();
    cb.onRerender();
  });
  container.querySelectorAll<HTMLButtonElement>('[data-retry-li]').forEach(b => {
    b.addEventListener('click', () => cb.onOpenLevel(Number(b.dataset.retryLi), Number(b.dataset.retrySi)));
  });
  container.querySelector('#freeModeChk')?.addEventListener('change', e => {
    st.freeMode = (e.target as HTMLInputElement).checked;
    saveState(st);
    cb.onRerender();
  });

  container.querySelector('#applyHwBtn')?.addEventListener('click', () => {
    const raw = container.querySelector<HTMLInputElement>('#hwInput')?.value || '';
    const parsed = parseHwCode(raw);
    if (!parsed) {
      const err = container.querySelector<HTMLElement>('#hwErr');
      if (err) err.textContent = 'Ungültiger Code. Beispiel: L04L05-8 oder L01-4.';
      return;
    }
    st.hwPack = parsed;
    st.freeMode = true;
    saveState(st);
    cb.onRerender();
  });
  container.querySelector('#clearHwBtn')?.addEventListener('click', () => {
    st.hwPack = null;
    saveState(st);
    cb.onRerender();
  });
  container.querySelectorAll<HTMLButtonElement>('[data-hw-open]').forEach(b => {
    b.addEventListener('click', () => cb.onOpenLevel(Number(b.dataset.hwOpen)));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-lvl]').forEach(b => {
    b.addEventListener('click', () => cb.onOpenLevel(Number(b.dataset.lvl)));
  });
}
