import type { LandmarkId, SaveState } from '../types';
import { playSfx } from '../core/audio';
import { hapticSuccess } from '../core/native';
import { isoWeekKey, logMilestone, saveState, totalLP } from '../core/state';

/* =========================================================
   1. LANGZEIT-BAUWERKE: GARTENTEICH & HOLZ-GEWÄCHSHAUS
   ========================================================= */
export interface LandmarkDef {
  id: LandmarkId;
  ico: string;
  name: string;
  costSun: number;
  needLP: number;
  altOrders: number;
  perkShort: string;
  desc: string;
  // Occupied grass tiles (protected from regular decos when built)
  tiles: Array<[number, number]>;
}

export const LANDMARKS: LandmarkDef[] = [
  {
    id: 'pond',
    ico: '🌊',
    name: 'Seerosen-Gartenteich',
    costSun: 160,
    needLP: 55,
    altOrders: 5,
    perkShort: '+1 💧 gratis an jedem neuen Gartentag',
    desc: 'Ein ruhiger Steinteich mit rosa Seerose & Libelle auf der Südost-Wiese – schenkt dir an jedem neuen Gartentag automatisch +1 Gießwasser!',
    tiles: [[10, 10], [11, 10], [12, 10], [10, 11], [11, 11], [12, 11]]
  },
  {
    id: 'greenhouse',
    ico: '🏡',
    name: 'Holz-Gewächshaus',
    costSun: 240,
    needLP: 95,
    altOrders: 10,
    perkShort: 'Alle Pflanzen haben immer +20 % Saison-Bonus',
    desc: 'Dein sonniges Glas-Gewächshaus neben dem Kita-Haus: Dank ganzjähriger Wärme bringen ab sofort alle Ernten in jeder Jahreszeit den +20 %-Saison-Bonus!',
    tiles: [[10, 2], [11, 2], [12, 2], [10, 3], [11, 3], [12, 3]]
  }
];

export function hasLandmark(st: SaveState, id: LandmarkId): boolean {
  return Array.isArray(st.farm32.landmarks) && st.farm32.landmarks.includes(id);
}

export function isLandmarkUnlocked(st: SaveState, def: LandmarkDef): boolean {
  return totalLP(st) >= def.needLP || (st.farm32.ordersDone || 0) >= def.altOrders;
}

export function buyLandmark(st: SaveState, id: LandmarkId): { ok: boolean; msg: string } {
  const def = LANDMARKS.find(l => l.id === id);
  if (!def) return { ok: false, msg: 'Bauwerk nicht gefunden.' };
  if (hasLandmark(st, id)) return { ok: false, msg: `${def.name} steht bereits in deinem Garten!` };
  if (!isLandmarkUnlocked(st, def)) {
    return { ok: false, msg: `Wird ab ${def.needLP} LP (oder ${def.altOrders} Kita-Lieferungen) freigeschaltet.` };
  }
  if (st.sun < def.costSun) {
    return { ok: false, msg: `Du brauchst ${def.costSun} ✦ (aktuell ${st.sun} ✦).` };
  }

  st.sun -= def.costSun;
  if (!Array.isArray(st.farm32.landmarks)) st.farm32.landmarks = [];
  st.farm32.landmarks.push(id);

  // Safely pack any existing grass decoration sitting on the new landmark footprint into decoInventory
  if (!st.farm32.decoInventory) st.farm32.decoInventory = {};
  for (const [tx, ty] of def.tiles) {
    const k = `${tx},${ty}`;
    if (st.farm32.decos[k]) {
      const movedId = st.farm32.decos[k];
      delete st.farm32.decos[k];
      st.farm32.decoInventory[movedId] = (st.farm32.decoInventory[movedId] || 0) + 1;
    }
  }

  logMilestone(st, def.ico, `Großes Bauwerk errichtet: ${def.name} (${def.perkShort})!`);
  playSfx('win');
  hapticSuccess();
  saveState(st);
  return { ok: true, msg: `${def.ico} ${def.name} wurde feierlich in deinem Kita-Garten erbaut!` };
}

/* =========================================================
   2. RUHIGE WOCHEN-MOTTOS (OHNE DRUCK) + 3 EXKLUSIVE DEKOS
   ========================================================= */
export type MottoDecoId = 'fairy_lights' | 'wood_swing' | 'stone_birdbath';

export interface MottoDecoDef {
  id: MottoDecoId;
  name: string;
  ico: string;
  exclusive: true;
}

