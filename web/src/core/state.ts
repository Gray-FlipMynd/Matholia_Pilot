import {readDinners} from './harvest.ts';
import {readDay,steps} from './day.ts';
import {yearState,done} from './year.ts';
import {summerState} from './summer.ts';
import type { Farm32State, HwPackState, MailLetter, NpcId, SaveState, SrsCard, WeatherId } from '../types';

export const SUB_MAX = 3;
export const LVL_MAX = 15;
export const LVL_PASS = 12;
export const TOTAL_LP_MAX = 21*LVL_MAX+steps.length;

// Already-open older builds still write their entire snapshot on pagehide.
const LEGACY_SAVE = 'mathepfad_mobile_v2';
export const KEY_SAVE = 'mathepfad_mobile_v3';
const KEY_SCENE = KEY_SAVE + '_scene';
let snapshot: string | null = null;
export const KEY_CODE = 'mathepfad_mobile_code_v2';

export const GROUPS: Array<[string, number, number]> = [
  ['Zahlen & Algebra', 0, 6],
  ['Funktionen', 6, 11],
  ['Geometrie', 11, 16],
  ['Daten & Zufall', 16, 18],
  ['Zusatzgebiete (Vertiefung)', 18, 21]
];

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatDateDE(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

export function lvlTag(li: number): string {
  return li < 18 ? 'L' + String(li + 1).padStart(2, '0') : 'Z' + (li - 17);
}

export function pickNextWeather(day: number): WeatherId {
  const mod = day % 5;
  if (mod === 2) return 'rain';
  if (mod === 0 || mod === 3) return 'breeze';
  return 'sunny';
}

export function welcomeMail(): MailLetter {
  return {
    id: 'welcome_karl',
    from: 'karl',
    title: 'Willkommen im Kita-Garten!',
    body: 'Hallo und schön, dass du da bist! Frau Kaya und Lea freuen sich schon auf frische Ernten für die Kita-Küche. Kleiner Tipp: Morgen sagt mein Knie Regen voraus – dann werden deine Beete ganz von allein gegossen!',
    giftWater: 2,
    read: false,
    claimed: false
  };
}

function readPlots(raw:unknown,fallback:Farm32State['plots']):Farm32State['plots']{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return fallback;
  const plots:Farm32State['plots']={};
  for(const [key,p] of Object.entries(raw)){
    if(!/^\d+,\d+$/.test(key)||!p||typeof p!=='object')continue;
    const stage=Number.isInteger(p.stage)?Math.max(0,Math.min(4,p.stage)):0;
    const moisture=Number.isInteger(p.moisture)?Math.max(0,Math.min(3,p.moisture)):p.wet===true?3:0;
    plots[key]={tilled:!!p.tilled,cropId:typeof p.cropId==='string'?p.cropId:null,stage,moisture:stage===4?0:moisture};
  }
  return plots;
}

export function freshFarm32(): Farm32State {
  return {
    day: 1,
    season: 'spring',
    evening: false,
    weather: 'breeze',
    tomorrowWeather: 'rain',
    music: false,
    harvested: 0,
    unlockedZones: ['starter'],
    upgrades: [],
    hearts: { kaya: 0, lea: 0, karl: 0 },
    mail: [welcomeMail()],
    todayStats: { date: todayKey(), tasks: 0, harvests: 0, orders: 0, sunEarned: 0 },
    plots: {
      '2,6': { tilled:true,moisture:3,cropId:'strawberry',stage:3 },
      '3,6': { tilled:true,moisture:3,cropId:'strawberry',stage:3 },
      '4,6': { tilled:true,moisture:0,cropId:'carrot',stage:1 },
      '5,6': { tilled:true,moisture:0,cropId:'daisy',stage:2 },
      '2,7': { tilled:true,moisture:0,cropId:'carrot',stage:1 },
      '3,7': { tilled:true,moisture:0,cropId:'daisy',stage:2 },
      '4,7': { tilled:true,moisture:0,cropId:null,stage:0 },
      '5,7': { tilled:true,moisture:0,cropId:null,stage:0 }
    },
    decos: {
      '5,4': 'lantern'
    },
    decoInventory: {},
    basket: {},
    activeOrders: ['erdbeer_quark', 'karotten_suppe', 'kamillen_tee'],
    ordersDone: 0,
    spottedWildlife: [],
    retryQueue: [],
    weeklyRewardWeek: '',
    festivalsDone: [],
    tourSeen: false,
    gardenName: '',
    avatar: { skin: 'light', hair: 'chestnut', outfit: 'sage', hat: 'straw' },
    pet: { kind: 'ginger_cat', name: 'Milo' },
    showcase: [],
    examHistory: [],
    recipesCooked: [],
    recipesCount: 0,
    landmarks: [],
    mottoProgress: null,
    petPets: 0,
    srs: {}
  };
}

export function freshState(): SaveState {
  return {
    v: 2,
    name: '',
    sun: 15,
    water: 3,
    theme: 'salbei',
    unlockedThemes: ['salbei'],
    avatar: 'sprout',
    unlockedAvatars: ['sprout', 'tea'],
    worn: '',
    freeMode: false,
    focusMode: false,
    sound: true,
    examDate: '',
    missions: [],
    examsDone: 0,
    errorsDone: 0,
    markersDone: 0,
    days: [],
    daily: { date: todayKey(), count: 0, claimed: false },
    journal: [{ d: todayKey(), ico: '🏡', txt: 'Dein eigener Kita-Garten wurde eröffnet!' }],
    feedback: [],
    hwPack: null,
    levels: Array.from({ length: 21 }, () => ({
      stars: [0, 0, 0, 0, 0],
      ver: [0, 0, 0, 0, 0],
      help: [0, 0, 0, 0, 0],
      trained: [0, 0, 0, 0, 0],
      seen: 0,
      last: '',
      conf: 0
    })),
    pos: [0, 0],
    farm32: freshFarm32()
  };
}

export function migrateOrValidate(raw: unknown): SaveState | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Record<string, unknown>;
  if (!Array.isArray(d.levels) || d.levels.length !== 21) return null;
  const base = freshState();
  const visits=d.visits as Partial<NonNullable<SaveState["visits"]>>|undefined;
  base.visits={steps:Math.max(0,Math.min(8,Number(visits?.steps)||0)),after:Number(visits?.after)||0};
  base.route=[1,2,4].includes(Number(d.route))?Number(d.route):0; base.tasted=d.tasted===true;
  base.year=yearState(d.year);
  base.dinners=readDinners(d.dinners,done(base.year));
  if(d.soup==='planted'||d.soup==='served')base.soup=d.soup;
  base.dayStory=readDay(d.dayStory);
  const transfer=d.transfer;
  if(Array.isArray(transfer))base.transfer=steps.map((_,i)=>base.dayStory?.results[i]==='guided'&&transfer[i]===true);
  base.summer=summerState(d.summer);
  const assisted=d.skyHelp;
  if(Array.isArray(assisted))base.skyHelp=Array.from({length:16},(_,i)=>assisted[i]===true)
  const stars=d.skyStars;
  base.metLumi=d.metLumi===true||Array.isArray(stars)&&stars.some(Boolean);
  if(Array.isArray(stars)) base.skyStars=Array.from({length:16},(_,i)=>
    Number.isInteger(stars[i]) && stars[i]>=0 && stars[i]<=3 ? stars[i] : 0);
  base.levels = d.levels.map(item => {
    const l = (item || {}) as Record<string, unknown>;
    const arr = (k: string, max: number) =>
      Array.isArray(l[k]) && l[k].length === 5
        ? (l[k] as unknown[]).map(x => Math.max(0, Math.min(max, Number.isInteger(x) ? Number(x) : (x ? 1 : 0))))
        : [0, 0, 0, 0, 0];
    return {
      stars: arr('stars', SUB_MAX),
      ver: arr('ver', 3),
      help: arr('help', 1),
      trained: arr('trained', 1),
      seen: l.seen === 1 ? 1 : 0,
      last: typeof l.last === 'string' ? l.last : '',
      conf: Number.isInteger(l.conf) && Number(l.conf) >= 0 && Number(l.conf) <= 3 ? Number(l.conf) : 0
    };
  });
  if (typeof d.name === 'string') base.name = d.name.slice(0, 32);
  if (Number.isInteger(d.sun) && Number(d.sun) >= 0) base.sun = Number(d.sun);
  if (Number.isInteger(d.water) && Number(d.water) >= 0) base.water = Number(d.water);
  if (typeof d.freeMode === 'boolean') base.freeMode = d.freeMode;
  if (typeof d.focusMode === 'boolean') base.focusMode = d.focusMode;
  if (typeof d.sound === 'boolean') base.sound = d.sound;
  if (typeof d.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.examDate)) base.examDate = d.examDate;
  if (Array.isArray(d.missions)) base.missions = d.missions.filter((x): x is string => typeof x === 'string');
  if (Number.isInteger(d.examsDone)) base.examsDone = Math.max(0, Number(d.examsDone));
  if (Number.isInteger(d.errorsDone)) base.errorsDone = Math.max(0, Number(d.errorsDone));
  if (Number.isInteger(d.markersDone)) base.markersDone = Math.max(0, Number(d.markersDone));
  if (Array.isArray(d.days)) base.days = d.days.filter((x): x is string => typeof x === 'string').slice(-365);
  if (Array.isArray(d.journal)) {
    base.journal = (d.journal as Array<Record<string, unknown>>)
      .filter(x => x && typeof x.txt === 'string')
      .map(x => ({ d: String(x.d || todayKey()), ico: String(x.ico || '✿'), txt: String(x.txt) }))
      .slice(0, 80);
  }
  if (Array.isArray(d.feedback)) {
    base.feedback = (d.feedback as Array<Record<string, unknown>>)
      .filter(x => x && typeof x.tag === 'string')
      .map(x => ({
        d: String(x.d || todayKey()),
        l: Number.isInteger(x.l) ? Number(x.l) : -1,
        s: Number.isInteger(x.s) ? Number(x.s) : -1,
        tag: String(x.tag),
        note: String(x.note || '')
      }))
      .slice(-80);
  }
  if (d.daily && typeof d.daily === 'object') {
    const dl = d.daily as Record<string, unknown>;
    if (typeof dl.date === 'string') {
      base.daily = {
        date: dl.date,
        count: Number.isInteger(dl.count) ? Math.max(0, Number(dl.count)) : 0,
        claimed: dl.claimed === true
      };
    }
  }
  if (d.hwPack && typeof d.hwPack === 'object') {
    const hp = d.hwPack as Record<string, unknown>;
    if (Array.isArray(hp.lvls) && Number.isInteger(hp.target)) {
      base.hwPack = {
        code: String(hp.code || ''),
        lvls: hp.lvls.filter((x): x is number => Number.isInteger(x) && Number(x) >= 0 && Number(x) < 21),
        target: Number(hp.target),
        done: Number.isInteger(hp.done) ? Number(hp.done) : 0,
        claimed: hp.claimed === true
      };
    }
  }
  if (d.farm32 && typeof d.farm32 === 'object') {
    const f = d.farm32 as Record<string, unknown>;
    const rawBasket = f.basket && typeof f.basket === 'object' ? (f.basket as Record<string, unknown>) : null;
    const cleanBasket: Record<string, number> = {};
    if (rawBasket) {
      for (const [k, v] of Object.entries(rawBasket)) {
        if (Number.isInteger(v) && Number(v) > 0) cleanBasket[k] = Number(v);
      }
    }
    const rawOrders = Array.isArray(f.activeOrders)
      ? f.activeOrders.filter((x): x is string => typeof x === 'string')
      : [];
    const rawDecoInv = f.decoInventory && typeof f.decoInventory === 'object'
      ? (f.decoInventory as Record<string, unknown>)
      : {};
    const cleanDecoInv: Record<string, number> = {};
    for (const [k, v] of Object.entries(rawDecoInv)) {
      if (Number.isInteger(v) && Number(v) > 0) cleanDecoInv[k] = Number(v);
    }
    const rawDecos = (f.decos && typeof f.decos === 'object' ? f.decos : base.farm32.decos) as Record<string, string>;
    const cleanDecos: Record<string, string> = {};
    for (const [coord, decoId] of Object.entries(rawDecos)) {
      if (typeof decoId !== 'string') continue;
      const [tx, ty] = coord.split(',').map(Number);
      const inBed = (tx >= 2 && tx <= 5 && ty >= 6 && ty <= 11) || (tx >= 10 && tx <= 13 && ty >= 6 && ty <= 8);
      const onPath = ((tx === 7 || tx === 8) && ty >= 4 && ty <= 13) || (ty === 5 && tx >= 2 && tx <= 13);
      if (inBed || onPath) {
        // Safely return misplaced legacy decorations into player's decoInventory
        cleanDecoInv[decoId] = (cleanDecoInv[decoId] || 0) + 1;
      } else {
        cleanDecos[coord] = decoId;
      }
    }
    const rawWeather = String(f.weather || '');
    const weather: WeatherId = (['sunny', 'rain', 'breeze'].includes(rawWeather) ? rawWeather : 'breeze') as WeatherId;
    const rawTomorrow = String(f.tomorrowWeather || '');
    const tomorrowWeather: WeatherId = (['sunny', 'rain', 'breeze'].includes(rawTomorrow) ? rawTomorrow : pickNextWeather((Number(f.day) || 1) + 1)) as WeatherId;
    const rawHearts = f.hearts && typeof f.hearts === 'object' ? (f.hearts as Record<string, unknown>) : {};
    const hearts: Record<NpcId, number> = {
      kaya: Number.isInteger(rawHearts.kaya) ? Math.max(0, Math.min(5, Number(rawHearts.kaya))) : 0,
      lea: Number.isInteger(rawHearts.lea) ? Math.max(0, Math.min(5, Number(rawHearts.lea))) : 0,
      karl: Number.isInteger(rawHearts.karl) ? Math.max(0, Math.min(5, Number(rawHearts.karl))) : 0
    };
    const rawMail = Array.isArray(f.mail)
      ? (f.mail as Array<Record<string, unknown>>)
          .filter(m => m && typeof m.id === 'string' && typeof m.title === 'string')
          .map(m => ({
            id: String(m.id),
            from: (['kaya', 'lea', 'karl'].includes(String(m.from)) ? String(m.from) : 'karl') as NpcId,
            title: String(m.title),
            body: String(m.body || ''),
            giftSun: Number.isInteger(m.giftSun) ? Number(m.giftSun) : undefined,
            giftWater: Number.isInteger(m.giftWater) ? Number(m.giftWater) : undefined,
            read: m.read === true,
            claimed: m.claimed === true
          }))
          .slice(0, 30)
      : [welcomeMail()];
    const rawToday = f.todayStats && typeof f.todayStats === 'object' ? (f.todayStats as Record<string, unknown>) : null;
    const todayStats = rawToday && typeof rawToday.date === 'string'
      ? {
          date: rawToday.date,
          tasks: Number.isInteger(rawToday.tasks) ? Math.max(0, Number(rawToday.tasks)) : 0,
          harvests: Number.isInteger(rawToday.harvests) ? Math.max(0, Number(rawToday.harvests)) : 0,
          orders: Number.isInteger(rawToday.orders) ? Math.max(0, Number(rawToday.orders)) : 0,
          sunEarned: Number.isInteger(rawToday.sunEarned) ? Math.max(0, Number(rawToday.sunEarned)) : 0
        }
      : { date: todayKey(), tasks: 0, harvests: 0, orders: 0, sunEarned: 0 };

    base.farm32 = {
      day: Number.isInteger(f.day) ? Math.max(1, Number(f.day)) : 1,
      season: (['spring', 'summer', 'autumn', 'winter'].includes(String(f.season)) ? String(f.season) : 'spring') as Farm32State['season'],
      evening: f.evening === true,
      weather,
      tomorrowWeather,
      music: f.music === true,
      harvested: Number.isInteger(f.harvested) ? Math.max(0, Number(f.harvested)) : 0,
      unlockedZones: Array.isArray(f.unlockedZones)
        ? [...new Set(['starter', ...f.unlockedZones.filter((x): x is string => typeof x === 'string')])]
        : ['starter'],
      upgrades: Array.isArray(f.upgrades)
        ? [...new Set(f.upgrades.filter((x): x is string => typeof x === 'string'))]
        : [],
      hearts,
      mail: rawMail,
      todayStats,
      plots: readPlots(f.plots,base.farm32.plots),
      decos: cleanDecos,
      decoInventory: cleanDecoInv,
      basket: cleanBasket,
      activeOrders: rawOrders.length > 0 ? rawOrders.slice(0, 3) : base.farm32.activeOrders,
      ordersDone: Number.isInteger(f.ordersDone) ? Math.max(0, Number(f.ordersDone)) : 0,
      spottedWildlife: Array.isArray(f.spottedWildlife)
        ? [...new Set(f.spottedWildlife.filter((x): x is string => typeof x === 'string'))]
        : [],
      retryQueue: Array.isArray(f.retryQueue)
        ? (f.retryQueue as Array<Record<string, unknown>>)
            .filter(r => r && Number.isInteger(r.li) && Number.isInteger(r.si) && Number(r.li) >= 0 && Number(r.li) < 21 && Number(r.si) >= 0 && Number(r.si) < 5)
            .map(r => ({
              li: Number(r.li),
              si: Number(r.si),
              added: String(r.added || todayKey()),
              nextDue: typeof r.nextDue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.nextDue) ? r.nextDue : String(r.added || todayKey()),
              stage: Number.isInteger(r.stage) ? Math.max(0, Math.min(2, Number(r.stage))) : 0,
              wrongCount: Number.isInteger(r.wrongCount) ? Math.max(1, Number(r.wrongCount)) : 1
            }))
            .slice(0, 16)
        : [],
      weeklyRewardWeek: typeof f.weeklyRewardWeek === 'string' ? f.weeklyRewardWeek : '',
      festivalsDone: Array.isArray(f.festivalsDone)
        ? [...new Set(f.festivalsDone.filter((x): x is string => typeof x === 'string'))]
        : [],
      tourSeen: typeof f.tourSeen === 'boolean' ? f.tourSeen : totalLP(base) > 0,
      gardenName: typeof f.gardenName === 'string' ? f.gardenName.slice(0, 32) : '',
      avatar: (() => {
        const av = f.avatar && typeof f.avatar === 'object' ? (f.avatar as Record<string, unknown>) : {};
        const skin = ['fair', 'light', 'warm', 'tan', 'deep'].includes(String(av.skin)) ? String(av.skin) : 'light';
        const hair = ['chestnut', 'blonde', 'black', 'copper', 'caramel', 'lilac'].includes(String(av.hair)) ? String(av.hair) : 'chestnut';
        const outfit = ['sage', 'denim', 'berry', 'mustard', 'lavender', 'terracotta'].includes(String(av.outfit)) ? String(av.outfit) : 'sage';
        const hat = ['straw', 'ribbon_bow', 'beanie', 'flower_crown', 'gold_crown'].includes(String(av.hat)) ? String(av.hat) : 'straw';
        return { skin, hair, outfit, hat } as Farm32State['avatar'];
      })(),
      pet: (() => {
        const pt = f.pet && typeof f.pet === 'object' ? (f.pet as Record<string, unknown>) : {};
        const kind = ['ginger_cat', 'calico_cat', 'bunny', 'puppy'].includes(String(pt.kind)) ? String(pt.kind) : 'ginger_cat';
        const name = typeof pt.name === 'string' && pt.name.trim() ? pt.name.trim().slice(0, 18) : 'Milo';
        return { kind, name } as Farm32State['pet'];
      })(),
      showcase: Array.isArray(f.showcase)
        ? [...new Set(f.showcase.filter((x): x is string => typeof x === 'string'))].slice(0, 4)
        : [],
      examHistory: Array.isArray(f.examHistory)
        ? (f.examHistory as Array<Record<string, unknown>>)
            .filter(e => e && typeof e.grade === 'string' && Number.isInteger(e.score) && Number.isInteger(e.total))
            .map(e => ({
              date: String(e.date || todayKey()),
              mode: (e.mode === 'full' ? 'full' : 'short') as 'short' | 'full',
              score: Number(e.score),
              total: Math.max(1, Number(e.total)),
              grade: String(e.grade),
              weakLvls: Array.isArray(e.weakLvls)
                ? e.weakLvls.filter((x): x is number => Number.isInteger(x) && Number(x) >= 0 && Number(x) < 21).slice(0, 3)
                : []
            }))
            .slice(0, 10)
        : [],
      recipesCooked: Array.isArray(f.recipesCooked)
        ? [...new Set(f.recipesCooked.filter((x): x is string => typeof x === 'string'))]
        : [],
      recipesCount: Number.isInteger(f.recipesCount) ? Math.max(0, Number(f.recipesCount)) : 0,
      landmarks: Array.isArray(f.landmarks)
        ? [...new Set(f.landmarks.filter((x): x is 'pond' | 'greenhouse' => x === 'pond' || x === 'greenhouse'))]
        : [],
      mottoProgress: (() => {
        const mp = f.mottoProgress && typeof f.mottoProgress === 'object' ? (f.mottoProgress as Record<string, unknown>) : null;
        if (!mp || typeof mp.week !== 'string' || typeof mp.mottoId !== 'string') return null;
        return {
          week: mp.week,
          mottoId: mp.mottoId,
          count: Number.isInteger(mp.count) ? Math.max(0, Number(mp.count)) : 0,
          claimed: mp.claimed === true
        };
      })(),
      petPets: Number.isInteger(f.petPets) ? Math.max(0, Number(f.petPets)) : 0,
      srs: (() => {
        const out: Record<string, SrsCard> = {};
        if (!f.srs || typeof f.srs !== 'object') return out;
        for (const [k, rawCard] of Object.entries(f.srs as Record<string, unknown>)) {
          if (!/^\d+:\d+$/.test(k) || !rawCard || typeof rawCard !== 'object') continue;
          const c = rawCard as Record<string, unknown>;
          const s = typeof c.s === 'number' && Number.isFinite(c.s) ? Math.max(0.5, Math.min(365, c.s)) : 1.5;
          const d = typeof c.d === 'number' && Number.isFinite(c.d) ? Math.max(1, Math.min(10, c.d)) : 5.0;
          const reps = Number.isInteger(c.reps) ? Math.max(0, Number(c.reps)) : 0;
          const lapses = Number.isInteger(c.lapses) ? Math.max(0, Number(c.lapses)) : 0;
          const last = typeof c.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.last) ? c.last : todayKey();
          const due = typeof c.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.due) ? c.due : todayKey();
          out[k] = { s, d, reps, lapses, last, due };
        }
        return out;
      })(),
      scene: readScene(f.scene)
    };
  }
  return base;
}

