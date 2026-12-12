import type { NpcId } from '../types';

export interface NpcProfile {
  id: NpcId;
  name: string;
  role: string;
  likes: string;
  quotes: string[];
}

export const NPCS: Record<NpcId, NpcProfile> = {
  kaya: {
    id: 'kaya',
    name: 'Frau Kaya',
    role: 'Kita-Köchin',
    likes: 'Erdbeeren, Karotten & Kürbis',
    quotes: [
      '„Danke dir! Die Kinder riechen das frische Essen schon vom Flur aus!“',
      '„Aus dem eigenen Garten schmeckt es doppelt so gut – die Sonnengruppe jubelt!“',
      '„Du bist unsere verlässlichste Garten-Helferin – ein riesiges Dankeschön!“',
      '„Sogar die kleinen Gemüsemuffel haben heute Nachschlag geholt!“',
      '„Mit deinen Ernten fühlt sich unsere Kita-Küche wie ein kleines Schlaraffenland an!“'
    ]
  },
  lea: {
    id: 'lea',
    name: 'Erzieherin Lea',
    role: 'Gruppenleitung',
    likes: 'Lavendel, Kamille & Tulpen',
    quotes: [
      '„Wie liebevoll! Der ganze Gruppenraum duftet sofort so ruhig und freundlich.“',
      '„Perfekt für unseren Morgenkreis – die Kinder staunen über die schönen Farben!“',
      '„Du hast wirklich ein tolles Gespür dafür, was den Kindern gut tut!“',
      '„In der Mittagsruhe waren heute alle in fünf Minuten entspannt eingeschlafen.“',
      '„Zusammen machen wir die Kita zum schönsten Wohlfühlort überhaupt!“'
    ]
  },
  karl: {
    id: 'karl',
    name: 'Opa Karl',
    role: 'Kita-Hausmeister',
    likes: 'Sonnenblumen & gute Gartengeräte',
    quotes: [
      '„Donnerwetter, saubere Gartenarbeit! Da lacht das alte Hausmeister-Herz.“',
      '„Wenn du so weitermachst, strahlt unser ganzer Kita-Hof bis zur Straße!“',
      '„Ich habe schon neue Blumenkästen für das Kita-Haus zurechtgesägt!“',
      '„Guter Boden, ruhige Hand – beim Rechnen genauso wie im Garten.“',
      '„Unser Kita-Garten ist ein echtes Schmuckstück geworden. Chapeau!“'
    ]
  }
};

// 16x16 pixel-art portraits (100% license-free, rendered crisply at any size)
const PORTRAIT_PALETTES: Record<NpcId, Record<string, string>> = {
  kaya: {
    '.': '',
    'B': '#e8f1eb', // bg
    'O': '#3a2214', // outline
    'W': '#ffffff', // chef hat / collar
    'w': '#dfe6e1', // hat shade
    'H': '#4a2a1a', // dark hair
    'S': '#e8b38c', // warm skin
    's': '#cf956b', // skin shade
    'C': '#f28d8d', // blush
    'A': '#c95c48', // warm terracotta apron
    'a': '#9c3f2f'  // apron shade
  },
  lea: {
    '.': '',
    'B': '#f6efe2', // bg
    'O': '#3a2214', // outline
    'H': '#a85b2c', // auburn curly hair
    'h': '#7d3e19', // hair shade
    'S': '#f6cfa9', // skin
    's': '#dfb086', // skin shade
    'C': '#f49a9a', // blush
    'G': '#4a7c66', // sage overalls
    'g': '#335c4a', // sage shade
    'Y': '#f5cf6b'  // hairclip / shirt
  },
  karl: {
    '.': '',
    'B': '#eaf2f7', // bg
    'O': '#3a2214', // outline
    'T': '#e6bf6b', // straw hat
    't': '#bd9342', // hat band / shade
    'R': '#3a6a58', // green hat ribbon
    'S': '#efc09b', // skin
    's': '#d19d77', // skin shade
    'W': '#e8e8e6', // white beard & hair
    'w': '#c2c5c4', // beard shade
    'J': '#5c7c99', // denim jacket
    'j': '#3e5870'  // jacket shade
  }
};