export const MOTTO_DECOS: Record<MottoDecoId, MottoDecoDef> = {
  fairy_lights:   { id: 'fairy_lights',   name: 'Lichterkette-Bogen', ico: '✨', exclusive: true },
  wood_swing:     { id: 'wood_swing',     name: 'Holzschaukel',       ico: '🪵', exclusive: true },
  stone_birdbath: { id: 'stone_birdbath', name: 'Stein-Vogelbad',     ico: '🐦', exclusive: true }
};

export function isMottoDeco(id: string): id is MottoDecoId {
  return id in MOTTO_DECOS;
}

export type MottoKind = 'harvest' | 'math' | 'recipe' | 'order' | 'pet';

export interface WeeklyMottoDef {
  id: string;
  ico: string;
  title: string;
  desc: string;
  kind: MottoKind;
  target: number;
  rewardSun: number;
  rewardWater: number;
  rewardDeco: MottoDecoId;
}

export const WEEKLY_MOTTOS: WeeklyMottoDef[] = [
  {
    id: 'm_harvest',
    ico: '🌱',
    title: 'Frische Ernte-Woche',
    desc: 'Ernte in dieser Woche ganz entspannt 5 reife Pflanzen aus deinen Beeten.',
    kind: 'harvest',
    target: 5,
    rewardSun: 35,
    rewardWater: 2,
    rewardDeco: 'fairy_lights'
  },
  {
    id: 'm_math',
    ico: '🧮',
    title: 'Ruhige Rechen-Woche',
    desc: 'Löse über die Woche verteilt 8 Mathe-Aufgaben in deinem eigenen Tempo.',
    kind: 'math',
    target: 8,
    rewardSun: 40,
    rewardWater: 2,
    rewardDeco: 'wood_swing'
  },
  {
    id: 'm_recipe',
    ico: '🍲',
    title: 'Kita-Köchin der Woche',
    desc: 'Koche 2 beliebige Gerichte aus dem neuen Kita-Rezeptbuch.',
    kind: 'recipe',
    target: 2,
    rewardSun: 38,
    rewardWater: 2,
    rewardDeco: 'stone_birdbath'
  },
  {
    id: 'm_order',
    ico: '💛',
    title: 'Kita-Herz-Woche',
    desc: 'Liefere 2 Kita-Wünsche an Frau Kaya, Lea oder Opa Karl.',
    kind: 'order',
    target: 2,
    rewardSun: 38,
    rewardWater: 2,
    rewardDeco: 'fairy_lights'
  },
  {
    id: 'm_pet',
    ico: '🐾',
    title: 'Kuschel- & Tier-Woche',
    desc: 'Streichle dein Gartentier 3× im Garten für eine kleine Pause zwischendurch.',
    kind: 'pet',
    target: 3,
    rewardSun: 32,
    rewardWater: 2,
    rewardDeco: 'wood_swing'
  }
];

function hashWeek(wk: string): number {
  let h = 0;
  for (let i = 0; i < wk.length; i++) h = (h * 31 + wk.charCodeAt(i)) >>> 0;
  return h;
}

export function getActiveWeeklyMotto(st: SaveState): { def: WeeklyMottoDef; count: number; claimed: boolean; week: string } {
  const week = isoWeekKey();
  const def = WEEKLY_MOTTOS[hashWeek(week) % WEEKLY_MOTTOS.length];
  if (!st.farm32.mottoProgress || st.farm32.mottoProgress.week !== week || st.farm32.mottoProgress.mottoId !== def.id) {
    st.farm32.mottoProgress = { week, mottoId: def.id, count: 0, claimed: false };
  }
  return {
    def,
    count: st.farm32.mottoProgress.count,
    claimed: st.farm32.mottoProgress.claimed,
    week
  };
}

export function bumpWeeklyMotto(st: SaveState, kind: MottoKind, amount = 1): boolean {
  const cur = getActiveWeeklyMotto(st);
  if (cur.def.kind !== kind || cur.claimed) return false;
  const prev = st.farm32.mottoProgress!.count;
  st.farm32.mottoProgress!.count = Math.min(cur.def.target, prev + amount);
  return st.farm32.mottoProgress!.count > prev;
}

export function claimWeeklyMotto(st: SaveState): { def: WeeklyMottoDef; decoName: string } | null {
  const cur = getActiveWeeklyMotto(st);
  if (cur.claimed || cur.count < cur.def.target) return null;
  st.farm32.mottoProgress!.claimed = true;
  st.sun += cur.def.rewardSun;
  st.water += cur.def.rewardWater;
  if (!st.farm32.decoInventory) st.farm32.decoInventory = {};
  st.farm32.decoInventory[cur.def.rewardDeco] = (st.farm32.decoInventory[cur.def.rewardDeco] || 0) + 1;
  const deco = MOTTO_DECOS[cur.def.rewardDeco];
  logMilestone(st, '📅', `Wochen-Motto „${cur.def.title}“ geschafft – Sonder-Deko „${deco.name}“ erhalten!`);
  playSfx('win');
  hapticSuccess();
  saveState(st);
  return { def: cur.def, decoName: deco.name };
}

