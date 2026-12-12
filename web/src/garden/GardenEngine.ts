import {actors,drawActor,formOf,courtyard,landmark,type Friend} from './Residents';
import {giftAt,pixelGift,paintValley,sproutFlag} from './fieldArt.js';
import type { AvatarConfig, PetKindId, SaveState, SeasonId } from '../types';
import { playSfx } from '../core/audio';
import { hapticLight, hapticMedium, hapticSuccess, hapticWarning } from '../core/native';
import { getSrsOverview } from '../core/srs';
import { logMilestone, recordTodayStat, saveState, totalLP } from '../core/state';
import { getCustomizedCharsCanvas, getPetDef } from './avatarCustomizer';
import { FESTIVAL_DECOS, drawFestivalDeco, isFestivalDeco } from './festivalDecos';
import {
  MOTTO_DECOS, bumpWeeklyMotto, drawGardenGreenhouse, drawGardenPond,
  drawMottoDeco, hasLandmark, isMottoDeco
} from './landmarksAndMottos';
import { WILDLIFE, WILDLIFE_IDS, type WildlifeId, drawWildlifeSprite } from './wildlifeVisitors';

export const TILE = 32;
export const COLS = 16;
export const ROWS = 14;
export const WORLD_W = COLS * TILE; // 512
export const WORLD_H = ROWS * TILE; // 448
export const HD_SCALE = 2; // 1024x896 Retina backing canvas for crisp 2x Stardew/Harvest-Moon sprites!

export interface CropDef {
  id: string;
  name: string;
  cost: number;
  sell: number;
  needLP: number;
  favSeason: SeasonId;
}

export interface DecoDef {
  id: string;
  name: string;
  cost: number;
}

export interface UpgradeDef {
  id: string;
  ico: string;
  name: string;
  desc: string;
  cost: number;
}

export interface GardenZoneDef {
  id: string;
  name: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  needLP: number;
  costSun: number;
  gateSide: 'right' | 'left';
}

export const GARDEN_ZONES: GardenZoneDef[] = [
  { id: 'starter', name: 'Starter-Beet',  x0: 2,  y0: 6, x1: 5,  y1: 8,  needLP: 0,   costSun: 0,   gateSide: 'right' },
  { id: 'sun',     name: 'Sonnen-Beet',   x0: 10, y0: 6, x1: 13, y1: 8,  needLP: 45,  costSun: 220, gateSide: 'left' },
  { id: 'herb',    name: 'Kräuterwiese',  x0: 2,  y0: 9, x1: 5,  y1: 11, needLP: 110, costSun: 480, gateSide: 'right' }
];

export const CROPS: Record<string, CropDef> = {
  carrot:     { id: 'carrot',     name: 'Karotte',     cost: 6,  sell: 10, needLP: 0,  favSeason: 'autumn' },
  daisy:      { id: 'daisy',      name: 'Kamille',     cost: 6,  sell: 10, needLP: 0,  favSeason: 'winter' },
  strawberry: { id: 'strawberry', name: 'Erdbeere',    cost: 8,  sell: 14, needLP: 0,  favSeason: 'spring' },
  lavender:   { id: 'lavender',   name: 'Lavendel',    cost: 10, sell: 17, needLP: 15, favSeason: 'winter' },
  tulip:      { id: 'tulip',      name: 'Tulpe',       cost: 12, sell: 20, needLP: 15, favSeason: 'spring' },
  sunflower:  { id: 'sunflower',  name: 'Sonnenblume', cost: 14, sell: 24, needLP: 45, favSeason: 'summer' },
  blueberry:  { id: 'blueberry',  name: 'Blaubeere',   cost: 16, sell: 28, needLP: 45, favSeason: 'summer' },
  pumpkin:    { id: 'pumpkin',    name: 'Kürbis',      cost: 20, sell: 35, needLP: 85, favSeason: 'autumn' }
};

export const DECOS: Record<string, DecoDef> = {
  flowerpot: { id: 'flowerpot', name: 'Blumentopf',    cost: 65 },
  lantern:   { id: 'lantern',   name: 'Gartenlaterne', cost: 95 },
  crate:     { id: 'crate',     name: 'Ernte-Kiste',   cost: 120 },
  birdhouse: { id: 'birdhouse', name: 'Vogelhaus',     cost: 160 },
  beehotel:  { id: 'beehotel',  name: 'Bienenhotel',   cost: 210 },
  bench:     { id: 'bench',     name: 'Holzbank',      cost: 260 }
};

export function getAnyDecoName(id: string): string {
  if (DECOS[id]) return DECOS[id].name;
  if (isFestivalDeco(id)) return FESTIVAL_DECOS[id].name;
  if (isMottoDeco(id)) return MOTTO_DECOS[id].name;
  return 'Deko';
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'copper_hoe',
    ico: '⛏️',
    name: 'Kupfer-Hacke',
    desc: 'Gräbt beim Tippen direkt 2 benachbarte Beete gleichzeitig um!',
    cost: 110
  },
  {
    id: 'copper_can',
    ico: '🚿',
    name: 'Kupfer-Gießkanne',
    desc: 'Gießt bis zu 3 benachbarte Beete gleichzeitig mit nur 1 💧!',
    cost: 130
  },
  {
    id: 'deluxe_basket',
    ico: '🧺',
    name: 'Ernte-Korb Deluxe',
    desc: 'Erntet mit 1 Tipp alle reifen Pflanzen derselben Beet-Zone auf einmal!',
    cost: 160
  },
  {
    id: 'golden_basket',
    ico: '✨',
    name: 'Veredelter Kita-Korb',
    desc: 'Jede Kita-Lieferung bringt +20 % extra Sonnenmünzen (✦)!',
    cost: 180
  }
];

export function isCropUnlocked(st: SaveState, cropId: string): boolean {
  const c = CROPS[cropId];
  return Boolean(c && totalLP(st) >= c.needLP);
}

export function getKitaHausStage(ordersDone: number): number {
  if (ordersDone >= 10) return 3;
  if (ordersDone >= 5) return 2;
  if (ordersDone >= 2) return 1;
  return 0;
}

export const SEASON_META: Record<SeasonId, { ico: string; label: string }> = {
  spring: { ico: '🌸', label: 'Frühling' },
  summer: { ico: '☀️', label: 'Sommer' },
  autumn: { ico: '🍂', label: 'Herbst' },
  winter: { ico: '❄️', label: 'Winter' }
};

export type GardenTool = 'hoe' | 'seed' | 'water' | 'harvest' | 'deco';

export type SpriteDef = [string, number, number, number, number, number?, number?];

interface SpriteManifest {
  tileSize: number;
  hdScale?: number;
  sheets: Record<string, string>;
  sprites: Record<string, SpriteDef>;
}

let cachedManifest: SpriteManifest | null = null;
const cachedImages: Record<string, HTMLImageElement> = {};
let loadingPromise: Promise<void> | null = null;

export function getSpriteImage(sheet: string): HTMLImageElement | null {
  return cachedImages[sheet] || null;
}

export function getSpriteDef(name: string): SpriteDef | null {
  return cachedManifest?.sprites[name] || null;
}

export function ensureGardenAssets(): Promise<void> {
  if (cachedManifest && Object.keys(cachedImages).length === Object.keys(cachedManifest.sheets).length) {
    return Promise.resolve();
  }
  if (loadingPromise) return loadingPromise;
  loadingPromise = (async () => {
    const res = await fetch('./assets/manifest.json');
    const man = (await res.json()) as SpriteManifest;
    cachedManifest = man;
    await Promise.all(
      Object.entries(man.sheets).map(
        ([k, url]) =>
          new Promise<void>((resolve, reject) => {
            const img = new Image();
            img.onload = () => { cachedImages[k] = img; resolve(); };
            img.onerror = () => reject(new Error(`Sprite sheet failed: ${url}`));
            img.src = url;
          })
      )
    );
  })();
  return loadingPromise;
}

export function drawSpriteToCanvas(ctx: CanvasRenderingContext2D, name: string, dx: number, dy: number): void {
  if (!cachedManifest) return;
  const def = cachedManifest.sprites[name];
  if (!def) return;
  const [sheet, sx, sy, sw, sh, dw, dh] = def;
  const img = cachedImages[sheet];
  if (!img) return;
  ctx.drawImage(img, sx, sy, sw, sh, Math.round(dx), Math.round(dy), dw ?? sw, dh ?? sh);
}

export function createSpriteIcon(name: string, sizePx = 24): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  const def = cachedManifest?.sprites[name];
  const img = def ? cachedImages[def[0]] : null;
  if (def && img) {
    const [, sx, sy, sw, sh] = def;
    cv.width = sw;
    cv.height = sh;
    cv.style.width = `${sizePx}px`;
    cv.style.height = `${sizePx}px`;
    const c2 = cv.getContext('2d');
    if (c2) {
      c2.imageSmoothingEnabled = true;
      c2.imageSmoothingQuality = 'high';
      c2.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    }
    return cv;
  }
  cv.width = 32;
  cv.height = 32;
  cv.className = 'pixel';
  cv.style.width = `${sizePx}px`;
  cv.style.height = `${sizePx}px`;
  const c2 = cv.getContext('2d');
  if (c2) {
    c2.imageSmoothingEnabled = false;
    drawSpriteToCanvas(c2, name, 0, 0);
  }
  return cv;
}

export function drawCustomizedAvatarSprite(
  ctx: CanvasRenderingContext2D,
  avatar: AvatarConfig | undefined,
  sprName: string,
  dx: number,
  dy: number
): void {
  if (!cachedManifest) return;
  const def = cachedManifest.sprites[sprName];
  if (!def) return;
  const [sheet, sx, sy, sw, sh, dw, dh] = def;
  const img = cachedImages[sheet];
  if (!img) return;
  const src: HTMLImageElement | HTMLCanvasElement =
    sheet === 'chars' && avatar ? getCustomizedCharsCanvas(img, avatar) : img;
  ctx.drawImage(src, sx, sy, sw, sh, Math.round(dx), Math.round(dy), dw ?? sw, dh ?? sh);
}

export function createAvatarPreviewCanvas(
  avatar: AvatarConfig,
  pose: 'mina_down_0' | 'mina_water_r' = 'mina_down_0',
  heightPx = 88
): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  const def = cachedManifest?.sprites[pose];
  const img = def ? cachedImages[def[0]] : null;
  cv.width = 64;
  cv.height = 80;
  cv.style.width = `${Math.round((heightPx * 64) / 80)}px`;
  cv.style.height = `${heightPx}px`;
  if (def && img) {
    const [, sx, sy, sw, sh] = def;
    const custom = getCustomizedCharsCanvas(img, avatar);
    const c2 = cv.getContext('2d');
    if (c2) {
      c2.imageSmoothingEnabled = true;
      c2.imageSmoothingQuality = 'high';
      c2.drawImage(custom, sx, sy, sw, sh, 0, 0, 64, 80);
    }
  }
  return cv;
}

export function createPetPreviewCanvas(kind: PetKindId, sizePx = 44, unlocked = true): HTMLCanvasElement {
  const defPet = getPetDef(kind);
  const spr = `${defPet.spritePrefix}_sit_0`;
  const cv = createSpriteIcon(spr, sizePx);
  if (!unlocked) {
    const c2 = cv.getContext('2d');
    if (c2) {
      c2.globalCompositeOperation = 'source-in';
      c2.fillStyle = '#9fa8a3';
      c2.fillRect(0, 0, cv.width, cv.height);
    }
  }
  return cv;
}

const SEASON_AMBIENT: Record<string, string | null> = {
  spring: null,
  summer: 'rgba(255, 226, 130, 0.05)',
  autumn: 'rgba(218, 128, 52, 0.08)',
  winter: 'rgba(155, 200, 235, 0.08)'
};

function isFence(tx: number, ty: number): boolean {
  if (ty === 1 && tx >= 1 && tx <= 14 && !(tx >= 5 && tx <= 10)) return true;
  if (ty === 12 && tx >= 1 && tx <= 14 && !(tx >= 7 && tx <= 8)) return true;
  if ((tx === 1 || tx === 14) && ty >= 1 && ty <= 12) return true;
  return false;
}
function fenceMask(tx: number, ty: number): number {
  return (isFence(tx - 1, ty) ? 1 : 0) |
         (isFence(tx + 1, ty) ? 2 : 0) |
         (isFence(tx, ty - 1) ? 4 : 0) |
         (isFence(tx, ty + 1) ? 8 : 0);
}
function isCottage(tx: number, ty: number): boolean { return tx >= 6 && tx <= 9 && ty >= 1 && ty <= 3; }
function isPond(tx: number, ty: number): boolean    { return tx >= 11 && tx <= 13 && ty >= 9 && ty <= 10; }
function isMailbox(tx: number, ty: number): boolean { return tx === 5 && ty === 3; }
export function isPath(tx: number, ty: number): boolean {
  if ((tx === 7 || tx === 8) && ty >= 4 && ty <= 13) return true;
  if (ty === 5 && tx >= 2 && tx <= 13) return true;
  return false;
}
export function getZoneAt(tx: number, ty: number): GardenZoneDef | null {
  return GARDEN_ZONES.find(z => tx >= z.x0 && tx <= z.x1 && ty >= z.y0 && ty <= z.y1) || null;
}
export function isDecoPlaceable(tx: number, ty: number): boolean {
  return (
    tx >= 2 && tx <= 13 && ty >= 4 && ty <= 11 &&
    !getZoneAt(tx, ty) &&
    !isPath(tx, ty) &&
    !isPond(tx, ty) &&
    !isCottage(tx, ty) &&
    !isMailbox(tx, ty) &&
    !(tx === 13 && ty === 11)
  );
}
function isSolid(tx: number, ty: number): boolean {
  if (tx < 1 || tx > 14 || ty < 1 || ty > 12) return true;
  return isFence(tx, ty) || isCottage(tx, ty) || isPond(tx, ty) || isMailbox(tx, ty);
}

