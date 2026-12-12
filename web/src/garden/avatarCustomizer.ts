import type { AvatarConfig, HairColorId, HatStyleId, OutfitColorId, PetKindId, SaveState, SkinToneId } from '../types';
import { totalLP } from '../core/state';
import { getMinaRegionMask, MINA_MASK_H, MINA_MASK_W } from './charsMaskData';

export interface SwatchDef<T extends string> {
  id: T;
  label: string;
  hex: string;
  targetH?: number; // 0..360
  targetS?: number; // multiplier or target
  targetV?: number; // multiplier
}

export const SKIN_TONES: Array<SwatchDef<SkinToneId> & { h: number; s: number; vHi: number; vLo: number }> = [
  { id: 'fair',  label: 'Porzellan', hex: '#fde4d2', h: 22, s: 0.20, vHi: 0.99, vLo: 0.78 },
  { id: 'light', label: 'Hell',      hex: '#f5cfa9', h: 24, s: 0.34, vHi: 0.96, vLo: 0.68 },
  { id: 'warm',  label: 'Sonnig',    hex: '#e2ab7e', h: 24, s: 0.44, vHi: 0.90, vLo: 0.62 },
  { id: 'tan',   label: 'Karamell',  hex: '#bd7f54', h: 23, s: 0.56, vHi: 0.74, vLo: 0.46 },
  { id: 'deep',  label: 'Espresso',  hex: '#845034', h: 20, s: 0.60, vHi: 0.54, vLo: 0.28 }
];

export const HAIR_COLORS: Array<SwatchDef<HairColorId> & { h: number; s: number; vHi: number; vLo: number }> = [
  { id: 'chestnut', label: 'Kastanie',   hex: '#7c4e2e', h: 24,  s: 0.58, vHi: 0.76, vLo: 0.22 },
  { id: 'blonde',   label: 'Honigblond', hex: '#e6be6c', h: 41,  s: 0.50, vHi: 0.96, vLo: 0.56 },
  { id: 'caramel',  label: 'Karamell',   hex: '#b8763e', h: 28,  s: 0.62, vHi: 0.84, vLo: 0.42 },
  { id: 'copper',   label: 'Kupferrot',  hex: '#b84c2c', h: 14,  s: 0.74, vHi: 0.80, vLo: 0.36 },
  { id: 'black',    label: 'Rabenhaar',  hex: '#2e2a33', h: 255, s: 0.16, vHi: 0.34, vLo: 0.14 },
  { id: 'lilac',    label: 'Flieder',    hex: '#9c78bd', h: 276, s: 0.44, vHi: 0.86, vLo: 0.42 }
];

export const OUTFIT_COLORS: Array<SwatchDef<OutfitColorId> & { h: number; s: number; vMul: number }> = [
  { id: 'sage',       label: 'Salbei',     hex: '#5d8b6f', h: 135, s: 0.30, vMul: 1.00 },
  { id: 'denim',      label: 'Jeansblau',  hex: '#4f739e', h: 212, s: 0.46, vMul: 0.96 },
  { id: 'berry',      label: 'Beere',      hex: '#a8536e', h: 340, s: 0.48, vMul: 0.98 },
  { id: 'lavender',   label: 'Lavendel',   hex: '#7d6ba6', h: 258, s: 0.36, vMul: 0.98 },
  { id: 'mustard',    label: 'Sonnengelb', hex: '#c99738', h: 40,  s: 0.64, vMul: 1.10 },
  { id: 'terracotta', label: 'Terrakotta', hex: '#b86246', h: 15,  s: 0.58, vMul: 1.02 }
];

export interface HatDef {
  id: HatStyleId;
  ico: string;
  label: string;
  unlockHint: string;
  isUnlocked: (st: SaveState) => boolean;
}

export const HAT_STYLES: HatDef[] = [
  { id: 'straw',        ico: '👒', label: 'Sonnenhut',    unlockHint: 'Start-Look',            isUnlocked: () => true },
  { id: 'ribbon_bow',   ico: '🎀', label: 'Schleifen-Hut', unlockHint: 'Start-Look',           isUnlocked: () => true },
  { id: 'beanie',       ico: '🧶', label: 'Kuschel-Mütze', unlockHint: 'Ab 15 LP frei',        isUnlocked: st => totalLP(st) >= 15 },
  { id: 'flower_crown', ico: '🌸', label: 'Blumenkranz',   unlockHint: '30 LP oder 3 Kita-Wünsche', isUnlocked: st => totalLP(st) >= 30 || (st.farm32.ordersDone || 0) >= 3 },
  { id: 'gold_crown',   ico: '👑', label: 'Gold-Krone',    unlockHint: '75 LP oder 10 Kita-Wünsche', isUnlocked: st => totalLP(st) >= 75 || (st.farm32.ordersDone || 0) >= 10 }
];