/* =========================================================
   3. HAND-CRAFTED STARDEW PIXEL-ART RENDERERS (NO EXTERNAL PNGs!)
   ========================================================= */

/** Draws the scenic Stone Garden Pond with lily pads, pink lotus & animated dragonfly! */
export function drawGardenPond(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number, evening: boolean): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Outer mossy stone border
  ctx.fillStyle = '#3d332a';
  ctx.beginPath(); ctx.ellipse(44, 30, 41, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9aa39a';
  ctx.beginPath(); ctx.ellipse(44, 29, 39, 22, 0, 0, Math.PI * 2); ctx.fill();

  // Individual cobblestone highlights along rim
  const stones: Array<[number, number, number, number, string]> = [
    [12, 18, 9, 5, '#b8c0b6'], [26, 10, 11, 5, '#c7cfc5'], [46, 8, 12, 5, '#b8c0b6'],
    [66, 12, 10, 5, '#a8b0a6'], [76, 25, 8, 6, '#c2cac0'], [70, 42, 10, 5, '#8c948c'],
    [50, 48, 12, 5, '#9aa39a'], [28, 47, 11, 5, '#8c948c'], [12, 37, 9, 5, '#a8b0a6']
  ];
  stones.forEach(([sx, sy, sw, sh, col]) => {
    ctx.fillStyle = '#535952';
    ctx.beginPath(); ctx.ellipse(sx, sy + 1, sw / 2, sh / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(sx, sy, sw / 2 - 0.8, sh / 2 - 0.6, 0, 0, Math.PI * 2); ctx.fill();
  });

  // Water basin
  ctx.fillStyle = evening ? '#265c7d' : '#3a8eb8';
  ctx.beginPath(); ctx.ellipse(44, 29, 33, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = evening ? '#387da3' : '#58b4de';
  ctx.beginPath(); ctx.ellipse(43, 28, 28, 13, 0, 0, Math.PI * 2); ctx.fill();

  // Animated water shimmer ripples
  const shimmer = Math.sin(tick * 0.08) * 3;
  ctx.fillStyle = 'rgba(220, 248, 255, 0.55)';
  ctx.fillRect(Math.round(28 + shimmer), 21, 11, 2);
  ctx.fillRect(Math.round(52 - shimmer), 33, 9, 2);
  ctx.fillRect(Math.round(38 + shimmer * 0.7), 37, 7, 1.5);

  // Two green lily pads
  ctx.fillStyle = '#2d6b38';
  ctx.beginPath(); ctx.ellipse(27, 30, 8, 5, -0.2, 0.3, Math.PI * 2 - 0.2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(58, 24, 7, 4.5, 0.2, 0.4, Math.PI * 2 - 0.1); ctx.fill();
  ctx.fillStyle = '#52a854';
  ctx.beginPath(); ctx.ellipse(26, 29, 6.5, 3.8, -0.2, 0.3, Math.PI * 2 - 0.2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(57, 23, 5.5, 3.4, 0.2, 0.4, Math.PI * 2 - 0.1); ctx.fill();

  // Blooming pink lotus blossom on left lily pad
  ctx.fillStyle = '#d44c7a';
  ctx.beginPath(); ctx.ellipse(26, 27, 4.5, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff9bb8';
  ctx.beginPath(); ctx.ellipse(26, 26, 3.2, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(25, 25, 2, 2);

  // Little turquoise dragonfly skimming above the pond!
  const dx = Math.round(44 + Math.cos(tick * 0.055) * 18);
  const dy = Math.round(20 + Math.sin(tick * 0.11) * 5);
  ctx.fillStyle = 'rgba(235, 252, 255, 0.85)';
  const wing = tick % 6 < 3 ? 4 : 2;
  ctx.fillRect(dx - wing, dy - 1, wing * 2 + 2, 1.5);
  ctx.fillStyle = '#29b6d4';
  ctx.fillRect(dx, dy - 1, 2, 4);

  ctx.restore();
}

/** Draws the cozy Wooden & Glass Greenhouse cottage with warm seedlings inside! */
export function drawGardenGreenhouse(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number, evening: boolean, winter: boolean): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Soft ground shadow
  ctx.fillStyle = 'rgba(28, 36, 18, 0.24)';
  ctx.beginPath(); ctx.ellipse(42, 68, 38, 7, 0, 0, Math.PI * 2); ctx.fill();

  // Stone foundation base
  ctx.fillStyle = '#472d18';
  ctx.fillRect(6, 54, 72, 16);
  ctx.fillStyle = '#b5a894';
  ctx.fillRect(8, 56, 68, 12);
  ctx.fillStyle = '#948673';
  for (let bx = 10; bx < 72; bx += 12) ctx.fillRect(bx, 62, 10, 5);

  // Wooden timber walls + glowing glass panes
  ctx.fillStyle = '#472d18';
  ctx.fillRect(8, 28, 68, 28);
  ctx.fillStyle = evening ? '#ffd884' : '#c9eff7';
  ctx.fillRect(11, 30, 62, 24);

  // Warm potted seedlings visible through the glass!
  const pots = [16, 30, 52, 64];
  pots.forEach(px => {
    ctx.fillStyle = '#b85d38'; ctx.fillRect(px, 47, 6, 5);
    ctx.fillStyle = '#4a9e48'; ctx.fillRect(px - 1, 42, 8, 5);
    ctx.fillStyle = '#7bd468'; ctx.fillRect(px + 1, 40, 4, 3);
  });

  // Glass diagonal reflection gleam
  ctx.fillStyle = evening ? 'rgba(255,248,210,0.45)' : 'rgba(255,255,255,0.62)';
  ctx.fillRect(14, 32, 8, 3);
  ctx.fillRect(54, 34, 10, 3);

  // Timber mullions & arched garden door in center
  ctx.fillStyle = '#7c4c26';
  ctx.fillRect(8, 28, 4, 28);
  ctx.fillRect(24, 28, 3, 28);
  ctx.fillRect(57, 28, 3, 28);
  ctx.fillRect(72, 28, 4, 28);
  // Center wooden door
  ctx.fillStyle = '#472d18'; ctx.fillRect(35, 34, 14, 34);
  ctx.fillStyle = '#8c562c'; ctx.fillRect(37, 36, 10, 31);
  ctx.fillStyle = evening ? '#ffe6a3' : '#d5f4fa'; ctx.fillRect(39, 39, 6, 11);
  ctx.fillStyle = '#ffe066'; ctx.fillRect(45, 53, 2, 2); // brass doorknob

  // Pitched glass roof with timber rafters
  ctx.fillStyle = '#472d18';
  ctx.beginPath(); ctx.moveTo(4, 30); ctx.lineTo(42, 6); ctx.lineTo(80, 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = winter ? '#eaf6fc' : (evening ? '#ffcf70' : '#a8e2f0');
  ctx.beginPath(); ctx.moveTo(9, 28); ctx.lineTo(42, 9); ctx.lineTo(75, 28); ctx.closePath(); ctx.fill();
  // Roof glass shimmer
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath(); ctx.moveTo(22, 24); ctx.lineTo(42, 12); ctx.lineTo(47, 15); ctx.lineTo(30, 26); ctx.closePath(); ctx.fill();
  // Timber roof beams
  ctx.strokeStyle = '#6b3e1d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(42, 8); ctx.lineTo(42, 28);
  ctx.moveTo(42, 8); ctx.lineTo(25, 28);
  ctx.moveTo(42, 8); ctx.lineTo(59, 28);
  ctx.stroke();

  // Subtle golden warmth sparkle on roof glass
  if (Math.floor(tick / 18) % 3 === 0) {
    ctx.fillStyle = '#fff9c4';
    ctx.fillRect(31, 16, 3, 3);
  }
  if (evening) {
    ctx.fillStyle = 'rgba(255, 224, 130, 0.22)';
    ctx.beginPath(); ctx.arc(42, 42, 42, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}

const mottoDecoCache: Record<string, HTMLCanvasElement> = {};

function renderMottoDecoSprite(id: MottoDecoId): HTMLCanvasElement {
  if (mottoDecoCache[id]) return mottoDecoCache[id];
  const cv = document.createElement('canvas');
  cv.width = 32;
  cv.height = 32;
  const ctx = cv.getContext('2d');
  if (ctx) {
    if (id === 'fairy_lights') {
      // Rustic wooden arch draped with glowing golden fairy lights & ivy!
      ctx.fillStyle = '#472511';
      ctx.fillRect(4, 8, 5, 22); ctx.fillRect(23, 8, 5, 22);
      ctx.fillRect(4, 5, 24, 5);
      ctx.fillStyle = '#8c562c';
      ctx.fillRect(5, 9, 3, 20); ctx.fillRect(24, 9, 3, 20);
      ctx.fillRect(5, 6, 22, 3);
      // Ivy leaves
      ctx.fillStyle = '#3f8a42';
      [6, 10, 15, 20, 24].forEach(lx => ctx.fillRect(lx, 8, 3, 3));
      // Warm fairy light bulbs
      const bulbs: Array<[number, number, string]> = [
        [7, 11, '#ffe478'], [12, 13, '#fff6b8'], [16, 14, '#ffd257'],
        [20, 13, '#fff6b8'], [24, 11, '#ffe478']
      ];
      bulbs.forEach(([bx, by, col]) => {
        ctx.fillStyle = '#472511'; ctx.fillRect(bx - 1, by - 1, 4, 4);
        ctx.fillStyle = col; ctx.fillRect(bx, by, 2, 2);
      });
    } else if (id === 'wood_swing') {
      // Cute rustic A-frame wooden garden swing!
      ctx.strokeStyle = '#472511'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(5, 29); ctx.lineTo(9, 6); ctx.lineTo(23, 6); ctx.lineTo(27, 29); ctx.stroke();
      ctx.strokeStyle = '#8f592d'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(5, 29); ctx.lineTo(9, 6); ctx.lineTo(23, 6); ctx.lineTo(27, 29); ctx.stroke();
      // Ropes
      ctx.fillStyle = '#d6b47c';
      ctx.fillRect(11, 8, 1.5, 14); ctx.fillRect(19.5, 8, 1.5, 14);
      // Wooden swing seat
      ctx.fillStyle = '#472511'; ctx.fillRect(9, 21, 14, 5);
      ctx.fillStyle = '#ba7a43'; ctx.fillRect(10, 22, 12, 3);
      // Little flowers at feet
      ctx.fillStyle = '#49994a'; ctx.fillRect(3, 27, 5, 3); ctx.fillRect(24, 27, 5, 3);
      ctx.fillStyle = '#ff7da8'; ctx.fillRect(4, 26, 2, 2);
      ctx.fillStyle = '#ffe066'; ctx.fillRect(26, 26, 2, 2);
    } else if (id === 'stone_birdbath') {
      // Mossy stone pedestal birdbath with a little blue robin!
      ctx.fillStyle = '#363b40';
      ctx.fillRect(10, 26, 12, 4);
      ctx.fillRect(13, 15, 6, 12);
      ctx.beginPath(); ctx.ellipse(16, 13, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b7c2c7';
      ctx.fillRect(11, 27, 10, 2);
      ctx.fillRect(14, 16, 4, 11);
      ctx.beginPath(); ctx.ellipse(16, 12.5, 9.5, 4, 0, 0, Math.PI * 2); ctx.fill();
      // Sparkling water
      ctx.fillStyle = '#5bbce6';
      ctx.beginPath(); ctx.ellipse(16, 12, 7.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c4f0ff'; ctx.fillRect(12, 11, 5, 1.5);
      // Little blue bird perched on rim
      ctx.fillStyle = '#29486b'; ctx.fillRect(20, 6, 6, 5);
      ctx.fillStyle = '#59a5f5'; ctx.fillRect(21, 7, 4, 3);
      ctx.fillStyle = '#f28c38'; ctx.fillRect(19, 8, 2, 1.5); // beak
      // Moss accent at base
      ctx.fillStyle = '#569e49'; ctx.fillRect(10, 26, 4, 2);
    }
  }
  mottoDecoCache[id] = cv;
  return cv;
}

export function drawMottoDeco(ctx: CanvasRenderingContext2D, id: MottoDecoId, dx: number, dy: number, evening: boolean): void {
  const spr = renderMottoDecoSprite(id);
  ctx.drawImage(spr, 0, 0, 32, 32, Math.round(dx), Math.round(dy), 32, 32);
  if (id === 'fairy_lights' && evening) {
    ctx.fillStyle = 'rgba(255, 228, 120, 0.30)';
    ctx.beginPath(); ctx.arc(dx + 16, dy + 13, 30, 0, Math.PI * 2); ctx.fill();
  }
}

export function createMottoDecoIcon(id: MottoDecoId, sizePx = 24): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = 32;
  cv.height = 32;
  cv.className = 'pixel';
  cv.style.width = `${sizePx}px`;
  cv.style.height = `${sizePx}px`;
  const ctx = cv.getContext('2d');
  if (ctx) ctx.drawImage(renderMottoDecoSprite(id), 0, 0);
  return cv;
}
