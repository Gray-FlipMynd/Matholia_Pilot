import type { VaultPayload } from '../types';
import { lvlTag } from '../core/state';
import { esc } from '../ui/helpers';

export function renderGlossaryView(container: HTMLElement, payload: VaultPayload): void {
  let query = '';
  let tab: 'gloss' | 'cards' = 'gloss';

  const renderList = () => {
    const listEl = container.querySelector<HTMLElement>('#glossList');
    if (!listEl) return;
    const q = query.trim().toLowerCase();
    if (tab === 'gloss') {
      const filtered = payload.glossary.filter(g => {
        if (!q) return true;
        return (
          (g.term || '').toLowerCase().includes(q) ||
          (g.simple || '').toLowerCase().includes(q) ||
          (g.ex || '').toLowerCase().includes(q) ||
          (g.lvl || '').toLowerCase().includes(q)
        );
      });
      listEl.innerHTML = filtered.length
        ? filtered.map(g => `<article class="card" style="padding:13px 15px">
            <div class="row">
              <b style="font-size:16px">${esc(g.term)}</b>
              <span class="badge soft">${esc(g.lvl)}</span>
            </div>
            <p style="margin:5px 0 4px;font-size:14.5px">${esc(g.simple)}</p>
            <div class="small"><b>Beispiel:</b> ${esc(g.ex)}</div>
          </article>`).join('')
        : '<div class="card"><p class="small">Kein Begriff gefunden – probiere ein anderes Stichwort.</p></div>';
    } else {
      const filteredCards = payload.bank
        .map((l, li) => ({ l, li }))
        .filter(({ l, li }) => {
          if (!q) return true;
          return (
            lvlTag(li).toLowerCase().includes(q) ||
            l.title.toLowerCase().includes(q) ||
            (l.card.rule || '').toLowerCase().includes(q) ||
            (l.card.trap || '').toLowerCase().includes(q) ||
            (l.card.tip || '').toLowerCase().includes(q)
          );
        });
      listEl.innerHTML = filteredCards.length
        ? filteredCards.map(({ l, li }) => `<article class="card" style="padding:13px 15px">
            <div class="lvl-tag">${lvlTag(li)} · ${esc(l.title)}</div>
            <p style="margin:6px 0 6px;font-size:14.5px"><b>📌 Regel:</b> ${esc(l.card.rule)}</p>
            <div class="small" style="margin-bottom:4px"><b>⚠️ Typische Falle:</b> ${esc(l.card.trap)}</div>
            <div class="small" style="color:var(--primary);font-weight:700"><b>💡 Merksatz:</b> ${esc(l.card.tip)}</div>
          </article>`).join('')
        : '<div class="card"><p class="small">Keine Merkkarte gefunden – probiere ein anderes Stichwort.</p></div>';
    }
  };

  const drawShell = () => {
    container.innerHTML = `
      <div class="card">
        <span class="kicker">DaZ-Brücke &amp; Formelsammlung</span>
        <h2 style="font-size:21px;margin:4px 0 8px">📖 Lexikon &amp; Merkkarten</h2>
        <div class="links" style="margin-top:6px">
          <button type="button" class="${tab === 'gloss' ? 'btn' : 'aux'}" id="tabGloss" style="flex:1;min-height:40px;font-size:13.5px">📖 25 Fachbegriffe</button>
          <button type="button" class="${tab === 'cards' ? 'btn' : 'aux'}" id="tabCards" style="flex:1;min-height:40px;font-size:13.5px">🗂️ 21 Merkkarten</button>
        </div>
        <input id="glossSearch" class="txt-in" type="search" value="${esc(query)}"
          placeholder="${tab === 'gloss' ? 'Begriff suchen, z. B. Hypotenuse, Grundwert …' : 'Merkkarte suchen, z. B. Prozent, Pythagoras, L08 …'}"
          style="margin-top:10px">
      </div>
      <div class="lvl-grid" id="glossList"></div>
    `;
    renderList();

    container.querySelector('#tabGloss')?.addEventListener('click', () => { tab = 'gloss'; drawShell(); });
    container.querySelector('#tabCards')?.addEventListener('click', () => { tab = 'cards'; drawShell(); });
    container.querySelector<HTMLInputElement>('#glossSearch')?.addEventListener('input', e => {
      query = (e.target as HTMLInputElement).value;
      renderList();
    });
  };
  drawShell();
}
