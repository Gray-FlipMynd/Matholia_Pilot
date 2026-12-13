import type { SaveState } from '../types';
import { saveState } from '../core/state';

interface TourSlide {
  ico: string;
  kicker: string;
  title: string;
  text: string;
  tip: string;
}

const SLIDES: TourSlide[] = [
  {
    ico: '🧮',
    kicker: 'Schritt 1 von 3 · Dein MBA-Pfad',
    title: 'Mathe lösen füllt deinen Garten',
    text: 'Jede gelöste Aufgabe bringt dir offizielle MBA-Lernpunkte (◆ LP), Sonnenmünzen (✦) und Gießwasser (💧).',
    tip: 'Tipp: Bei Unsicherheit hilft dir erst Tipp 1 (Regel-Erinnerung) – ganz ohne LP-Verlust!'
  },
  {
    ico: '🏡',
    kicker: 'Schritt 2 von 3 · Dein Kita-Garten',
    title: 'Graben, säen, gießen – und wachsen lassen',
    text: 'Wähle ⛏️ Graben für neue Beete, säe 🌱 Saatgut und gieße mit 💧. Einmal Gießen reicht für drei richtige Lösungen. Jeder blaue Tropfen steht für einen Wachstumsschritt.',
    tip: 'Tipp: An Regentagen gießt das Wetter alle deine Beete sogar kostenlos!'
  },
  {
    ico: '🍳',
    kicker: 'Schritt 3 von 3 · Kita-Küche & Besucher',
    title: 'Für die Kita-Kinder ernten & Herzen sammeln',
    text: 'Deine Ernte landet im Korb! Bereite damit Wünsche für Frau Kaya, Lea & Opa Karl zu – so schmückst du das Kita-Haus aus und schaltest Feste frei.',
    tip: 'Halte auch die Augen offen: Manchmal schauen wilde Tiere wie Rehkitz oder Igel vorbei!'
  }
];

export function showOnboardingTour(st: SaveState, onClose: () => void): void {
  const existing = document.getElementById('onboardingOverlay');
  if (existing) existing.remove();

  let idx = 0;
  const overlay = document.createElement('div');
  overlay.id = 'onboardingOverlay';
  overlay.className = 'tour-backdrop';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');

  const finish = () => {
    st.farm32.tourSeen = true;
    saveState(st);
    overlay.remove();
    onClose();
  };

  const renderSlide = () => {
    const s = SLIDES[idx];
    const last = idx === SLIDES.length - 1;
    overlay.innerHTML = `
      <div class="tour-card">
        <div class="tour-dots" aria-hidden="true">
          ${SLIDES.map((_, i) => `<span class="tour-dot ${i === idx ? 'on' : ''}"></span>`).join('')}
        </div>
        <div class="tour-ico">${s.ico}</div>
        <span class="kicker">${s.kicker}</span>
        <h2 style="font-size:21px;margin:4px 0 8px">${s.title}</h2>
        <p style="font-size:14.5px;margin:0 0 10px;color:var(--ink)">${s.text}</p>
        <div class="tour-tip">${s.tip}</div>
        <div class="links" style="margin-top:16px">
          ${idx > 0
            ? `<button type="button" class="aux" id="tourPrevBtn">← Zurück</button>`
            : `<button type="button" class="ghost" id="tourSkipBtn">Überspringen</button>`}
          <button type="button" class="btn" id="tourNextBtn" style="flex:1">
            ${last ? 'Los geht’s! 🌱' : 'Weiter →'}
          </button>
        </div>
      </div>
    `;
    overlay.querySelector('#tourSkipBtn')?.addEventListener('click', finish);
    overlay.querySelector('#tourPrevBtn')?.addEventListener('click', () => {
      idx = Math.max(0, idx - 1);
      renderSlide();
    });
    overlay.querySelector('#tourNextBtn')?.addEventListener('click', () => {
      if (last) finish();
      else { idx++; renderSlide(); }
    });
  };

  renderSlide();
  document.body.appendChild(overlay);
}