function readScene(value: unknown): Farm32State['scene'] {
  const sc = value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  if (!sc) return undefined;
  const mode = sc.mode === 'indoor' ? 'indoor' : 'outdoor';
  const x = typeof sc.x === 'number' && Number.isFinite(sc.x) ? sc.x : (mode === 'indoor' ? 258 : 198);
  const y = typeof sc.y === 'number' && Number.isFinite(sc.y) ? sc.y : (mode === 'indoor' ? 374 : 198);
  const dir = (['down', 'up', 'left', 'right'].includes(String(sc.dir)) ? String(sc.dir) : 'down') as 'down' | 'up' | 'left' | 'right';
  return { mode, x, y, dir };
}

let saveBlocked = false;
function warnStorage(message: string) {
  if (typeof document === 'undefined') return;
  let banner = document.getElementById('storage-alert');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'storage-alert';
    banner.setAttribute('role','alert');
    document.body.prepend(banner);
  }
  banner.textContent = message;
}

function current(): boolean {
  if ((localStorage.getItem(KEY_SAVE) ?? null) === snapshot) return true;
  warnStorage('Ein anderer Tab hat einen neueren Spielstand. Bitte lade diese Seite neu.');
  return false;
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === KEY_SAVE || e.key === null) current();
  });
}

