import type { AvatarConfig, HairColorId, HatStyleId, OutfitColorId, PetKindId, SaveState, SkinToneId } from '../types';
import { totalLP } from '../core/state';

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

