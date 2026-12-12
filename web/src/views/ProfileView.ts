import type {
  AvatarConfig, HairColorId, HatStyleId, OutfitColorId, PetKindId, SaveState, SkinToneId, VaultEnvelope, VaultPayload
} from '../types';
import { playSfx, setSoundEnabled } from '../core/audio';
import {
  type AnyBadge, type SpecialTrophy, type ThemeMedal,
  computeSpecialTrophies, computeThemeMedals, isBadgeEarned, toggleShowcaseBadge
} from '../core/medals';
import { exportSaveFile, hapticLight, hapticSuccess } from '../core/native';
import {
  TOTAL_LP_MAX, formatDateDE, freshState, masteredMBA, migrateOrValidate, saveState, todayKey, totalLP
} from '../core/state';
import {
  HAIR_COLORS, HAT_STYLES, OUTFIT_COLORS, PET_COMPANIONS, SKIN_TONES,
  getPetDef, isHatUnlocked, isPetUnlocked
} from '../garden/avatarCustomizer';
import { createAvatarPreviewCanvas, createPetPreviewCanvas, ensureGardenAssets } from '../garden/GardenEngine';
import { esc, scrollFeedbackIntoView } from '../ui/helpers';
import { showOnboardingTour } from '../ui/onboarding';

export type ProfileSubTab = 'vitrine' | 'look' | 'data';

export interface ProfileCallbacks {
  onStateReplaced: (next: SaveState) => void;
  onLock: () => void;
  onHudUpdate: () => void;
  onOpenLevel: (li: number) => void;
  onOpenGarden: () => void;
}