export function loadState(): SaveState {
  saveBlocked = false;
  try {
    snapshot = localStorage.getItem(KEY_SAVE) ?? null;
    const raw = snapshot ?? localStorage.getItem(LEGACY_SAVE);
    const st = raw == null ? freshState() : migrateOrValidate(JSON.parse(raw));
    if (!st) throw new Error('Invalid save');
    if (snapshot === null) saveState(st);
    else {
      try {
        const pos = localStorage.getItem(KEY_SCENE);
        if (pos) st.farm32.scene = readScene(JSON.parse(pos));
      } catch { /* A damaged position cannot invalidate earned progress. */ }
    }
    return st;
  } catch {
    warnStorage('Spielstand nicht lesbar. Bitte prüfe deine Sicherung. Der bisherige Eintrag bleibt erhalten.');
    saveBlocked = true;
    return freshState();
  }
}

export function saveScene(st: SaveState): void {
  if (saveBlocked || !st.farm32.scene) return;
  try {
    if (current()) localStorage.setItem(KEY_SCENE, JSON.stringify(st.farm32.scene));
  } catch { /* Position is optional. Never retry with the full save on pagehide. */ }
}

export function replaceSave(st: SaveState): void {
  try {
    if (!current()) return;
    localStorage.removeItem(KEY_SCENE);
    saveBlocked = false;
    if (typeof document !== 'undefined') document.getElementById('storage-alert')?.remove();
    saveState(st);
    saveScene(st);
  } catch { warnStorage('Der Spielstand konnte nicht ersetzt werden.'); }
}

