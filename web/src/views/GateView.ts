import type { VaultEnvelope } from '../types';
import { formatDateDE, todayKey } from '../core/state';
import { esc } from '../ui/helpers';

export function renderGateView(
  root: HTMLElement,
  vault: VaultEnvelope,
  onUnlock: (code: string) => boolean, home:()=>void
): void {
  const expired = Boolean(vault.exp && todayKey() > vault.exp);
  const expText = vault.exp ? ` · Gültig bis ${formatDateDE(vault.exp)}` : '';

  root.innerHTML = `
    <main class="bloom"><article class="welcome">
      <div class="sw-scene"></div>
      <div class="inside">
        <span class="eyebrow">Kita Sonnenwinkel</span>
        <h1>Lernpfad</h1>
        <p>Mit deinem Klassencode öffnest du die 21 Lerngebiete, den Übungsbereich und den Kita-Garten.</p>
        ${expired ? '<p>Dein Klassenzugang ist abgelaufen. Frag deine Lehrkraft nach einem neuen Zugang.</p>' : `
          <form id="gateForm">
            <label for="gateCode">Klassencode</label>
            <input id="gateCode" autocapitalize="characters" autocomplete="off" placeholder="Code deiner Lehrkraft">
            <div id="gateErr" role="alert"></div>
            <button type="submit" class="btn">Lernwelt öffnen <span>→</span></button>
          </form>`}
        <button class="demo" id="preview">Zurück nach Sonnenwinkel</button>
        <footer>${esc(vault.lic)}${esc(expText)}</footer>
      </div>
    </article></main>
  `;
  root.querySelector('#preview')!.addEventListener('click',home);
  const form = root.querySelector<HTMLFormElement>('#gateForm');
  const inp = root.querySelector<HTMLInputElement>('#gateCode');
  const err = root.querySelector<HTMLElement>('#gateErr');


  form?.addEventListener('submit', e => {
    e.preventDefault();
    const code = (inp?.value || '').trim();
    if (!code) {
      if (err) err.textContent = 'Bitte gib deinen Klassen-Zugangscode ein.';
      return;
    }
    if (!onUnlock(code)) {
      if (err) err.textContent = 'Dieser Code passt leider nicht. Prüfe kurz die Schreibweise.';
    }
  });
}