export function renderProfileView(
  container: HTMLElement,
  vault: VaultEnvelope,
  payload: VaultPayload,
  st: SaveState,
  initialSubTab: ProfileSubTab,
  cb: ProfileCallbacks
): void {
  // Ensure personalization defaults exist on older saves
  if (!st.farm32.avatar) st.farm32.avatar = { skin: 'light', hair: 'chestnut', outfit: 'sage', hat: 'straw' };
  if (!st.farm32.pet) st.farm32.pet = { kind: 'ginger_cat', name: 'Milo' };
  if (!Array.isArray(st.farm32.showcase)) st.farm32.showcase = [];
  if (typeof st.farm32.gardenName !== 'string') st.farm32.gardenName = '';

  let activeSub: ProfileSubTab = initialSubTab;
  let selectedMedalIdx: number | null = null;
  let cardFlipped = false;
  let toastText = '';

  const lp = totalLP(st);
  const wins = masteredMBA(st);

  const draw = () => {
    const themeMedals = computeThemeMedals(payload.bank, st);
    const trophies = computeSpecialTrophies(st);
    const allBadgesMap = new Map<string, AnyBadge>();
    themeMedals.forEach(m => allBadgesMap.set(m.id, m));
    trophies.forEach(t => allBadgesMap.set(t.id, t));

    const earnedMedalsCount = themeMedals.filter(m => m.tier !== 'locked').length;
    const goldCount = themeMedals.filter(m => m.tier === 'gold').length;
    const earnedTrophiesCount = trophies.filter(t => t.earned).length;

    container.innerHTML = `
      <div class="card" style="padding:12px">
        <div class="kitchen-tabs three" role="tablist" aria-label="Profil-Bereiche">
          <button type="button" class="k-tab ${activeSub === 'vitrine' ? 'on' : ''}" data-ptab="vitrine" role="tab">🏆 Vitrine</button>
          <button type="button" class="k-tab ${activeSub === 'look' ? 'on' : ''}" data-ptab="look" role="tab">👗 Mein Look</button>
          <button type="button" class="k-tab ${activeSub === 'data' ? 'on' : ''}" data-ptab="data" role="tab">⚙️ Daten</button>
        </div>
      </div>
      <div id="profTabBody"></div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-ptab]').forEach(btn => {
      btn.addEventListener('click', () => {
        hapticLight();
        activeSub = (btn.dataset.ptab as ProfileSubTab) || 'vitrine';
        toastText = '';
        draw();
      });
    });

    const body = container.querySelector<HTMLElement>('#profTabBody')!;
    if (activeSub === 'vitrine') {
      renderVitrineTab(body, themeMedals, trophies, allBadgesMap, earnedMedalsCount, goldCount, earnedTrophiesCount);
    } else if (activeSub === 'look') {
      renderLookTab(body);
    } else {
      renderDataTab(body);
    }
  };

  /* =========================================================
     TAB 1: 🏆 VITRINE (VISITE, 4 FAVORITEN, 21 ORDEN + FLIP, 8 TROPHÄEN)
     ========================================================= */
  const renderVitrineTab = (
    body: HTMLElement,
    themeMedals: ThemeMedal[],
    trophies: SpecialTrophy[],
    allBadgesMap: Map<string, AnyBadge>,
    earnedMedalsCount: number,
    goldCount: number,
    earnedTrophiesCount: number
  ) => {
    const displayName = st.name.trim() || 'Mein Matholia-Garten';
    const gardenTitle = st.farm32.gardenName.trim() || (st.name.trim() ? `${st.name.trim()}s Kita-Garten` : 'Mein Kita-Garten');
    const petDef = getPetDef(st.farm32.pet.kind);
    const petName = st.farm32.pet.name.trim() || petDef.defaultName;

    const pinned = st.farm32.showcase
      .map(id => allBadgesMap.get(id))
      .filter((b): b is AnyBadge => Boolean(b && isBadgeEarned(b)));

    const shelfSlots = [0, 1, 2, 3].map(idx => {
      const b = pinned[idx];
      if (!b) {
        return `<div class="vitrine-slot empty" title="Tippe unten auf einen freigeschalteten Orden">
          <span class="v-ico">＋</span>
          <span class="v-lbl">Freier Platz</span>
        </div>`;
      }
      const tierCls = b.kind === 'level' ? b.tier : 'trophy';
      return `<button type="button" class="vitrine-slot filled ${tierCls}" data-unpin="${esc(b.id)}" title="Antippen zum Entfernen">
        <span class="v-ico">${esc(b.ico)}</span>
        <span class="v-lbl">${esc(b.kind === 'level' ? b.tag : b.title.split('-')[0])}</span>
      </button>`;
    }).join('');

    body.innerHTML = `
      <!-- Persönliche Lern-Visitenkarte + Holz-Vitrine -->
      <div class="card visit-card">
        <div class="visit-top">
          <div class="visit-avatar-stage" id="visitAvatarBox"></div>
          <div style="min-width:0;flex:1">
            <span class="kicker">Persönliche Lern-Visitenkarte</span>
            <h2 style="font-size:19px;margin:2px 0 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(displayName)}</h2>
            <div class="small" style="font-weight:700;color:var(--primary)">🏡 ${esc(gardenTitle)} · ${petDef.ico} ${esc(petName)}</div>
            <div class="links" style="margin-top:6px;gap:5px">
              <span class="badge">◆ ${lp}/${TOTAL_LP_MAX} LP</span>
              <span class="badge warm">🏆 ${earnedMedalsCount + earnedTrophiesCount} Orden</span>
              ${goldCount > 0 ? `<span class="badge warm">🥇 ${goldCount}× Gold</span>` : ''}
            </div>
          </div>
        </div>

        <div class="wood-vitrine" style="margin-top:12px">
          <div class="row" style="margin-bottom:7px">
            <span style="font-size:12px;font-weight:800;color:#4a2b13">✨ Meine Ausstellungs-Vitrine (${pinned.length}/4 Plätze)</span>
            <button type="button" class="ghost" id="jumpLookBtn" style="min-height:26px;padding:2px 8px;font-size:12px;color:#4a2b13">👗 Look ändern →</button>
          </div>
          <div class="vitrine-shelf">${shelfSlots}</div>
          <div class="small" style="color:#694222;font-size:11.5px;margin-top:6px">
            Tippe unten auf einen freigeschalteten Orden, um ihn hier auszustellen – oder auf einen Platz oben zum Entfernen.
          </div>
        </div>
        ${toastText ? `<div class="small" style="margin-top:8px;color:var(--primary);font-weight:800">${esc(toastText)}</div>` : ''}
      </div>

      <!-- Detail- & Merkkarten-Flip-Panel (Bus-Modus!) -->
      <div id="medalDetailHost"></div>

      <!-- Alle 21 MBA-Themen-Orden -->
      <div class="card">
        <div class="row" style="margin-bottom:6px">
          <div>
            <span class="kicker">21 MBA-Themen · Tippen = Orden &amp; Merkkarte</span>
            <h3 style="font-size:18px;margin-top:2px">🏅 Deine Themen-Orden</h3>
          </div>
          <span class="badge">${earnedMedalsCount} / 21</span>
        </div>
        <p class="small" style="margin-bottom:10px">🥉 Bronze ab 5 LP · 🥈 Silber ab 12 LP · 🥇 Gold bei 15/15 LP. Tippe auf jeden Orden für die <b>Bus-Merkkarte</b>!</p>
        <div class="medal-grid">
          ${themeMedals.map(m => {
            const pinnedHere = st.farm32.showcase.includes(m.id);
            const activeCls = selectedMedalIdx === m.li ? 'selected' : '';
            return `<button type="button" class="medal-tile ${m.tier} ${activeCls}" data-medal="${m.li}">
              ${pinnedHere ? '<span class="medal-pin" title="In Vitrine ausgestellt">📌</span>' : ''}
              <span class="medal-emblem">${esc(m.ico)}</span>
              <span class="medal-tag">${esc(m.tag)}</span>
              <span class="medal-name">${esc(m.title)}</span>
              <span class="medal-lp">${m.lp}/${m.maxLP} LP</span>
            </button>`;
          }).join('')}
        </div>
      </div>

      <!-- 8 Sonder-Trophäen -->
      <div class="card">
        <div class="row" style="margin-bottom:6px">
          <div>
            <span class="kicker">Besondere Erfolge · Frei ausstellbar</span>
            <h3 style="font-size:18px;margin-top:2px">🏆 Sonder-Trophäen</h3>
          </div>
          <span class="badge warm">${earnedTrophiesCount} / ${trophies.length}</span>
        </div>
        <div class="trophy-grid">
          ${trophies.map(tr => {
            const pinnedHere = st.farm32.showcase.includes(tr.id);
            return `<button type="button" class="trophy-card ${tr.earned ? 'earned' : 'locked'}" data-trophy="${esc(tr.id)}">
              <div class="row" style="flex-wrap:nowrap;align-items:flex-start;margin-bottom:4px">
                <span style="font-size:22px;line-height:1">${esc(tr.ico)}</span>
                <span class="badge ${tr.earned ? 'warm' : 'soft'}" style="font-size:10.5px;padding:2px 6px">
                  ${pinnedHere ? '📌 Vitrine' : tr.earned ? '✓ Frei' : esc(tr.progress)}
                </span>
              </div>
              <div style="font-weight:800;font-size:13px;text-align:left">${esc(tr.title)}</div>
              <div class="small" style="font-size:11.5px;text-align:left;margin-top:2px">${esc(tr.desc)}</div>
            </button>`;
          }).join('')}
        </div>
      </div>
    `;

    // Mount customized HD Avatar + Pet onto Lern-Visitenkarte
    const avBox = body.querySelector<HTMLElement>('#visitAvatarBox');
    if (avBox) {
      avBox.appendChild(createAvatarPreviewCanvas(st.farm32.avatar, 'mina_down_0', 74));
      const petCv = createPetPreviewCanvas(st.farm32.pet.kind, 34, true);
      petCv.style.marginLeft = '-12px';
      petCv.style.alignSelf = 'flex-end';
      avBox.appendChild(petCv);
    }

    // Render selected Theme Medal detail + flippable Bus-Merkkarte!
    const detailHost = body.querySelector<HTMLElement>('#medalDetailHost')!;
    if (selectedMedalIdx !== null && themeMedals[selectedMedalIdx]) {
      const m = themeMedals[selectedMedalIdx];
      const isPinned = st.farm32.showcase.includes(m.id);
      const earned = m.tier !== 'locked';
      const pct = Math.round((m.lp / m.maxLP) * 100);
      detailHost.innerHTML = `
        <div class="card flashcard ${cardFlipped ? 'flipped' : ''}" id="medalFlashcard">
          <div class="row" style="margin-bottom:8px">
            <span class="kicker">${cardFlipped ? '🧠 Bus-Merkkarte · Prüfungs-Spickzettel' : `${esc(m.tag)} · ${esc(m.tierLabel)}`}</span>
            <button type="button" class="ghost" id="closeMedalBtn" style="min-height:28px;padding:2px 8px;font-size:12px">✕</button>
          </div>
          ${!cardFlipped ? `
            <div style="display:flex;align-items:center;gap:12px">
              <div class="medal-big ${m.tier}">${esc(m.ico)}</div>
              <div style="min-width:0;flex:1">
                <h3 style="font-size:18px;margin:0">${esc(m.levelData.title)}</h3>
                <div class="small" style="margin-top:2px">${m.lp} / ${m.maxLP} LP (${pct} %)${m.earnedDate ? ` · Zuletzt ${esc(formatDateDE(m.earnedDate))}` : ''}</div>
                <div class="lvl-bar" style="width:100%;margin-top:6px"><i style="width:${pct}%"></i></div>
              </div>
            </div>
            <div class="links" style="margin-top:12px">
              <button type="button" class="btn" id="flipCardBtn" style="flex:1">🔄 Merkkarte umdrehen</button>
              ${earned ? `<button type="button" class="aux" id="pinMedalBtn">${isPinned ? '✕ Aus Vitrine' : '📌 In Vitrine'}</button>` : ''}
              <button type="button" class="aux" id="practiceMedalBtn">📚 Üben →</button>
            </div>
          ` : `
            <h3 style="font-size:17px;margin:0 0 8px">${esc(m.tag)} · ${esc(m.levelData.title)}</h3>
            <div class="merkkarte-box">
              <div><b>📌 Regel:</b> ${esc(m.levelData.card.rule)}</div>
              <div style="margin-top:6px"><b>💡 Merksatz:</b> ${esc(m.levelData.card.tip)}</div>
              <div style="margin-top:6px"><b>⚠️ Typische Falle:</b> ${esc(m.levelData.card.trap)}</div>
              <div style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--border-s)"><b>🏡 Kita-Praxis:</b> ${esc(m.levelData.kita)}</div>
            </div>
            <div class="links" style="margin-top:10px">
              <button type="button" class="btn" id="flipCardBtn" style="flex:1">🏅 Zurück zum Orden</button>
              <button type="button" class="aux" id="practiceMedalBtn">📚 Thema üben →</button>
            </div>
          `}
        </div>
      `;
      detailHost.querySelector('#closeMedalBtn')?.addEventListener('click', () => {
        selectedMedalIdx = null;
        cardFlipped = false;
        draw();
      });
      detailHost.querySelector('#flipCardBtn')?.addEventListener('click', () => {
        hapticLight();
        cardFlipped = !cardFlipped;
        draw();
      });
      detailHost.querySelector('#pinMedalBtn')?.addEventListener('click', () => {
        const res = toggleShowcaseBadge(st, m.id);
        saveState(st);
        playSfx('point');
        hapticSuccess();
        toastText = res.msg;
        draw();
      });
      detailHost.querySelector('#practiceMedalBtn')?.addEventListener('click', () => {
        cb.onOpenLevel(m.li);
      });
    }

    // Bind events
    body.querySelector('#jumpLookBtn')?.addEventListener('click', () => {
      activeSub = 'look';
      draw();
    });
    body.querySelectorAll<HTMLButtonElement>('[data-unpin]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = toggleShowcaseBadge(st, btn.dataset.unpin || '');
        saveState(st);
        hapticLight();
        toastText = res.msg;
        draw();
      });
    });
    body.querySelectorAll<HTMLButtonElement>('[data-medal]').forEach(btn => {
      btn.addEventListener('click', () => {
        hapticLight();
        const li = Number(btn.dataset.medal);
        if (selectedMedalIdx === li) {
          cardFlipped = !cardFlipped;
        } else {
          selectedMedalIdx = li;
          cardFlipped = false;
        }
        draw();
        scrollFeedbackIntoView(container.querySelector<HTMLElement>('#medalFlashcard'));
      });
    });
    body.querySelectorAll<HTMLButtonElement>('[data-trophy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.trophy || '';
        const tr = trophies.find(x => x.id === tid);
        if (!tr) return;
        if (!tr.earned) {
          toastText = `🔒 „${tr.title}“: ${tr.progress} – noch ein Stückchen!`;
          draw();
          return;
        }
        const res = toggleShowcaseBadge(st, tid);
        saveState(st);
        playSfx('point');
        hapticSuccess();
        toastText = res.msg;
        draw();
      });
    });
  };

  /* =========================================================
     TAB 2: 👗 MEIN LOOK (CHARAKTER-STUDIO + GARTENTIER + NAMEN)
     ========================================================= */
  const renderLookTab = (body: HTMLElement) => {
    const av: AvatarConfig = st.farm32.avatar;
    const pet = st.farm32.pet;
    const curPetDef = getPetDef(pet.kind);

    body.innerHTML = `
      <div class="card">
        <div class="row" style="margin-bottom:8px">
          <div>
            <span class="kicker">Atelier-Garderobe · Live im Kita-Garten sichtbar</span>
            <h2 style="font-size:20px;margin-top:2px">👗 Mein Garten-Look</h2>
          </div>
          <button type="button" class="aux" id="lookGoGarden" style="min-height:34px;font-size:12.5px;padding:4px 10px">🏡 Ansehen →</button>
        </div>

        <!-- Live Dual-Pose Avatar Mirror -->
        <div class="avatar-mirror">
          <div class="mirror-pair" id="avatarMirrorBox"></div>
          <div class="small" style="color:#fff6e0;font-weight:700;margin-top:6px;text-align:center">
            ${st.name.trim() ? `✨ ${esc(st.name.trim())} &amp; ${esc(pet.name.trim() || curPetDef.defaultName)}` : `✨ Deine Figur &amp; ${esc(pet.name.trim() || curPetDef.defaultName)}`}
          </div>
        </div>

        <!-- Hautton -->
        <div class="custom-group">
          <div class="custom-lbl">Hautton</div>
          <div class="swatch-row">
            ${SKIN_TONES.map(s => `<button type="button" class="swatch-btn ${av.skin === s.id ? 'on' : ''}" data-skin="${s.id}" title="${esc(s.label)}" style="background:${s.hex}" aria-label="${esc(s.label)}"></button>`).join('')}
          </div>
        </div>

        <!-- Haarfarbe -->
        <div class="custom-group">
          <div class="custom-lbl">Haarfarbe</div>
          <div class="swatch-row">
            ${HAIR_COLORS.map(h => `<button type="button" class="swatch-btn ${av.hair === h.id ? 'on' : ''}" data-hair="${h.id}" title="${esc(h.label)}" style="background:${h.hex}" aria-label="${esc(h.label)}"></button>`).join('')}
          </div>
        </div>

        <!-- Outfit-Farbe -->
        <div class="custom-group">
          <div class="custom-lbl">Latzhose &amp; Hutband</div>
          <div class="swatch-row">
            ${OUTFIT_COLORS.map(o => `<button type="button" class="swatch-btn ${av.outfit === o.id ? 'on' : ''}" data-outfit="${o.id}" title="${esc(o.label)}" style="background:${o.hex}" aria-label="${esc(o.label)}"></button>`).join('')}
          </div>
        </div>

        <!-- Kopfbedeckung / Accessoires -->
        <div class="custom-group">
          <div class="custom-lbl">Kopfbedeckung &amp; Accessoire</div>
          <div class="hat-grid">
            ${HAT_STYLES.map(ht => {
              const ok = isHatUnlocked(st, ht.id);
              return `<button type="button" class="hat-chip ${av.hat === ht.id ? 'on' : ''} ${ok ? '' : 'locked'}" data-hat="${ht.id}">
                <span style="font-size:18px">${ht.ico}</span>
                <span style="font-weight:800;font-size:12px">${esc(ht.label)}</span>
                <span class="small" style="font-size:10.5px">${ok ? (av.hat === ht.id ? '✓ Aktiv' : 'Tragen') : `🔒 ${esc(ht.unlockHint)}`}</span>
              </button>`;
            }).join('')}
          </div>
        </div>
        ${toastText ? `<div class="small" style="margin-top:8px;color:var(--primary);font-weight:800">${esc(toastText)}</div>` : ''}
      </div>

      <!-- Lieblings-Gartentier wählen & benennen -->
      <div class="card">
        <span class="kicker">Dein tierischer Begleiter im Kita-Garten</span>
        <h3 style="font-size:18px;margin:2px 0 8px">🐾 Lieblings-Gartentier</h3>
        <div class="pet-grid">
          ${PET_COMPANIONS.map(p => {
            const ok = isPetUnlocked(st, p.id);
            const active = pet.kind === p.id;
            return `<button type="button" class="pet-card ${active ? 'on' : ''} ${ok ? '' : 'locked'}" data-pet="${p.id}">
              <div class="pet-ico-box" data-pet-preview="${p.id}"></div>
              <div style="font-weight:800;font-size:12.5px">${esc(p.label)}</div>
              <div class="small" style="font-size:11px">${ok ? (active ? '✓ Im Garten' : 'Auswählen') : `🔒 Ab ${p.unlockLP} LP`}</div>
            </button>`;
          }).join('')}
        </div>

        <div style="margin-top:12px;display:grid;gap:10px">
          <label class="field-lbl">Name deines Gartentiers
            <div class="input-row">
              <input id="petNameIn" class="txt-in" type="text" maxlength="18" value="${esc(pet.name)}" placeholder="z. B. Milo, Cleo, Balu …">
              <button type="button" class="aux" id="savePetNameBtn">Speichern</button>
            </div>
          </label>
          <label class="field-lbl">Dein Rufname (für persönliche Kita-Post &amp; Export)
            <div class="input-row">
              <input id="lookPlayerNameIn" class="txt-in" type="text" maxlength="32" value="${esc(st.name)}" placeholder="z. B. Lena">
              <button type="button" class="aux" id="saveLookNameBtn">Speichern</button>
            </div>
          </label>
          <label class="field-lbl">Eigener Garten-Name (optional)
            <div class="input-row">
              <input id="gardenNameIn" class="txt-in" type="text" maxlength="32" value="${esc(st.farm32.gardenName)}" placeholder="z. B. Lenas Sonnen-Garten">
              <button type="button" class="aux" id="saveGardenNameBtn">Speichern</button>
            </div>
          </label>
        </div>
      </div>
    `;

    // Mount Live Dual-Pose Avatar Mirror + Pet Preview Cards
    const mirror = body.querySelector<HTMLElement>('#avatarMirrorBox');
    if (mirror) {
      mirror.appendChild(createAvatarPreviewCanvas(av, 'mina_down_0', 92));
      mirror.appendChild(createAvatarPreviewCanvas(av, 'mina_water_r', 92));
      const pCv = createPetPreviewCanvas(pet.kind, 48, true);
      pCv.style.alignSelf = 'flex-end';
      mirror.appendChild(pCv);
    }
    PET_COMPANIONS.forEach(p => {
      const box = body.querySelector<HTMLElement>(`[data-pet-preview="${p.id}"]`);
      if (box) box.appendChild(createPetPreviewCanvas(p.id, 46, isPetUnlocked(st, p.id)));
    });

    body.querySelector('#lookGoGarden')?.addEventListener('click', cb.onOpenGarden);

    body.querySelectorAll<HTMLButtonElement>('[data-skin]').forEach(btn => {
      btn.addEventListener('click', () => {
        hapticLight();
        st.farm32.avatar.skin = btn.dataset.skin as SkinToneId;
        saveState(st);
        draw();
      });
    });
    body.querySelectorAll<HTMLButtonElement>('[data-hair]').forEach(btn => {
      btn.addEventListener('click', () => {
        hapticLight();
        st.farm32.avatar.hair = btn.dataset.hair as HairColorId;
        saveState(st);
        draw();
      });
    });
    body.querySelectorAll<HTMLButtonElement>('[data-outfit]').forEach(btn => {
      btn.addEventListener('click', () => {
        hapticLight();
        st.farm32.avatar.outfit = btn.dataset.outfit as OutfitColorId;
        saveState(st);
        draw();
      });
    });
    body.querySelectorAll<HTMLButtonElement>('[data-hat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const hid = btn.dataset.hat as HatStyleId;
        const def = HAT_STYLES.find(h => h.id === hid);
        if (!def) return;
        if (!isHatUnlocked(st, hid)) {
          toastText = `🔒 ${def.label}: ${def.unlockHint}`;
          draw();
          return;
        }
        playSfx('point');
        hapticLight();
        st.farm32.avatar.hat = hid;
        toastText = `✨ ${def.label} angezogen!`;
        saveState(st);
        draw();
      });
    });
    body.querySelectorAll<HTMLButtonElement>('[data-pet]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.pet as PetKindId;
        const pdef = getPetDef(pid);
        if (!isPetUnlocked(st, pid)) {
          toastText = `🔒 ${pdef.label} wird ab ${pdef.unlockLP} LP freigeschaltet!`;
          draw();
          return;
        }
        playSfx('pet');
        hapticSuccess();
        const prevDef = getPetDef(st.farm32.pet.kind);
        st.farm32.pet.kind = pid;
        if (!st.farm32.pet.name || st.farm32.pet.name === prevDef.defaultName) {
          st.farm32.pet.name = pdef.defaultName;
        }
        toastText = `${pdef.ico} ${pdef.label} „${st.farm32.pet.name}“ begleitet dich jetzt im Kita-Garten!`;
        saveState(st);
        draw();
      });
    });
    body.querySelector('#savePetNameBtn')?.addEventListener('click', () => {
      const val = (body.querySelector<HTMLInputElement>('#petNameIn')?.value || '').trim().slice(0, 18);
      st.farm32.pet.name = val || curPetDef.defaultName;
      saveState(st);
      toastText = `✓ Dein Gartentier heißt jetzt „${st.farm32.pet.name}“!`;
      draw();
    });
    body.querySelector('#saveLookNameBtn')?.addEventListener('click', () => {
      st.name = (body.querySelector<HTMLInputElement>('#lookPlayerNameIn')?.value || '').trim().slice(0, 32);
      saveState(st);
      toastText = st.name ? `✓ Name „${st.name}“ gespeichert – das Kita-Team grüßt dich jetzt persönlich!` : 'Name entfernt.';
      cb.onHudUpdate();
      draw();
    });
    body.querySelector('#saveGardenNameBtn')?.addEventListener('click', () => {
      st.farm32.gardenName = (body.querySelector<HTMLInputElement>('#gardenNameIn')?.value || '').trim().slice(0, 32);
      saveState(st);
      toastText = st.farm32.gardenName ? `✓ Dein Garten heißt jetzt „${st.farm32.gardenName}“!` : 'Standard-Gartenname wiederhergestellt.';
      draw();
    });
  };

  /* =========================================================
     TAB 3: ⚙️ DATEN, EINSTELLUNGEN & LEHRKRAFT-EXPORT
     ========================================================= */
  const renderDataTab = (body: HTMLElement) => {
    let daysLeft = '';
    if (st.examDate) {
      const diff = Math.ceil((new Date(st.examDate + 'T00:00:00').getTime() - new Date(todayKey() + 'T00:00:00').getTime()) / 86400000);
      daysLeft = diff > 0 ? `Noch ${diff} Tage bis zur MBA-Prüfung – in deinem ruhigen Tempo gut machbar!` : 'Dein Prüfungstermin ist erreicht – du schaffst das!';
    }

    body.innerHTML = `
      <div class="card">
        <span class="kicker">Dein Lernstand &amp; Prüfungs-Planer</span>
        <h2 style="font-size:20px;margin:4px 0 8px">👤 ${st.name ? esc(st.name) : 'Mein Matholia-Profil'}</h2>
        <div class="links" style="margin-top:6px">
          <span class="badge">◆ ${lp} / ${TOTAL_LP_MAX} LP</span>
          <span class="badge">${wins} / 18 MBA-Level</span>
          <span class="badge warm">✦ ${st.sun} Münzen</span>
          <span class="badge soft">🧺 ${st.farm32.harvested === 1 ? '1 Ernte' : `${st.farm32.harvested} Ernten`}</span>
          <span class="badge warm">💛 ${st.farm32.ordersDone} Kita-Wünsche</span>
        </div>

        <div style="margin-top:14px">
          <label class="field-lbl">Dein Name (erscheint im Export für deine Lehrkraft)
            <div class="input-row">
              <input id="profName" class="txt-in" type="text" maxlength="32" value="${esc(st.name)}" placeholder="z. B. Lena M.">
              <button type="button" class="btn" id="saveNameBtn">Speichern</button>
            </div>
          </label>
        </div>

        <div style="margin-top:12px">
          <label class="field-lbl">Mein MBA-Prüfungsdatum (optionaler Ruhe-Planer)
            <input id="profExam" class="txt-in" type="date" value="${esc(st.examDate)}" style="margin-top:4px">
          </label>
          ${daysLeft ? `<div class="small" style="margin-top:6px;color:var(--primary);font-weight:700">📅 ${esc(daysLeft)}</div>` : ''}
        </div>
      </div>

      <div class="card">
        <span class="kicker">Einstellungen</span>
        <div style="display:grid;gap:10px;margin-top:8px">
          <label style="display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:14.5px">
            <span>🔇 Ruhe- &amp; Fokusmodus (blendet Münzen/Wasser oben aus)</span>
            <input type="checkbox" id="focusChk" ${st.focusMode ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--primary)">
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:14.5px">
            <span>🔊 Sanfte Garten- &amp; Erfolgs-Töne</span>
            <input type="checkbox" id="soundChk" ${st.sound ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--primary)">
          </label>
        </div>
      </div>

      <div class="card">
        <span class="kicker">100 % DSGVO-sicher · Kompatibel zur Lehrkraft-Auswertung</span>
        <h3 style="font-size:18px;margin:4px 0">Spielstand sichern &amp; für Lehrkraft exportieren</h3>
        <p class="small">Die exportierte <code>.json</code>-Datei enthält deinen Fortschritt, Sicherheits-Ampeln und Pilot-Feedback – direkt lesbar in <b>Mathepfad_Lehrkraft_Auswertung.html</b>.</p>
        <div class="links">
          <button type="button" class="btn" id="exportBtn">Spielstand teilen / exportieren (.json) ↓</button>
          <button type="button" class="aux" id="importBtn">Spielstand laden ↑</button>
          <input type="file" id="importIn" accept=".json,application/json" hidden>
        </div>
        <div id="profStatus" class="small" style="margin-top:8px;color:var(--primary);font-weight:700"></div>
      </div>

      <div class="card">
        <div class="small">
          Lizenz: <b>${esc(vault.lic)}</b>${vault.exp ? ` · Gültig bis ${esc(formatDateDE(vault.exp))}` : ''}<br>
          Offline-Lernapp · DSGVO-sicher · Erzieherausbildung
        </div>
        <div class="links">
          <button type="button" class="aux" id="replayTourBtn">✨ Kurz-Tour</button>
          <button type="button" class="aux" id="lockBtn">🔒 Zugang sperren</button>
          <button type="button" class="ghost" id="resetBtn" style="color:#b83a2d">Neu starten</button>
        </div>
      </div>
    `;

    const status = body.querySelector<HTMLElement>('#profStatus')!;
    body.querySelector('#saveNameBtn')?.addEventListener('click', () => {
      st.name = (body.querySelector<HTMLInputElement>('#profName')?.value || '').trim().slice(0, 32);
      saveState(st);
      status.textContent = st.name ? `✓ Name „${st.name}“ gespeichert.` : 'Name entfernt.';
      cb.onHudUpdate();
    });
    body.querySelector('#profExam')?.addEventListener('change', e => {
      st.examDate = (e.target as HTMLInputElement).value;
      saveState(st);
      draw();
    });
    body.querySelector('#focusChk')?.addEventListener('change', e => {
      st.focusMode = (e.target as HTMLInputElement).checked;
      document.body.classList.toggle('focus-mode', st.focusMode);
      saveState(st);
    });
    body.querySelector('#soundChk')?.addEventListener('change', e => {
      st.sound = (e.target as HTMLInputElement).checked;
      setSoundEnabled(st.sound);
      saveState(st);
    });
    body.querySelector('#exportBtn')?.addEventListener('click', async () => {
      const clean = st.name ? '-' + st.name.replace(/[^a-zA-Z0-9äöüÄÖÜß_-]/g, '') : '';
      const fname = `Matholia-Spielstand${clean}.json`;
      status.textContent = await exportSaveFile(fname, JSON.stringify(st, null, 2));
    });
    const fileIn = body.querySelector<HTMLInputElement>('#importIn');
    body.querySelector('#importBtn')?.addEventListener('click', () => fileIn?.click());
    fileIn?.addEventListener('change', async e => {
      const f = (e.target as HTMLInputElement).files?.[0];
      if (!f) return;
      try {
        const migrated = migrateOrValidate(JSON.parse(await f.text()));
        if (!migrated) throw new Error('Ungültiges Format');
        saveState(migrated);
        cb.onStateReplaced(migrated);
        status.textContent = '✓ Spielstand erfolgreich geladen!';
      } catch {
        status.textContent = 'Diese Datei ist kein gültiger Matholia-Spielstand.';
      }
      (e.target as HTMLInputElement).value = '';
    });
    body.querySelector('#replayTourBtn')?.addEventListener('click', () => {
      showOnboardingTour(st, () => {});
    });
    body.querySelector('#lockBtn')?.addEventListener('click', cb.onLock);
    body.querySelector('#resetBtn')?.addEventListener('click', () => {
      if (confirm('Auf diesem Gerät wirklich neu bei Level 1 starten?')) {
        const fresh = freshState();
        saveState(fresh);
        cb.onStateReplaced(fresh);
      }
    });
  };

  draw();
  // Ensure HD avatar/pet sprites finish loading if user opened Profil before visiting Garden!
  ensureGardenAssets().then(() => {
    if (container.querySelector('#profTabBody')) draw();
  }).catch(() => {});
}