export interface PetCompanionDef {
  id: PetKindId;
  ico: string;
  label: string;
  defaultName: string;
  soundPopup: string;
  petToast: (name: string) => string;
  unlockLP: number;
  spritePrefix: string; // 'cat' in chars_32 or 'pet_calico_cat' / 'pet_bunny' / 'pet_puppy' in pets_hd
}

export const PET_COMPANIONS: PetCompanionDef[] = [
  {
    id: 'ginger_cat',
    ico: '🐱',
    label: 'Tigerkatze',
    defaultName: 'Milo',
    soundPopup: '♥ Miau!',
    petToast: n => `🐱 ${n} schnurrt vergnügt!`,
    unlockLP: 0,
    spritePrefix: 'cat'
  },
  {
    id: 'calico_cat',
    ico: '🐈',
    label: 'Glückskatze',
    defaultName: 'Cleo',
    soundPopup: '♥ Miau!',
    petToast: n => `🐈 Glückskatze ${n} streicht dir um die Beine!`,
    unlockLP: 15,
    spritePrefix: 'pet_calico_cat'
  },
  {
    id: 'bunny',
    ico: '🐰',
    label: 'Zwergkaninchen',
    defaultName: 'Flocke',
    soundPopup: '♥ Mümmel!',
    petToast: n => `🐰 Zwergkaninchen ${n} wackelt süß mit den Schlappohren!`,
    unlockLP: 30,
    spritePrefix: 'pet_bunny'
  },
  {
    id: 'puppy',
    ico: '🐶',
    label: 'Kita-Hofhund',
    defaultName: 'Balu',
    soundPopup: '♥ Wuff!',
    petToast: n => `🐶 Hofhund ${n} wedelt begeistert mit dem Schwanz!`,
    unlockLP: 60,
    spritePrefix: 'pet_puppy'
  }
];

export function getPetDef(kind: PetKindId | undefined): PetCompanionDef {
  return PET_COMPANIONS.find(p => p.id === kind) || PET_COMPANIONS[0];
}

export function isPetUnlocked(st: SaveState, kind: PetKindId): boolean {
  const def = getPetDef(kind);
  return totalLP(st) >= def.unlockLP;
}

export function isHatUnlocked(st: SaveState, hat: HatStyleId): boolean {
  const def = HAT_STYLES.find(h => h.id === hat);
  return def ? def.isUnlocked(st) : true;
}

