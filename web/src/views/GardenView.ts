import type { NpcId, SaveState, SeasonId, WeatherId } from '../types';
import { playSfx, startGardenMusic, stopGardenMusic } from '../core/audio';
import { ensureTodayStats, formatDateDE, saveState, totalLP } from '../core/state';
import {
  CROPS, DECOS, GARDEN_ZONES, GardenEngine, type GardenSceneMode, type GardenTool, type GardenZoneDef,
  HD_SCALE, type IndoorSpotId, SEASON_META, UPGRADES, WORLD_H, WORLD_W, createSpriteIcon, ensureGardenAssets,
  getKitaHausStage, isCropUnlocked
} from '../garden/GardenEngine';
import {
  type FulfillResult, buyGardenUpgrade, canFulfillFestival, canFulfillOrder, checkKitaGroupGrowthMail,
  claimMailGift, computeOrderPayout, countReadyOrders, ensureActiveOrdersForState, firstMissingCrop,
  fulfillKitaFestival, fulfillKitaOrder, getActiveFestival, getKitaGroupScale, getNeededCrops,
  getOrderById, getScaledOrder, sellCropFromBasket, sellDecoFromInventory, totalBasketItems,
  totalDecoInventory, unreadMailCount
} from '../garden/kitaKitchen';
import { FESTIVAL_DECOS, createFestivalDecoIcon, isFestivalDeco } from '../garden/festivalDecos';
import {
  LANDMARKS, MOTTO_DECOS, buyLandmark, bumpWeeklyMotto, claimWeeklyMotto,
  createMottoDecoIcon, getActiveWeeklyMotto, hasLandmark, isLandmarkUnlocked, isMottoDeco
} from '../garden/landmarksAndMottos';
import { KITA_RECIPES, canCookRecipe, cookKitaRecipe, countCookableRecipes, getScaledRecipe } from '../garden/recipes';
import { NPCS, createNpcPortrait, renderHeartsText } from '../garden/npcPortraits';
import { WILDLIFE, WILDLIFE_IDS, createWildlifeIcon } from '../garden/wildlifeVisitors';
import { esc } from '../ui/helpers';

export interface GardenViewCallbacks {
  onHudUpdate: () => void;
  onMeet:(id:import('../garden/Residents').Friend)=>void;
  onPlotTap:()=>void;
  onVisitGift:(id:number)=>void;
  onBind:(engine:GardenEngine)=>void;
  onOpenMath: () => void;
  onOpenProfile: (sub: 'vitrine' | 'look') => void;
}

function weatherBadgeText(w: WeatherId, s: SeasonId): string {
  if (w === 'rain') return '🌧️ Regen (gratis gegossen!)';
  if (w === 'breeze') {
    if (s === 'spring') return '🌸 Blütenwind';
    if (s === 'autumn') return '🍂 Blätterwind';
    if (s === 'winter') return '❄️ Schneeflocken';
    return '🍃 Sommerbrise';
  }
  return '☀️ Sonnig';
}

function tomorrowForecastText(w: WeatherId): string {
  if (w === 'rain') return '🌧️ Morgen Regen-Glück – alle Beete werden automatisch gegossen!';
  if (w === 'breeze') return '🍃 Morgen sanfter Blüten-/Blätterwind über dem Kita-Hof.';
  return '☀️ Morgen strahlender Sonnenschein und Schmetterlinge!';
}

