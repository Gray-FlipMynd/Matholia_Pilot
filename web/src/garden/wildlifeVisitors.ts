export type WildlifeId = 'deer' | 'rabbit' | 'hedgehog' | 'fox';

export interface WildlifeDef {
  id: WildlifeId;
  ico: string;
  name: string;
  shortName: string;
  arriveMsg: string;
  greetMsg: string;
  popup: string;
  hop: boolean;
  rewardKind: 'sun' | 'water';
  rewardAmount: number;
}

export const WILDLIFE: Record<WildlifeId, WildlifeDef> = {
  deer: {
    id: 'deer',
    ico: '🦌',
    name: 'Rehkitz Fips',
    shortName: 'Rehkitz',
    arriveMsg: '🦌 Psst! Ein kleines Rehkitz schaut neugierig im Kita-Garten vorbei – tippe es sanft an!',
    greetMsg: '🦌 Rehkitz Fips schnuppert zutraulich an deiner Hand und lässt einen Glücks-Tautropfen da (+1 💧)!',
    popup: '♥ Fips!',
    hop: false,
    rewardKind: 'water',
    rewardAmount: 1
  },
  rabbit: {
    id: 'rabbit',
    ico: '🐇',
    name: 'Feldhase Hoppel',
    shortName: 'Feldhase',
    arriveMsg: '🐇 Schau mal! Feldhase Hoppel hüpft über die Wiese – tippe ihn an!',
    greetMsg: '🐇 Feldhase Hoppel wackelt fröhlich mit der Nase und hoppelt glücklich weiter (+3 ✦)!',
    popup: '♥ Hopp!',
    hop: true,
    rewardKind: 'sun',
    rewardAmount: 3
  },
  hedgehog: {
    id: 'hedgehog',
    ico: '🦔',
    name: 'Garten-Igel Piekser',
    shortName: 'Igel',
    arriveMsg: '🦔 Raschel, raschel! Garten-Igel Piekser trippelt am Zaun entlang – tippe ihn an!',
    greetMsg: '🦔 Igel Piekser schnauft vergnügt – die Kita-Kinder würden staunen (+3 ✦)!',
    popup: '♥ Schnuff!',
    hop: false,
    rewardKind: 'sun',
    rewardAmount: 3
  },
  fox: {
    id: 'fox',
    ico: '🦊',
    name: 'Fuchsjunges Fini',
    shortName: 'Rotfuchs',
    arriveMsg: '🦊 Oh! Ein neugieriges Fuchsjunges spitzt die Ohren am Gartenweg – tippe es an!',
    greetMsg: '🦊 Fuchsjunges Fini wedelt mit der weißen Schwanzspitze und grüßt freundlich (+1 💧)!',
    popup: '♥ Wuff!',
    hop: false,
    rewardKind: 'water',
    rewardAmount: 1
  }
};

export const WILDLIFE_IDS: WildlifeId[] = ['deer', 'rabbit', 'hedgehog', 'fox'];

// 16x16 license-free pixel-art grids (facing right; engine flips cleanly when moving left!)
const PALETTES: Record<WildlifeId, Record<string, string>> = {
  deer: {
    '.': '',
    'O': '#3a2214',
    'B': '#b57845', // warm fawn coat
    'b': '#8c562c', // shade
    'L': '#e3ba8e', // belly / neck
    'W': '#fff7e8', // fawn spots & tail
    'E': '#1f1510'  // eye / nose
  },
  rabbit: {
    '.': '',
    'O': '#3d2c22',
    'G': '#c9b8a6', // soft taupe-gray fur
    'g': '#9e8c7a', // fur shade
    'P': '#f5b0be', // inner ear
    'W': '#ffffff', // fluffy tail & belly
    'E': '#211814'  // eye
  },
  hedgehog: {
    '.': '',
    'O': '#2e1d12',
    'S': '#6b472b', // spines
    's': '#472c18', // dark spines
    'T': '#a87d56', // spine tips
    'F': '#e0be99', // cute face
    'E': '#1a120d'  // eye / nose
  },
  fox: {
    '.': '',
    'O': '#361c10',
    'R': '#d9642b', // bright fox orange
    'r': '#a84316', // shade
    'W': '#fff9f0', // white cheeks & tail tip
    'K': '#2b1c17', // dark paws & ear tips
    'E': '#1a120d'  // eye / nose
  }
};