export function saveState(st: SaveState): void {
  if (saveBlocked) return;
  try {
    const raw = JSON.stringify(st);
    if (!current() || raw === snapshot) return;
    localStorage.setItem(KEY_SAVE, raw);
    snapshot = raw;
  } catch {
    warnStorage('Dein Fortschritt konnte nicht gespeichert werden. Sichere ihn vor dem Schließen über dein Profil.');
  }
}

export function appliedLP(st: SaveState): number {
  return st.dayStory?.results.length??0;
}
export function totalLP(st: SaveState): number {
  // Applied work counts for the garden, never for a level prerequisite.
  return appliedLP(st)+st.levels.reduce((acc, l) => acc + l.stars.reduce((a, b) => a + b, 0), 0);
}

export function levelLP(st: SaveState, li: number): number {
  return st.levels[li].stars.reduce((a, b) => a + b, 0);
}

export function masteredMBA(st: SaveState): number {
  return st.levels.slice(0, 18).filter(l => l.stars.reduce((a, b) => a + b, 0) >= LVL_PASS).length;
}

export function isLevelOpen(st: SaveState, li: number): boolean {
  if (st.freeMode || li === 0) return true;
  if (li < 18) return levelLP(st, li - 1) >= LVL_PASS || levelLP(st, li) > 0;
  return masteredMBA(st) >= 12 || levelLP(st, li) > 0;
}

