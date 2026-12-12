import type { SeasonId } from '../types';

export type FestivalDecoId = 'maypole' | 'birdbath' | 'lantern_arch' | 'snowman';

export interface FestivalDecoDef {
  id: FestivalDecoId;
  name: string;
  ico: string;
  exclusive: true;
}

export interface KitaFestivalDef {
  id: string;
  season: SeasonId;
  ico: string;
  title: string;
  desc: string;
  minOrders: number;
  needs: Array<{ cropId: string; qty: number }>;
  rewardSun: number;
  rewardWater: number;
  trophyDeco: FestivalDecoId;
}

export const FESTIVAL_DECOS: Record<FestivalDecoId, FestivalDecoDef> = {
  maypole:      { id: 'maypole',      name: 'Blumen-Festbogen',  ico: '🌸', exclusive: true },
  birdbath:     { id: 'birdbath',     name: 'Kita-Vogeltränke',  ico: '⛲', exclusive: true },
  lantern_arch: { id: 'lantern_arch', name: 'Lampion-Baum',      ico: '🏮', exclusive: true },
  snowman:      { id: 'snowman',      name: 'Kita-Schneemann',   ico: '⛄', exclusive: true }
};

export const KITA_FESTIVALS: KitaFestivalDef[] = [
  {
    id: 'fest_spring',
    season: 'spring',
    ico: '🌸',
    title: 'Frühlings-Picknick auf der Wiese',
    desc: 'Alle Kita-Gruppen feiern den Frühling – dafür gibt es den exklusiven Blumen-Festbogen!',
    minOrders: 2,
    needs: [
      { cropId: 'strawberry', qty: 2 },
      { cropId: 'carrot', qty: 1 }
    ],
    rewardSun: 48,
    rewardWater: 2,
    trophyDeco: 'maypole'
  },
  {
    id: 'fest_summer',
    season: 'summer',
    ico: '☀️',
    title: 'Großes Kita-Sommerfest',
    desc: 'Sonnenschein, Beerenbowle & eine exklusive Vogeltränke für deinen Garten!',
    minOrders: 4,
    needs: [
      { cropId: 'sunflower', qty: 1 },
      { cropId: 'blueberry', qty: 1 },
      { cropId: 'strawberry', qty: 1 }
    ],
    rewardSun: 78,
    rewardWater: 2,
    trophyDeco: 'birdbath'
  },
  {
    id: 'fest_autumn',
    season: 'autumn',
    ico: '🍂',
    title: 'Bunter Laternen-Umzug',
    desc: 'Warme Suppe & duftende Kräuter – Belohnung: der leuchtende Lampion-Baum!',
    minOrders: 5,
    needs: [
      { cropId: 'carrot', qty: 2 },
      { cropId: 'daisy', qty: 1 }
    ],
    rewardSun: 55,
    rewardWater: 2,
    trophyDeco: 'lantern_arch'
  },
  {
    id: 'fest_winter',
    season: 'winter',
    ico: '❄️',
    title: 'Gemütlicher Kita-Winterbasar',
    desc: 'Heißer Kräutertee für alle Familien – Belohnung: unser fröhlicher Kita-Schneemann!',
    minOrders: 3,
    needs: [
      { cropId: 'daisy', qty: 2 },
      { cropId: 'carrot', qty: 1 }
    ],
    rewardSun: 50,
    rewardWater: 2,
    trophyDeco: 'snowman'
  }
];

export function isFestivalDeco(id: string): id is FestivalDecoId {
  return id in FESTIVAL_DECOS;
}

const PALETTES: Record<FestivalDecoId, Record<string, string>> = {
  maypole: {
    '.': '', 'O': '#3a2214', 'W': '#8c562c', 'w': '#b87c4a',
    'G': '#4a9442', 'P': '#ff7da8', 'Y': '#ffe066', 'B': '#7cc7f2'
  },
  birdbath: {
    '.': '', 'O': '#363b40', 'S': '#b8c2c7', 's': '#88949c',
    'L': '#dfe6ea', 'W': '#66c2e8', 'w': '#a8e4fa', 'Y': '#ffe066'
  },
  lantern_arch: {
    '.': '', 'O': '#3a2214', 'W': '#7a4722', 'G': '#457a3d',
    'R': '#f25c4b', 'Y': '#ffe066', 'A': '#f7a645', 'C': '#fff7d1'
  },
  snowman: {
    '.': '', 'O': '#2c3640', 'W': '#ffffff', 'w': '#d8e7f2',
    'R': '#d9483b', 'N': '#f28b30', 'H': '#3b322e', 'G': '#48825a'
  }
};