// Frame 0 (stand/idle) and Frame 1 (step/hop)
const GRIDS: Record<WildlifeId, [string[], string[]]> = {
  deer: [
    [
      '..........OO.OO.',
      '..........OB.BO.',
      '...........OBBO.',
      '..........OBBBO.',
      '..........OBBEO.',
      '..........OLLOE.',
      '....OOOOOOOBLO..',
      '...OBBWBWBBBLO..',
      '..WOBBBWBBBBBO..',
      '..OOBBBBBBBBBO..',
      '...OBbLLLLbBBO..',
      '...OBO....OBO...',
      '...OBO....OBO...',
      '...OKO....OKO...'.replace(/K/g, 'b'),
      '................',
      '................'
    ],
    [
      '..........OO.OO.',
      '..........OB.BO.',
      '...........OBBO.',
      '..........OBBBO.',
      '..........OBBEO.',
      '..........OLLOE.',
      '....OOOOOOOBLO..',
      '...OBBWBWBBBLO..',
      '..WOBBBWBBBBBO..',
      '..OOBBBBBBBBBO..',
      '...OBbLLLLbBBO..',
      '..OBO......OBO..',
      '..OBO......OBO..',
      '..ObO......ObO..',
      '................',
      '................'
    ]
  ],
  rabbit: [
    [
      '........OO.OO...',
      '........OP.PO...',
      '........OP.PO...',
      '........OG.GO...',
      '........OOOOO...',
      '.......OGGGGGO..',
      '......OGGGGEGO..',
      '....OOOGGGGGPO..',
      '...OGGGGGGGGO...',
      '..WOGGGGGWWGO...',
      '..WOGGGGWWWGO...',
      '...OGgGGGGgGO...',
      '...OOGO..OOGO...',
      '....OO....OO....',
      '................',
      '................'
    ],
    [
      '.......OO.OO....',
      '.......OP.PO....',
      '.......OP.PO....',
      '........OGGO....',
      '........OOOOO...',
      '.......OGGGGGO..',
      '......OGGGGEGO..',
      '....OOOGGGGGPO..',
      '...OGGGGGGGGO...',
      '..WOGGGGGWWGO...',
      '..WOGGGGWWWGO...',
      '..OGgGGGGGGgO...',
      '.OOGO.....OOGO..',
      '..OO.......OO...',
      '................',
      '................'
    ]
  ],
  hedgehog: [
    [
      '................',
      '................',
      '................',
      '................',
      '.....OOOOOO.....',
      '...OOTSsSSTOO...',
      '..OTSSTsSSTSSO..',
      '..OSsSSTsSSTFO..',
      '.OOTSsSSTsSFFEO.',
      '.OSsSSTsSSTFFFO.',
      '..OSSSSSSSFFFFE.',
      '...OOOOOOOOOOO..',
      '....OO....OO....',
      '................',
      '................',
      '................'
    ],
    [
      '................',
      '................',
      '................',
      '................',
      '.....OOOOOO.....',
      '...OOTSsSSTOO...',
      '..OTSSTsSSTSSO..',
      '..OSsSSTsSSTFO..',
      '.OOTSsSSTsSFFEO.',
      '.OSsSSTsSSTFFFO.',
      '..OSSSSSSSFFFFE.',
      '...OOOOOOOOOOO..',
      '...OO......OO...',
      '................',
      '................',
      '................'
    ]
  ],
  fox: [
    [
      '................',
      '.........KK.KK..',
      '.........OR.RO..',
      '.........ORRRRO.',
      '........ORRREO..',
      '........OWWWWE..',
      '.WW..OOOORRRRO..',
      'WWWOORRRRRRRRO..',
      '.OORRRRRRWWRO...',
      '..OORRRRRWWRO...',
      '....ORrRRRRrO...',
      '....OKO...OKO...',
      '....OKO...OKO...',
      '................',
      '................',
      '................'
    ],
    [
      '................',
      '.........KK.KK..',
      '.........OR.RO..',
      '.........ORRRRO.',
      '........ORRREO..',
      '........OWWWWE..',
      '.WW..OOOORRRRO..',
      'WWWOORRRRRRRRO..',
      '.OORRRRRRWWRO...',
      '..OORRRRRWWRO...',
      '....ORrRRRRrO...',
      '...OKO.....OKO..',
      '...OKO.....OKO..',
      '................',
      '................',
      '................'
    ]
  ]
};