/* --- RGB <-> HSV Helpers --- */
function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const mx = Math.max(rn, gn, bn);
  const mn = Math.min(rn, gn, bn);
  const d = mx - mn;
  let h = 0;
  if (d > 0) {
    if (mx === rn) h = ((gn - bn) / d) % 6;
    else if (mx === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = mx === 0 ? 0 : d / mx;
  return [h, s, mx];
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const hh = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (hh < 60) { r = c; g = x; }
  else if (hh < 120) { r = x; g = c; }
  else if (hh < 180) { g = c; b = x; }
  else if (hh < 240) { g = x; b = c; }
  else if (hh < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return [
    Math.max(0, Math.min(255, Math.round((r + m) * 255))),
    Math.max(0, Math.min(255, Math.round((g + m) * 255))),
    Math.max(0, Math.min(255, Math.round((b + m) * 255)))
  ];
}

/* --- Live Offscreen Recolored Chars Canvas Cache --- */
const customCharsCache = new Map<string, HTMLCanvasElement>();

function drawHatOverlayOnFrame(ctx: CanvasRenderingContext2D, fx: number, fy: number, hat: HatStyleId, outfitHex: string): void {
  if (hat === 'straw') return;
  const cx = fx + 32;

  if (hat === 'ribbon_bow') {
    // Cozy oversized ribbon bow perched on right side of straw sunhat
    const bx = fx + 44, by = fy + 16;
    ctx.save();
    ctx.fillStyle = '#472511';
    ctx.beginPath(); ctx.ellipse(bx - 5, by, 6, 4.5, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 5, by, 6, 4.5, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e86a82';
    ctx.beginPath(); ctx.ellipse(bx - 5, by, 4.6, 3.2, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 5, by, 4.6, 3.2, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9fb2';
    ctx.fillRect(bx - 6, by - 2, 3, 2);
    ctx.fillRect(bx + 3, by - 2, 3, 2);
    ctx.fillStyle = '#c4455d';
    ctx.beginPath(); ctx.arc(bx, by, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  if (hat === 'flower_crown') {
    // Lush botanical blossom wreath wrapped across Mina's sunhat band!
    const blossoms: Array<[number, number, string]> = [
      [-15, 20, '#ff8aa8'], [-9, 17, '#ffe066'], [-2, 16, '#ffffff'],
      [5, 16, '#ff8aa8'], [12, 18, '#ffd166'], [16, 21, '#d8a6ff']
    ];
    ctx.save();
    // Leafy green garland base
    ctx.fillStyle = '#3a7a42';
    for (let i = -16; i <= 16; i += 4) {
      const ly = fy + 18 + Math.round((i * i) / 95);
      ctx.beginPath(); ctx.ellipse(cx + i, ly, 3.5, 2.2, i * 0.04, 0, Math.PI * 2); ctx.fill();
    }
    blossoms.forEach(([ox, oy, col]) => {
      ctx.fillStyle = '#472511';
      ctx.beginPath(); ctx.arc(cx + ox, fy + oy, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(cx + ox, fy + oy, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2b830';
      ctx.fillRect(cx + ox - 1, fy + oy - 1, 2, 2);
    });
    ctx.restore();
    return;
  }

  if (hat === 'beanie') {
    // Cozy knitted beanie cap with pom-pom replacing the upper hat silhouette
    ctx.save();
    ctx.fillStyle = '#472511';
    ctx.beginPath(); ctx.ellipse(cx, fy + 16, 19, 11, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = outfitHex;
    ctx.beginPath(); ctx.ellipse(cx, fy + 17, 17, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
    // Knitted cream cuff
    ctx.fillStyle = '#472511';
    ctx.fillRect(cx - 19, fy + 15, 38, 7);
    ctx.fillStyle = '#f5ead6';
    ctx.fillRect(cx - 17, fy + 16, 34, 5);
    ctx.fillStyle = '#d6c4a6';
    for (let rx = cx - 14; rx <= cx + 14; rx += 5) ctx.fillRect(rx, fy + 16, 2, 5);
    // Fluffy pom-pom on top
    ctx.fillStyle = '#472511';
    ctx.beginPath(); ctx.arc(cx, fy + 5, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8eb';
    ctx.beginPath(); ctx.arc(cx, fy + 5, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  if (hat === 'gold_crown') {
    // Sparkling golden meadow crown perched proudly on top!
    ctx.save();
    const cy = fy + 11;
    ctx.fillStyle = '#5c3410';
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 5);
    ctx.lineTo(cx - 10, cy - 5);
    ctx.lineTo(cx - 4, cy);
    ctx.lineTo(cx, cy - 8);
    ctx.lineTo(cx + 4, cy);
    ctx.lineTo(cx + 10, cy - 5);
    ctx.lineTo(cx + 12, cy + 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd54a';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 3);
    ctx.lineTo(cx - 9, cy - 3);
    ctx.lineTo(cx - 4, cy + 1);
    ctx.lineTo(cx, cy - 6);
    ctx.lineTo(cx + 4, cy + 1);
    ctx.lineTo(cx + 9, cy - 3);
    ctx.lineTo(cx + 10, cy + 3);
    ctx.closePath();
    ctx.fill();
    // Ruby & emerald jewels
    ctx.fillStyle = '#e0485a'; ctx.fillRect(cx - 1, cy - 1, 3, 3);
    ctx.fillStyle = '#4cb87a'; ctx.fillRect(cx - 7, cy, 2, 2); ctx.fillRect(cx + 6, cy, 2, 2);
    ctx.restore();
  }
}

export function getCustomizedCharsCanvas(baseImg: HTMLImageElement, avatar: AvatarConfig): HTMLCanvasElement {
  const key = `${avatar.skin}_${avatar.hair}_${avatar.outfit}_${avatar.hat}`;
  const hit = customCharsCache.get(key);
  if (hit) return hit;

  const cv = document.createElement('canvas');
  cv.width = baseImg.width;
  cv.height = baseImg.height;
  const ctx = cv.getContext('2d');
  if (!ctx) return cv;
  ctx.drawImage(baseImg, 0, 0);

  const skinDef = SKIN_TONES.find(s => s.id === avatar.skin) || SKIN_TONES[1];
  const hairDef = HAIR_COLORS.find(h => h.id === avatar.hair) || HAIR_COLORS[0];
  const outDef = OUTFIT_COLORS.find(o => o.id === avatar.outfit) || OUTFIT_COLORS[0];

  const needRecolor = avatar.skin !== 'light' || avatar.hair !== 'chestnut' || avatar.outfit !== 'sage';
  // Only recolor rows 0 & 1 (y < 160 = Mina's 14 frames of 64x80; row 2 y >= 160 holds cat & hen!)
  const minaH = Math.min(MINA_MASK_H, cv.height);
  const w = cv.width;
  if (needRecolor && minaH > 0 && w === MINA_MASK_W) {
    const imgData = ctx.getImageData(0, 0, w, minaH);
    const d = imgData.data;
    const regionMask = getMinaRegionMask();

    for (let y = 0; y < minaH; y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        const lbl = regionMask[rowOff + x];
        if (lbl === 0) continue; // 0 = protected (eyes, straw hat, cream shirt, boots, copper watering can, outlines)

        const idx = (rowOff + x) * 4;
        const a = d[idx + 3];
        if (a < 40) continue;

        const r = d[idx], g = d[idx + 1], b = d[idx + 2];
        const [h, s, v] = rgbToHsv(r, g, b);

        // 3 = Overalls & matching hat ribbon
        if (lbl === 3 && avatar.outfit !== 'sage') {
          const [nr, ng, nb] = hsvToRgb(
            outDef.h,
            Math.max(0.12, Math.min(0.85, outDef.s * (0.75 + s * 1.1))),
            Math.max(0.14, Math.min(0.96, v * outDef.vMul))
          );
          d[idx] = nr; d[idx + 1] = ng; d[idx + 2] = nb;
          continue;
        }

        // 1 = Skin (face, forehead, cheeks, neck, hands): smooth tonal mapping preserving rosy cheeks
        if (lbl === 1 && avatar.skin !== 'light') {
          const t = Math.max(0, Math.min(1, (v - 0.55) / 0.45));
          const nv = skinDef.vLo + t * (skinDef.vHi - skinDef.vLo);
          const isBlush = (h < 16 || h > 340) && s >= 0.24;
          const nh = isBlush ? skinDef.h - 8 : skinDef.h;
          const ns = Math.min(0.78, skinDef.s * (isBlush ? 1.22 : (0.78 + 0.35 * (1 - t))));
          const [nr, ng, nb] = hsvToRgb(nh, ns, nv);
          d[idx] = nr; d[idx + 1] = ng; d[idx + 2] = nb;
          continue;
        }

        // 2 = Hair (bangs, side & back hair only — NEVER eyes or face): smooth tonal mapping
        if (lbl === 2 && avatar.hair !== 'chestnut') {
          const t = Math.max(0, Math.min(1, (v - 0.22) / 0.54));
          const nv = hairDef.vLo + t * (hairDef.vHi - hairDef.vLo);
          const ns = Math.max(0.06, Math.min(0.88, hairDef.s * (0.85 + 0.3 * (1 - t * 0.5))));
          const [nr, ng, nb] = hsvToRgb(hairDef.h, ns, nv);
          d[idx] = nr; d[idx + 1] = ng; d[idx + 2] = nb;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // Draw optional hat accessory cleanly onto all 14 Mina frames (10 in row 0, 4 in row 1)
  if (avatar.hat !== 'straw') {
    for (let col = 0; col < 10; col++) drawHatOverlayOnFrame(ctx, col * 64, 0, avatar.hat, outDef.hex);
    for (let col = 0; col < 4; col++) drawHatOverlayOnFrame(ctx, col * 64, 80, avatar.hat, outDef.hex);
  }

  if (customCharsCache.size > 16) {
    const oldest = customCharsCache.keys().next().value;
    if (oldest) customCharsCache.delete(oldest);
  }
  customCharsCache.set(key, cv);
  return cv;
}