const GRIDS: Record<FestivalDecoId, string[]> = {
  maypole: [
    '....OOOOOOOO....',
    '..OOGPGGYGPGOO..',
    '.OGPYGGGGGGBGGO.',
    '.OGGGOOOOOOGGGO.',
    '.OGGO......OGGO.',
    '.OWO........OWO.',
    '.OWO........OWO.',
    '.OWwO......OWwO.',
    '.OWwO......OWwO.',
    '.OWO........OWO.',
    '.OWO........OWO.',
    '.OWO........OWO.',
    '.OWO........OWO.',
    'OOWOO......OOWOO',
    'OOOOO......OOOOO',
    '................'
  ],
  birdbath: [
    '................',
    '................',
    '....OOOOOOOO....',
    '..OOLWWWWWWLOO..',
    '.OSLWWwWWwWWLSO.',
    '.OSSLWWWWWWLSSO.',
    '..OOSSSSSSSSOO..',
    '.....OOSSOO.....',
    '......OSSO......',
    '......OsSO......',
    '......OSSO......',
    '.....OOsSOO.....',
    '....OSSSSSSO....',
    '...OSSSSSSSSO...',
    '...OOOOOOOOOO...',
    '................'
  ],
  lantern_arch: [
    '.....OOOOOO.....',
    '...OOGGGGGGOO...',
    '..OGGGYGGGYGGO..',
    '.OGGGGGGGGGGGGO.',
    '.OGRROGGGOAAGO..',
    '.OGRCOGGGOACGO..',
    '..OOOGOWOOGOO...',
    '......OWO.......',
    '......OWO.......',
    '......OWO.......',
    '......OWO.......',
    '......OWO.......',
    '.....OOWOO......',
    '....OOWWWOO.....',
    '....OOOOOOO.....',
    '................'
  ],
  snowman: [
    '.....OOOOOO.....',
    '.....OHHHHO.....',
    '....OHHHHHHO....',
    '...OOOOOOOOOO...',
    '....OWWWWWWO....',
    '....OWOwwOWO....',
    '....OWWNNWWO....',
    '....ORRRRRRO....',
    '...OORGRGRROO...',
    '..OWWWWWWWWWW...',
    '..OWWWOWWWWWwO..',
    '..OWWWWWWWWWwO..',
    '..OWWWOWWWWWwO..',
    '...OwwwwwwwwO...',
    '....OOOOOOOO....',
    '................'
  ]
};

const cache: Record<string, HTMLCanvasElement> = {};

function renderFestivalCanvas(id: FestivalDecoId): HTMLCanvasElement {
  if (cache[id]) return cache[id];
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 16;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const pal = PALETTES[id];
    const grid = GRIDS[id];
    for (let y = 0; y < 16; y++) {
      const row = grid[y] || '';
      for (let x = 0; x < 16; x++) {
        const col = pal[row[x]];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  cache[id] = cv;
  return cv;
}

export function drawFestivalDeco(ctx: CanvasRenderingContext2D, id: FestivalDecoId, dx: number, dy: number): void {
  const spr = renderFestivalCanvas(id);
  ctx.drawImage(spr, 0, 0, 16, 16, Math.round(dx), Math.round(dy), 32, 32);
}

export function createFestivalDecoIcon(id: FestivalDecoId, sizePx = 24): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 16;
  cv.className = 'pixel';
  cv.style.width = `${sizePx}px`;
  cv.style.height = `${sizePx}px`;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const spr = renderFestivalCanvas(id);
    ctx.drawImage(spr, 0, 0);
  }
  return cv;
}