const spriteCache: Record<string, HTMLCanvasElement> = {};

function renderWildlifeCanvas(id: WildlifeId, frame: 0 | 1, flipX: boolean): HTMLCanvasElement {
  const key = `${id}_${frame}_${flipX ? 'L' : 'R'}`;
  if (spriteCache[key]) return spriteCache[key];
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 16;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const pal = PALETTES[id];
    const grid = GRIDS[id][frame];
    for (let y = 0; y < 16; y++) {
      const row = grid[y] || '';
      for (let x = 0; x < 16; x++) {
        const col = pal[row[x]];
        if (col) {
          ctx.fillStyle = col;
          const dx = flipX ? 15 - x : x;
          ctx.fillRect(dx, y, 1, 1);
        }
      }
    }
  }
  spriteCache[key] = cv;
  return cv;
}

import { getSpriteDef, getSpriteImage } from './GardenEngine';

export function drawWildlifeSprite(
  ctx: CanvasRenderingContext2D,
  id: WildlifeId,
  frame: 0 | 1,
  flipX: boolean,
  dx: number,
  dy: number,
  scale = 1.75
): void {
  const def = getSpriteDef(`wild_${id}_${frame}`);
  const img = def ? getSpriteImage(def[0]) : null;
  if (def && img) {
    const [, sx, sy, sw, sh] = def;
    const size = Math.round(18 * scale);
    ctx.save();
    ctx.translate(Math.round(dx), Math.round(dy - size + 6));
    if (flipX) {
      ctx.scale(-1, 1);
      ctx.drawImage(img, sx, sy, sw, sh, -size / 2, 0, size, size);
    } else {
      ctx.drawImage(img, sx, sy, sw, sh, -size / 2, 0, size, size);
    }
    ctx.restore();
    return;
  }

  const spr = renderWildlifeCanvas(id, frame, flipX);
  const size = Math.round(16 * scale);
  ctx.drawImage(spr, 0, 0, 16, 16, Math.round(dx - size / 2), Math.round(dy - size + 4), size, size);
}

export function createWildlifeIcon(id: WildlifeId, sizePx = 30, discovered = true): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  const def = getSpriteDef(`wild_${id}_0`);
  const img = def ? getSpriteImage(def[0]) : null;
  if (def && img) {
    const [, sx, sy, sw, sh] = def;
    cv.width = sw;
    cv.height = sh;
    cv.style.width = `${sizePx}px`;
    cv.style.height = `${sizePx}px`;
    const ctx = cv.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      if (!discovered) {
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#9fa8a3';
        ctx.fillRect(0, 0, sw, sh);
      }
    }
    return cv;
  }

  cv.width = 16;
  cv.height = 16;
  cv.className = 'pixel';
  cv.style.width = `${sizePx}px`;
  cv.style.height = `${sizePx}px`;
  const ctx = cv.getContext('2d');
  if (!ctx) return cv;
  const pal = PALETTES[id];
  const grid = GRIDS[id][0];
  for (let y = 0; y < 16; y++) {
    const row = grid[y] || '';
    for (let x = 0; x < 16; x++) {
      const col = pal[row[x]];
      if (col) {
        ctx.fillStyle = discovered ? col : '#9fa8a3';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return cv;
}
