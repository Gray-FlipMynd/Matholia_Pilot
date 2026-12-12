import {scenery,spirit,island,sparks} from '../garden/SkyArt';
import { trial } from './Bloom';
import type { VaultEnvelope } from '../types';
import { formatDateDE, todayKey } from '../core/state';
import { esc } from '../ui/helpers';

export function renderGateView(
  root: HTMLElement,
  vault: VaultEnvelope,
  onUnlock: (code: string) => boolean, onSky:()=>void
): void {
  const expired = Boolean(vault.exp && todayKey() > vault.exp);
  const expText = vault.exp ? ` · Gültig bis ${formatDateDE(vault.exp)}` : '';

  root.innerHTML = `
    <main class="bloom"><article class="welcome">
      <canvas width="192" height="90" style="width:100%;display:block;image-rendering:pixelated"></canvas>
      <div class="inside">
        <span class="eyebrow">Himmelsgärten · Edition 02</span>
        <h1>Matholia</h1>
        <p>Begleite Lumi über die Wolken. Drei Sprünge, eine Zielzahl und 16 Inselrätsel.</p>
        <button id="skyPlay" class="btn" style="margin:0 0 20px">Himmelsgärten spielen →</button>
        ${expired ? '<p>Dein Klassenzugang ist abgelaufen. Frag deine Lehrkraft nach einem neuen Zugang.</p>' : `
          <form id="gateForm">
            <label for="gateCode">Klassencode</label>
            <input id="gateCode" autocapitalize="characters" autocomplete="off" placeholder="Code deiner Lehrkraft">
            <div id="gateErr" role="alert"></div>
            <button type="submit" class="btn">Lernwelt öffnen <span>→</span></button>
          </form>`}
        <button class="demo" id="preview">Drei Schulaufgaben ausprobieren</button>
        <footer>${esc(vault.lic)}${esc(expText)}</footer>
      </div>
    </article></main>
  `;
  root.querySelector('#skyPlay')!.addEventListener('click',onSky);
  root.querySelector('#preview')!.addEventListener('click',()=>trial(root,()=>renderGateView(root,vault,onUnlock,onSky)));

  const ctx=root.querySelector('canvas')!.getContext('2d')!;
  ctx.drawImage(scenery(0),0,0);
  sparks(ctx,0,false);
  for(const [x,y] of [[14,81],[182,69],[46,46]])island(ctx,x,y,0,true,true);
  ctx.save();ctx.translate(96,66);ctx.scale(2,2);
  island(ctx,0,0,0,true,true);
  spirit(ctx,0,-5,0,1);
  ctx.restore();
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