export function mountGardenView(
  container: HTMLElement,
  st: SaveState,
  cb: GardenViewCallbacks
): () => void {
  let engine: GardenEngine | null = null;
  let destroyed = false;
  let selectedLockedZone: GardenZoneDef | null = null;
  let mailboxOpen = false;
  let lastDeliveryDialog: FulfillResult | null = null;
  let activeKitchenTab: 'orders' | 'recipes' | 'basket' | 'team' = 'orders';
  let assetsReady = false;

  const farm = st.farm32;
  ensureTodayStats(st);
  if (!farm.decoInventory) farm.decoInventory = {};
  if (!farm.upgrades) farm.upgrades = [];
  if (!farm.hearts) farm.hearts = { kaya: 0, lea: 0, karl: 0 };
  if (!farm.mail) farm.mail = [];
  farm.activeOrders = ensureActiveOrdersForState(st);

  if (farm.music && st.sound) startGardenMusic();

  const customTitle = (farm.gardenName || '').trim() || (st.name.trim() ? `${st.name.trim()}s Kita-Garten` : 'Mein Kita-Garten');
  const startsIndoor = farm.scene?.mode === 'indoor';

  container.innerHTML = `
    <div class="card garden-card">
      <div class="row" style="margin-bottom:5px;padding:0 4px;flex-wrap:nowrap">
        <div style="min-width:0">
          <h2 style="font-size:17px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(customTitle)} · Tag <span id="gDay">${farm.day}</span></h2>
          <span class="kicker" id="gTopKicker" style="font-size:10px;letter-spacing:.06em">${farm.unlockedZones.length}/${GARDEN_ZONES.length} Beete · ${weatherBadgeText(farm.weather, farm.season)}</span>
        </div>
        <button type="button" class="aux" id="gZoomBtn" style="min-height:30px;padding:3px 9px;font-size:11.5px;border-radius:9px;white-space:nowrap;flex-shrink:0">${startsIndoor ? '🌿 Raus' : '🔍 Nah'}</button>
      </div>

      <div class="garden-ctrl-row" style="margin-bottom:6px;padding:0 4px">
        <button type="button" class="aux" id="gMailBtn">📬 Post</button>
        <button type="button" class="aux" id="gMusicBtn" aria-label="Gartenmusik">${farm.music ? '🎵 Musik' : '🔇 Musik'}</button>
        <button type="button" class="aux" id="gDayNightBtn">${farm.evening ? '🌙 Abend' : '☀️ Tag'}</button>
        <select id="gSeasonSel" class="aux" aria-label="Jahreszeit">
          <option value="spring" ${farm.season === 'spring' ? 'selected' : ''}>🌸 Frühling</option>
          <option value="summer" ${farm.season === 'summer' ? 'selected' : ''}>☀️ Sommer</option>
          <option value="autumn" ${farm.season === 'autumn' ? 'selected' : ''}>🍂 Herbst</option>
          <option value="winter" ${farm.season === 'winter' ? 'selected' : ''}>❄️ Winter</option>
        </select>
      </div>

      <div class="pixel-stage" id="gCanvasStage">
        <canvas id="gardenCanvas32" width="${WORLD_W * HD_SCALE}" height="${WORLD_H * HD_SCALE}"></canvas>
      </div>

      <div id="gStatusBar" class="garden-status-bar" role="status">
        ${startsIndoor
          ? '🏡 Willkommen zurück im Kita-Haus! Tippe auf die Tür 🚪 oder 🌿 Raus für den Garten.'
          : '⛏️ Tippe auf Beete oder wische zum Umschauen – 🗺️ Karte zeigt den ganzen Garten!'}
      </div>

      <div id="gNpcDialog" style="margin-top:10px;display:none"></div>
      <div id="gMailboxPanel" style="margin-top:10px;display:none"></div>
      <div id="gUnlockPanel" style="margin-top:10px;display:none"></div>

      <div id="gSeedBar" class="wood-strip" style="margin-top:10px;display:none">
        <div class="row" style="font-size:12px;font-weight:800;margin-bottom:6px">
          <span>🌱 Saatgut (📌 Kita · ${SEASON_META[farm.season].ico} +20%):</span>
          <span id="gSeedInfo">Erdbeere · 8 ✦</span>
        </div>
        <div id="gSeedChips" class="scroll-chips"></div>
      </div>

      <div id="gDecoBar" class="wood-strip" style="margin-top:10px;display:none">
        <div class="row" style="font-size:12px;font-weight:800;margin-bottom:6px">
          <span>🪑 Deko (nur Wiese · Tippen = abbauen/umstellen):</span>
          <span id="gDecoInfo">Gartenlaterne · 95 ✦</span>
        </div>
        <div id="gDecoChips" class="scroll-chips"></div>
      </div>

      <div class="tool-dock" id="gOutdoorDock" style="margin-top:10px${startsIndoor ? ';display:none' : ''}" role="toolbar" aria-label="Garten-Werkzeuge">
        <button type="button" class="t-btn on" data-gtool="hoe"><span>⛏️</span>Graben</button>
        <button type="button" class="t-btn" data-gtool="seed"><span>🌱</span>Säen</button>
        <button type="button" class="t-btn" data-gtool="water"><span>💧</span>Gießen</button>
        <button type="button" class="t-btn" data-gtool="harvest"><span>🧺</span>Ernten</button>
        <button type="button" class="t-btn" data-gtool="deco"><span>🪑</span>Deko</button>
      </div>

      <div class="tool-dock" id="gIndoorDock" style="margin-top:10px${startsIndoor ? '' : ';display:none'}" role="toolbar" aria-label="Kita-Haus Bereiche">
        <button type="button" class="t-btn" data-ispot="study"><span>📚</span>Lernecke</button>
        <button type="button" class="t-btn" data-ispot="kitchen"><span>🍳</span>Küche</button>
        <button type="button" class="t-btn" data-ispot="vitrine"><span>🏆</span>Vitrine</button>
        <button type="button" class="t-btn" data-ispot="wardrobe"><span>👗</span>Look</button>
        <button type="button" class="t-btn" data-ispot="exit"><span>🌿</span>Garten</button>
      </div>

      <div class="garden-actions">
        <button type="button" class="btn" id="gMathBtn" style="flex:1">🧮 Mathe (+💧)</button>
        <button type="button" class="aux" id="gKitchenJumpBtn">🎒 Korb</button>
        <button type="button" class="aux" id="gPetBtn">${startsIndoor ? '🐾 Kuscheln' : '🐾 Tiere'}</button>
      </div>
    </div>

    <div id="gWeeklyMottoCard"></div>

    <div class="card" id="gKitchenCard" style="padding:14px">
      <div class="row" style="margin-bottom:6px">
        <div>
          <span class="kicker">Sinnvoll ernten · Rezepte &amp; Bauwerke</span>
          <h3 style="font-size:18px;margin-top:2px">Kita-Küche, Rezepte &amp; Werkstatt</h3>
        </div>
        <span class="badge warm" id="gJoyBadge">💛 ${farm.ordersDone} geliefert</span>
      </div>

      <div id="gHausBar" class="haus-progress-bar" style="margin-bottom:10px"></div>

      <div class="kitchen-tabs four" role="tablist">
        <button type="button" class="k-tab on" data-ktab="orders" role="tab" aria-selected="true" id="kTabOrders">
          <span>🍳</span><span>Küche</span>
        </button>
        <button type="button" class="k-tab" data-ktab="recipes" role="tab" aria-selected="false" id="kTabRecipes">
          <span>🍲</span><span>Rezepte</span>
        </button>
        <button type="button" class="k-tab" data-ktab="basket" role="tab" aria-selected="false" id="kTabBasket">
          <span>🎒</span><span>Korb</span>
        </button>
        <button type="button" class="k-tab" data-ktab="team" role="tab" aria-selected="false" id="kTabTeam">
          <span>⚒️</span><span>Team</span>
        </button>
      </div>

      <div id="gKitchenBody" style="margin-top:10px"></div>
    </div>

    <div class="card">
      <span class="kicker">Garten-Tagebuch · Meilenstein-Chronik</span>
      <h3 style="font-size:17px;margin:3px 0 8px">Deine bisherigen Erfolge</h3>
      <div id="gJournal"></div>
    </div>
  `;

  const showToast = (msg: string) => {
    const bar = container.querySelector<HTMLElement>('#gStatusBar');
    if (bar) bar.textContent = msg;
  };

  const selectTool = (t: GardenTool) => {
    if (!engine) return;
    engine.tool = t;
    container.querySelectorAll<HTMLButtonElement>('[data-gtool]').forEach(x => {
      x.classList.toggle('on', x.dataset.gtool === t);
    });
    const sb = container.querySelector<HTMLElement>('#gSeedBar');
    const db = container.querySelector<HTMLElement>('#gDecoBar');
    if (sb) sb.style.display = t === 'seed' ? 'block' : 'none';
    if (db) db.style.display = t === 'deco' ? 'block' : 'none';
    if (t === 'deco') {
      showToast('🪑 Deko nur auf markierten Wiesenfeldern! Tippe vorhandene Deko zum Abbauen & kostenlosen Umstellen an.');
    }
  };

  const updateSeedInfo = () => {
    if (!engine) return;
    const c = CROPS[engine.selectedSeed];
    const info = container.querySelector<HTMLElement>('#gSeedInfo');
    if (!c || !info) return;
    if (!isCropUnlocked(st, c.id)) {
      info.textContent = `🔒 ${c.name} · Ab ${c.needLP} ◆ LP freigeschaltet`;
      return;
    }
    const needed = getNeededCrops(st.farm32.activeOrders, st.farm32.basket, st);
    const isFav = c.favSeason === st.farm32.season;
    const tags = [
      needed.has(c.id) ? '📌 Kita sucht' : '',
      isFav ? `${SEASON_META[c.favSeason].ico} +20 % Saison` : ''
    ].filter(Boolean).join(' · ');
    info.textContent = tags
      ? `${c.name} · ${c.cost} ✦ · ${tags}`
      : `${c.name} · ${c.cost} ✦ (Verkauf ${c.sell} ✦)`;
  };

  const renderJournal = () => {
    const jEl = container.querySelector<HTMLElement>('#gJournal');
    if (!jEl) return;
    jEl.innerHTML = st.journal.slice(0, 8).map(j => `
      <div class="journal-row">
        <span>${esc(j.ico)}</span>
        <span style="flex:1">${esc(j.txt)}</span>
        <span class="small" style="font-size:12px">${esc(formatDateDE(j.d))}</span>
      </div>
    `).join('');
  };

  const renderNpcDialog = () => {
    const el = container.querySelector<HTMLElement>('#gNpcDialog');
    if (!el) return;
    if (!lastDeliveryDialog) {
      el.style.display = 'none';
      el.innerHTML = '';
      return;
    }
    const res = lastDeliveryDialog;
    const npc = NPCS[res.order.npcId];
    el.style.display = 'block';
    el.innerHTML = '';

    const box = document.createElement('div');
    box.className = 'npc-dialog-box';

    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.gap = '10px';
    row.style.alignItems = 'flex-start';

    row.appendChild(createNpcPortrait(npc.id, 46));

    const txt = document.createElement('div');
    txt.style.flex = '1';
    txt.style.minWidth = '0';
    const hausMsg = res.hausStageUp
      ? `<div style="margin-top:5px;font-weight:800;color:#7a4b12;font-size:12.5px">🏡 Kita-Haus Ausbau Stufe ${res.hausStageUp}/3 freigeschaltet! Schau hoch zum Haus!</div>`
      : '';
    const pFirst = st.name.trim().split(/\s+/)[0] || '';
    const personalizedQuote = pFirst ? `${pFirst}, ${res.npcQuote.replace(/^„/, '„')}` : res.npcQuote;
    txt.innerHTML = `
      <div class="row" style="flex-wrap:nowrap">
        <b style="font-size:14px">${esc(npc.name)} <span class="small" style="font-weight:600">(${esc(npc.role)})</span></b>
        <button type="button" class="ghost" id="closeNpcDialogBtn" aria-label="Schließen" style="min-height:26px;padding:0 6px">✕</button>
      </div>
      <div style="font-size:12px;margin:2px 0">${renderHeartsText(res.newHearts)}</div>
      <div style="font-size:13px;line-height:1.35;color:var(--ink)">${esc(personalizedQuote)}</div>
      <div class="small" style="margin-top:4px;font-weight:750;color:var(--primary)">
        +${res.totalSun} ✦${res.seasonBonus ? ' (inkl. Saison-Bonus!)' : ''}${res.basketBonus ? ' (inkl. Korb-Bonus!)' : ''} · +${res.rewardWater} 💧
      </div>
      ${hausMsg}
    `;
    row.appendChild(txt);
    box.appendChild(row);
    el.appendChild(box);

    el.querySelector('#closeNpcDialogBtn')?.addEventListener('click', () => {
      lastDeliveryDialog = null;
      renderNpcDialog();
    });
  };

  const renderMailboxPanel = () => {
    const el = container.querySelector<HTMLElement>('#gMailboxPanel');
    if (!el) return;
    if (!mailboxOpen) {
      el.style.display = 'none';
      el.innerHTML = '';
      return;
    }
    el.style.display = 'block';
    el.innerHTML = '';

    const box = document.createElement('div');
    box.className = 'hw-box';
    box.style.padding = '12px';

    const head = document.createElement('div');
    head.className = 'row';
    head.style.marginBottom = '8px';
    head.innerHTML = `
      <div>
        <span class="kicker">📬 Kita-Briefkasten &amp; Wetterblick</span>
        <b style="font-size:15px">Post für deinen Kita-Garten</b>
      </div>
      <button type="button" class="ghost" id="closeMailBtn" aria-label="Schließen" style="min-height:30px;padding:2px 8px">✕</button>
    `;
    box.appendChild(head);

    // Weather forecast strip from Opa Karl
    const forecast = document.createElement('div');
    forecast.className = 'mail-forecast';
    forecast.appendChild(createNpcPortrait('karl', 34));
    const ft = document.createElement('div');
    ft.style.flex = '1';
    ft.style.minWidth = '0';
    ft.innerHTML = `
      <div style="font-size:12px;font-weight:800;color:var(--primary)">Opa Karls Wetterblick</div>
      <div class="small" style="color:var(--ink);font-size:12.5px">${esc(tomorrowForecastText(st.farm32.tomorrowWeather))}</div>
    `;
    forecast.appendChild(ft);
    box.appendChild(forecast);

    // Letters list
    const letters = st.farm32.mail || [];
    if (letters.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'small';
      empty.textContent = 'Noch keine Briefe im Kasten – erfülle Kita-Wünsche, um Post von Frau Kaya, Lea und Opa Karl zu bekommen!';
      box.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.style.display = 'grid';
      list.style.gap = '8px';
      list.style.marginTop = '8px';

      letters.slice(0, 6).forEach(m => {
        const npc = NPCS[m.from] || NPCS.karl;
        const hasGift = !m.claimed && Boolean(m.giftSun || m.giftWater);
        const item = document.createElement('div');
        item.className = `mail-card ${hasGift || !m.read ? 'unread' : ''}`;

        const top = document.createElement('div');
        top.style.display = 'flex';
        top.style.gap = '8px';
        top.style.alignItems = 'flex-start';
        top.appendChild(createNpcPortrait(npc.id, 34));

        const info = document.createElement('div');
        info.style.flex = '1';
        info.style.minWidth = '0';
        info.innerHTML = `
          <div style="font-size:11.5px;font-weight:800;color:var(--primary)">${esc(npc.name)}</div>
          <div style="font-weight:800;font-size:13.5px;line-height:1.25">${esc(m.title)}</div>
          <div class="small" style="margin-top:3px;color:var(--ink);font-size:12.5px">${esc(m.body)}</div>
        `;
        top.appendChild(info);
        item.appendChild(top);

        if (hasGift) {
          const giftParts = [
            m.giftSun ? `+${m.giftSun} ✦` : '',
            m.giftWater ? `+${m.giftWater} 💧` : ''
          ].filter(Boolean).join(' · ');
          const claimBtn = document.createElement('button');
          claimBtn.type = 'button';
          claimBtn.className = 'btn';
          claimBtn.style.width = '100%';
          claimBtn.style.minHeight = '36px';
          claimBtn.style.fontSize = '12.5px';
          claimBtn.style.marginTop = '8px';
          claimBtn.textContent = `🎁 Geschenk abholen (${giftParts})`;
          claimBtn.addEventListener('click', () => {
            const res = claimMailGift(st, m.id);
            if (res.claimed) {
              showToast(res.msg);
              updateSummaryBadges();
              renderMailboxPanel();
              renderKitchenAndBasket();
              renderUnlockPanel();
              cb.onHudUpdate();
            }
          });
          item.appendChild(claimBtn);
        } else if (!m.read) {
          m.read = true;
          saveState(st);
        }
        list.appendChild(item);
      });
      box.appendChild(list);
    }

    const footer = document.createElement('div');
    footer.className = 'links';
    footer.style.marginTop = '10px';
    footer.innerHTML = `<button type="button" class="aux" id="mailMathBtn" style="flex:1;min-height:36px;font-size:12.5px">🧮 Direkt zur nächsten Mathe-Aufgabe →</button>`;
    box.appendChild(footer);

    el.appendChild(box);
    el.querySelector('#closeMailBtn')?.addEventListener('click', () => {
      mailboxOpen = false;
      renderMailboxPanel();
      updateSummaryBadges();
    });
    el.querySelector('#mailMathBtn')?.addEventListener('click', cb.onOpenMath);
  };

  const renderUnlockPanel = () => {
    const panel = container.querySelector<HTMLElement>('#gUnlockPanel');
    if (!panel) return;
    if (!selectedLockedZone || st.farm32.unlockedZones.includes(selectedLockedZone.id)) {
      panel.style.display = 'none';
      panel.innerHTML = '';
      return;
    }
    const z = selectedLockedZone;
    const lp = totalLP(st);
    const canLP = lp >= z.needLP;
    const canSun = st.sun >= z.costSun;
    const canUnlock = canLP && canSun;
    const missingParts: string[] = [];
    if (!canLP) missingParts.push(`${z.needLP - lp} ◆ LP`);
    if (!canSun) missingParts.push(`${z.costSun - st.sun} ✦`);
    panel.style.display = 'block';
    panel.innerHTML = `
      <div class="hw-box" style="padding:12px">
        <div class="row" style="flex-wrap:nowrap;align-items:flex-start">
          <div style="flex:1;min-width:0">
            <span class="kicker">🔒 Garten-Erweiterung (12 neue Beete)</span>
            <b>${esc(z.name)} freischalten</b>
            <div class="small" style="margin-top:3px">
              Benötigt <b>${z.needLP} ◆ LP</b> (${lp}/${z.needLP}${canLP ? ' ✓' : ''}) <b>und</b> <b>${z.costSun} ✦</b> (${st.sun}/${z.costSun}${canSun ? ' ✓' : ''}).
            </div>
          </div>
          <button type="button" class="ghost" id="closeUnlockBtn" aria-label="Schließen" style="min-height:30px;padding:2px 8px;flex-shrink:0">✕</button>
        </div>
        <div class="links" style="margin-top:8px">
          <button type="button" class="btn" id="unlockZoneBtn" ${canUnlock ? '' : 'disabled'} style="width:100%;min-height:38px;font-size:13px">
            ${canUnlock
              ? `🔓 ${esc(z.name)} jetzt öffnen (${z.costSun} ✦)`
              : `🔒 Noch ${missingParts.join(' und ')} nötig`}
          </button>
        </div>
      </div>
    `;
    panel.querySelector('#closeUnlockBtn')?.addEventListener('click', () => {
      selectedLockedZone = null;
      renderUnlockPanel();
    });
    panel.querySelector('#unlockZoneBtn')?.addEventListener('click', () => {
      if (engine?.unlockZone(z.id)) {
        selectedLockedZone = null;
        if (checkKitaGroupGrowthMail(st)) {
          showToast('📬 Post von Frau Kaya: Deine Kita-Gruppe ist gewachsen!');
          renderMailboxPanel();
        }
        renderUnlockPanel();
        renderKitchenAndBasket();
      }
    });
  };

  const renderPickers = () => {
    const seedWrap = container.querySelector<HTMLElement>('#gSeedChips');
    const decoWrap = container.querySelector<HTMLElement>('#gDecoChips');
    const needed = getNeededCrops(st.farm32.activeOrders, st.farm32.basket, st);
    if (seedWrap && engine && assetsReady) {
      seedWrap.innerHTML = '';
      Object.values(CROPS).forEach(c => {
        const unlocked = isCropUnlocked(st, c.id);
        const isNeeded = unlocked && needed.has(c.id);
        const isFav = unlocked && c.favSeason === st.farm32.season;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `s-chip ${engine!.selectedSeed === c.id ? 'on' : ''} ${isNeeded ? 'kita-need' : ''} ${unlocked ? '' : 'locked-chip'}`;
        b.dataset.crop=c.id;
        b.appendChild(createSpriteIcon(`crop_${c.id}_4`, 22));
        const sp = document.createElement('span');
        sp.textContent = unlocked
          ? `${isNeeded ? '📌 ' : ''}${isFav ? SEASON_META[c.favSeason].ico + ' ' : ''}${c.name} (${c.cost}✦)`
          : `🔒 ${c.name} (${c.needLP} LP)`;
        b.appendChild(sp);
        b.onclick = () => {
          if (!engine) return;
          engine.selectedSeed = c.id;
          updateSeedInfo();
          if (!unlocked) {
            showToast(`🔒 ${c.name} wird ab ${c.needLP} ◆ LP freigeschaltet! (Du hast aktuell ${totalLP(st)} LP)`);
          }
          renderPickers();
        };
        seedWrap.appendChild(b);
      });
      updateSeedInfo();
    }
    if (decoWrap && engine && assetsReady) {
      decoWrap.innerHTML = '';
      const inv = st.farm32.decoInventory || {};
      const updateDecoInfo = () => {
        const sid = engine!.selectedDeco;
        const info = container.querySelector<HTMLElement>('#gDecoInfo');
        if (!info) return;
        const owned = inv[sid] || 0;
        if (isFestivalDeco(sid)) {
          const fd = FESTIVAL_DECOS[sid];
          info.textContent = owned > 0
            ? `🏆 ${fd.name} · 📦 ${owned}× im Lager (frei!)`
            : `🏆 ${fd.name} · Exklusive Fest-Deko`;
          return;
        }
        if (isMottoDeco(sid)) {
          const md = MOTTO_DECOS[sid];
          info.textContent = owned > 0
            ? `📅 ${md.name} · 📦 ${owned}× im Lager (frei!)`
            : `📅 ${md.name} · Exklusive Motto-Deko`;
          return;
        }
        const cur = DECOS[sid];
        if (!cur) return;
        info.textContent = owned > 0
          ? `${cur.name} · 📦 ${owned}× im Lager (frei!)`
          : `${cur.name} · ${cur.cost} ✦`;
      };
      // Show earned exclusive Festival & Weekly Motto Decos currently in inventory first!
      Object.values(FESTIVAL_DECOS).forEach(fd => {
        const owned = inv[fd.id] || 0;
        if (owned <= 0) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `s-chip ${engine!.selectedDeco === fd.id ? 'on' : ''} kita-need`;
        b.appendChild(createFestivalDecoIcon(fd.id, 22));
        const sp = document.createElement('span');
        sp.textContent = `🏆 ×${owned} ${fd.name} (frei)`;
        b.appendChild(sp);
        b.onclick = () => {
          if (!engine) return;
          engine.selectedDeco = fd.id;
          updateDecoInfo();
          renderPickers();
        };
        decoWrap.appendChild(b);
      });
      Object.values(MOTTO_DECOS).forEach(md => {
        const owned = inv[md.id] || 0;
        if (owned <= 0) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `s-chip ${engine!.selectedDeco === md.id ? 'on' : ''} kita-need`;
        b.appendChild(createMottoDecoIcon(md.id, 22));
        const sp = document.createElement('span');
        sp.textContent = `📅 ×${owned} ${md.name} (frei)`;
        b.appendChild(sp);
        b.onclick = () => {
          if (!engine) return;
          engine.selectedDeco = md.id;
          updateDecoInfo();
          renderPickers();
        };
        decoWrap.appendChild(b);
      });
      Object.values(DECOS).forEach(d => {
        const owned = inv[d.id] || 0;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `s-chip ${engine!.selectedDeco === d.id ? 'on' : ''} ${owned > 0 ? 'kita-need' : ''}`;
        b.appendChild(createSpriteIcon(`deco_${d.id}`, 22));
        const sp = document.createElement('span');
        sp.textContent = owned > 0 ? `📦 ×${owned} ${d.name} (frei)` : `${d.name} (${d.cost}✦)`;
        b.appendChild(sp);
        b.onclick = () => {
          if (!engine) return;
          engine.selectedDeco = d.id;
          updateDecoInfo();
          renderPickers();
        };
        decoWrap.appendChild(b);
      });
      updateDecoInfo();
    }
  };

  const renderHausProgress = () => {
    const el = container.querySelector<HTMLElement>('#gHausBar');
    if (!el) return;
    const done = st.farm32.ordersDone || 0;
    const stage = getKitaHausStage(done);
    const grp = getKitaGroupScale(st);
    const nextGoal = stage === 0 ? { need: 2, label: 'Blumenkästen am Kita-Haus' }
      : stage === 1 ? { need: 5, label: 'Festliche Lichterkette am Dach' }
      : stage === 2 ? { need: 10, label: 'Kita-Hochbeet & buntes Windrad' }
      : null;
    el.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px;width:100%">
        <span>${grp.icon} <b>${grp.label}</b> · <b>×${grp.mult} Portionen</b></span>
        <span class="small" style="font-size:11px;font-weight:700;color:var(--primary)">
          ${nextGoal ? `🏡 Stufe ${stage}/3 · Noch ${nextGoal.need - done} bis ${nextGoal.label}` : '🏡 Kita-Haus Stufe 3/3 ★'}
        </span>
      </div>
      ${grp.nextHint ? `<div class="small" style="font-size:11px;width:100%;margin-top:2px;opacity:.85">📈 Nächstes Wachstum: ${esc(grp.nextHint)}</div>` : ''}
    `;
  };

  const updateSummaryBadges = () => {
    const ready = countReadyOrders(st.farm32.activeOrders, st.farm32.basket, st);
    const totalItems = totalBasketItems(st.farm32.basket);
    const unread = unreadMailCount(st);

    const kicker = container.querySelector<HTMLElement>('#gTopKicker');
    const dayEl = container.querySelector<HTMLElement>('#gDay');
    const joyBadge = container.querySelector<HTMLElement>('#gJoyBadge');
    const mailBtn = container.querySelector<HTMLButtonElement>('#gMailBtn');
    const jumpBtn = container.querySelector<HTMLButtonElement>('#gKitchenJumpBtn');
    const tabOrders = container.querySelector<HTMLButtonElement>('#kTabOrders');
    const tabRecipes = container.querySelector<HTMLButtonElement>('#kTabRecipes');
    const tabBasket = container.querySelector<HTMLButtonElement>('#kTabBasket');
    const cookable = countCookableRecipes(st.farm32.basket, st);

    if (kicker) {
      kicker.textContent = `Kita-Garten · ${st.farm32.unlockedZones.length}/${GARDEN_ZONES.length} Beete · ${weatherBadgeText(st.farm32.weather, st.farm32.season)}`;
    }
    if (dayEl) dayEl.textContent = String(st.farm32.day);
    if (joyBadge) joyBadge.textContent = `💛 ${st.farm32.ordersDone} geliefert`;

    if (mailBtn) {
      mailBtn.textContent = unread > 0 ? `📬 Post (${unread})` : '📬 Post';
      mailBtn.classList.toggle('kitchen-ready-btn', unread > 0);
    }

    if (jumpBtn) {
      if (ready > 0) {
        jumpBtn.textContent = `🍳 ${ready} bereit!`;
        jumpBtn.classList.add('kitchen-ready-btn');
      } else {
        jumpBtn.textContent = `🎒 Korb (${totalItems})`;
        jumpBtn.classList.remove('kitchen-ready-btn');
      }
    }
    if (tabOrders) {
      tabOrders.innerHTML = ready > 0 ? `<span>🍳</span><span>Küche (${ready}!)</span>` : '<span>🍳</span><span>Küche</span>';
    }
    if (tabRecipes) {
      tabRecipes.innerHTML = cookable > 0 ? `<span>🍲</span><span>Rezepte (${cookable})</span>` : '<span>🍲</span><span>Rezepte</span>';
    }
    if (tabBasket) {
      tabBasket.innerHTML = `<span>🎒</span><span>Korb (${totalItems})</span>`;
    }
    renderHausProgress();
    renderWeeklyMottoCard();
  };

  const renderWeeklyMottoCard = () => {
    const host = container.querySelector<HTMLElement>('#gWeeklyMottoCard');
    if (!host) return;
    const motto = getActiveWeeklyMotto(st);
    const deco = MOTTO_DECOS[motto.def.rewardDeco];
    const pct = Math.min(100, Math.round((motto.count / motto.def.target) * 100));
    const readyToClaim = !motto.claimed && motto.count >= motto.def.target;

    host.innerHTML = '';
    const card = document.createElement('div');
    card.className = `card weekly-motto-card ${readyToClaim ? 'ready' : ''}`;
    card.style.padding = '12px 14px';

    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.gap = '10px';
    head.style.alignItems = 'center';
    head.appendChild(createMottoDecoIcon(motto.def.rewardDeco, 34));

    const meta = document.createElement('div');
    meta.style.flex = '1';
    meta.style.minWidth = '0';
    meta.innerHTML = `
      <div class="row" style="gap:6px">
        <span class="kicker" style="color:var(--primary)">📅 Ruhiges Wochen-Motto (freiwillig)</span>
        <span class="badge ${motto.claimed ? '' : (readyToClaim ? 'warm' : 'soft')}">${motto.claimed ? '✓ Abgeholt' : `${motto.count}/${motto.def.target}`}</span>
      </div>
      <div style="font-weight:800;font-size:14.5px;margin-top:2px">${esc(motto.def.ico)} ${esc(motto.def.title)}</div>
      <div class="small" style="font-size:12px">${esc(motto.def.desc)}</div>
      <div class="small" style="font-size:11.5px;margin-top:2px;color:var(--primary);font-weight:700">
        Belohnung: +${motto.def.rewardSun} ✦ · +${motto.def.rewardWater} 💧 · ${esc(deco.ico)} Sonder-Deko „${esc(deco.name)}“
      </div>
    `;
    head.appendChild(meta);
    card.appendChild(head);

    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.marginTop = '8px';
    bar.innerHTML = `<i style="width:${pct}%"></i>`;
    card.appendChild(bar);

    if (readyToClaim) {
      const claimBtn = document.createElement('button');
      claimBtn.type = 'button';
      claimBtn.className = 'btn';
      claimBtn.style.width = '100%';
      claimBtn.style.minHeight = '38px';
      claimBtn.style.marginTop = '8px';
      claimBtn.textContent = `🎁 Wochen-Belohnung & „${deco.name}“ abholen!`;
      claimBtn.addEventListener('click', () => {
        const res = claimWeeklyMotto(st);
        if (res) {
          showToast(`📅 Wochen-Motto geschafft! „${res.decoName}“ wartet kostenlos im Deko-Lager (🪑 Deko)!`);
          renderPickers();
          renderJournal();
          renderKitchenAndBasket();
          cb.onHudUpdate();
        }
      });
      card.appendChild(claimBtn);
    }

    host.appendChild(card);
  };

  const renderKitchenAndBasket = () => {
    st.farm32.activeOrders = ensureActiveOrdersForState(st);
    updateSummaryBadges();

    container.querySelectorAll<HTMLButtonElement>('[data-ktab]').forEach(b => {
      const active = b.dataset.ktab === activeKitchenTab;
      b.classList.toggle('on', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const body = container.querySelector<HTMLElement>('#gKitchenBody');
    if (!body) return;
    body.innerHTML = '';

    const needed = getNeededCrops(st.farm32.activeOrders, st.farm32.basket, st);
    const curSeasonMeta = SEASON_META[st.farm32.season];

    if (activeKitchenTab === 'orders') {
      const intro = document.createElement('p');
      intro.className = 'small';
      intro.style.marginBottom = '10px';
      intro.textContent = `Lieferungen schenken Herzen bei Frau Kaya, Lea & Opa Karl und bauen dein Kita-Haus aus! (${curSeasonMeta.ico} Saison-Pflanzen geben +20 % Bonus)`;
      body.appendChild(intro);

      // Seasonal Kita-Fest Highlight Card!
      const activeFest = getActiveFestival(st);
      if (activeFest) {
        const festReady = canFulfillFestival(st, activeFest);
        const trophy = FESTIVAL_DECOS[activeFest.trophyDeco];
        const fCard = document.createElement('div');
        fCard.className = `festival-card ${festReady ? 'ready' : ''}`;

        const fHead = document.createElement('div');
        fHead.style.display = 'flex';
        fHead.style.gap = '9px';
        fHead.style.alignItems = 'center';
        fHead.style.marginBottom = '6px';
        fHead.appendChild(createFestivalDecoIcon(activeFest.trophyDeco, 38));
        const fMeta = document.createElement('div');
        fMeta.style.flex = '1';
        fMeta.style.minWidth = '0';
        fMeta.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">
            <span class="kicker" style="color:#8a4f11">🎉 Saisonales Kita-Fest</span>
            <span class="order-reward">+${activeFest.rewardSun} ✦ · +${activeFest.rewardWater} 💧 · 🏆</span>
          </div>
          <div class="order-title">${esc(activeFest.ico)} ${esc(activeFest.title)}</div>
          <div class="small" style="font-size:11.5px;color:var(--ink)">Exklusive Belohnung: <b>🏆 ${esc(trophy.name)}</b></div>
        `;
        fHead.appendChild(fMeta);
        fCard.appendChild(fHead);

        const fIng = document.createElement('div');
        fIng.className = 'ing-row';
        activeFest.needs.forEach(n => {
          const crop = CROPS[n.cropId];
          const have = st.farm32.basket[n.cropId] || 0;
          const ok = have >= n.qty;
          const pill = document.createElement('span');
          pill.className = `ing-pill ${ok ? 'ok' : ''}`;
          if (assetsReady) pill.appendChild(createSpriteIcon(`crop_${n.cropId}_4`, 20));
          const lbl = document.createElement('span');
          lbl.textContent = `${crop?.name || n.cropId}: ${Math.min(have, n.qty)}/${n.qty}${ok ? ' ✓' : ''}`;
          pill.appendChild(lbl);
          fIng.appendChild(pill);
        });
        fCard.appendChild(fIng);

        const fFoot = document.createElement('div');
        fFoot.style.marginTop = '9px';
        if (festReady) {
          const fBtn = document.createElement('button');
          fBtn.type = 'button';
          fBtn.className = 'btn';
          fBtn.style.width = '100%';
          fBtn.style.minHeight = '40px';
          fBtn.textContent = `🎉 Kita-Fest feiern & „${trophy.name}“ erhalten!`;
          fBtn.addEventListener('click', () => {
            const res = fulfillKitaFestival(st, activeFest.id);
            if (res) {
              showToast(`🎉 ${res.fest.title} gefeiert! Exklusive Fest-Deko „${res.trophyName}“ liegt in deinem Deko-Lager!`);
              renderMailboxPanel();
              renderJournal();
              renderPickers();
              renderKitchenAndBasket();
              renderUnlockPanel();
              cb.onHudUpdate();
            }
          });
          fFoot.appendChild(fBtn);
        } else {
          const miss = activeFest.needs.find(n => (st.farm32.basket[n.cropId] || 0) < n.qty);
          const missCrop = miss ? CROPS[miss.cropId] : null;
          const fSeedBtn = document.createElement('button');
          fSeedBtn.type = 'button';
          fSeedBtn.className = 'aux';
          fSeedBtn.style.width = '100%';
          fSeedBtn.style.minHeight = '36px';
          fSeedBtn.style.fontSize = '12.5px';
          fSeedBtn.textContent = missCrop ? `🌱 ${missCrop.name} fürs Fest säen` : '🌱 Zutaten anbauen';
          fSeedBtn.addEventListener('click', () => {
            if (engine && miss) {
              engine.selectedSeed = miss.cropId;
              selectTool('seed');
              renderPickers();
              showToast(`🌱 ${missCrop?.name || ''} fürs Kita-Fest ausgewählt!`);
              container.querySelector('#gCanvasStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          });
          fFoot.appendChild(fSeedBtn);
        }
        fCard.appendChild(fFoot);
        body.appendChild(fCard);
      }

      const list = document.createElement('div');
      list.className = 'order-list';

      st.farm32.activeOrders.forEach(oid => {
        const baseOrder = getOrderById(oid);
        if (!baseOrder) return;
        const order = getScaledOrder(st, baseOrder);
        const npc = NPCS[order.npcId];
        const hearts = st.farm32.hearts?.[order.npcId] || 0;
        const payout = computeOrderPayout(st, baseOrder);
        const ready = canFulfillOrder(baseOrder, st.farm32.basket, st);

        const card = document.createElement('div');
        card.className = `order-card ${ready ? 'ready' : ''}`;

        const head = document.createElement('div');
        head.style.display = 'flex';
        head.style.gap = '9px';
        head.style.alignItems = 'center';
        head.style.marginBottom = '6px';

        head.appendChild(createNpcPortrait(npc.id, 38));

        const titleWrap = document.createElement('div');
        titleWrap.style.flex = '1';
        titleWrap.style.minWidth = '0';
        const portionTag = order.effMult > 1 ? ` · <b>×${order.effMult} (${order.kids} Kinder)</b>` : '';
        titleWrap.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">
            <span class="order-group">${esc(npc.name)} · ${esc(order.group)}</span>
            <span class="order-reward">+${payout.totalSun} ✦ · +${payout.rewardWater} 💧</span>
          </div>
          <div class="order-title">${esc(order.ico)} ${esc(order.title)}</div>
          <div class="small" style="font-size:11.5px">
            ${renderHeartsText(hearts)}${portionTag}${payout.seasonBonus ? ` · <b>${curSeasonMeta.ico} +20 % Saison!</b>` : ''}${payout.basketBonus ? ' · <b>🧺 +20 % Korb!</b>' : ''}
          </div>
        `;
        head.appendChild(titleWrap);
        card.appendChild(head);

        const ingRow = document.createElement('div');
        ingRow.className = 'ing-row';
        order.needs.forEach(n => {
          const crop = CROPS[n.cropId];
          const have = st.farm32.basket[n.cropId] || 0;
          const ok = have >= n.qty;
          const pill = document.createElement('span');
          pill.className = `ing-pill ${ok ? 'ok' : ''}`;
          if (assetsReady) pill.appendChild(createSpriteIcon(`crop_${n.cropId}_4`, 20));
          const lbl = document.createElement('span');
          lbl.textContent = `${crop?.name || n.cropId}: ${Math.min(have, n.qty)}/${n.qty}${ok ? ' ✓' : ''}`;
          pill.appendChild(lbl);
          ingRow.appendChild(pill);
        });
        card.appendChild(ingRow);

        const foot = document.createElement('div');
        foot.style.marginTop = '9px';
        if (ready) {
          const deliverBtn = document.createElement('button');
          deliverBtn.type = 'button';
          deliverBtn.className = 'btn';
          deliverBtn.style.width = '100%';
          deliverBtn.style.minHeight = '40px';
          deliverBtn.textContent = `🍳 Zubereiten & liefern (+${payout.totalSun} ✦ · +${payout.rewardWater} 💧)`;
          deliverBtn.addEventListener('click', () => {
            const done = fulfillKitaOrder(st, order.id);
            if (done) {
              lastDeliveryDialog = done;
              showToast(`🎉 „${done.order.title}“ an ${NPCS[done.order.npcId].name} geliefert! +${done.totalSun} ✦ & +${done.rewardWater} 💧`);
              renderNpcDialog();
              renderMailboxPanel();
              renderJournal();
              renderPickers();
              renderKitchenAndBasket();
              renderUnlockPanel();
              cb.onHudUpdate();
              container.querySelector('#gNpcDialog')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          });
          foot.appendChild(deliverBtn);
        } else {
          const missId = firstMissingCrop(baseOrder, st.farm32.basket, st);
          const missCrop = missId ? CROPS[missId] : null;
          const plantBtn = document.createElement('button');
          plantBtn.type = 'button';
          plantBtn.className = 'aux';
          plantBtn.style.width = '100%';
          plantBtn.style.minHeight = '38px';
          plantBtn.style.fontSize = '13px';
          plantBtn.textContent = missCrop ? `🌱 ${missCrop.name} zum Säen auswählen` : '🌱 Fehlendes anpflanzen';
          plantBtn.addEventListener('click', () => {
            if (engine && missId) {
              engine.selectedSeed = missId;
              selectTool('seed');
              renderPickers();
              showToast(`🌱 ${missCrop?.name || ''} ausgewählt! Tippe auf ein umgegrabenes Beet zum Säen.`);
              container.querySelector('#gCanvasStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          });
          foot.appendChild(plantBtn);
        }
        card.appendChild(foot);
        list.appendChild(card);
      });

      body.appendChild(list);
    } else if (activeKitchenTab === 'recipes') {
      // Tab 2: Kita-Rezeptbuch (10 kombinierte Rezepte – wachsen dynamisch mit der Kita-Gruppe!)
      const grp = getKitaGroupScale(st);
      const discovered = st.farm32.recipesCooked || [];
      const sum = document.createElement('div');
      sum.className = 'row';
      sum.style.marginBottom = '8px';
      sum.innerHTML = `
        <span class="small" style="margin:0">${grp.icon} Portionen automatisch angepasst für <b>${grp.kids} Kinder</b> (×${grp.mult})!</span>
        <span class="badge warm">🍲 ${discovered.length} / ${KITA_RECIPES.length} entdeckt</span>
      `;
      body.appendChild(sum);

      const prog = document.createElement('div');
      prog.className = 'bar';
      prog.style.marginBottom = '10px';
      prog.innerHTML = `<i style="width:${Math.round((discovered.length / KITA_RECIPES.length) * 100)}%"></i>`;
      body.appendChild(prog);

      const rList = document.createElement('div');
      rList.className = 'order-list';

      KITA_RECIPES.forEach(baseRec => {
        const rec = getScaledRecipe(st, baseRec);
        const isDone = discovered.includes(rec.id);
        const ready = canCookRecipe(baseRec, st.farm32.basket, st);
        const card = document.createElement('div');
        card.className = `order-card ${ready ? 'ready' : ''}`;
        const multBadge = rec.effMult > 1 ? ` <span class="badge soft" style="font-size:10.5px;padding:1px 6px">×${rec.effMult}</span>` : '';
        card.innerHTML = `
          <div class="row" style="margin-bottom:4px">
            <b style="font-size:14.5px">${esc(rec.ico)} ${esc(rec.name)}${multBadge}</b>
            <span class="order-reward">+${rec.rewardSun}${!isDone ? '+10' : ''} ✦ · +${rec.rewardWater} 💧</span>
          </div>
          <div class="small" style="font-size:12px;margin-bottom:6px">
            ${esc(rec.desc)} ${isDone ? '<b style="color:var(--primary)">· ✓ Im Rezeptbuch!</b>' : '<b>· ✨ Neu (+10 ✦ Entdecker-Bonus)</b>'}
          </div>
        `;

        const ingRow = document.createElement('div');
        ingRow.className = 'ing-row';
        rec.ingredients.forEach(ing => {
          const crop = CROPS[ing.cropId];
          const have = st.farm32.basket[ing.cropId] || 0;
          const ok = have >= ing.qty;
          const pill = document.createElement('span');
          pill.className = `ing-pill ${ok ? 'ok' : ''}`;
          if (assetsReady) pill.appendChild(createSpriteIcon(`crop_${ing.cropId}_4`, 20));
          const lbl = document.createElement('span');
          lbl.textContent = `${crop?.name || ing.cropId}: ${Math.min(have, ing.qty)}/${ing.qty}${ok ? ' ✓' : ''}`;
          pill.appendChild(lbl);
          ingRow.appendChild(pill);
        });
        card.appendChild(ingRow);

        const foot = document.createElement('div');
        foot.style.marginTop = '8px';
        if (ready) {
          const cookBtn = document.createElement('button');
          cookBtn.type = 'button';
          cookBtn.className = 'btn';
          cookBtn.style.width = '100%';
          cookBtn.style.minHeight = '38px';
          cookBtn.textContent = `🍲 Für ${rec.kids} Kinder kochen (+${rec.rewardSun + (!isDone ? 10 : 0)} ✦ · +${rec.rewardWater} 💧)`;
          cookBtn.addEventListener('click', () => {
            const res = cookKitaRecipe(st, rec.id);
            if (res) {
              bumpWeeklyMotto(st, 'recipe', 1);
              saveState(st);
              showToast(res.firstDiscovery
                ? `📖 Neues Rezept „${res.recipe.name}“ entdeckt! +${res.totalSun} ✦ & +${res.water} 💧`
                : `🍲 „${res.recipe.name}“ für ${res.recipe.kids} Kinder gekocht! +${res.totalSun} ✦ & +${res.water} 💧`);
              renderJournal();
              renderKitchenAndBasket();
              cb.onHudUpdate();
            }
          });
          foot.appendChild(cookBtn);
        } else {
          const miss = rec.ingredients.find(ing => (st.farm32.basket[ing.cropId] || 0) < ing.qty);
          const missCrop = miss ? CROPS[miss.cropId] : null;
          const seedBtn = document.createElement('button');
          seedBtn.type = 'button';
          seedBtn.className = 'aux';
          seedBtn.style.width = '100%';
          seedBtn.style.minHeight = '34px';
          seedBtn.style.fontSize = '12.5px';
          seedBtn.textContent = missCrop ? `🌱 ${missCrop.name} fürs Rezept säen` : '🌱 Zutaten ernten';
          seedBtn.addEventListener('click', () => {
            if (engine && miss) {
              engine.selectedSeed = miss.cropId;
              selectTool('seed');
              renderPickers();
              showToast(`🌱 ${missCrop?.name || ''} fürs Rezeptbuch ausgewählt!`);
              container.querySelector('#gCanvasStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          });
          foot.appendChild(seedBtn);
        }
        card.appendChild(foot);
        rList.appendChild(card);
      });

      body.appendChild(rList);
    } else if (activeKitchenTab === 'basket') {
      // Tab 2: Mein Ernte-Korb + Deko-Lager
      const totalItems = totalBasketItems(st.farm32.basket);
      const ownedTypes = Object.values(CROPS).filter(c => (st.farm32.basket[c.id] || 0) > 0).length;

      const sumBar = document.createElement('div');
      sumBar.className = 'links';
      sumBar.style.margin = '0 0 10px';
      sumBar.innerHTML = `
        <span class="badge">🧺 ${totalItems === 1 ? '1 Ernte im Korb' : `${totalItems} Ernten im Korb`}</span>
        <span class="badge soft">${ownedTypes} / ${Object.keys(CROPS).length} Sorten vorrätig</span>
      `;
      body.appendChild(sumBar);

      const grid = document.createElement('div');
      grid.className = 'basket-grid';

      Object.values(CROPS).forEach(c => {
        const qty = st.farm32.basket[c.id] || 0;
        const unlocked = isCropUnlocked(st, c.id);
        const isNeeded = unlocked && needed.has(c.id);
        const isFav = c.favSeason === st.farm32.season;

        const item = document.createElement('div');
        item.className = `basket-item ${qty > 0 ? 'has' : 'empty'} ${isNeeded ? 'kita-need' : ''}`;

        const top = document.createElement('div');
        top.className = 'basket-item-top';
        if (assetsReady) top.appendChild(createSpriteIcon(`crop_${c.id}_4`, 24));
        const meta = document.createElement('div');
        meta.style.flex = '1';
        meta.style.minWidth = '0';
        const subText = !unlocked
          ? `🔒 Ab ${c.needLP} LP`
          : isNeeded
            ? '📌 Kita sucht'
            : isFav
              ? `${SEASON_META[c.favSeason].ico} +20 % Saison`
              : `Wert ${c.sell} ✦`;
        meta.innerHTML = `
          <div class="basket-name">${esc(c.name)}</div>
          <div class="small" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${subText}</div>
        `;
        top.appendChild(meta);
        const qtyPill = document.createElement('span');
        qtyPill.className = `qty-pill ${qty > 0 ? 'has' : ''}`;
        qtyPill.textContent = `×${qty}`;
        top.appendChild(qtyPill);
        item.appendChild(top);

        if (qty > 0) {
          const sellBtn = document.createElement('button');
          sellBtn.type = 'button';
          sellBtn.className = 'aux';
          sellBtn.style.width = '100%';
          sellBtn.style.minHeight = '32px';
          sellBtn.style.padding = '4px 6px';
          sellBtn.style.fontSize = '11.5px';
          sellBtn.style.marginTop = '7px';
          sellBtn.textContent = `Verkaufen (+${c.sell} ✦)`;
          sellBtn.addEventListener('click', () => {
            const res = sellCropFromBasket(st, c.id);
            if (res.sold) {
              showToast(`✦ 1× ${res.name} verkauft (+${res.earned} ✦). Tipp: Kita-Wünsche lohnen sich noch mehr!`);
              renderPickers();
              renderKitchenAndBasket();
              renderUnlockPanel();
              cb.onHudUpdate();
            }
          });
          item.appendChild(sellBtn);
        } else if (unlocked) {
          const seedBtn = document.createElement('button');
          seedBtn.type = 'button';
          seedBtn.className = 'ghost';
          seedBtn.style.width = '100%';
          seedBtn.style.minHeight = '30px';
          seedBtn.style.padding = '3px 6px';
          seedBtn.style.fontSize = '11.5px';
          seedBtn.style.marginTop = '6px';
          seedBtn.textContent = `🌱 Säen (${c.cost} ✦)`;
          seedBtn.addEventListener('click', () => {
            if (engine) {
              engine.selectedSeed = c.id;
              selectTool('seed');
              renderPickers();
              showToast(`🌱 ${c.name} ausgewählt! Tippe auf ein umgegrabenes Beet.`);
              container.querySelector('#gCanvasStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          });
          item.appendChild(seedBtn);
        } else {
          const lockLbl = document.createElement('div');
          lockLbl.className = 'small';
          lockLbl.style.fontSize = '11px';
          lockLbl.style.marginTop = '7px';
          lockLbl.style.textAlign = 'center';
          lockLbl.textContent = `Lernpfad: ${totalLP(st)}/${c.needLP} LP`;
          item.appendChild(lockLbl);
        }

        grid.appendChild(item);
      });

      body.appendChild(grid);

      // Deko-Lager (abgebaute & umstellbare Deko-Gegenstände + exklusive Fest-Deko!)
      const decoInv = st.farm32.decoInventory || {};
      const storedDecoEntries = Object.entries(decoInv).filter(
        ([id, cnt]) => (Boolean(DECOS[id]) || isFestivalDeco(id)) && cnt > 0
      );
      const placedDecoCount = Object.keys(st.farm32.decos || {}).length;
      const storedDecoCount = totalDecoInventory(decoInv);

      const decoSection = document.createElement('div');
      decoSection.style.marginTop = '14px';
      decoSection.style.paddingTop = '12px';
      decoSection.style.borderTop = '1px dashed var(--border)';
      decoSection.innerHTML = `
        <div class="row" style="margin-bottom:8px">
          <b style="font-size:14.5px">🪑 Mein Deko-Lager</b>
          <span class="badge soft">${placedDecoCount} im Garten · ${storedDecoCount} im Lager</span>
        </div>
      `;

      if (storedDecoEntries.length === 0) {
        const hint = document.createElement('p');
        hint.className = 'small';
        hint.style.margin = '0';
        hint.textContent = 'Tipp: Wähle oben „🪑 Deko“ und tippe eine Deko im Garten an, um sie hier einzulagern oder kostenlos auf ein anderes Wiesenfeld umzustellen (Pflanzbeete bleiben frei für Saatgut).';
        decoSection.appendChild(hint);
      } else {
        const dGrid = document.createElement('div');
        dGrid.className = 'basket-grid';
        storedDecoEntries.forEach(([id, qty]) => {
          const isFest = isFestivalDeco(id);
          const isMotto = isMottoDeco(id);
          const d = DECOS[id];
          const fd = isFest ? FESTIVAL_DECOS[id] : null;
          const md = isMotto ? MOTTO_DECOS[id] : null;
          if (!d && !fd && !md) return;
          const name = d ? d.name : (fd ? fd.name : md!.name);

          const card = document.createElement('div');
          card.className = `basket-item has ${isFest || isMotto ? 'kita-need' : ''}`;

          const top = document.createElement('div');
          top.className = 'basket-item-top';
          if (isFest) {
            top.appendChild(createFestivalDecoIcon(id, 24));
          } else if (isMotto) {
            top.appendChild(createMottoDecoIcon(id, 24));
          } else if (assetsReady) {
            top.appendChild(createSpriteIcon(`deco_${id}`, 24));
          }
          const meta = document.createElement('div');
          meta.style.flex = '1';
          meta.style.minWidth = '0';
          meta.innerHTML = `
            <div class="basket-name">${esc(name)}</div>
            <div class="small" style="font-size:11px">${isFest ? '🏆 Fest-Deko' : (isMotto ? '📅 Motto-Deko' : 'Kostenlos umstellen')}</div>
          `;
          top.appendChild(meta);
          const qp = document.createElement('span');
          qp.className = 'qty-pill has';
          qp.textContent = `×${qty}`;
          top.appendChild(qp);
          card.appendChild(top);

          const btns = document.createElement('div');
          btns.style.display = 'grid';
          btns.style.gap = '5px';
          btns.style.marginTop = '7px';

          const placeBtn = document.createElement('button');
          placeBtn.type = 'button';
          placeBtn.className = 'btn';
          placeBtn.style.width = '100%';
          placeBtn.style.minHeight = '32px';
          placeBtn.style.padding = '4px 6px';
          placeBtn.style.fontSize = '11.5px';
          placeBtn.textContent = '📍 Auf Wiese stellen';
          placeBtn.addEventListener('click', () => {
            if (engine) {
              engine.selectedDeco = id;
              selectTool('deco');
              renderPickers();
              showToast(`🪑 ${name} ausgewählt (kostenlos)! Tippe auf ein markiertes Wiesenfeld.`);
              container.querySelector('#gCanvasStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          });
          btns.appendChild(placeBtn);

          if (d) {
            const sellBtn = document.createElement('button');
            sellBtn.type = 'button';
            sellBtn.className = 'aux';
            sellBtn.style.width = '100%';
            sellBtn.style.minHeight = '30px';
            sellBtn.style.padding = '3px 6px';
            sellBtn.style.fontSize = '11px';
            sellBtn.textContent = `Verkaufen (+${d.cost} ✦)`;
            sellBtn.addEventListener('click', () => {
              const res = sellDecoFromInventory(st, d.id);
              if (res.sold) {
                showToast(`✦ ${res.name} verkauft (+${res.earned} ✦ · 100 % erstattet!).`);
                renderPickers();
                renderKitchenAndBasket();
                renderUnlockPanel();
                cb.onHudUpdate();
              }
            });
            btns.appendChild(sellBtn);
          }

          card.appendChild(btns);
          dGrid.appendChild(card);
        });
        decoSection.appendChild(dGrid);
      }

      body.appendChild(decoSection);
    } else {
      // Tab 3: Team (NPCs + Herzen), Look/Vitrine-Shortcut, Werkstatt-Upgrades & Tagesbilanz!
      const quickBar = document.createElement('div');
      quickBar.className = 'links';
      quickBar.style.marginTop = '0';
      quickBar.style.marginBottom = '12px';
      quickBar.innerHTML = `
        <button type="button" class="aux" id="teamOpenLookBtn" style="flex:1;min-height:38px;font-size:13px">👗 Mein Look &amp; Tier</button>
        <button type="button" class="aux" id="teamOpenVitrineBtn" style="flex:1;min-height:38px;font-size:13px">🏆 Orden-Vitrine</button>
      `;
      quickBar.querySelector('#teamOpenLookBtn')?.addEventListener('click', () => cb.onOpenProfile('look'));
      quickBar.querySelector('#teamOpenVitrineBtn')?.addEventListener('click', () => cb.onOpenProfile('vitrine'));
      body.appendChild(quickBar);

      const sec1 = document.createElement('div');
      sec1.innerHTML = `<b style="font-size:14.5px;display:block;margin-bottom:8px">💛 Unser Kita-Team (Brief-Geschenke ab 3 &amp; 5 ❤️)</b>`;
      const npcList = document.createElement('div');
      npcList.style.display = 'grid';
      npcList.style.gap = '8px';

      (['kaya', 'lea', 'karl'] as NpcId[]).forEach(id => {
        const npc = NPCS[id];
        const hearts = st.farm32.hearts?.[id] || 0;
        const row = document.createElement('div');
        row.className = 'npc-row-card';
        row.appendChild(createNpcPortrait(id, 40));
        const info = document.createElement('div');
        info.style.flex = '1';
        info.style.minWidth = '0';
        info.innerHTML = `
          <div class="row" style="gap:4px">
            <b style="font-size:13.5px">${esc(npc.name)}</b>
            <span style="font-size:12px">${renderHeartsText(hearts)}</span>
          </div>
          <div class="small" style="font-size:11.5px">${esc(npc.role)} · Mag: ${esc(npc.likes)}</div>
        `;
        row.appendChild(info);
        npcList.appendChild(row);
      });
      sec1.appendChild(npcList);
      body.appendChild(sec1);

      // Werkstatt-Upgrades
      const sec2 = document.createElement('div');
      sec2.style.marginTop = '14px';
      sec2.style.paddingTop = '12px';
      sec2.style.borderTop = '1px dashed var(--border)';
      sec2.innerHTML = `<b style="font-size:14.5px;display:block;margin-bottom:8px">⚒️ Opa Karls Garten-Werkstatt</b>`;
      const upList = document.createElement('div');
      upList.style.display = 'grid';
      upList.style.gap = '8px';

      UPGRADES.forEach(up => {
        const owned = st.farm32.upgrades?.includes(up.id);
        const canBuy = !owned && st.sun >= up.cost;
        const card = document.createElement('div');
        card.className = `order-card ${owned ? 'ready' : ''}`;
        card.innerHTML = `
          <div class="row" style="margin-bottom:3px">
            <b style="font-size:14px">${esc(up.ico)} ${esc(up.name)}</b>
            <span class="badge ${owned ? '' : 'warm'}">${owned ? '✓ Aktiv' : `${up.cost} ✦`}</span>
          </div>
          <div class="small" style="font-size:12.5px">${esc(up.desc)}</div>
        `;
        if (!owned) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn';
          btn.disabled = !canBuy;
          btn.style.width = '100%';
          btn.style.minHeight = '36px';
          btn.style.fontSize = '12.5px';
          btn.style.marginTop = '8px';
          btn.textContent = canBuy ? `⚒️ Jetzt freischalten (${up.cost} ✦)` : `🔒 Noch ${up.cost - st.sun} ✦ sparen`;
          btn.addEventListener('click', () => {
            const res = buyGardenUpgrade(st, up.id);
            showToast(res.msg);
            if (res.ok) {
              renderJournal();
              renderKitchenAndBasket();
              renderUnlockPanel();
              cb.onHudUpdate();
            }
          });
          card.appendChild(btn);
        }
        upList.appendChild(card);
      });
      sec2.appendChild(upList);
      body.appendChild(sec2);

      // Große Langzeit-Bauwerke: Seerosen-Gartenteich & Holz-Gewächshaus!
      const secLand = document.createElement('div');
      secLand.style.marginTop = '14px';
      secLand.style.paddingTop = '12px';
      secLand.style.borderTop = '1px dashed var(--border)';
      secLand.innerHTML = `
        <div class="row" style="margin-bottom:8px">
          <b style="font-size:14.5px">🏡 Große Garten-Bauwerke (Langzeitziele)</b>
          <span class="badge soft">${(st.farm32.landmarks || []).length} / ${LANDMARKS.length} gebaut</span>
        </div>
      `;
      const lList = document.createElement('div');
      lList.style.display = 'grid';
      lList.style.gap = '8px';

      LANDMARKS.forEach(lm => {
        const built = hasLandmark(st, lm.id);
        const unlocked = isLandmarkUnlocked(st, lm);
        const canBuild = !built && unlocked && st.sun >= lm.costSun;
        const card = document.createElement('div');
        card.className = `order-card ${built ? 'ready' : ''}`;
        card.innerHTML = `
          <div class="row" style="margin-bottom:3px">
            <b style="font-size:14px">${esc(lm.ico)} ${esc(lm.name)}</b>
            <span class="badge ${built ? '' : (unlocked ? 'warm' : 'soft')}">${built ? '✓ Erbaut' : `${lm.costSun} ✦`}</span>
          </div>
          <div class="small" style="font-size:12px;color:var(--primary);font-weight:700;margin-bottom:3px">✨ ${esc(lm.perkShort)}</div>
          <div class="small" style="font-size:12px">${esc(lm.desc)}</div>
        `;
        if (!built) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn';
          btn.disabled = !canBuild;
          btn.style.width = '100%';
          btn.style.minHeight = '36px';
          btn.style.fontSize = '12.5px';
          btn.style.marginTop = '8px';
          if (!unlocked) {
            btn.textContent = `🔒 Ab ${lm.needLP} LP oder ${lm.altOrders} Kita-Lieferungen`;
          } else if (st.sun < lm.costSun) {
            btn.textContent = `🔒 Noch ${lm.costSun - st.sun} ✦ sparen (${lm.costSun} ✦)`;
          } else {
            btn.textContent = `${lm.ico} ${lm.id === 'pond' ? 'Teich bepflanzen' : 'Jetzt im Garten bauen'} (${lm.costSun} ✦)`;
          }
          btn.addEventListener('click', () => {
            const res = buyLandmark(st, lm.id);
            showToast(res.msg);
            if (res.ok) {
              renderJournal();
              renderPickers();
              renderKitchenAndBasket();
              cb.onHudUpdate();
              container.querySelector('#gCanvasStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          });
          card.appendChild(btn);
        }
        lList.appendChild(card);
      });
      secLand.appendChild(lList);
      body.appendChild(secLand);

      // Garten-Besucher (Wildtiere-Entdeckerbuch!)
      const spotted = st.farm32.spottedWildlife || [];
      const sec3 = document.createElement('div');
      sec3.style.marginTop = '14px';
      sec3.style.paddingTop = '12px';
      sec3.style.borderTop = '1px dashed var(--border)';
      sec3.innerHTML = `
        <div class="row" style="margin-bottom:8px">
          <b style="font-size:14.5px">🦌 Garten-Besucher</b>
          <span class="badge soft">${spotted.length} / ${WILDLIFE_IDS.length} entdeckt</span>
        </div>
        <div class="small" style="margin-bottom:8px">Manchmal schauen wilde Tiere im Kita-Garten vorbei – tippe sie sanft an!</div>
      `;
      const wGrid = document.createElement('div');
      wGrid.className = 'basket-grid';
      WILDLIFE_IDS.forEach(wid => {
        const def = WILDLIFE[wid];
        const found = spotted.includes(wid);
        const card = document.createElement('div');
        card.className = `basket-item ${found ? 'has' : 'empty'}`;
        const top = document.createElement('div');
        top.className = 'basket-item-top';
        top.appendChild(createWildlifeIcon(wid, 28, found));
        const meta = document.createElement('div');
        meta.style.flex = '1';
        meta.style.minWidth = '0';
        meta.innerHTML = `
          <div class="basket-name">${found ? esc(def.name) : '???'}</div>
          <div class="small" style="font-size:11px">${found ? `${def.ico} Besucht ✓` : 'Noch scheu…'}</div>
        `;
        top.appendChild(meta);
        card.appendChild(top);
        wGrid.appendChild(card);
      });
      sec3.appendChild(wGrid);
      body.appendChild(sec3);

      // Tagesbilanz & Wetterblick
      ensureTodayStats(st);
      const ts = st.farm32.todayStats;
      const recap = document.createElement('div');
      recap.className = 'day-recap';
      recap.style.marginTop = '14px';
      recap.innerHTML = `
        <div style="font-weight:800;font-size:14px;margin-bottom:4px">🌙 Heutige Kita-Tagesbilanz</div>
        <div class="small" style="color:var(--ink)">
          🧮 <b>${ts.tasks}</b> Aufgaben · 🧺 <b>${ts.harvests}</b> Ernten · 🍳 <b>${ts.orders}</b> Kita-Wünsche · ✦ <b>+${ts.sunEarned}</b> verdient
        </div>
        <div class="small" style="margin-top:5px;color:var(--primary);font-weight:750">
          ${esc(tomorrowForecastText(st.farm32.tomorrowWeather))}
        </div>
      `;
      body.appendChild(recap);
    }
  };

  renderJournal();
  renderKitchenAndBasket();
  renderNpcDialog();
  renderMailboxPanel();

  const canvas = container.querySelector<HTMLCanvasElement>('#gardenCanvas32');
  ensureGardenAssets().then(() => {
    if (destroyed || !canvas) return;
    assetsReady = true;
    engine = new GardenEngine(canvas, st, {
      onToast: showToast,
      onStateChange: () => {
        renderJournal();
        renderPickers();
        renderKitchenAndBasket();
        renderUnlockPanel();
        renderMailboxPanel();
        cb.onHudUpdate();
      },
      onMeet:cb.onMeet,onPlotTap:cb.onPlotTap,onVisitGift:cb.onVisitGift,
      onOpenMath: cb.onOpenMath,
      onOpenMailbox: () => {
        mailboxOpen = true;
        renderMailboxPanel();
        updateSummaryBadges();
        showToast('📬 Briefkasten geöffnet – schau nach Geschenken und Opa Karls Wetterblick!');
        container.querySelector('#gMailboxPanel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      },
      onSelectLockedZone: zone => {
        selectedLockedZone = zone;
        renderUnlockPanel();
      },
      onModeChange: (mode: GardenSceneMode) => {
        const outDock = container.querySelector<HTMLElement>('#gOutdoorDock');
        const inDock = container.querySelector<HTMLElement>('#gIndoorDock');
        const seedBar = container.querySelector<HTMLElement>('#gSeedBar');
        const decoBar = container.querySelector<HTMLElement>('#gDecoBar');
        const zoomBtn = container.querySelector<HTMLButtonElement>('#gZoomBtn');
        const petBtn = container.querySelector<HTMLButtonElement>('#gPetBtn');
        const isIn = mode === 'indoor';
        if (outDock) outDock.style.display = isIn ? 'none' : '';
        if (inDock) inDock.style.display = isIn ? '' : 'none';
        if (isIn) {
          if (seedBar) seedBar.style.display = 'none';
          if (decoBar) decoBar.style.display = 'none';
        } else {
          selectTool(engine?.tool || 'hoe');
        }
        if (zoomBtn) {
          zoomBtn.textContent = isIn ? '🌿 Raus' : (engine?.zoom ? '🗺️ Karte' : '🔍 Nah');
        }
        if (petBtn) {
          petBtn.textContent = isIn ? '🐾 Kuscheln' : '🐾 Tiere';
        }
      },
      onOpenKitchen: () => {
        activeKitchenTab = 'orders';
        renderKitchenAndBasket();
        container.querySelector('#gKitchenCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
      onOpenProfile: sub => cb.onOpenProfile(sub),
      onIndoorPetNook: () => {
        renderJournal();
        updateSummaryBadges();
      }
    });
    renderPickers();
    renderKitchenAndBasket();
    cb.onBind(engine);engine.start();
    showToast(
      engine.mode === 'indoor'
        ? '🏡 Willkommen zurück im Kita-Haus! Tippe auf die Tür 🚪 oder 🌿 Raus für den Garten.'
        : st.farm32.weather === 'rain'
          ? '🌧️ Regen-Glück heute! Alle umgegrabenen Beete sind automatisch gratis gegossen!'
          : 'Tippe auf eine Figur, um zu ihr zu laufen. Frau Kaya wartet am Beet.'
    );
  });

  container.querySelectorAll<HTMLButtonElement>('[data-gtool]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectTool(btn.dataset.gtool as GardenTool);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ispot]').forEach(btn => {
    btn.addEventListener('click', () => {
      const spot = btn.dataset.ispot as IndoorSpotId;
      if (spot === 'exit') {
        engine?.exitIndoor();
      } else {
        engine?.triggerIndoorSpot(spot);
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ktab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeKitchenTab = (btn.dataset.ktab as 'orders' | 'recipes' | 'basket' | 'team') || 'orders';
      renderKitchenAndBasket();
    });
  });

  container.querySelector('#gMailBtn')?.addEventListener('click', () => {
    mailboxOpen = !mailboxOpen;
    if (mailboxOpen) playSfx('mail');
    renderMailboxPanel();
    updateSummaryBadges();
  });

  container.querySelector('#gMusicBtn')?.addEventListener('click', e => {
    st.farm32.music = !st.farm32.music;
    saveState(st);
    const btn = e.currentTarget as HTMLButtonElement;
    btn.textContent = st.farm32.music ? '🎵 Musik' : '🔇 Musik';
    if (st.farm32.music) {
      if (!st.sound) {
        showToast('🔇 Ton ist im Profil ausgeschaltet – aktiviere dort zuerst die Garten-Töne.');
      } else {
        startGardenMusic();
        showToast('🎵 Sanfte Garten-Melodie gestartet.');
      }
    } else {
      stopGardenMusic();
      showToast('🔇 Garten-Melodie pausiert.');
    }
  });

  container.querySelector('#gKitchenJumpBtn')?.addEventListener('click', () => {
    const ready = countReadyOrders(st.farm32.activeOrders, st.farm32.basket, st);
    activeKitchenTab = ready > 0 ? 'orders' : 'basket';
    renderKitchenAndBasket();
    container.querySelector('#gKitchenCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  container.querySelector('#gZoomBtn')?.addEventListener('click', e => {
    if (!engine) return;
    if (engine.mode === 'indoor') {
      engine.exitIndoor();
      return;
    }
    engine.setZoom(!engine.zoom);
    (e.currentTarget as HTMLButtonElement).textContent = engine.zoom ? '🗺️ Karte' : '🔍 Nah';
    showToast(engine.zoom
      ? '🔍 Nah-Ansicht aktiv – tippe Beete direkt an oder wische zum Umschauen!'
      : '🗺️ Garten-Übersicht – alle 3 Beet-Zonen, Haus und Teich auf einen Blick.');
  });
  container.querySelector('#gDayNightBtn')?.addEventListener('click', e => {
    st.farm32.evening = !st.farm32.evening;
    saveState(st);
    (e.target as HTMLButtonElement).textContent = st.farm32.evening ? '🌙 Abend' : '☀️ Tag';
  });
  container.querySelector('#gSeasonSel')?.addEventListener('change', e => {
    st.farm32.season = (e.target as HTMLSelectElement).value as SeasonId;
    saveState(st);
    const sbTitle = container.querySelector<HTMLElement>('#gSeedBar .row span');
    if (sbTitle) sbTitle.textContent = `🌱 Saatgut (📌 Kita · ${SEASON_META[st.farm32.season].ico} +20%):`;
    renderPickers();
    renderKitchenAndBasket();
  });
  container.querySelector('#gMathBtn')?.addEventListener('click', cb.onOpenMath);
  container.querySelector('#gPetBtn')?.addEventListener('click', () => {
    if (engine?.mode === 'indoor') {
      engine.triggerIndoorSpot('pet_nook');
    } else {
      engine?.visitAnimal();
    }
  });

  return () => {
    destroyed = true;
    stopGardenMusic();
    engine?.destroy();
    engine = null;
  };
}