const PORTRAIT_GRIDS: Record<NpcId, string[]> = {
  kaya: [
    'BBBBBBBBBBBBBBBB',
    'BBBBWWWWWWWWBBBB',
    'BBBWWWWWWWWWWBBB',
    'BBBWWwWWWWwWWBBB',
    'BBBBWWWWWWWWBBBB',
    'BBBBHHHHHHHHBBBB',
    'BBBHHSSSSSSHHBBB',
    'BBBHSOSssSOSHBBB',
    'BBBHSCSSSSCSHBBB',
    'BBBHHSSOOSSHHBBB',
    'BBBBHssssssHBBBB',
    'BBBBWWAAAAWWBBBB',
    'BBBAAAaAAaAAABBB',
    'BBBAAAAAAAAAABBB',
    'BBBaAAAAAAAAaBBB',
    'BBBBBBBBBBBBBBBB'
  ],
  lea: [
    'BBBBBBBBBBBBBBBB',
    'BBBBHHHHHHHHBBBB',
    'BBBHHhHHHHhHHBBB',
    'BBHHYHHHHHHYHHBB',
    'BBHHHSSSSSSHHHBB',
    'BBHHSSSSSSSSHHBB',
    'BBHHSOSssSOSHHBB',
    'BBHHSCSSSSCSHHBB',
    'BBHHHSSOOSSHHHBB',
    'BBBHHssssssHHBBB',
    'BBBBYYGGGGYYBBBB',
    'BBBGGgGGGGgGGBBB',
    'BBBGGGGGGGGGGGBB',
    'BBBGGYGGGGYGGBBB',
    'BBBgGGGGGGGGgBBB',
    'BBBBBBBBBBBBBBBB'
  ],
  karl: [
    'BBBBBBBBBBBBBBBB',
    'BBBBTTTTTTTTBBBB',
    'BBBTTtTTTTtTTBBB',
    'BBBRRRRRRRRRRBBB',
    'BBTTTTTTTTTTTTBB',
    'BBBBWSSSSSSWBBBB',
    'BBBWWOSssSOWWBBB',
    'BBBWSSSSSSSSWBBB',
    'BBBWWWSOOSWWWBBB',
    'BBBWWWWWWWWWWBBB',
    'BBBBWWwWWwWWBBBB',
    'BBBBJJWWWWJJBBBB',
    'BBBJJjJJJJjJJBBB',
    'BBBJJJJJJJJJJBBB',
    'BBBjJJJJJJJJjBBB',
    'BBBBBBBBBBBBBBBB'
  ]
};

import { getSpriteDef, getSpriteImage } from './GardenEngine';

export function createNpcPortrait(id: NpcId, sizePx = 42): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  const def = getSpriteDef(`npc_${id}`);
  const img = def ? getSpriteImage(def[0]) : null;
  if (def && img) {
    const [, sx, sy, sw, sh] = def;
    cv.width = sw;
    cv.height = sh;
    cv.className = 'npc-portrait';
    cv.style.width = `${sizePx}px`;
    cv.style.height = `${sizePx}px`;
    const ctx = cv.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    }
    return cv;
  }

  // Fallback 16x16 grid if called before sheets finish loading
  cv.width = 16;
  cv.height = 16;
  cv.className = 'pixel npc-portrait';
  cv.style.width = `${sizePx}px`;
  cv.style.height = `${sizePx}px`;
  const ctx = cv.getContext('2d');
  if (!ctx) return cv;
  const pal = PORTRAIT_PALETTES[id];
  const grid = PORTRAIT_GRIDS[id];
  for (let y = 0; y < 16; y++) {
    const row = grid[y] || '';
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      const col = pal[ch];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return cv;
}

export function renderHeartsText(count: number): string {
  const n = Math.max(0, Math.min(5, count));
  return '❤️'.repeat(n) + '🤍'.repeat(5 - n);
}