export function ensureDaily(st: SaveState): void {
  const t = todayKey();
  if (st.daily.date !== t) st.daily = { date: t, count: 0, claimed: false };
}

export function ensureTodayStats(st: SaveState): void {
  const t = todayKey();
  if (!st.farm32.todayStats || st.farm32.todayStats.date !== t) {
    st.farm32.todayStats = { date: t, tasks: 0, harvests: 0, orders: 0, sunEarned: 0 };
  }
}

export function recordTodayStat(
  st: SaveState,
  delta: Partial<{ tasks: number; harvests: number; orders: number; sunEarned: number }>
): void {
  ensureTodayStats(st);
  if (delta.tasks) st.farm32.todayStats.tasks += delta.tasks;
  if (delta.harvests) st.farm32.todayStats.harvests += delta.harvests;
  if (delta.orders) st.farm32.todayStats.orders += delta.orders;
  if (delta.sunEarned) st.farm32.todayStats.sunEarned += delta.sunEarned;
}

export function addDaysISO(baseIso: string, days: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(baseIso);
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days) : new Date(Date.now() + days * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addRetryEntry(st: SaveState, li: number, si: number): void {
  if (!Array.isArray(st.farm32.retryQueue)) st.farm32.retryQueue = [];
  const today = todayKey();
  const existing = st.farm32.retryQueue.find(r => r.li === li && r.si === si);
  if (existing) {
    existing.wrongCount = (existing.wrongCount || 1) + 1;
    existing.stage = 0;
    existing.added = today;
    existing.nextDue = today;
    return;
  }
  st.farm32.retryQueue.unshift({ li, si, added: today, nextDue: today, stage: 0, wrongCount: 1 });
  if (st.farm32.retryQueue.length > 16) st.farm32.retryQueue.length = 16;
}

/**
 * Spaced-repetition resolution for Fehler-Werkstatt:
 * - Stage 0 solved -> schedules 1 calm reinforcement check in +2 days (`'scheduled'`).
 * - Stage >= 1 solved (or solved from TaskView second-try) -> permanently mastered (`'mastered'`)!
 */
export function advanceRetryEntry(st: SaveState, li: number, si: number): 'none' | 'scheduled' | 'mastered' {
  if (!Array.isArray(st.farm32.retryQueue)) return 'none';
  const idx = st.farm32.retryQueue.findIndex(r => r.li === li && r.si === si);
  if (idx === -1) return 'none';
  const entry = st.farm32.retryQueue[idx];
  if (entry.nextDue && entry.nextDue > todayKey()) return 'none';
  const stg = entry.stage || 0;
  if (stg < 1) {
    entry.stage = 1;
    entry.nextDue = addDaysISO(todayKey(), 2);
    return 'scheduled';
  }
  st.farm32.retryQueue.splice(idx, 1);
  return 'mastered';
}

export function clearRetryEntry(st: SaveState, li: number, si: number): boolean {
  return advanceRetryEntry(st,li,si)!=='none';
}

// Mix a due review into the level without trapping the learner on a difficult topic.
export function nextTopic(st:SaveState,li:number,previous=-1){
  const stars=st.levels[li].stars
  const available=stars.map((_,i)=>i).filter(i=>i!==previous&&stars[i]<SUB_MAX)
  const due=getDueMistakes(st).filter(v=>v.dueNow&&v.li===li&&v.si!==previous)
    .sort((a,b)=>a.nextDue.localeCompare(b.nextDue)||b.wrongCount-a.wrongCount)
  if(due.length&&(previous===-1||!st.farm32.retryQueue.some(r=>r.li===li&&r.si===previous)))
    return due[0].si
  if(available.length)return available.sort((a,b)=>stars[a]-stars[b])[0]
  return stars[previous]<SUB_MAX?previous:(previous+1)%stars.length
}

export function getDueMistakes(st: SaveState): Array<{ li: number; si: number; added: string; nextDue: string; stage: number; wrongCount: number; dueNow: boolean }> {
  const today = todayKey();
  return (st.farm32.retryQueue || []).map(r => {
    const due = r.nextDue || r.added || today;
    return {
      li: r.li,
      si: r.si,
      added: r.added,
      nextDue: due,
      stage: r.stage || 0,
      wrongCount: r.wrongCount || 1,
      dueNow: due <= today
    };
  });
}

export function getCurrentWeekDays(): Array<{ iso: string; label: string; isToday: boolean }> {
  const now = new Date();
  const jsDay = now.getDay(); // 0=Sun..6=Sat
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  const labels = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const tIso = todayKey();
  return labels.map((label, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { iso, label, isToday: iso === tIso };
  });
}

export function isoWeekKey(): string {
  const week = getCurrentWeekDays();
  return `W-${week[0].iso}`;
}

export function markActiveDay(st: SaveState): void {
  const t = todayKey();
  if (!st.days.includes(t)) {
    st.days.push(t);
    if (st.days.length > 365) st.days.shift();
  }
}

export function logMilestone(st: SaveState, ico: string, txt: string): void {
  st.journal.unshift({ d: todayKey(), ico, txt });
  if (st.journal.length > 80) st.journal.length = 80;
}

export function parseHwCode(raw: string): HwPackState | null {
  const clean = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  const m = clean.match(/^((?:L\d{1,2}|Z[1-3])+)-(\d{1,2})$/);
  if (!m) return null;
  const target = Math.max(2, Math.min(30, Number(m[2])));
  const lvls: number[] = [];
  const re = /L(\d{1,2})|Z([1-3])/g;
  let tk: RegExpExecArray | null;
  while ((tk = re.exec(m[1]))) {
    const idx = tk[1] ? Number(tk[1]) - 1 : 17 + Number(tk[2]);
    if (idx < 0 || idx >= 21) return null;
    if (!lvls.includes(idx)) lvls.push(idx);
  }
  if (!lvls.length) return null;
  return { code: clean, lvls, target, done: 0, claimed: false };
}

export function advanceWateredCrops(st: SaveState): { grew: number; ripeNow: number; rainWatered: boolean; pondWater: boolean } {
  const visit=st.visits??={steps:0,after:0};
  visit.steps=Math.min(8,visit.steps+1);
  if(typeof window!=='undefined')window.dispatchEvent(new Event('garden-growth'));
  let grew = 0;
  let ripeNow = 0;
  for (const p of Object.values(st.farm32.plots)) {
    if (p.moisture && p.cropId && p.stage < 4) {
      p.stage += 1;
      grew += 1;
      p.moisture -= 1;
      if (p.stage === 4) {ripeNow += 1;p.moisture=0;}
    }

  }
  let rainWatered = false;
  let pondWater = false;
  if (grew > 0 || st.daily.count % 2 === 1) {
    st.farm32.day += 1;
    st.farm32.weather = st.farm32.tomorrowWeather || pickNextWeather(st.farm32.day);
    st.farm32.tomorrowWeather = pickNextWeather(st.farm32.day + 1);
    if (st.farm32.weather === 'rain') {
      for (const p of Object.values(st.farm32.plots)) {
        if (p.tilled && p.stage<4) {
          p.moisture = 3;
          rainWatered = true;
        }
      }
    }
    // Gartenteich landmark perk: +1 extra watering drop every new garden day!
    if (Array.isArray(st.farm32.landmarks) && st.farm32.landmarks.includes('pond')) {
      st.water += 1;
      pondWater = true;
    }
  }
  return { grew, ripeNow, rainWatered, pondWater };
}