/** Draws a charming low wooden pixel border fence around each farm bed zone (closed with lock sign if locked, open gate if unlocked). */
function drawZoneFenceOverlay(ctx: CanvasRenderingContext2D, zone: GardenZoneDef, unlocked: boolean): void {
  const x0 = zone.x0 * TILE;
  const y0 = zone.y0 * TILE;
  const w = (zone.x1 - zone.x0 + 1) * TILE;
  const h = (zone.y1 - zone.y0 + 1) * TILE;
  const postCol = unlocked ? '#b5763f' : '#8c552b';
  const hiCol = unlocked ? '#e3a86b' : '#b87c4a';
  const darkCol = '#472511';

  // Subtle shaded veil on locked zones so player immediately sees it's expandable!
  if (!unlocked) {
    ctx.fillStyle = 'rgba(30, 46, 32, 0.24)';
    ctx.fillRect(x0, y0, w, h);
  }

  // Helper to draw horizontal / vertical low fence rail segments
  const drawHRail = (rx: number, ry: number, rw: number) => {
    ctx.fillStyle = darkCol; ctx.fillRect(rx, ry, rw, 5);
    ctx.fillStyle = postCol; ctx.fillRect(rx + 1, ry + 1, rw - 2, 3);
    ctx.fillStyle = hiCol;   ctx.fillRect(rx + 1, ry + 1, rw - 2, 1);
  };
  const drawVRail = (rx: number, ry: number, rh: number) => {
    ctx.fillStyle = darkCol; ctx.fillRect(rx, ry, 5, rh);
    ctx.fillStyle = postCol; ctx.fillRect(rx + 1, ry + 1, 3, rh - 2);
    ctx.fillStyle = hiCol;   ctx.fillRect(rx + 1, ry + 1, 1, rh - 2);
  };
  const drawPost = (px: number, py: number) => {
    ctx.fillStyle = darkCol; ctx.fillRect(px - 3, py - 4, 7, 9);
    ctx.fillStyle = postCol; ctx.fillRect(px - 2, py - 3, 5, 7);
    ctx.fillStyle = hiCol;   ctx.fillRect(px - 2, py - 3, 5, 2);
  };

  // Top & Bottom rails
  drawHRail(x0 - 2, y0 - 2, w + 4);
  drawHRail(x0 - 2, y0 + h - 3, w + 4);

  // Left & Right rails (leave a welcoming 1-tile open gate on the path side if unlocked!)
  const gateY = y0 + TILE;
  if (zone.gateSide === 'left' && unlocked) {
    drawVRail(x0 - 2, y0 - 2, TILE);
    drawVRail(x0 - 2, gateY + TILE, h - TILE * 2 + 2);
  } else {
    drawVRail(x0 - 2, y0 - 2, h + 2);
  }

  if (zone.gateSide === 'right' && unlocked) {
    drawVRail(x0 + w - 3, y0 - 2, TILE);
    drawVRail(x0 + w - 3, gateY + TILE, h - TILE * 2 + 2);
  } else {
    drawVRail(x0 + w - 3, y0 - 2, h + 2);
  }

  // Corner & intermediate posts
  for (let px = x0; px <= x0 + w; px += TILE) {
    drawPost(px, y0);
    drawPost(px, y0 + h - 1);
  }
  drawPost(x0, y0 + TILE);
  drawPost(x0, y0 + TILE * 2);
  drawPost(x0 + w, y0 + TILE);
  drawPost(x0 + w, y0 + TILE * 2);

  // Wooden Lock Sign in center of locked zone (crisp & readable unzoomed!)
  if (!unlocked) {
    const cx = Math.round(x0 + w / 2);
    const cy = Math.round(y0 + h / 2);
    ctx.fillStyle = '#472511'; ctx.fillRect(cx - 57, cy - 18, 114, 36);
    ctx.fillStyle = '#faf0da'; ctx.fillRect(cx - 55, cy - 16, 110, 32);
    ctx.fillStyle = '#e0c08b'; ctx.fillRect(cx - 55, cy + 12, 110, 4);
    ctx.fillStyle = '#2d180a';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`🔒 ${zone.name}`, cx, cy - 2);
    ctx.fillStyle = '#633915';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`${zone.needLP} LP & ${zone.costSun} ✦`, cx, cy + 11);
  }
}

export type GardenSceneMode = 'outdoor' | 'indoor';
export type IndoorSpotId = 'study' | 'kitchen' | 'vitrine' | 'wardrobe' | 'pet_nook' | 'exit';

export interface IndoorSpotDef {
  id: IndoorSpotId;
  label: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  walkX: number;
  walkY: number;
  badgeX: number;
  badgeY: number;
}

export const INDOOR_SPOTS: IndoorSpotDef[] = [
  { id: 'kitchen',  label: '🍳 Küche',    x0: 14,  y0: 42,  x1: 206, y1: 246, walkX: 214, walkY: 226, badgeX: 112, badgeY: 162 },
  { id: 'vitrine',  label: '🏆 Vitrine',  x0: 292, y0: 78,  x1: 354, y1: 198, walkX: 322, walkY: 216, badgeX: 322, badgeY: 76 },
  { id: 'study',    label: '📚 Lernecke', x0: 355, y0: 72,  x1: 496, y1: 222, walkX: 392, walkY: 236, badgeX: 424, badgeY: 76 },
  { id: 'wardrobe', label: '👗 Look',     x0: 16,  y0: 264, x1: 196, y1: 424, walkX: 214, walkY: 356, badgeX: 108, badgeY: 266 },
  { id: 'pet_nook', label: '🐾 Kuscheln', x0: 364, y0: 292, x1: 496, y1: 432, walkX: 354, walkY: 368, badgeX: 434, badgeY: 292 },
  { id: 'exit',     label: '🚪 Garten',   x0: 210, y0: 382, x1: 316, y1: 446, walkX: 258, walkY: 394, badgeX: 258, badgeY: 426 }
];

export interface GardenCallbacks {
  onToast: (msg: string) => void;
  onStateChange: () => void;
  onMeet:(id:import('../garden/Residents').Friend)=>void;
  onPlotTap:()=>void;
  onVisitGift:(id:number)=>void;
  onOpenMath: () => void;
  onOpenMailbox: () => void;
  onSelectLockedZone: (zone: GardenZoneDef) => void;
  onModeChange?: (mode: GardenSceneMode) => void;
  onOpenKitchen?: () => void;
  onOpenProfile?: (sub: 'vitrine' | 'look') => void;
  onIndoorPetNook?: () => void;
}

