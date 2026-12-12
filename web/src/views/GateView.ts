import { landscape, trial } from './Bloom';
import type { VaultEnvelope } from '../types';
import { formatDateDE, todayKey } from '../core/state';
import { esc } from '../ui/helpers';

export function renderGateView(
  root: HTMLElement,
  vault: VaultEnvelope,
  onUnlock: (code: string) => boolean
): void {
  const expired = Boolean(vault.exp && todayKey() > vault.exp);
  const expText = vault.exp ? ` · Gültig bis ${formatDateDE(vault.exp)}` : '';

  root.innerHTML = `
    <main class="bloom"><article class="welcome">
      ${landscape}
      <div class="inside">
        <span class="eyebrow">Dein Mathegarten</span>
        <h1>Matholia</h1>
        <p>Löse Matheaufgaben, sammle Sonnen und lass deinen eigenen Kita-Garten wachsen.</p>
        ${expired ? '<p>Dein Klassenzugang ist abgelaufen. Frag deine Lehrkraft nach einem neuen Zugang.</p>' : `
          <form id="gateForm">
            <label for="gateCode">Klassencode</label>
            <input id="gateCode" autocapitalize="characters" autocomplete="off" placeholder="Code deiner Lehrkraft">
            <div id="gateErr" role="alert"></div>
            <button type="submit" class="btn">Lernwelt öffnen <span>→</span></button>
          </form>`}
        <button class="demo" id="preview">Ohne Code ausprobieren</button>
        <footer>${esc(vault.lic)}${esc(expText)}</footer>
      </div>
    </article></main>
  `;
  root.querySelector('#preview')!.addEventListener('click',()=>trial(root,()=>renderGateView(root,vault,onUnlock)));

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