export function drawSoftShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number): void {
  ctx.fillStyle = 'rgba(24, 38, 22, 0.24)';
  ctx.beginPath();
  ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export class GardenEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private st: SaveState;
  private cb: GardenCallbacks;
  private rafId = 0;
  private tick = 0;
  private keys: Record<string, boolean> = {};

  public mode: GardenSceneMode = 'outdoor';
  public tool: GardenTool = 'hoe';
  public selectedSeed = 'strawberry';
  public selectedDeco = 'lantern';
  public zoom = false;

  private indoorPendingSpot: IndoorSpotId | null = null;
  private outdoorSavedPos = { x: 8 * TILE, y: 4.55 * TILE };
  private indoorPetHappyTimer = 0;

  private readonly ZOOM_SCALE = 1.8;
  private camOx = 52;
  private camOy = 46;
  private panLocked = false;
  private dragState: {
    id: number;
    startX: number;
    startY: number;
    startOx: number;
    startOy: number;
    dragging: boolean;
  } | null = null;

  private player = {
    x: 6.2 * TILE,
    y: 6.2 * TILE,
    dir: 'down' as 'down' | 'up' | 'left' | 'right',
    walkTick: 0,
    targetX: null as number | null,
    targetY: null as number | null,
    pendingAction: null as { tx: number; ty: number } | null,
    pendingAnimal: null as 'cat' | 'hen' | 'wildlife' | null,
    actionTimer: 0,
    actionType: ''
  };

  private cat = { x: 10.6 * TILE, y: 5.2 * TILE, sleep: false, timer: 140, vx: 0, vy: 0 };
  private hen = { x: 6.2 * TILE, y: 10.2 * TILE, peck: false, timer: 95, vx: 0, vy: 0 };
  private visitor: {
    id: WildlifeId;
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    phase: 'entering' | 'visiting' | 'leaving';
    stayTimer: number;
    greeted: boolean;
    flipX: boolean;
    stepTick: number;
  } | null = null;
  private butterflies = [
    { x: 110, y: 240, vx: 0.55, vy: -0.35, col: '#ffe066', phase: 0 },
    { x: 370, y: 290, vx: -0.45, vy: 0.32, col: '#ffadd2', phase: 2.1 }
  ];
  private particles: Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string; kind: string }> = [];
  private popups: Array<{ x: number; y: number; text: string; color: string; life: number }> = [];
  private flyingCrops: Array<{ cropId: string; startX: number; startY: number; t: number; dur: number }> = [];
  private weatherDrops: Array<{ x: number; y: number; spd: number; phase: number; size: number }> = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 37) % WORLD_W,
    y: (i * 53) % WORLD_H,
    spd: 0.9 + (i % 4) * 0.35,
    phase: i * 0.7,
    size: 2 + (i % 2)
  }));

  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerUpBound: (e: PointerEvent) => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onPageHideBound: () => void;

  constructor(canvas: HTMLCanvasElement, st: SaveState, cb: GardenCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D context unavailable');
    this.ctx = context;
    this.st = st;
    this.cb = cb;

    // Restore exact player scene (indoor Kita-Haus vs outdoor Garden) and coordinates!
    const saved = st.farm32.scene;
    if (saved) {
      this.mode = saved.mode === 'indoor' ? 'indoor' : 'outdoor';
      if (this.mode === 'indoor') {
        this.player.x = Math.max(202, Math.min(396, saved.x));
        this.player.y = Math.max(206, Math.min(396, saved.y));
      } else {
        this.player.x = Math.max(TILE + 16, Math.min((COLS - 2) * TILE + 16, saved.x));
        this.player.y = Math.max(4.4 * TILE, Math.min((ROWS - 2) * TILE + 12, saved.y));
      }
      this.player.dir = saved.dir || 'down';
    }

    this.snapCameraToPlayer();
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onPageHideBound = () => this.persistScenePos();
  }

  private persistScenePos(): void {
    this.st.farm32.scene = {
      mode: this.mode,
      x: Math.round(this.player.x),
      y: Math.round(this.player.y),
      dir: this.player.dir
    };
    saveState(this.st);
  }

  public start(): void {
    this.cb.onModeChange?.(this.mode);
    this.canvas.addEventListener('pointerdown', this.onPointerDownBound);
    this.canvas.addEventListener('pointermove', this.onPointerMoveBound);
    this.canvas.addEventListener('pointerup', this.onPointerUpBound);
    this.canvas.addEventListener('pointercancel', this.onPointerUpBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('pagehide', this.onPageHideBound);
    const step = () => {
      this.update();
      this.render();
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  public destroy(): void {
    this.persistScenePos();
    cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    this.canvas.removeEventListener('pointermove', this.onPointerMoveBound);
    this.canvas.removeEventListener('pointerup', this.onPointerUpBound);
    this.canvas.removeEventListener('pointercancel', this.onPointerUpBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('pagehide', this.onPageHideBound);
  }

  public setZoom(zoomed: boolean): void {
    this.zoom = zoomed;
    this.panLocked = false;
    if (zoomed) this.snapCameraToPlayer();
  }

  public isZoneUnlocked(zoneId: string): boolean {
    return this.st.farm32.unlockedZones.includes(zoneId);
  }

  public unlockZone(zoneId: string): boolean {
    const zone = GARDEN_ZONES.find(z => z.id === zoneId);
    if (!zone || this.isZoneUnlocked(zoneId)) return false;
    if (totalLP(this.st) < zone.needLP || this.st.sun < zone.costSun) return false;
    this.st.sun -= zone.costSun;
    this.st.farm32.unlockedZones.push(zoneId);
    const cx = ((zone.x0 + zone.x1 + 1) / 2) * TILE;
    const cy = ((zone.y0 + zone.y1 + 1) / 2) * TILE;
    this.spawnBurst(cx, cy, '#ffe066', 18, 'star');
    this.spawnPopup(cx, cy - 12, `🔓 ${zone.name}!`, '#fff5b8');
    playSfx('win');
    hapticSuccess();
    logMilestone(this.st, '🔓', `Neuen Gartenbereich „${zone.name}“ (12 Beete) freigeschaltet!`);
    saveState(this.st);
    this.cb.onToast(`🎉 ${zone.name} freigeschaltet! Der Zaun ist offen – schnapp dir die Hacke!`);
    this.cb.onStateChange();
    return true;
  }

  public spawnWildlifeVisitor(forceId?: WildlifeId): void {
    const pool = WILDLIFE_IDS;
    const id = forceId || pool[Math.floor(Math.random() * pool.length)];
    const spots: Array<[number, number]> = [
      [7.5 * TILE, 10.6 * TILE],
      [9.4 * TILE, 8.8 * TILE],
      [6.5 * TILE, 8.6 * TILE],
      [9.5 * TILE, 4.7 * TILE],
      [6.5 * TILE, 4.7 * TILE]
    ];
    const [tx, ty] = spots[Math.floor(Math.random() * spots.length)];
    this.visitor = {
      id,
      x: 7.5 * TILE,
      y: 13.5 * TILE,
      targetX: tx,
      targetY: ty,
      phase: 'entering',
      stayTimer: 1450,
      greeted: false,
      flipX: tx < 7.5 * TILE,
      stepTick: 0
    };
    this.cb.onToast(WILDLIFE[id].arriveMsg);
  }

  public visitAnimal(): void {
    this.panLocked = false;
    if (this.visitor && this.visitor.phase !== 'leaving') {
      this.player.targetX = this.visitor.x;
      this.player.targetY = Math.min((ROWS - 2) * TILE, this.visitor.y + 22);
      this.player.pendingAction = null;
      this.player.pendingAnimal = 'wildlife';
      return;
    }
    const pick: 'cat' | 'hen' = Math.random() < 0.5 ? 'cat' : 'hen';
    const target = pick === 'cat' ? this.cat : this.hen;
    this.player.targetX = target.x;
    this.player.targetY = Math.min((ROWS - 2) * TILE, target.y + 20);
    this.player.pendingAction = null;
    this.player.pendingAnimal = pick;
  }

  private petAnimal(which: 'cat' | 'hen' | 'wildlife'): void {
    if (which === 'wildlife') {
      this.greetWildlife();
      return;
    }
    if (which === 'cat') {
      const petCfg = this.st.farm32.pet;
      const petDef = getPetDef(petCfg?.kind);
      const petName = (petCfg?.name || petDef.defaultName).trim() || petDef.defaultName;
      this.cat.sleep = false;
      this.cat.timer = 110;
      this.spawnBurst(this.cat.x, this.cat.y - 12, '#ff7aa8', 8, 'heart');
      this.spawnPopup(this.cat.x, this.cat.y - 20, petDef.soundPopup, '#ffd4e5');
      playSfx('pet');
      hapticLight();
      this.st.farm32.petPets = (this.st.farm32.petPets || 0) + 1;
      bumpWeeklyMotto(this.st, 'pet', 1);
      saveState(this.st);
      this.cb.onToast(petDef.petToast(petName));
      this.cb.onStateChange();
    } else {
      this.hen.peck = true;
      this.hen.timer = 80;
      this.spawnBurst(this.hen.x, this.hen.y - 10, '#ffe066', 7, 'star');
      this.spawnPopup(this.hen.x, this.hen.y - 18, '♪ Gack!', '#fff5b8');
      playSfx('pet');
      hapticLight();
      this.cb.onToast('🐔 Kita-Huhn Berta gackert fröhlich!');
    }
  }

  private greetWildlife(): void {
    const v = this.visitor;
    if (!v) return;
    const def = WILDLIFE[v.id];
    this.spawnBurst(v.x, v.y - 12, '#ff7aa8', 10, 'heart');
    this.spawnBurst(v.x, v.y - 10, '#ffe066', 6, 'star');
    this.spawnPopup(v.x, v.y - 22, def.popup, '#fff5b8');
    playSfx('pet');
    hapticSuccess();

    if (!v.greeted) {
      v.greeted = true;
      v.stayTimer = Math.min(v.stayTimer, 220);
      if (!Array.isArray(this.st.farm32.spottedWildlife)) this.st.farm32.spottedWildlife = [];
      if (!this.st.farm32.spottedWildlife.includes(v.id)) {
        this.st.farm32.spottedWildlife.push(v.id);
        logMilestone(this.st, def.ico, `${def.name} zum ersten Mal im Kita-Garten beobachtet!`);
      }
      saveState(this.st);
      this.cb.onToast(def.name+" · Tieralbum im Menü");
      this.cb.onStateChange();
    } else {
      this.cb.onToast(`${def.ico} ${def.name} genießt die ruhige Stimmung im Kita-Garten!`);
    }
  }

  private clampCamOffset(ox: number, oy: number): { ox: number; oy: number } {
    const vw = WORLD_W / this.ZOOM_SCALE;
    const vh = WORLD_H / this.ZOOM_SCALE;
    return {
      ox: Math.max(0, Math.min(WORLD_W - vw, ox)),
      oy: Math.max(0, Math.min(WORLD_H - vh, oy))
    };
  }

  private snapCameraToPlayer(): void {
    const vw = WORLD_W / this.ZOOM_SCALE;
    const vh = WORLD_H / this.ZOOM_SCALE;
    const clamped = this.clampCamOffset(this.player.x - vw / 2, this.player.y - vh / 2 - 14);
    this.camOx = clamped.ox;
    this.camOy = clamped.oy;
  }

  private getCamera() {
    if (this.mode === 'indoor' || !this.zoom) return { scale: 1, ox: 0, oy: 0 };
    return { scale: this.ZOOM_SCALE, ox: this.camOx, oy: this.camOy };
  }

  public revealProject(){
    this.exitIndoor();
    if(this.zoom)this.canvas.closest('.garden-card')?.querySelector<HTMLButtonElement>('#gZoomBtn')?.click();
    const idx=Math.floor((this.st.summer?.scores.length||0)/3)-1;
    const pos=[[420,77],[76,133],[326,350],[252,42]][idx];
    if(!pos)return;
    const [x,y]=pos;
    this.spawnBurst(x,y,'#ffec92',26,'star');
    this.cb.onToast(['Das Baumhaus steht rechts neben der Kita.','Die Minze blüht links am Zaun.','Das Picknick wartet am Teich.','Die Wimpel hängen. Willkommen beim Sommerfest!'][idx]);
  }

  public enterIndoor(): void {
    if (this.mode === 'indoor') return;
    this.outdoorSavedPos = { x: this.player.x, y: Math.max(4.45 * TILE, this.player.y) };
    this.mode = 'indoor';
    this.indoorPendingSpot = null;
    this.player.targetX = null;
    this.player.targetY = null;
    this.player.pendingAction = null;
    this.player.pendingAnimal = null;
    this.player.x = 258;
    this.player.y = 374;
    this.player.dir = 'up';
    this.persistScenePos();
    this.spawnBurst(258, 358, '#ffe699', 10, 'star');
    playSfx('point');
    hapticLight();
    this.cb.onModeChange?.('indoor');
    this.cb.onToast('Willkommen in der Kita! Tippe auf Nora oder erkunde den Gruppenraum.');
  }

  public exitIndoor(): void {
    if (this.mode === 'outdoor') return;
    this.mode = 'outdoor';
    this.indoorPendingSpot = null;
    this.player.targetX = null;
    this.player.targetY = null;
    this.player.pendingAction = null;
    this.player.pendingAnimal = null;
    this.player.x = Math.max(6 * TILE, Math.min(10 * TILE, this.outdoorSavedPos.x || 8 * TILE));
    this.player.y = 4.6 * TILE;
    this.player.dir = 'down';
    this.panLocked = false;
    const vw = WORLD_W / this.ZOOM_SCALE;
    const vh = WORLD_H / this.ZOOM_SCALE;
    const centered = this.clampCamOffset(this.player.x - vw / 2, this.player.y - vh / 2 - 14);
    this.camOx = centered.ox;
    this.camOy = centered.oy;
    this.persistScenePos();
    this.spawnBurst(this.player.x, this.player.y - 10, '#c8f0a8', 8, 'dot');
    playSfx('point');
    hapticLight();
    this.cb.onModeChange?.('outdoor');
    this.cb.onToast('🌿 Wieder draußen im Kita-Garten!');
  }

  public triggerIndoorSpot(id: IndoorSpotId): void {
    if (this.mode !== 'indoor') this.enterIndoor();
    const spot = INDOOR_SPOTS.find(s => s.id === id);
    if (!spot) return;
    hapticLight();
    this.indoorPendingSpot = spot.id;
    this.player.targetX = spot.walkX;
    this.player.targetY = spot.walkY;
  }

  private executeIndoorSpot(id: IndoorSpotId): void {
    const farm = this.st.farm32;
    if (id === 'exit') {
      this.exitIndoor();
      return;
    }
    if (id === 'study') {
      this.player.dir = 'up';
      this.persistScenePos();
      playSfx('point');
      hapticLight();
      this.cb.onToast('📚 Auf zur Lernecke – deine nächste Mathe-Aufgabe wartet!');
      this.cb.onOpenMath();
      return;
    }
    if (id === 'kitchen') {
      this.player.dir = 'left';
      this.persistScenePos();
      playSfx('point');
      hapticLight();
      this.cb.onToast('🍳 In der Kita-Küche duftet es! Unten warten Kita-Wünsche & Rezeptbuch.');
      this.cb.onOpenKitchen?.();
      return;
    }
    if (id === 'vitrine') {
      this.player.dir = 'up';
      this.persistScenePos();
      playSfx('point');
      hapticLight();
      this.cb.onToast('🏆 Öffne deine Holz-Vitrine & Themen-Orden!');
      this.cb.onOpenProfile?.('vitrine');
      return;
    }
    if (id === 'wardrobe') {
      this.player.dir = 'left';
      this.persistScenePos();
      playSfx('point');
      hapticLight();
      this.cb.onToast('👗 Willkommen in deiner Garderobe – ändere deinen Garten-Look!');
      this.cb.onOpenProfile?.('look');
      return;
    }
    if (id === 'pet_nook') {
      this.player.dir = 'right';
      const petDef = getPetDef(farm.pet?.kind);
      const petName = (farm.pet?.name || petDef.defaultName).trim() || petDef.defaultName;
      this.indoorPetHappyTimer = 110;
      this.spawnBurst(448, 376, '#ff7aa8', 10, 'heart');
      this.spawnPopup(448, 362, petDef.soundPopup, '#ffd4e5');
      playSfx('pet');
      hapticSuccess();
      farm.petPets = (farm.petPets || 0) + 1;
      bumpWeeklyMotto(this.st, 'pet', 1);
      saveState(this.st);
      this.cb.onStateChange();
      this.cb.onIndoorPetNook?.();
      this.cb.onToast(`🐾 ${petDef.petToast(petName)} (${farm.todayStats?.tasks || 0} Aufgaben & ${farm.todayStats?.orders || 0} Kita-Wünsche heute!)`);
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    if (this.mode === 'indoor') {
      this.handleTapAt(e.clientX, e.clientY);
      return;
    }
    if (this.zoom) {
      this.dragState = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startOx: this.camOx,
        startOy: this.camOy,
        dragging: false
      };
      try { this.canvas.setPointerCapture(e.pointerId); } catch {}
    } else {
      this.handleTapAt(e.clientX, e.clientY);
    }
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.dragState || e.pointerId !== this.dragState.id || !this.zoom || this.mode === 'indoor') return;
    const dx = e.clientX - this.dragState.startX;
    const dy = e.clientY - this.dragState.startY;
    if (!this.dragState.dragging && Math.hypot(dx, dy) >= 10) {
      this.dragState.dragging = true;
      this.panLocked = true;
    }
    if (this.dragState.dragging) {
      const rect = this.canvas.getBoundingClientRect();
      const worldDx = (dx / rect.width) * (WORLD_W / this.ZOOM_SCALE);
      const worldDy = (dy / rect.height) * (WORLD_H / this.ZOOM_SCALE);
      const clamped = this.clampCamOffset(this.dragState.startOx - worldDx, this.dragState.startOy - worldDy);
      this.camOx = clamped.ox;
      this.camOy = clamped.oy;
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.dragState || e.pointerId !== this.dragState.id) return;
    const wasDragging = this.dragState.dragging;
    this.dragState = null;
    try { this.canvas.releasePointerCapture(e.pointerId); } catch {}
    if (!wasDragging) {
      this.handleTapAt(e.clientX, e.clientY);
    }
  }

  private meet(id:Friend){
    this.player.targetX=this.player.targetY=null;
    this.player.pendingAction=this.player.pendingAnimal=null;
    this.indoorPendingSpot=null;
    this.cb.onMeet(id);
  }

  private residents(){
    return actors(this.st,this.mode==='indoor',this.tick);
  }

  private highlight(id:Friend){
    const progress=this.st.summer?.scores.length||0;
    return this.mode==='indoor'?id==='nora':id===['mila','sami','nora','mila'][Math.floor(progress/3)];
  }

  private handleTapAt(clientX: number, clientY: number): void {
    this.panLocked = false;
    const rect = this.canvas.getBoundingClientRect();
    const cam = this.getCamera();
    const sx = ((clientX - rect.left) / rect.width) * WORLD_W;
    const sy = ((clientY - rect.top) / rect.height) * WORLD_H;
    const wx = sx / cam.scale + cam.ox;
    const wy = sy / cam.scale + cam.oy;
    const person=this.residents().find(a=>Math.abs(a.x-wx)<=18&&wy<=a.y+6&&wy>=a.y-(this.highlight(a.id)?(a.id==='nora'?63:54):a.id==='nora'?47:38));
    const friend=person?.id??(this.mode==='outdoor'?landmark(this.st,wx,wy):undefined);
    if(friend)return this.meet(friend);

    if (this.mode === 'indoor') {
      const hitSpot = INDOOR_SPOTS.find(s => wx >= s.x0 && wx <= s.x1 && wy >= s.y0 && wy <= s.y1);
      if (hitSpot) {
        this.triggerIndoorSpot(hitSpot.id);
        return;
      }
      this.indoorPendingSpot = null;
      this.player.targetX = Math.max(204, Math.min(390, wx));
      this.player.targetY = Math.max(210, Math.min(388, wy));
      return;
    }

    const tx = Math.max(0, Math.min(COLS - 1, Math.floor(wx / TILE)));
    const ty = Math.max(0, Math.min(ROWS - 1, Math.floor(wy / TILE)));

    // Tap directly on a visiting wildlife animal (generous 28px touch radius!)
    if (this.visitor && Math.hypot(wx - this.visitor.x, wy - (this.visitor.y - 10)) < 28) {
      this.player.targetX = this.visitor.x;
      this.player.targetY = Math.min((ROWS - 2) * TILE, this.visitor.y + 22);
      this.player.pendingAction = null;
      this.player.pendingAnimal = 'wildlife';
      return;
    }

    const gift=this.st.year?giftAt(this.st,wx,wy):-1;
    if(gift>=0){
      this.player.targetX=this.player.targetY=null;
      this.player.pendingAction=this.player.pendingAnimal=null;
      this.cb.onVisitGift(gift);return;
    }
    if(getZoneAt(tx,ty))this.cb.onPlotTap();
    // If user taps a locked fenced zone, open the unlock card immediately!
    const zone = getZoneAt(tx, ty);
    if (zone && !this.isZoneUnlocked(zone.id)) {
      hapticWarning();
      this.cb.onSelectLockedZone(zone);
      this.cb.onToast(`🔒 ${zone.name} ist noch eingezäunt – benötigt ${zone.needLP} ◆ LP und ${zone.costSun} ✦!`);
      return;
    }

    // Immediate feedback if trying to place Deco inside any farm bed zone
    if (this.tool === 'deco' && zone && !this.st.farm32.decos[`${tx},${ty}`]) {
      hapticWarning();
      this.spawnPopup(tx * TILE + 16, ty * TILE + 4, 'Nur Pflanzen! 🌱', '#ffd4a3');
      this.cb.onToast('🌱 Pflanzbeete sind nur für Saatgut! Stelle Deko auf die markierte freie Wiese rund um Haus, Weg oder Teich.');
      return;
    }

    let standX = tx * TILE + 16;
    let standY = ty * TILE + 24;
    if (isSolid(tx, ty)) {
      standY = Math.min(ROWS - 2, ty + 1) * TILE + 20;
    } else if (zone) {
      standY = Math.min((ROWS - 2) * TILE + 16, (ty + 0.65) * TILE);
    }
    this.player.targetX = standX;
    this.player.targetY = standY;
    this.player.pendingAction = { tx, ty };
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if(document.querySelector('.learning,dialog[open]'))return;
    if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    this.panLocked = false;
    this.keys[e.code] = true;
    if (e.code === 'KeyE'&&!e.repeat) {
      const near=this.residents().map(a=>({a,d:Math.hypot(a.x-this.player.x,a.y-this.player.y)})).sort((a,b)=>a.d-b.d)[0];
      if(near&&near.d<=66)this.meet(near.a.id);
      else this.cb.onToast('Geh näher an eine Figur oder tippe sie an.');
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      const dx = this.player.dir === 'right' ? 1 : this.player.dir === 'left' ? -1 : 0;
      const dy = this.player.dir === 'down' ? 1 : this.player.dir === 'up' ? -1 : 0;
      this.performTileAction(Math.floor(this.player.x / TILE) + dx, Math.floor(this.player.y / TILE) + dy);
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys[e.code] = false;
  }

  refreshHud(){ this.cb.onStateChange() }
  showGrowth(x:number,y:number,ripe:boolean){
    this.spawnBurst(x*32+16,y*32+12,'#ffde60',14,'star');
    this.spawnPopup(x*32+16,y*32+5,ripe?'Reif!':'+1','#fffaaf');
  }
  private spawnBurst(x: number, y: number, color: string, count = 10, kind = 'dot'): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 0.8 + Math.random() * 1.6;
      this.particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.2,
        life: 26 + Math.floor(Math.random() * 12), color, kind
      });
    }
  }

  private spawnPopup(x: number, y: number, text: string, color = '#fff7d1'): void {
    this.popups.push({ x, y, text, color, life: 48 });
  }

  private performTileAction(tx: number, ty: number): void {
    const key = `${tx},${ty}`;
    const cx = tx * TILE + 16;
    const cy = ty * TILE + 16;
    const farm = this.st.farm32;

    if (isMailbox(tx, ty)) {
      playSfx('mail');
      hapticLight();
      this.cb.onOpenMailbox();
      return;
    }

    if (isCottage(tx, ty)) {
      this.enterIndoor();
      return;
    }

    if (Math.hypot(cx - this.cat.x, cy - this.cat.y) < 34) {
      const petDef = getPetDef(farm.pet?.kind);
      const petName = (farm.pet?.name || petDef.defaultName).trim() || petDef.defaultName;
      this.cat.sleep = false;
      this.cat.timer = 110;
      this.spawnBurst(this.cat.x, this.cat.y - 12, '#ff7aa8', 8, 'heart');
      this.spawnPopup(this.cat.x, this.cat.y - 20, petDef.soundPopup, '#ffd4e5');
      playSfx('pet');
      hapticLight();
      farm.petPets = (farm.petPets || 0) + 1;
      bumpWeeklyMotto(this.st, 'pet', 1);
      saveState(this.st);
      this.cb.onToast(petDef.petToast(petName));
      this.cb.onStateChange();
      return;
    }

    if (Math.hypot(cx - this.hen.x, cy - this.hen.y) < 34) {
      this.hen.peck = true;
      this.hen.timer = 80;
      this.spawnBurst(this.hen.x, this.hen.y - 10, '#ffe066', 7, 'star');
      this.spawnPopup(this.hen.x, this.hen.y - 18, '♪ Gack!', '#fff5b8');
      playSfx('pet');
      hapticLight();
      this.cb.onToast('🐔 Kita-Huhn Berta gackert fröhlich!');
      return;
    }

    const zone = getZoneAt(tx, ty);
    if (zone && !this.isZoneUnlocked(zone.id)) {
      hapticWarning();
      this.cb.onSelectLockedZone(zone);
      this.cb.onToast(`🔒 ${zone.name} ist noch eingezäunt!`);
      return;
    }

    // Deco tool: tap existing Deco to pick up & move freely, or place ONLY on grass outside farm beds!
    if (this.tool === 'deco') {
      if (farm.decos[key]) {
        const pickedId = farm.decos[key];
        const pickedName = getAnyDecoName(pickedId);
        delete farm.decos[key];
        farm.decoInventory[pickedId] = (farm.decoInventory[pickedId] || 0) + 1;
        this.selectedDeco = pickedId;
        this.spawnBurst(cx, cy, '#f5d284', 9);
        this.spawnPopup(cx, cy - 12, `📦 ${pickedName} abgebaut`, '#fff5b8');
        playSfx('hoe');
        hapticLight();
        saveState(this.st);
        this.cb.onToast(`📦 ${pickedName} abgebaut & ausgewählt! Tippe auf ein markiertes Wiesenfeld zum kostenlosen Umstellen.`);
        this.cb.onStateChange();
        return;
      }
      if (getZoneAt(tx, ty)) {
        hapticWarning();
        this.spawnPopup(cx, cy - 12, 'Nur Pflanzen! 🌱', '#ffd4a3');
        this.cb.onToast('🌱 Pflanzbeete sind nur für Saatgut! Stelle Deko auf die markierte freie Wiese rund um Haus, Weg oder Teich.');
        return;
      }
      if (!isDecoPlaceable(tx, ty)) {
        hapticWarning();
        this.cb.onToast('Hier passt keine Deko hin – tippe auf ein markiertes Wiesenfeld!');
        return;
      }
      const selId = this.selectedDeco;
      const deco = DECOS[selId];
      const festDeco = isFestivalDeco(selId) ? FESTIVAL_DECOS[selId] : null;
      const mottoDeco = isMottoDeco(selId) ? MOTTO_DECOS[selId] : null;
      if (!deco && !festDeco && !mottoDeco) return;
      const decoName = deco ? deco.name : (festDeco ? festDeco.name : mottoDeco!.name);
      const inStock = farm.decoInventory[selId] || 0;
      if (inStock > 0) {
        farm.decoInventory[selId] = inStock - 1;
        if (farm.decoInventory[selId] === 0) delete farm.decoInventory[selId];
        farm.decos[key] = selId;
        this.spawnBurst(cx, cy, '#ffe08a', 11, 'star');
        this.spawnPopup(cx, cy - 12, `${decoName} ✓`, '#fff7d1');
        playSfx('seed');
        hapticMedium();
        saveState(this.st);
        this.cb.onToast(`🪑 ${decoName} kostenlos aus deinem Lager aufgestellt! Tippe erneut darauf zum Versetzen.`);
        this.cb.onStateChange();
        return;
      }
      if (festDeco || mottoDeco) {
        hapticWarning();
        this.cb.onToast(`🏆 ${decoName} ist eine exklusive Sonder-Deko – erspielbar über Kita-Feste & Wochen-Mottos!`);
        return;
      }
      if (this.st.sun < deco.cost) {
        hapticWarning();
        this.cb.onToast(`Du brauchst ${deco.cost} ✦ für ${deco.name} (oder tippe eine vorhandene Deko zum Umstellen an).`);
        return;
      }
      this.st.sun -= deco.cost;
      farm.decos[key] = deco.id;
      this.spawnBurst(cx, cy, '#ffe08a', 11, 'star');
      this.spawnPopup(cx, cy - 12, `-${deco.cost} ✦`, '#fff7d1');
      playSfx('seed');
      hapticMedium();
      logMilestone(this.st, '🪑', `${deco.name} im Kita-Garten aufgestellt!`);
      saveState(this.st);
      this.cb.onToast(`🪑 ${deco.name} auf der Wiese platziert! Tippe darauf, wenn du sie später umstellen möchtest.`);
      this.cb.onStateChange();
      return;
    }

    // Tapping a placed Deko with the hoe also safely packs it into decoInventory (no loss!)
    if (this.tool === 'hoe' && farm.decos[key]) {
      const removedId = farm.decos[key];
      const removedName = getAnyDecoName(removedId);
      delete farm.decos[key];
      farm.decoInventory[removedId] = (farm.decoInventory[removedId] || 0) + 1;
      this.spawnBurst(cx, cy, '#d99a5b', 8);
      this.spawnPopup(cx, cy - 12, '📦 Eingepackt!', '#ffe680');
      playSfx('hoe');
      hapticLight();
      saveState(this.st);
      this.cb.onToast(`📦 ${removedName} abgebaut & im Deko-Lager gespeichert! (Mit 🪑 Deko kostenlos umstellen)`);
      this.cb.onStateChange();
      return;
    }

    if (!zone) {
      hapticWarning();
      this.cb.onToast('Pflanzbeete liegen innerhalb der umrahmten Garten-Zonen!');
      return;
    }

    const p = farm.plots[key];

    // Smart auto-harvest when tapping a fully ripe stage-4 crop (+ Deluxe Basket harvests ALL ripe in zone!)
    if (p && p.cropId && p.stage >= 4) {
      const crop = CROPS[p.cropId];
      if (crop) {
        const harvestOne = (hx: number, hy: number, hp: { cropId: string | null; stage: number; wet: boolean }) => {
          if (!hp.cropId || hp.stage < 4) return false;
          const hc = CROPS[hp.cropId];
          if (!hc) return false;
          farm.basket[hc.id] = (farm.basket[hc.id] || 0) + 1;
          farm.harvested += 1;
          recordTodayStat(this.st, { harvests: 1 });
          hp.cropId = null;
          hp.stage = 0;
          hp.wet = false;
          this.flyingCrops.push({ cropId: hc.id, startX: hx * TILE, startY: hy * TILE - 4, t: 0, dur: 22 });
          this.spawnBurst(hx * TILE + 16, hy * TILE + 10, '#ffd954', 10, 'star');
          return true;
        };

        let totalHarvested = 0;
        if (harvestOne(tx, ty, p)) totalHarvested++;

        if (farm.upgrades?.includes('deluxe_basket')) {
          for (let zy = zone.y0; zy <= zone.y1; zy++) {
            for (let zx = zone.x0; zx <= zone.x1; zx++) {
              if (zx === tx && zy === ty) continue;
              const zp = farm.plots[`${zx},${zy}`];
              if (zp && harvestOne(zx, zy, zp)) totalHarvested++;
            }
          }
        }

        this.player.actionTimer = 16;
        this.player.actionType = 'harvest';
        this.spawnPopup(cx, cy - 14, totalHarvested > 1 ? `🧺 +${totalHarvested} Ernten!` : `+1 ${crop.name} 🧺`, '#ffe680');
        playSfx('harvest');
        hapticSuccess();
        bumpWeeklyMotto(this.st, 'harvest', totalHarvested);
        if (farm.harvested === totalHarvested) logMilestone(this.st, '🧺', `Erste ${crop.name} im Kita-Garten geerntet!`);
        saveState(this.st);
        const nowCount = farm.basket[crop.id] || 0;
        this.cb.onToast(totalHarvested > 1
          ? `🧺 Ernte-Korb Deluxe: ${totalHarvested} reife Pflanzen auf einmal in deinen Korb geerntet!`
          : `🧺 ${crop.name} in deinen Korb gelegt (jetzt ${nowCount}×)! Bereite unten Kita-Wünsche zu.`);
        this.cb.onStateChange();
        return;
      }
    }

    if (this.tool === 'hoe') {
      if (!p || !p.tilled) {
        const wetFromRain = farm.weather === 'rain';
        farm.plots[key] = { tilled: true, wet: wetFromRain, cropId: null, stage: 0 };
        let tilledCount = 1;
        this.spawnBurst(cx, cy, '#a6703f', 10);

        // Upgrade: Kupfer-Hacke tills 1 adjacent un-tilled tile in the same zone simultaneously!
        if (farm.upgrades?.includes('copper_hoe')) {
          const neighbors: Array<[number, number]> = [[tx + 1, ty], [tx - 1, ty], [tx, ty + 1], [tx, ty - 1]];
          for (const [nx, ny] of neighbors) {
            const nz = getZoneAt(nx, ny);
            if (!nz || nz.id !== zone.id) continue;
            const nk = `${nx},${ny}`;
            const np = farm.plots[nk];
            if (!np || !np.tilled) {
              farm.plots[nk] = { tilled: true, wet: wetFromRain, cropId: null, stage: 0 };
              this.spawnBurst(nx * TILE + 16, ny * TILE + 16, '#a6703f', 8);
              tilledCount++;
              break;
            }
          }
        }

        this.player.actionTimer = 16;
        this.player.actionType = 'hoe';
        this.spawnPopup(cx, cy - 12, tilledCount > 1 ? '⛏️ 2× Gegraben!' : '⛏️ Umgegraben!', '#f5dcb0');
        playSfx('hoe');
        hapticMedium();
        saveState(this.st);
        this.cb.onToast(tilledCount > 1
          ? '⛏️ Kupfer-Hacke: 2 Beete gleichzeitig umgegraben! Jetzt 🌱 säen.'
          : wetFromRain
            ? '⛏️ Beet umgegraben – der Regen macht es direkt feucht! Jetzt 🌱 säen.'
            : '⛏️ Beet umgegraben! Jetzt kannst du mit 🌱 Samen säen.');
        this.cb.onStateChange();
      } else {
        this.cb.onToast('Dieses Beet ist schon umgegraben – wähle 🌱 Säen!');
      }
    } else if (this.tool === 'seed') {
      // STRICT CHECK: Never auto-till when seeding! Must till with hoe first!
      if (!p || !p.tilled) {
        hapticWarning();
        this.spawnPopup(cx, cy - 12, 'Erst graben! ⛏️', '#ffd4a3');
        this.cb.onToast('⛏️ Grabe dieses Feld zuerst mit der Hacke um, bevor du Samen säst!');
        return;
      }
      if (farm.decos[key]) { hapticWarning(); this.cb.onToast('Hier steht bereits Deko.'); return; }
      if (p.cropId) { this.cb.onToast(`Hier wächst schon ${CROPS[p.cropId]?.name || 'eine Pflanze'} (Stufe ${p.stage + 1}/5).`); return; }
      const crop = CROPS[this.selectedSeed];
      if (!crop) return;
      if (!isCropUnlocked(this.st, crop.id)) {
        hapticWarning();
        this.spawnPopup(cx, cy - 12, `🔒 Ab ${crop.needLP} LP`, '#ffd4a3');
        this.cb.onToast(`🔒 ${crop.name}-Saatgut wird ab ${crop.needLP} ◆ LP auf deinem MBA-Lernpfad freigeschaltet!`);
        return;
      }
      if (this.st.sun < crop.cost) {
        hapticWarning();
        this.cb.onToast(`Du brauchst ${crop.cost} ✦ – löse Mathe-Aufgaben für neue Sonnenmünzen!`);
        return;
      }
      this.st.sun -= crop.cost;
      p.cropId = crop.id;
      p.stage = 0;
      if (farm.weather === 'rain') p.wet = true;
      this.player.actionTimer = 16;
      this.player.actionType = 'seed';
      this.spawnBurst(cx, cy, '#8fd158', 10);
      this.spawnPopup(cx, cy - 12, `-${crop.cost} ✦`, '#ffd4a3');
      playSfx('seed');
      hapticLight();
      saveState(this.st);
      this.cb.onToast(p.wet
        ? `🌱 ${crop.name} gesät – dank Regenwetter direkt gegossen! 🌧️`
        : `🌱 ${crop.name} gesät! Jetzt mit 💧 gießen.`);
      this.cb.onStateChange();
    } else if (this.tool === 'water') {
      if (!p || !p.tilled) {
        hapticWarning();
        this.cb.onToast('⛏️ Grabe das Feld zuerst um und säe Samen, bevor du gießt!');
        return;
      }
      if (p.wet) { this.cb.onToast('Dieses Beet ist heute schon satt gegossen! 💧'); return; }
      if (this.st.water < 1) {
        hapticWarning();
        this.cb.onToast('Gießkanne leer! Löse eine Mathe-Aufgabe für frisches Gießwasser (+💧).');
        return;
      }
      this.st.water -= 1;
      p.wet = true;
      let wateredCount = 1;
      this.spawnBurst(cx, cy - 4, '#73cbe0', 12, 'drop');

      // Upgrade: Kupfer-Gießkanne waters up to 2 adjacent tilled plots in the same zone for FREE!
      if (farm.upgrades?.includes('copper_can')) {
        const neighbors: Array<[number, number]> = [[tx + 1, ty], [tx - 1, ty], [tx, ty + 1], [tx, ty - 1]];
        for (const [nx, ny] of neighbors) {
          if (wateredCount >= 3) break;
          const nz = getZoneAt(nx, ny);
          if (!nz || nz.id !== zone.id) continue;
          const np = farm.plots[`${nx},${ny}`];
          if (np && np.tilled && !np.wet) {
            np.wet = true;
            wateredCount++;
            this.spawnBurst(nx * TILE + 16, ny * TILE + 12, '#73cbe0', 9, 'drop');
          }
        }
      }

      this.player.actionTimer = 24;
      this.player.actionType = 'water';
      this.spawnPopup(cx, cy - 12, wateredCount > 1 ? `🚿 ${wateredCount}× gegossen!` : '💧 Gegossen!', '#b8f0f7');
      playSfx('water');
      hapticLight();
      saveState(this.st);
      this.cb.onToast(wateredCount > 1
        ? `🚿 Kupfer-Gießkanne: ${wateredCount} Beete gleichzeitig mit nur 1 💧 gegossen!`
        : '💧 Erde glänzt feucht! Nach der nächsten gelösten Aufgabe wächst es weiter.');
      this.cb.onStateChange();
    } else if (this.tool === 'harvest') {
      if (p && p.cropId && p.stage < 4) {
        this.cb.onToast(`${CROPS[p.cropId]?.name} braucht noch ${4 - p.stage} Wachstumsschritt(e).`);
      } else {
        this.cb.onToast('Tippe auf eine voll ausgewachsene, glitzernde Pflanze zum Ernten!');
      }
    }
  }

  private update(): void {
    this.tick++;
    if(document.querySelector('.learning'))this.keys={};
    const pl = this.player;
    const kx = (this.keys['ArrowRight'] || this.keys['KeyD'] ? 1 : 0) - (this.keys['ArrowLeft'] || this.keys['KeyA'] ? 1 : 0);
    const ky = (this.keys['ArrowDown'] || this.keys['KeyS'] ? 1 : 0) - (this.keys['ArrowUp'] || this.keys['KeyW'] ? 1 : 0);

    if (this.mode === 'indoor') {
      if (this.indoorPetHappyTimer > 0) this.indoorPetHappyTimer--;
      if (kx !== 0 || ky !== 0) {
        pl.targetX = null;
        pl.targetY = null;
        this.indoorPendingSpot = null;
        const spd = 2.6;
        pl.x = Math.max(202, Math.min(396, pl.x + kx * spd));
        pl.y = Math.max(206, Math.min(396, pl.y + ky * spd));
        pl.dir = Math.abs(kx) > Math.abs(ky) ? (kx > 0 ? 'right' : 'left') : (ky > 0 ? 'down' : 'up');
        pl.walkTick++;
      } else if (pl.targetX !== null && pl.targetY !== null) {
        const dx = pl.targetX - pl.x;
        const dy = pl.targetY - pl.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 4.2) {
          pl.x = pl.targetX;
          pl.y = pl.targetY;
          pl.targetX = null;
          pl.targetY = null;
          if (this.indoorPendingSpot) {
            const spotId = this.indoorPendingSpot;
            this.indoorPendingSpot = null;
            this.executeIndoorSpot(spotId);
          }
        } else {
          const spd = 3.5;
          pl.x += (dx / dist) * spd;
          pl.y += (dy / dist) * spd;
          pl.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
          pl.walkTick++;
        }
      }
      this.particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.life--; });
      this.particles = this.particles.filter(p => p.life > 0);
      this.popups.forEach(p => { p.y -= 0.45; p.life--; });
      this.popups = this.popups.filter(p => p.life > 0);
      return;
    }

    if (kx !== 0 || ky !== 0) {
      pl.targetX = null;
      pl.targetY = null;
      pl.pendingAction = null;
      pl.pendingAnimal = null;
      const spd = 2.6;
      const nx = pl.x + kx * spd;
      const ny = pl.y + ky * spd;
      const zX = getZoneAt(Math.floor(nx / TILE), Math.floor(pl.y / TILE));
      const zY = getZoneAt(Math.floor(pl.x / TILE), Math.floor(ny / TILE));
      if (!isSolid(Math.floor(nx / TILE), Math.floor(pl.y / TILE)) && (!zX || this.isZoneUnlocked(zX.id))) pl.x = nx;
      if (!isSolid(Math.floor(pl.x / TILE), Math.floor(ny / TILE)) && (!zY || this.isZoneUnlocked(zY.id))) pl.y = ny;
      pl.dir = Math.abs(kx) > Math.abs(ky) ? (kx > 0 ? 'right' : 'left') : (ky > 0 ? 'down' : 'up');
      pl.walkTick++;
    } else if (pl.targetX !== null && pl.targetY !== null) {
      const dx = pl.targetX - pl.x;
      const dy = pl.targetY - pl.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 3.6) {
        pl.x = pl.targetX;
        pl.y = pl.targetY;
        pl.targetX = null;
        pl.targetY = null;
        if (pl.pendingAnimal) {
          const which = pl.pendingAnimal;
          pl.pendingAnimal = null;
          pl.dir = 'up';
          this.petAnimal(which);
        } else if (pl.pendingAction) {
          const act = pl.pendingAction;
          pl.pendingAction = null;
          const adx = act.tx * TILE + 16 - pl.x;
          const ady = act.ty * TILE + 16 - pl.y;
          pl.dir = Math.abs(adx) > Math.abs(ady) ? (adx >= 0 ? 'right' : 'left') : (ady >= 0 ? 'down' : 'up');
          this.performTileAction(act.tx, act.ty);
        }
      } else {
        const spd = 3.2;
        pl.x += (dx / dist) * spd;
        pl.y += (dy / dist) * spd;
        pl.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        pl.walkTick++;
      }
    }
    if (pl.actionTimer > 0) pl.actionTimer--;

    // Smooth Stardew-Mobile camera follow when zoomed in (yields immediately to finger-drag panning)
    if (this.zoom && !this.panLocked) {
      const vw = WORLD_W / this.ZOOM_SCALE;
      const vh = WORLD_H / this.ZOOM_SCALE;
      const target = this.clampCamOffset(pl.x - vw / 2, pl.y - vh / 2 - 14);
      this.camOx += (target.ox - this.camOx) * 0.14;
      this.camOy += (target.oy - this.camOy) * 0.14;
    }

    // Cat Milo
    this.cat.timer--;
    if (this.cat.timer <= 0) {
      const r = Math.random();
      if (r < 0.45) { this.cat.sleep = true; this.cat.vx = 0; this.cat.vy = 0; this.cat.timer = 170 + Math.floor(Math.random() * 120); }
      else if (r < 0.72) { this.cat.sleep = false; this.cat.vx = 0; this.cat.vy = 0; this.cat.timer = 95; }
      else {
        this.cat.sleep = false;
        const a = Math.random() * Math.PI * 2;
        this.cat.vx = Math.cos(a) * 0.65;
        this.cat.vy = Math.sin(a) * 0.65;
        this.cat.timer = 70;
      }
    }
    if (!this.cat.sleep && (this.cat.vx || this.cat.vy)) {
      const nx = this.cat.x + this.cat.vx;
      const ny = this.cat.y + this.cat.vy;
      const tx = Math.floor(nx / TILE), ty = Math.floor(ny / TILE);
      if (!isSolid(tx, ty) && tx >= 6 && tx <= 13 && ty >= 4 && ty <= 5) { this.cat.x = nx; this.cat.y = ny; }
      else { this.cat.vx *= -1; this.cat.vy *= -1; }
    }

    // Chicken Berta
    this.hen.timer--;
    if (this.hen.timer <= 0) {
      const r = Math.random();
      if (r < 0.45) { this.hen.peck = true; this.hen.vx = 0; this.hen.vy = 0; this.hen.timer = 75; }
      else if (r < 0.7) { this.hen.peck = false; this.hen.vx = 0; this.hen.vy = 0; this.hen.timer = 65; }
      else {
        this.hen.peck = false;
        const a = Math.random() * Math.PI * 2;
        this.hen.vx = Math.cos(a) * 0.55;
        this.hen.vy = Math.sin(a) * 0.55;
        this.hen.timer = 60;
      }
    }
    if (!this.hen.peck && (this.hen.vx || this.hen.vy)) {
      const nx = this.hen.x + this.hen.vx;
      const ny = this.hen.y + this.hen.vy;
      const tx = Math.floor(nx / TILE), ty = Math.floor(ny / TILE);
      if (!isSolid(tx, ty) && tx >= 6 && tx <= 10 && ty >= 9 && ty <= 11) { this.hen.x = nx; this.hen.y = ny; }
      else { this.hen.vx *= -1; this.hen.vy *= -1; }
    }

    // Random Wildlife Visitors (Deer, Rabbit, Hedgehog, Fox)
    if (!this.visitor) {
      const visit=this.st.visits;
      if(visit && visit.steps>=8 && Date.now()>=visit.after && !document.hidden && !document.querySelector('.learning,dialog[open]')){
        visit.steps=0;visit.after=Date.now()+600000;saveState(this.st);
        const fresh=WILDLIFE_IDS.filter(id=>!this.st.farm32.spottedWildlife?.includes(id));
        this.spawnWildlifeVisitor(fresh[Math.floor(Math.random()*fresh.length)]);
      }
    } else {
      const v = this.visitor;
      if (v.phase === 'entering' || v.phase === 'leaving') {
        const dx = v.targetX - v.x;
        const dy = v.targetY - v.y;
        const dist = Math.hypot(dx, dy);
        if (Math.abs(dx) > 1) v.flipX = dx < 0;
        const spd = v.id === 'rabbit' ? 1.55 : v.id === 'hedgehog' ? 0.72 : 1.15;
        if (dist < 3) {
          v.x = v.targetX;
          v.y = v.targetY;
          if (v.phase === 'entering') {
            v.phase = 'visiting';
          } else {
            this.visitor = null;
          }
        } else {
          v.x += (dx / dist) * spd;
          v.y += (dy / dist) * spd;
          v.stepTick++;
        }
      } else {
        v.stayTimer--;
        if (v.stayTimer % 95 === 0) v.flipX = !v.flipX;
        if (v.stayTimer <= 0) {
          v.phase = 'leaving';
          v.targetX = 7.5 * TILE;
          v.targetY = 13.7 * TILE;
        }
      }
    }

    this.butterflies.forEach(b => {
      b.phase += 0.12;
      b.x += b.vx + Math.sin(b.phase * 0.4) * 0.45;
      b.y += b.vy + Math.cos(b.phase * 0.5) * 0.4;
      if (b.x < 48 || b.x > WORLD_W - 48) b.vx *= -1;
      if (b.y < 72 || b.y > WORLD_H - 56) b.vy *= -1;
    });

    this.particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.life--; });
    this.particles = this.particles.filter(p => p.life > 0);
    this.popups.forEach(p => { p.y -= 0.65; p.life--; });
    this.popups = this.popups.filter(p => p.life > 0);
    this.flyingCrops.forEach(fc => { fc.t += 1; });
    this.flyingCrops = this.flyingCrops.filter(fc => fc.t < fc.dur);

    // Update animated weather particles (rain streaks / drifting petals / leaves / snowflakes)
    const w = this.st.farm32.weather;
    if (w === 'rain') {
      this.weatherDrops.forEach(d => {
        d.x -= d.spd * 1.4;
        d.y += d.spd * 4.2;
        if (d.y > WORLD_H) { d.y = -8; d.x = Math.random() * (WORLD_W + 60); }
        if (d.x < -10) d.x = WORLD_W + 10;
      });
    } else if (w === 'breeze') {
      this.weatherDrops.forEach(d => {
        d.phase += 0.05;
        d.x += Math.sin(d.phase) * 0.45 + 0.35;
        d.y += d.spd * 0.55;
        if (d.y > WORLD_H) { d.y = -6; d.x = Math.random() * WORLD_W; }
        if (d.x > WORLD_W + 6) d.x = -4;
      });
    }
  }

  private renderIndoor(): void {
    const ctx = this.ctx;
    const farm = this.st.farm32;
    const pl = this.player;

    ctx.save();
    ctx.setTransform(HD_SCALE, 0, 0, HD_SCALE, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, WORLD_W, WORLD_H);

    // 1. Cozy HD Pixel-Art Kita-Haus Interior (1024x896 Retina)
    drawSpriteToCanvas(ctx, 'kita_interior', 0, 0);

    // 2. Live Window Weather & Evening Mood inside BOTH windows!
    const windows = [
      { x: 222, y: 74, w: 66, h: 52 }, // Main garden window
      { x: 374, y: 74, w: 46, h: 42 }  // Study nook window
    ];
    for (const win of windows) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(win.x, win.y, win.w, win.h);
      ctx.clip();
      if (farm.evening) {
        ctx.fillStyle = 'rgba(20, 34, 72, 0.56)';
        ctx.fillRect(win.x, win.y, win.w, win.h);
        // Tiny twinkling night stars outside the window
        ctx.fillStyle = `rgba(255, 246, 184, ${(0.55 + 0.4 * Math.sin(this.tick * 0.08)).toFixed(2)})`;
        ctx.fillRect(win.x + 12, win.y + 10, 2, 2);
        ctx.fillRect(win.x + win.w - 14, win.y + 16, 2, 2);
      }
      if (farm.weather === 'rain' && farm.season !== 'winter') {
        ctx.fillStyle = 'rgba(42, 74, 108, 0.24)';
        ctx.fillRect(win.x, win.y, win.w, win.h);
        ctx.strokeStyle = 'rgba(210, 240, 255, 0.72)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rx = win.x + ((i * 11 + this.tick * 0.7) % win.w);
          const ry = win.y + ((i * 17 + this.tick * 2.1) % win.h);
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 3, ry + 7);
        }
        ctx.stroke();
      } else if (farm.season === 'winter') {
        ctx.fillStyle = 'rgba(225, 242, 255, 0.22)';
        ctx.fillRect(win.x, win.y, win.w, win.h);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        for (let i = 0; i < 9; i++) {
          const sx = win.x + ((i * 9 + Math.sin(this.tick * 0.04 + i) * 5 + win.w) % win.w);
          const sy = win.y + ((i * 13 + this.tick * 0.55) % win.h);
          ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
        }
      }
      ctx.restore();
    }

    // 3. Animated Crackling Fireplace Glow & Flame!
    const flicker = 0.82 + 0.18 * Math.sin(this.tick * 0.23) * Math.cos(this.tick * 0.13);
    const fireGlow = ctx.createRadialGradient(142, 128, 4, 142, 128, 44 * flicker);
    fireGlow.addColorStop(0, 'rgba(255, 196, 84, 0.36)');
    fireGlow.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = fireGlow;
    ctx.beginPath();
    ctx.arc(142, 128, 44 * flicker, 0, Math.PI * 2);
    ctx.fill();
    // Rising hearth embers
    for (let i = 0; i < 3; i++) {
      const p = ((this.tick * 0.5 + i * 19) % 28) / 28;
      const ex = 138 + Math.sin(this.tick * 0.1 + i * 2) * 5;
      const ey = 132 - p * 16;
      ctx.fillStyle = `rgba(255, 232, 140, ${((1 - p) * 0.75).toFixed(2)})`;
      ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
    }

    // 4. Gentle Rising Steam over Stove Copper Pot & Study Tea Mug
    const steamSources = [
      { x: 76, y: 118 },  // Kitchen copper pot
      { x: 406, y: 146 }  // Study desk tea mug
    ];
    for (const src of steamSources) {
      for (let i = 0; i < 3; i++) {
        const p = ((this.tick * 0.4 + i * 14) % 36) / 36;
        const sx = src.x + Math.sin(p * Math.PI * 2 + i) * 3.5;
        const sy = src.y - p * 18;
        ctx.fillStyle = `rgba(255, 252, 242, ${((1 - p) * 0.52).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 + p * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Live Golden Sparkles inside the Vitrine Cabinet for Pinned Medals!
    const pinnedCount = (farm.showcase || []).length;
    if (pinnedCount > 0) {
      const shelfPts = [
        [312, 114], [332, 114],
        [312, 134], [332, 134]
      ];
      for (let i = 0; i < Math.min(4, pinnedCount); i++) {
        const [mx, my] = shelfPts[i];
        const gl = 0.5 + 0.5 * Math.sin(this.tick * 0.1 + i * 1.7);
        ctx.fillStyle = `rgba(255, 234, 128, ${gl.toFixed(2)})`;
        ctx.fillRect(mx - 1, my - 3, 2, 6);
        ctx.fillRect(mx - 3, my - 1, 6, 2);
      }
    }

    // 6. Customized Companion Pet curled up happily in the Cozy Pet Basket!
    const petDef = getPetDef(farm.pet?.kind);
    const petAwake = this.indoorPetHappyTimer > 0;
    const petSuffix = petAwake ? (Math.floor(this.tick / 14) % 2 === 0 ? 'sit_0' : 'sit_1') : 'sleep';
    const petBounce = petAwake ? Math.round(Math.abs(Math.sin(this.tick * 0.22)) * 4) : 0;
    drawSoftShadow(ctx, 456, 396, 12, 5);
    drawSpriteToCanvas(ctx, `${petDef.spritePrefix}_${petSuffix}`, 440, 366 - petBounce);
    if (!petAwake && Math.floor(this.tick / 28) % 2 === 0) {
      ctx.fillStyle = '#fff9e6';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('zZ', 470, 372);
    }

    for(const a of this.residents())drawActor(ctx,a,this.tick,0,this.highlight(a.id));
    // 7. Customized Mina Avatar walking smoothly inside the Kita-Haus!
    const moving = pl.targetX !== null || this.keys['ArrowUp'] || this.keys['ArrowDown'] || this.keys['ArrowLeft'] || this.keys['ArrowRight'] || this.keys['KeyW'] || this.keys['KeyA'] || this.keys['KeyS'] || this.keys['KeyD'];
    const f = moving ? [1, 0, 2, 0][Math.floor(pl.walkTick / 7) % 4] : 0;
    const sprName = `mina_${pl.dir}_${f}`;
    drawSoftShadow(ctx, pl.x, pl.y + 8, 12, 4.5);
    drawCustomizedAvatarSprite(ctx, farm.avatar, sprName, pl.x - 16, pl.y - 32);

    // 8. Evening Cozy Ambience (warm lamp pools + ceiling fairy lights)
    if (farm.evening) {
      ctx.fillStyle = 'rgba(22, 18, 42, 0.28)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      const warmLamps = [
        { x: 416, y: 132, r: 58 }, // Brass desk lamp
        { x: 468, y: 312, r: 62 }, // Standing reading lamp
        { x: 142, y: 128, r: 72 }  // Crackling fireplace
      ];
      for (const l of warmLamps) {
        const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
        g.addColorStop(0, 'rgba(255, 224, 130, 0.34)');
        g.addColorStop(1, 'rgba(255, 190, 90, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Twinkling ceiling fairy lights
      for (let i = 0; i < 10; i++) {
        const fx = 104 + i * 24;
        const fy = 54 + Math.sin(i * 0.9) * 6;
        const a = 0.45 + 0.5 * Math.abs(Math.sin(this.tick * 0.06 + i * 1.1));
        ctx.fillStyle = `rgba(255, 240, 165, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 9. Crisp Stardew-Style Floating Labels over all 6 Interactive Corners
    const dueCount = getSrsOverview(this.st).dailyQueue.length;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    INDOOR_SPOTS.forEach((spot, idx) => {
      const bob = Math.sin(this.tick * 0.055 + idx * 1.1) * 1.6;
      const bx = Math.round(spot.badgeX);
      const by = Math.round(spot.badgeY + bob);
      const txt = spot.id === 'study' && dueCount > 0 ? `${spot.label} · 💧${dueCount}` : spot.label;
      const w = Math.max(54, Math.round(ctx.measureText(txt).width) + 14);
      const h = 18;
      const isPending = this.indoorPendingSpot === spot.id;

      ctx.fillStyle = isPending ? 'rgba(242, 190, 84, 0.96)' : 'rgba(58, 34, 20, 0.84)';
      ctx.beginPath();
      ctx.roundRect(bx - w / 2, by - h / 2, w, h, 9);
      ctx.fill();
      ctx.strokeStyle = isPending ? '#452414' : 'rgba(245, 224, 178, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = isPending ? '#2c1808' : '#fff8e7';
      ctx.fillText(txt, bx, by + 0.5);
    });
    ctx.textBaseline = 'alphabetic';

    // 10. Particles & Popups
    this.particles.forEach(p => {
      const px = Math.round(p.x), py = Math.round(p.y);
      ctx.fillStyle = p.color;
      if (p.kind === 'heart') {
        ctx.fillRect(px - 2, py - 2, 2, 2); ctx.fillRect(px + 2, py - 2, 2, 2);
        ctx.fillRect(px - 2, py, 6, 2); ctx.fillRect(px, py + 2, 2, 2);
      } else {
        ctx.fillRect(px, py, 3, 3);
      }
    });
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    this.popups.forEach(p => {
      ctx.fillStyle = '#3a2214';
      ctx.fillText(p.text, Math.round(p.x) + 1.5, Math.round(p.y) + 1.5);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
    });

    ctx.restore();
  }

  private render(): void {
    if (!cachedManifest) return;
    if (this.mode === 'indoor') {
      this.renderIndoor();
      return;
    }
    const ctx = this.ctx;
    const cam = this.getCamera();
    const farm = this.st.farm32;
    const s = farm.season;

    ctx.save();
    ctx.setTransform(HD_SCALE, 0, 0, HD_SCALE, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, WORLD_W, WORLD_H);
    ctx.scale(cam.scale, cam.scale);
    ctx.translate(-Math.round(cam.ox), -Math.round(cam.oy));

    // 1. Ground & Soil Tiles + Organic Mossy Grass-Path Transitions
    const tuftCol = s === 'autumn' ? '#9e7c38' : s === 'winter' ? '#d8e6ed' : '#538a3b';
    for (let ty = 0; ty < ROWS; ty++) {
      for (let tx = 0; tx < COLS; tx++) {
        const gx = tx * TILE, gy = ty * TILE;
        if (isPath(tx, ty)) {
          drawSpriteToCanvas(ctx, `path_${s}`, gx, gy);
          // Soft grass edge tufts where grass borders the path
          ctx.fillStyle = tuftCol;
          if (!isPath(tx - 1, ty)) { ctx.fillRect(gx, gy + 4, 2, 5); ctx.fillRect(gx, gy + 18, 3, 6); }
          if (!isPath(tx + 1, ty)) { ctx.fillRect(gx + 30, gy + 7, 2, 5); ctx.fillRect(gx + 29, gy + 21, 3, 5); }
          if (!isPath(tx, ty - 1)) { ctx.fillRect(gx + 6, gy, 5, 2); ctx.fillRect(gx + 20, gy, 5, 2); }
          if (!isPath(tx, ty + 1)) { ctx.fillRect(gx + 9, gy + 30, 5, 2); ctx.fillRect(gx + 22, gy + 30, 4, 2); }
        } else {
          const v = ((tx * 7 + ty * 13) % 7 === 0) ? 2 : ((tx + ty) % 2);
          drawSpriteToCanvas(ctx, `grass_${s}_${v}`, gx, gy);
        }
        const p = farm.plots[`${tx},${ty}`];
        if (p && p.tilled) drawSpriteToCanvas(ctx, p.wet ? 'soil_wet' : 'soil_dry', gx, gy);
      }
    }

    // 2. Pond (+ Rain ripples on rainy days!)
    paintValley(ctx,s,this.tick);
    const pondKey = s === 'winter' ? 'pond_win' : `pond_${Math.floor(this.tick / 20) % 3}`;
    drawSpriteToCanvas(ctx, pondKey, 11 * TILE, 9 * TILE);
    if (farm.weather === 'rain' && s !== 'winter') {
      const rp = (this.tick % 24) / 24;
      ctx.strokeStyle = `rgba(220, 245, 255, ${(1 - rp) * 0.65})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(12.2 * TILE, 9.7 * TILE, 3 + rp * 10, 1.5 + rp * 5, 0, 0, Math.PI * 2); ctx.stroke();
      const rp2 = ((this.tick + 12) % 24) / 24;
      ctx.strokeStyle = `rgba(220, 245, 255, ${(1 - rp2) * 0.65})`;
      ctx.beginPath(); ctx.ellipse(12.9 * TILE, 10.2 * TILE, 2 + rp2 * 9, 1 + rp2 * 4, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // 3. Outer Perimeter Fences
    for (let ty = 0; ty < ROWS; ty++) {
      for (let tx = 0; tx < COLS; tx++) {
        if (isFence(tx, ty)) drawSpriteToCanvas(ctx, `fence_${fenceMask(tx, ty)}`, tx * TILE, ty * TILE);
      }
    }

    // 4. Inner Fenced Bed Zone Borders (open gate if unlocked, closed fence + lock sign if locked!)
    GARDEN_ZONES.forEach(z => drawZoneFenceOverlay(ctx, z, this.isZoneUnlocked(z.id)));

    // 4b. When Deco tool is active, softly mark valid grass-only Deco spots (NEVER inside beds!)
    if (this.tool === 'deco') {
      const pulse = 0.22 + 0.1 * Math.sin(this.tick * 0.08);
      for (let ty = 4; ty <= 11; ty++) {
        for (let tx = 2; tx <= 13; tx++) {
          const k = `${tx},${ty}`;
          if (farm.decos[k]) {
            const gx = tx * TILE, gy = ty * TILE;
            ctx.fillStyle = '#ffe066';
            ctx.fillRect(gx + 1, gy + 1, 7, 2); ctx.fillRect(gx + 1, gy + 1, 2, 7);
            ctx.fillRect(gx + 24, gy + 1, 7, 2); ctx.fillRect(gx + 29, gy + 1, 2, 7);
            ctx.fillRect(gx + 1, gy + 29, 7, 2); ctx.fillRect(gx + 1, gy + 24, 2, 7);
            ctx.fillRect(gx + 24, gy + 29, 7, 2); ctx.fillRect(gx + 29, gy + 24, 2, 7);
          } else if (isDecoPlaceable(tx, ty)) {
            const gx = tx * TILE, gy = ty * TILE;
            ctx.fillStyle = `rgba(255, 250, 224, ${pulse.toFixed(2)})`;
            ctx.fillRect(gx + 3, gy + 3, TILE - 6, TILE - 6);
            ctx.fillStyle = 'rgba(255, 245, 184, 0.72)';
            ctx.fillRect(gx + 3, gy + 3, 4, 2); ctx.fillRect(gx + 3, gy + 3, 2, 4);
            ctx.fillRect(gx + 25, gy + 27, 4, 2); ctx.fillRect(gx + 27, gy + 25, 2, 4);
          }
        }
      }
    }

    // 5. Y-Sorted Entities (with soft Stardew-style ground shadows!)
    const drawables: Array<{ y: number; draw: () => void }> = [];
    const hausStage = getKitaHausStage(farm.ordersDone || 0);

    drawables.push({
      y: 4 * TILE,
      draw: () => {
        drawSoftShadow(ctx, 8 * TILE, 3.88 * TILE, 60, 8);
        const cotKey = farm.evening ? 'cottage_eve' : (s === 'winter' ? 'cottage_win' : 'cottage_day');
        const cx0 = 6 * TILE;
        const cy0 = Math.round(0.9 * TILE);
        drawSpriteToCanvas(ctx, cotKey, cx0, cy0);

        // Visible Kita-Haus Upgrade Stage 1 (2+ Kita orders): Blooming door wreath & porch flowers!
        if (hausStage >= 1) {
          const wx = cx0 + 83, wy = cy0 + 69;
          ctx.fillStyle = '#3a7a42';
          ctx.beginPath(); ctx.arc(wx, wy, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#8b572a';
          ctx.beginPath(); ctx.arc(wx, wy, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff6b8b'; ctx.fillRect(wx - 4, wy - 2, 2, 2); ctx.fillRect(wx + 2, wy - 3, 2, 2);
          ctx.fillStyle = '#ffe066'; ctx.fillRect(wx - 1, wy + 2, 2, 2);
        }

        // Visible Kita-Haus Upgrade Stage 2 (5+ Kita orders): Festive bunting & warm glowing string lights!
        if (hausStage >= 2) {
          ctx.fillStyle = '#472511';
          ctx.fillRect(cx0 + 10, cy0 + 49, 108, 2);
          const cols = ['#ff7a8a', '#ffe066', '#72d4a0', '#7cc7f2', '#f7a659'];
          for (let i = 0; i < 9; i++) {
            const lx = cx0 + 15 + i * 12;
            const ly = cy0 + 51 + (i % 2 === 0 ? 1 : 0);
            ctx.fillStyle = cols[i % cols.length];
            ctx.fillRect(lx, ly, 5, 4);
            if (farm.evening) {
              ctx.fillStyle = 'rgba(255, 236, 140, 0.45)';
              ctx.beginPath(); ctx.arc(lx + 2, ly + 2, 7, 0, Math.PI * 2); ctx.fill();
            }
          }
        }

        // Visible Kita-Haus Upgrade Stage 3 (10+ Kita orders): Mini Kita herb planter + spinning pinwheel!
        if (hausStage >= 3) {
          const px = cx0 + 42, py = cy0 + 84;
          ctx.fillStyle = '#5c3417'; ctx.fillRect(px, py, 16, 8);
          ctx.fillStyle = '#8fd158'; ctx.fillRect(px + 2, py - 3, 12, 4);
          ctx.fillStyle = '#ff6b6b'; ctx.fillRect(px + 4, py - 5, 3, 3);
          ctx.fillStyle = '#ffe066'; ctx.fillRect(px + 10, py - 5, 3, 3);
          // Spinning pinwheel beside right porch
          const wx = cx0 + 114, wy = cy0 + 76;
          ctx.fillStyle = '#633c1b'; ctx.fillRect(wx, wy, 2, 16);
          const spin = Math.floor(this.tick / 10) % 2;
          ctx.fillStyle = spin ? '#ff7a8a' : '#ffe066';
          ctx.fillRect(wx - 4, wy - 4, 4, 4); ctx.fillRect(wx + 2, wy + 1, 4, 4);
          ctx.fillStyle = spin ? '#7cc7f2' : '#72d4a0';
          ctx.fillRect(wx + 2, wy - 4, 4, 4); ctx.fillRect(wx - 4, wy + 1, 4, 4);
        }

        const sp = (this.tick * 0.25) % 28;
        ctx.fillStyle = farm.evening ? 'rgba(255,245,220,0.52)' : 'rgba(255,255,255,0.65)';
        ctx.fillRect(Math.round(cx0 + 98 + Math.sin(this.tick * 0.06) * 3), Math.round(cy0 - sp * 0.6), 6, 5);
        ctx.fillRect(Math.round(cx0 + 102 + Math.cos(this.tick * 0.05) * 3), Math.round(cy0 - ((sp + 14) % 28) * 0.6), 4, 4);
      }
    });

    const hasUnreadMail = Array.isArray(farm.mail) && farm.mail.some(m => !m.read || (!m.claimed && (m.giftSun || m.giftWater)));
    drawables.push({
      y: 3.95 * TILE,
      draw: () => {
        drawSoftShadow(ctx, 5 * TILE + 16, 3 * TILE + 29, 10, 4);
        drawSpriteToCanvas(ctx, 'mailbox', 5 * TILE, 3 * TILE);
        if (hasUnreadMail) {
          const bob = Math.round(Math.sin(this.tick * 0.12) * 3);
          const mx = 5 * TILE + 9;
          const my = 3 * TILE - 12 + bob;
          ctx.fillStyle = '#472511'; ctx.fillRect(mx - 1, my - 1, 16, 12);
          ctx.fillStyle = '#fff8e1'; ctx.fillRect(mx, my, 14, 10);
          ctx.fillStyle = '#d95b43'; ctx.fillRect(mx + 2, my + 2, 10, 2);
          ctx.fillStyle = '#f2be54'; ctx.fillRect(mx + 5, my + 4, 4, 3);
        }
      }
    });

    [[1.4, 0.6], [12.5, 0.6], [1.3, 10.6], [12.7, 10.6]].forEach(([tx, ty]) => {
      drawables.push({
        y: (ty + 2.1) * TILE,
        draw: () => {
          drawSoftShadow(ctx, (tx + 1.0) * TILE, (ty + 2.05) * TILE, 22, 7);
          drawSpriteToCanvas(ctx, `tree_${s}`, tx * TILE, ty * TILE);
        }
      });
    });

    drawables.push({y:106,draw:()=>courtyard(ctx,this.st,this.tick)});
    for(const a of this.residents())drawables.push({y:a.y,draw:()=>drawActor(ctx,a,this.tick,formOf(this.st),this.highlight(a.id))});
    if(this.st.year)drawables.push({y:125,draw:()=>pixelGift(ctx,this.st,this.tick)});
    Object.entries(farm.plots).forEach(([k, p]) => {
      if (!p.cropId) return;
      const [tx, ty] = k.split(',').map(Number);
      const sway = p.stage >= 2 ? Math.round(Math.sin(this.tick * 0.055 + tx * 1.1 + ty) * 0.9) : 0;
      drawables.push({
        y: ty * TILE + 26,
        draw: () => {
          drawSpriteToCanvas(ctx, `crop_${p.cropId}_${p.stage}`, tx * TILE + sway, ty * TILE - (p.stage >= 3 ? 3 : 0));
          sproutFlag(ctx,p,tx*TILE,ty*TILE);
          if (p.stage >= 4 && Math.floor((this.tick + tx * 11 + ty * 7) / 14) % 3 === 0) {
            ctx.fillStyle = '#fff9c4';
            ctx.fillRect(tx * TILE + 23, ty * TILE + 3, 4, 4);
            ctx.fillStyle = '#ffd954';
            ctx.fillRect(tx * TILE + 21, ty * TILE + 4, 8, 2);
            ctx.fillRect(tx * TILE + 24, ty * TILE + 1, 2, 8);
          }
        }
      });
    });

    // Built Long-Term Landmarks: Seerosen-Gartenteich & Holz-Gewächshaus!
    if (hasLandmark(this.st, 'pond')) {
      drawables.push({
        y: 10.7 * TILE,
        draw: () => {
          drawGardenPond(ctx, 10.95 * TILE, 8.95 * TILE, this.tick, farm.evening);
        }
      });
    }
    if (hasLandmark(this.st, 'greenhouse')) {
      drawables.push({
        y: 3.9 * TILE,
        draw: () => {
          drawGardenGreenhouse(ctx, 9.63 * TILE, 1.55 * TILE, this.tick, farm.evening, s === 'winter');
        }
      });
    }

    Object.entries(farm.decos).forEach(([k, id]) => {
      const [tx, ty] = k.split(',').map(Number);
      drawables.push({
        y: ty * TILE + 28,
        draw: () => {
          drawSoftShadow(ctx, tx * TILE + 16, ty * TILE + 27, 12, 4);
          if (isFestivalDeco(id)) {
            drawFestivalDeco(ctx, id, tx * TILE, ty * TILE - 2);
          } else if (isMottoDeco(id)) {
            drawMottoDeco(ctx, id, tx * TILE, ty * TILE - 2, farm.evening);
          } else {
            drawSpriteToCanvas(ctx, `deco_${id}`, tx * TILE, ty * TILE - 2);
          }
          if ((id === 'lantern' || id === 'lantern_arch') && farm.evening) {
            ctx.fillStyle = 'rgba(255, 232, 130, 0.28)';
            ctx.beginPath(); ctx.arc(tx * TILE + 16, ty * TILE + 12, 32, 0, Math.PI * 2); ctx.fill();
          }
        }
      });
    });

    // Celebratory floating Kita-Fest balloons above cottage if a festival has been celebrated!
    if ((farm.festivalsDone?.length || 0) > 0) {
      const bCols = ['#ff7da8', '#ffe066', '#7cc7f2', '#72d4a0'];
      drawables.push({
        y: 4.1 * TILE,
        draw: () => {
          bCols.forEach((col, bi) => {
            const bx = Math.round(5.6 * TILE + bi * 44 + Math.sin(this.tick * 0.04 + bi) * 3);
            const by = Math.round(0.65 * TILE + Math.cos(this.tick * 0.05 + bi * 1.4) * 4);
            ctx.fillStyle = '#5c3b20'; ctx.fillRect(bx + 3, by + 9, 1, 12);
            ctx.fillStyle = '#3a2214'; ctx.fillRect(bx - 1, by - 1, 9, 10);
            ctx.fillStyle = col; ctx.fillRect(bx, by, 7, 8);
            ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(bx + 1, by + 1, 2, 2);
          });
        }
      });
    }

    drawables.push({
      y: this.cat.y + 10,
      draw: () => {
        drawSoftShadow(ctx, this.cat.x, this.cat.y + 8, 9, 4);
        const petDef = getPetDef(farm.pet?.kind);
        const suffix = this.cat.sleep ? 'sleep' : (Math.floor(this.tick / 28) % 2 === 0 ? 'sit_0' : 'sit_1');
        drawSpriteToCanvas(ctx, `${petDef.spritePrefix}_${suffix}`, this.cat.x - 16, this.cat.y - 20);
        if (this.cat.sleep && Math.floor(this.tick / 25) % 2 === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px monospace';
          ctx.fillText('zZ', Math.round(this.cat.x + 8), Math.round(this.cat.y - 10));
        }
      }
    });

    drawables.push({
      y: this.hen.y + 10,
      draw: () => {
        drawSoftShadow(ctx, this.hen.x, this.hen.y + 8, 8, 3.5);
        drawSpriteToCanvas(ctx, this.hen.peck ? 'hen_peck' : 'hen_stand', this.hen.x - 16, this.hen.y - 20);
      }
    });

    if (this.visitor) {
      const v = this.visitor;
      const def = WILDLIFE[v.id];
      const moving = v.phase !== 'visiting';
      const frame: 0 | 1 = moving ? (Math.floor(v.stepTick / 10) % 2 as 0 | 1) : (Math.floor(this.tick / 35) % 2 as 0 | 1);
      const hopY = moving && def.hop ? Math.round(Math.abs(Math.sin(v.stepTick * 0.25)) * 7) : 0;
      const scale = v.id === 'deer' ? 1.95 : v.id === 'hedgehog' ? 1.45 : 1.7;
      drawables.push({
        y: v.y + 9,
        draw: () => {
          drawSoftShadow(ctx, v.x, v.y + 4, v.id === 'deer' ? 11 : 8, 3.5);
          drawWildlifeSprite(ctx, v.id, frame, v.flipX, v.x, v.y - hopY, scale);
          if (!v.greeted && v.phase !== 'leaving' && Math.floor(this.tick / 16) % 2 === 0) {
            ctx.fillStyle = '#ffe066';
            ctx.fillRect(Math.round(v.x - 1), Math.round(v.y - 30 - hopY), 3, 7);
            ctx.fillRect(Math.round(v.x - 3), Math.round(v.y - 28 - hopY), 7, 3);
          }
        }
      });
    }

    const pl = this.player;
    drawables.push({
      y: pl.y + 8,
      draw: () => {
        drawSoftShadow(ctx, pl.x, pl.y + 7, 10, 4);
        let sprName: string;
        if (pl.actionTimer > 0 && pl.actionType === 'water') {
          sprName = pl.dir === 'left' ? 'mina_water_l' : 'mina_water_r';
        } else {
          const moving = pl.targetX !== null || this.keys['ArrowUp'] || this.keys['ArrowDown'] || this.keys['ArrowLeft'] || this.keys['ArrowRight'] || this.keys['KeyW'] || this.keys['KeyA'] || this.keys['KeyS'] || this.keys['KeyD'];
          const f = moving ? [1, 0, 2, 0][Math.floor(pl.walkTick / 7) % 4] : 0;
          sprName = `mina_${pl.dir}_${f}`;
        }
        drawCustomizedAvatarSprite(ctx, farm.avatar, sprName, pl.x - 16, pl.y - 32);

        // Quick crisp pixel tool-swing animation for Hoe & Seed!
        if (pl.actionTimer > 4 && pl.actionType === 'hoe') {
          const prog = (16 - pl.actionTimer) / 12;
          const side = pl.dir === 'left' ? -1 : 1;
          const hx = Math.round(pl.x + side * (10 + prog * 8));
          const hy = Math.round(pl.y - 14 + prog * 14);
          ctx.fillStyle = '#784824'; ctx.fillRect(hx - 1, hy - 8, 3, 12);
          ctx.fillStyle = '#8fa3b0'; ctx.fillRect(hx - 4, hy + 2, 9, 4);
        }
      }
    });

    drawables.sort((a, b) => a.y - b.y);
    drawables.forEach(d => d.draw());

    // Flying harvested crops arcing cleanly into Mina's basket!
    this.flyingCrops.forEach(fc => {
      const p = fc.t / fc.dur;
      const fx = fc.startX + (pl.x - 16 - fc.startX) * p;
      const fy = fc.startY + (pl.y - 24 - fc.startY) * p - Math.sin(p * Math.PI) * 28;
      drawSpriteToCanvas(ctx, `crop_${fc.cropId}_4`, fx, fy);
    });

    if (pl.pendingAction) {
      const tx = pl.pendingAction.tx * TILE, ty = pl.pendingAction.ty * TILE;
      ctx.fillStyle = '#ffe680';
      ctx.fillRect(tx, ty, 8, 2); ctx.fillRect(tx, ty, 2, 8);
      ctx.fillRect(tx + 24, ty, 8, 2); ctx.fillRect(tx + 30, ty, 2, 8);
      ctx.fillRect(tx, ty + 30, 8, 2); ctx.fillRect(tx, ty + 24, 2, 8);
      ctx.fillRect(tx + 24, ty + 30, 8, 2); ctx.fillRect(tx + 30, ty + 24, 2, 8);
    }

    if (!farm.evening && s !== 'winter' && farm.weather !== 'rain') {
      this.butterflies.forEach(b => {
        const bx = Math.round(b.x), by = Math.round(b.y);
        const wing = Math.sin(b.phase * 2.2) > 0 ? 4 : 2;
        ctx.fillStyle = '#4a3020'; ctx.fillRect(bx, by, 2, 4);
        ctx.fillStyle = b.col;
        ctx.fillRect(bx - wing, by - 2, wing, 4);
        ctx.fillRect(bx + 2, by - 2, wing, 4);
      });
    }

    this.particles.forEach(p => {
      const px = Math.round(p.x), py = Math.round(p.y);
      ctx.fillStyle = p.color;
      if (p.kind === 'heart') {
        ctx.fillRect(px - 2, py - 2, 2, 2); ctx.fillRect(px + 2, py - 2, 2, 2);
        ctx.fillRect(px - 2, py, 6, 2); ctx.fillRect(px, py + 2, 2, 2);
      } else {
        ctx.fillRect(px, py, 3, 3);
      }
    });

    // Dynamic Weather Overlay (Rain streaks / Petals / Autumn Leaves / Snowflakes)
    if (farm.weather === 'rain') {
      ctx.fillStyle = 'rgba(40, 72, 108, 0.14)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.strokeStyle = 'rgba(204, 238, 255, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      this.weatherDrops.forEach(d => {
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 4, d.y + 11);
      });
      ctx.stroke();
    } else if (farm.weather === 'breeze') {
      const palette = s === 'spring'
        ? ['#ffb8d2', '#ffd6e5', '#fff0f6']
        : s === 'summer'
          ? ['#fff2a6', '#ffe066', '#d8f5a2']
          : s === 'autumn'
            ? ['#e8833a', '#d94e34', '#f2be54']
            : ['#ffffff', '#e6f4ff', '#d4ebff'];
      this.weatherDrops.slice(0, 20).forEach((d, idx) => {
        ctx.fillStyle = palette[idx % palette.length];
        ctx.fillRect(Math.round(d.x), Math.round(d.y), d.size + 1, d.size);
      });
    } else if (!farm.evening && farm.weather === 'sunny') {
      ctx.fillStyle = 'rgba(255, 246, 196, 0.07)';
      ctx.beginPath();
      ctx.moveTo(40, 0); ctx.lineTo(130, 0); ctx.lineTo(60, WORLD_H); ctx.lineTo(-20, WORLD_H);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(260, 0); ctx.lineTo(340, 0); ctx.lineTo(270, WORLD_H); ctx.lineTo(190, WORLD_H);
      ctx.closePath(); ctx.fill();
    }

    const amb = SEASON_AMBIENT[s];
    if (amb) { ctx.fillStyle = amb; ctx.fillRect(0, 0, WORLD_W, WORLD_H); }

    if (farm.evening) {
      ctx.fillStyle = 'rgba(20, 32, 62, 0.36)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.fillStyle = 'rgba(255, 224, 115, 0.17)';
      ctx.fillRect(6 * TILE + 14, 2.5 * TILE, 100, 42);
      for (let i = 0; i < 8; i++) {
        const fx = Math.round(60 + i * 62 + Math.sin(this.tick * 0.03 + i * 2) * 26);
        const fy = Math.round(140 + (i % 3) * 86 + Math.cos(this.tick * 0.04 + i) * 18);
        const glow = 0.4 + 0.6 * Math.abs(Math.sin(this.tick * 0.07 + i * 1.4));
        ctx.fillStyle = `rgba(255, 244, 150, ${glow.toFixed(2)})`;
        ctx.fillRect(fx, fy, 4, 4);
      }
    }

    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    this.popups.forEach(p => {
      ctx.fillStyle = '#3a2214';
      ctx.fillText(p.text, Math.round(p.x) + 1.5, Math.round(p.y) + 1.5);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
    });

    ctx.restore();
  }
}
