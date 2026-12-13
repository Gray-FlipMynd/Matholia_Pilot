import {wishStatus} from '../core/wishes';
import {checkSoup} from '../core/soup';
import type { MailLetter, NpcId, SaveState } from '../types';
import { playSfx } from '../core/audio';
import { hapticLight, hapticSuccess } from '../core/native';
import { logMilestone, recordTodayStat, saveState } from '../core/state';
import { CROPS, DECOS, UPGRADES, getKitaHausStage, isCropUnlocked } from './GardenEngine';
import { FESTIVAL_DECOS, KITA_FESTIVALS, type KitaFestivalDef } from './festivalDecos';
import { bumpWeeklyMotto, hasLandmark } from './landmarksAndMottos';
import { NPCS } from './npcPortraits';

export interface KitaOrderIngredient {
  cropId: string;
  qty: number;
}

export interface KitaOrder {
  id: string;
  npcId: NpcId;
  group: string;
  title: string;
  ico: string;
  desc: string;
  needs: KitaOrderIngredient[];
  rewardSun: number;
  rewardWater: number;
}

export const KITA_ORDERS: KitaOrder[] = [
  {
    id: 'erdbeer_quark',
    npcId: 'kaya',
    group: 'Sonnengruppe',
    title: 'Erdbeer-Quark zum Frühstück',
    ico: '🍓',
    desc: 'Frischer Obstquark für den Morgenkreis.',
    needs: [{ cropId: 'strawberry', qty: 2 }],
    rewardSun: 38,
    rewardWater: 1
  },
  {
    id: 'karotten_suppe',
    npcId: 'kaya',
    group: 'Marienkäfer-Gruppe',
    title: 'Cremige Karottensuppe',
    ico: '🍲',
    desc: 'Warmes Mittagessen aus dem eigenen Beet.',
    needs: [{ cropId: 'carrot', qty: 2 }],
    rewardSun: 28,
    rewardWater: 1
  },
  {
    id: 'kamillen_tee',
    npcId: 'lea',
    group: 'Mittagsschlaf-Team',
    title: 'Sanfter Kamillentee',
    ico: '🍵',
    desc: 'Wohltuender Kräutertee für gemütliche Lesestunden.',
    needs: [{ cropId: 'daisy', qty: 2 }],
    rewardSun: 28,
    rewardWater: 1
  },
  {
    id: 'garten_picknick',
    npcId: 'karl',
    group: 'Kita-Hof',
    title: 'Knackiger Garten-Snack',
    ico: '🥕',
    desc: 'Kleine Stärkung für den Ausflug auf die Wiese.',
    needs: [
      { cropId: 'strawberry', qty: 1 },
      { cropId: 'carrot', qty: 1 }
    ],
    rewardSun: 34,
    rewardWater: 1
  },
  {
    id: 'lavendel_ruhe',
    npcId: 'lea',
    group: 'Ruheraum',
    title: 'Duftsäckchen fürs Traumland',
    ico: '💜',
    desc: 'Sanfter Duft für eine entspannte Mittagsruhe.',
    needs: [
      { cropId: 'lavender', qty: 1 },
      { cropId: 'daisy', qty: 1 }
    ],
    rewardSun: 38,
    rewardWater: 1
  },
  {
    id: 'sommer_tisch',
    npcId: 'karl',
    group: 'Elterncafé',
    title: 'Sonniger Tischstrauß',
    ico: '💐',
    desc: 'Freundlicher Blumengruß für den Elternnachmittag.',
    needs: [
      { cropId: 'sunflower', qty: 1 },
      { cropId: 'tulip', qty: 1 }
    ],
    rewardSun: 60,
    rewardWater: 1
  },
  {
    id: 'blaubeer_pfannkuchen',
    npcId: 'kaya',
    group: 'Krippen-Nest',
    title: 'Blaubeer-Pfannkuchen',
    ico: '🥞',
    desc: 'Süße Beeren-Pfannkuchen für den Nachmittagssnack.',
    needs: [{ cropId: 'blueberry', qty: 2 }],
    rewardSun: 76,
    rewardWater: 2
  },
  {
    id: 'beeren_obstteller',
    npcId: 'kaya',
    group: 'Wichtelgruppe',
    title: 'Bunter Beeren-Obstteller',
    ico: '🥣',
    desc: 'Vitaminsnack nach dem Spielen im Garten.',
    needs: [
      { cropId: 'strawberry', qty: 1 },
      { cropId: 'blueberry', qty: 1 }
    ],
    rewardSun: 58,
    rewardWater: 1
  },
  {
    id: 'kuerbis_fest',
    npcId: 'kaya',
    group: 'Kita-Elternabend',
    title: 'Herbstliche Kürbissuppe',
    ico: '🎃',
    desc: 'Großer Suppentopf für Kinder und Eltern.',
    needs: [{ cropId: 'pumpkin', qty: 2 }],
    rewardSun: 96,
    rewardWater: 2
  },
  {
    id: 'fruehlings_kranz',
    npcId: 'lea',
    group: 'Fuchsgruppe',
    title: 'Bunter Gruppen-Blumenstrauß',
    ico: '🌷',
    desc: 'Farbenfrohe Deko für den Gruppenraum.',
    needs: [
      { cropId: 'tulip', qty: 2 },
      { cropId: 'sunflower', qty: 1 }
    ],
    rewardSun: 88,
    rewardWater: 2
  },
  {
    id: 'kita_ernteplatte',
    npcId: 'karl',
    group: 'Alle Kita-Gruppen',
    title: 'Große Kita-Ernteplatte',
    ico: '🧺',
    desc: 'Gemeinsames Erntedank-Buffet aus dem Kita-Garten.',
    needs: [
      { cropId: 'carrot', qty: 1 },
      { cropId: 'pumpkin', qty: 1 },
      { cropId: 'strawberry', qty: 1 }
    ],
    rewardSun: 84,
    rewardWater: 2
  }
];

export const INITIAL_ORDER_IDS = ['erdbeer_quark', 'karotten_suppe', 'kamillen_tee'];

export function getOrderById(id: string): KitaOrder | undefined {
  return KITA_ORDERS.find(o => o.id === id);
}

export interface KitaGroupScale {
  tier: number;       // 0..3
  kids: number;       // 6, 12, 18, 24
  mult: number;       // 1, 2, 3, 4
  icon: string;       // 👶, 👧, 🏡, 🌟
  label: string;
  nextHint: string | null;
}

/**
 * Computes the current Kita group size (6 -> 12 -> 18 -> 24 kids).
 * Coupled safely to BOTH Kita-Haus stage AND garden capacity (zones/tools)
 * so recipes never outgrow the player's beds!
 */
export function getKitaGroupScale(st: SaveState): KitaGroupScale {
  const haus = getKitaHausStage(st.farm32.ordersDone || 0);
  const zones = (st.farm32.unlockedZones || ['starter']).length;
  const ups = st.farm32.upgrades || [];
  const hasTool = ups.includes('copper_can') || ups.includes('silver_hoe');

  if (haus >= 3 && zones >= 3) {
    return {
      tier: 3,
      kids: 24,
      mult: 4,
      icon: '🌟',
      label: 'Großes Kita-Haus (24 Kinder)',
      nextHint: null
    };
  }
  if (haus >= 2 && zones >= 2) {
    return {
      tier: 2,
      kids: 18,
      mult: 3,
      icon: '🏡',
      label: 'Zwei Gruppen (18 Kinder)',
      nextHint: haus < 3 ? 'Ab Kita-Stufe 3 & 3 Beet-Zonen: 24 Kinder (×4)' : 'Ab 3 Beet-Zonen: 24 Kinder (×4)'
    };
  }
  if (haus >= 1 && (zones >= 2 || hasTool)) {
    return {
      tier: 1,
      kids: 12,
      mult: 2,
      icon: '👧',
      label: 'Volle Gruppe (12 Kinder)',
      nextHint: haus < 2 ? 'Ab Kita-Stufe 2 & 2 Beet-Zonen: 18 Kinder (×3)' : 'Ab 2 Beet-Zonen: 18 Kinder (×3)'
    };
  }
  return {
    tier: 0,
    kids: 6,
    mult: 1,
    icon: '👶',
    label: 'Kleine Gruppe (6 Kinder)',
    nextHint: 'Ab Kita-Stufe 1 + Kupfer-Kanne/2. Beet: 12 Kinder (×2)'
  };
}

/** Proportional multiplier cap for multi-crop dishes so 3–4-ingredient feasts stay cozy & fun. */
export function effectivePortionMult(baseMult: number, distinctCrops: number): number {
  if (distinctCrops >= 4) return Math.min(baseMult, 2);
  if (distinctCrops >= 3) return Math.min(baseMult, 3);
  return baseMult;
}

export function scaleRewardSun(baseSun: number, effMult: number): number {
  const factor = effMult <= 1 ? 1.0 : effMult === 2 ? 1.9 : effMult === 3 ? 2.8 : 3.7;
  return Math.round(baseSun * factor);
}

export function scaleRewardWater(baseWater: number, effMult: number): number {
  const extra = effMult >= 4 ? 2 : effMult >= 3 ? 1 : 0;
  return baseWater + extra;
}

export interface ScaledKitaOrder extends KitaOrder {
  effMult: number;
  kids: number;
}

export function getScaledOrder(st: SaveState, order: KitaOrder): ScaledKitaOrder {
  if(order.id==='groupSoup')return {...order,kids:18,effMult:3,needs:[{cropId:'carrot',qty:6}],rewardSun:scaleRewardSun(order.rewardSun,3),rewardWater:scaleRewardWater(order.rewardWater,3)};
  const scale = getKitaGroupScale(st);
  const effMult = effectivePortionMult(scale.mult, order.needs.length);
  return {
    ...order,
    effMult,
    kids: scale.kids,
    needs: order.needs.map(n => ({ cropId: n.cropId, qty: n.qty * effMult })),
    rewardSun: scaleRewardSun(order.rewardSun, effMult),
    rewardWater: scaleRewardWater(order.rewardWater, effMult)
  };
}

export function checkKitaGroupGrowthMail(st: SaveState): boolean {
  const scale = getKitaGroupScale(st);
  if (scale.tier <= 0) return false;
  const mailId = `kita_group_tier_${scale.tier}`;
  if ((st.farm32.mail || []).some(m => m.id === mailId)) return false;

  const letters: Record<number, { title: string; body: string; giftSun: number; giftWater: number }> = {
    1: {
      title: 'Hurra – 12 Kinder in unserer Kita! 👧👦',
      body: 'Weil dein Garten und deine Werkzeuge so toll wachsen, sind 6 neue Kinder in unsere Gruppe eingezogen! Ab jetzt kochen wir die doppelten Portionen (×2) – und du bekommst fast doppelt so viele Sonnenmünzen!',
      giftSun: 12,
      giftWater: 2
    },
    2: {
      title: 'Zwei Kita-Gruppen (18 Kinder)! 🏡',
      body: 'Unser Kita-Haus brummt vor Leben: 18 Kinder freuen sich jetzt auf deine Ernten! Rezepte und Wünsche wachsen auf ×3 Portionen – inklusive Extra-Gießwasser und riesigen Münz-Belohnungen!',
      giftSun: 20,
      giftWater: 3
    },
    3: {
      title: 'Großes Kita-Haus mit 24 Kindern! 🌟',
      body: 'Alle drei Beet-Zonen blühen und 24 Kinder essen täglich aus deinem Garten! Du bist die absolute Küchen- und Garten-Meisterin – ab jetzt gibt es unsere größten Fest-Portionen mit Top-Belohnungen!',
      giftSun: 30,
      giftWater: 4
    }
  };
  const spec = letters[scale.tier];
  if (!spec) return false;
  pushMailOnce(st, {
    id: mailId,
    from: 'kaya',
    title: spec.title,
    body: spec.body,
    giftSun: spec.giftSun,
    giftWater: spec.giftWater,
    read: false,
    claimed: false
  });
  logMilestone(st, scale.icon, `Kita-Gruppe gewachsen: ${scale.label} (×${scale.mult} Portionen)!`);
  saveState(st);
  return true;
}

export function isOrderUnlockedForState(st: SaveState, order: KitaOrder): boolean {
  return order.needs.every(n => isCropUnlocked(st, n.cropId));
}

export function ensureActiveOrdersForState(st: SaveState): string[] {
  const unlockedPool = KITA_ORDERS.filter(o => isOrderUnlockedForState(st, o));
  const pool = unlockedPool.length >= 3 ? unlockedPool : KITA_ORDERS;
  const poolIds = new Set(pool.map(o => o.id));
  const valid = [...new Set((st.farm32.activeOrders || []).filter(id => poolIds.has(id)))];

  for (const fallback of INITIAL_ORDER_IDS) {
    if (valid.length >= 3) break;
    if (poolIds.has(fallback) && !valid.includes(fallback)) valid.push(fallback);
  }
  for (const o of pool) {
    if (valid.length >= 3) break;
    if (!valid.includes(o.id)) valid.push(o.id);
  }
  return valid.slice(0, 3);
}

export function computeOrderPayout(st: SaveState, order: KitaOrder): {
  totalSun: number;
  seasonBonus: number;
  basketBonus: number;
  rewardWater: number;
  effMult: number;
} {
  const scaled = getScaledOrder(st, order);
  const hasGreenhouse = hasLandmark(st, 'greenhouse');
  const hasSeasonCrop = hasGreenhouse || scaled.needs.some(n => CROPS[n.cropId]?.favSeason === st.farm32.season);
  const seasonBonus = hasSeasonCrop ? Math.round(scaled.rewardSun * 0.2) : 0;
  const hasBasketUpgrade = st.farm32.upgrades?.includes('golden_basket');
  const basketBonus = hasBasketUpgrade ? Math.round(scaled.rewardSun * 0.2) : 0;
  return {
    totalSun: scaled.rewardSun + seasonBonus + basketBonus,
    seasonBonus,
    basketBonus,
    rewardWater: scaled.rewardWater,
    effMult: scaled.effMult
  };
}

export function canFulfillOrder(order: KitaOrder, basket: Record<string, number>, st?: SaveState): boolean {
  const eff = st ? getScaledOrder(st, order) : order;
  return eff.needs.every(n => (basket[n.cropId] || 0) >= n.qty);
}

export function countReadyOrders(activeIds: string[], basket: Record<string, number>, st?: SaveState): number {
  let ready = 0;
  for (const id of activeIds) {
    const o = getOrderById(id);
    if (o && canFulfillOrder(o, basket, st)) ready++;
  }
  return ready;
}

export function getNeededCrops(activeIds: string[], basket: Record<string, number>, st?: SaveState): Set<string> {
  const needed = new Set<string>();
  if(st?.year){
    const li=st.year.selected,w=wishStatus(st,li);
    if(w&&!w.shared&&w.count<2&&st.levels[li].stars.some(Boolean))needed.add(w.crop);
  }
  for (const id of activeIds) {
    const o = getOrderById(id);
    if (!o) continue;
    const eff = st ? getScaledOrder(st, o) : o;
    for (const n of eff.needs) {
      if ((basket[n.cropId] || 0) < n.qty) {
        needed.add(n.cropId);
      }
    }
  }
  return needed;
}

export function totalBasketItems(basket: Record<string, number>): number {
  return Object.values(basket).reduce((acc, n) => acc + Math.max(0, Number(n) || 0), 0);
}

export function firstMissingCrop(order: KitaOrder, basket: Record<string, number>, st?: SaveState): string | null {
  const eff = st ? getScaledOrder(st, order) : order;
  for (const n of eff.needs) {
    if ((basket[n.cropId] || 0) < n.qty) return n.cropId;
  }
  return null;
}

function pushMailOnce(st: SaveState, letter: MailLetter): void {
  if (!Array.isArray(st.farm32.mail)) st.farm32.mail = [];
  if (st.farm32.mail.some(m => m.id === letter.id)) return;
  st.farm32.mail.unshift(letter);
  if (st.farm32.mail.length > 30) st.farm32.mail.length = 30;
}

export interface FulfillResult {
  order: KitaOrder;
  totalSun: number;
  seasonBonus: number;
  basketBonus: number;
  rewardWater: number;
  npcQuote: string;
  newHearts: number;
  hausStageUp: number | null;
}

export function fulfillKitaOrder(st: SaveState, orderId: string): FulfillResult | null {
  const farm = st.farm32;
  const order = getOrderById(orderId);
  if (!order || !farm.activeOrders.includes(orderId)) return null;
  return deliver(st,order);
}

export function serveSoup(st:SaveState,carrots:number,broth:number){
  if(checkSoup(st,carrots,broth))return null;
  const order={...getOrderById('karotten_suppe')!,id:'groupSoup',title:'Suppe am Teich'};
  return deliver(st,order);
}

function deliver(st:SaveState,order:KitaOrder): FulfillResult|null {
  const farm=st.farm32,orderId=order.id;
  const scaled = getScaledOrder(st, order);
  if (!canFulfillOrder(order, farm.basket, st)) return null;

  for (const n of scaled.needs) {
    farm.basket[n.cropId] = Math.max(0, (farm.basket[n.cropId] || 0) - n.qty);
    if (farm.basket[n.cropId] === 0) delete farm.basket[n.cropId];
  }

  const payout = computeOrderPayout(st, order);
  const prevHaus = getKitaHausStage(farm.ordersDone);

  st.sun += payout.totalSun;
  st.water += payout.rewardWater;
  farm.ordersDone += 1;
  recordTodayStat(st, { orders: 1, sunEarned: payout.totalSun });
  bumpWeeklyMotto(st, 'order', 1);

  // Friendship hearts with NPC
  if (!farm.hearts) farm.hearts = { kaya: 0, lea: 0, karl: 0 };
  const newHearts = Math.min(5, (farm.hearts[order.npcId] || 0) + 1);
  farm.hearts[order.npcId] = newHearts;
  const npc = NPCS[order.npcId];
  const npcQuote = npc.quotes[Math.min(npc.quotes.length - 1, Math.max(0, newHearts - 1))];

  // Heart milestone letters!
  if (newHearts === 3) {
    pushMailOnce(st, {
      id: `heart3_${order.npcId}`,
      from: order.npcId,
      title: `Danke von ${npc.name}! (3 ❤️)`,
      body: `Du machst unseren Kita-Alltag jeden Tag ein Stück schöner! Als kleines Dankeschön habe ich dir ein paar Sonnenmünzen in den Briefkasten gelegt.`,
      giftSun: 15,
      read: false,
      claimed: false
    });
  } else if (newHearts === 5) {
    pushMailOnce(st, {
      id: `heart5_${order.npcId}`,
      from: order.npcId,
      title: `Beste Kita-Freundschaft! (5 ❤️)`,
      body: `Was wären wir nur ohne dich und deinen wundervollen Garten! Hier ist ein großes Dankeschön-Paket von unserer ganzen Gruppe.`,
      giftSun: 25,
      giftWater: 2,
      read: false,
      claimed: false
    });
  }

  // Kita-Haus visible stage upgrade milestone!
  const nextHaus = getKitaHausStage(farm.ordersDone);
  const hausStageUp = nextHaus > prevHaus ? nextHaus : null;
  if (hausStageUp === 1) {
    logMilestone(st, '🏡', 'Kita-Haus Ausbau Stufe 1: Bunte Blumenkästen angebracht!');
    pushMailOnce(st, {
      id: 'haus_stage_1',
      from: 'karl',
      title: 'Neue Blumenkästen am Kita-Haus!',
      body: 'Schau mal hoch zum Kita-Haus! Weil du schon 2 Kita-Wünsche geliefert hast, habe ich bunte Blumenkästen unter die Fenster gezimmert!',
      giftSun: 10,
      read: false,
      claimed: false
    });
  } else if (hausStageUp === 2) {
    logMilestone(st, '✨', 'Kita-Haus Ausbau Stufe 2: Festliche Wimpel- & Lichterkette hängt!');
    pushMailOnce(st, {
      id: 'haus_stage_2',
      from: 'karl',
      title: 'Lichterkette am Kita-Dach!',
      body: '5 Kita-Wünsche geschafft! Zur Feier hängt jetzt unsere bunte Lichterkette am Dach – schalte abends mal das Abendlicht ein!',
      giftSun: 15,
      giftWater: 2,
      read: false,
      claimed: false
    });
  } else if (hausStageUp === 3) {
    logMilestone(st, '🏆', 'Kita-Haus Ausbau Stufe 3: Kita-Hochbeet & buntes Windrad fertig!');
    pushMailOnce(st, {
      id: 'haus_stage_3',
      from: 'karl',
      title: 'Unser Kita-Garten ist ein Traum!',
      body: '10 Kita-Wünsche erfüllt! Neben der Tür dreht sich jetzt unser buntes Kita-Windrad über dem neuen Hochbeet. Das ganze Team ist stolz auf dich!',
      giftSun: 25,
      giftWater: 3,
      read: false,
      claimed: false
    });
  }

  // Check if the Kita group just expanded (6 -> 12 -> 18 -> 24 kids)!
  checkKitaGroupGrowthMail(st);

  // Rotate out completed order with a fresh unlocked order
  if(orderId==='groupSoup')st.soup='served';
  else {
  const remaining = farm.activeOrders.filter(id => id !== orderId);
  const candidates = KITA_ORDERS.filter(
    o => o.id !== orderId && !remaining.includes(o.id) && isOrderUnlockedForState(st, o)
  );
  if (candidates.length > 0) {
    const pick = candidates[(farm.ordersDone + farm.day) % candidates.length];
    remaining.push(pick.id);
  }
  farm.activeOrders = remaining;
  }
  farm.activeOrders = ensureActiveOrdersForState(st);

  playSfx('win');
  hapticSuccess();
  logMilestone(st, order.ico, `Kita-Wunsch „${order.title}“ (${scaled.kids} Kinder) für ${npc.name} geliefert!`);
  saveState(st);

  return {
    order,
    totalSun: payout.totalSun,
    seasonBonus: payout.seasonBonus,
    basketBonus: payout.basketBonus,
    rewardWater: payout.rewardWater,
    npcQuote,
    newHearts,
    hausStageUp
  };
}

export function buyGardenUpgrade(st: SaveState, upgradeId: string): { ok: boolean; msg: string } {
  const up = UPGRADES.find(u => u.id === upgradeId);
  if (!up) return { ok: false, msg: 'Upgrade nicht gefunden.' };
  if (!Array.isArray(st.farm32.upgrades)) st.farm32.upgrades = [];
  if (st.farm32.upgrades.includes(up.id)) return { ok: false, msg: 'Bereits in deinem Besitz!' };
  if (st.sun < up.cost) return { ok: false, msg: `Du brauchst ${up.cost} ✦ für ${up.name}.` };

  st.sun -= up.cost;
  st.farm32.upgrades.push(up.id);
  playSfx('win');
  hapticSuccess();
  logMilestone(st, up.ico, `Werkstatt-Upgrade „${up.name}“ erworben!`);
  checkKitaGroupGrowthMail(st);
  saveState(st);
  return { ok: true, msg: `🎉 ${up.name} freigeschaltet! ${up.desc}` };
}

export function unreadMailCount(st: SaveState): number {
  return (st.farm32.mail || []).filter(m => !m.read || (!m.claimed && (m.giftSun || m.giftWater))).length;
}

export function claimMailGift(st: SaveState, mailId: string): { claimed: boolean; msg: string } {
  const m = (st.farm32.mail || []).find(x => x.id === mailId);
  if (!m) return { claimed: false, msg: '' };
  m.read = true;
  if (m.claimed || (!m.giftSun && !m.giftWater)) {
    saveState(st);
    return { claimed: false, msg: '' };
  }
  m.claimed = true;
  const parts: string[] = [];
  if (m.giftSun) {
    st.sun += m.giftSun;
    recordTodayStat(st, { sunEarned: m.giftSun });
    parts.push(`+${m.giftSun} ✦`);
  }
  if (m.giftWater) {
    st.water += m.giftWater;
    parts.push(`+${m.giftWater} 💧`);
  }
  playSfx('win');
  hapticSuccess();
  saveState(st);
  return { claimed: true, msg: `🎁 Geschenk abgeholt: ${parts.join(' · ')}!` };
}

export function sellCropFromBasket(st: SaveState, cropId: string): { sold: boolean; earned: number; name: string } {
  const crop = CROPS[cropId];
  const count = st.farm32.basket[cropId] || 0;
  if (!crop || count <= 0) return { sold: false, earned: 0, name: crop?.name || cropId };

  st.farm32.basket[cropId] = count - 1;
  if (st.farm32.basket[cropId] === 0) delete st.farm32.basket[cropId];
  st.sun += crop.sell;
  recordTodayStat(st, { sunEarned: crop.sell });
  playSfx('harvest');
  hapticLight();
  saveState(st);
  return { sold: true, earned: crop.sell, name: crop.name };
}

export function totalDecoInventory(inv: Record<string, number>): number {
  return Object.values(inv || {}).reduce((acc, n) => acc + Math.max(0, Number(n) || 0), 0);
}

export function sellDecoFromInventory(st: SaveState, decoId: string): { sold: boolean; earned: number; name: string } {
  const deco = DECOS[decoId];
  const count = st.farm32.decoInventory[decoId] || 0;
  if (!deco || count <= 0) return { sold: false, earned: 0, name: deco?.name || decoId };

  st.farm32.decoInventory[decoId] = count - 1;
  if (st.farm32.decoInventory[decoId] === 0) delete st.farm32.decoInventory[decoId];
  st.sun += deco.cost;
  playSfx('harvest');
  hapticLight();
  saveState(st);
  return { sold: true, earned: deco.cost, name: deco.name };
}

export function getActiveFestival(st: SaveState): KitaFestivalDef | null {
  const done = st.farm32.festivalsDone || [];
  const fest = KITA_FESTIVALS.find(f => f.season === st.farm32.season && !done.includes(f.id));
  if (!fest) return null;
  if ((st.farm32.ordersDone || 0) < fest.minOrders) return null;
  if (!fest.needs.every(n => isCropUnlocked(st, n.cropId))) return null;
  return fest;
}

export function canFulfillFestival(st: SaveState, fest: KitaFestivalDef): boolean {
  return fest.needs.every(n => (st.farm32.basket[n.cropId] || 0) >= n.qty);
}

export function fulfillKitaFestival(st: SaveState, festId: string): { fest: KitaFestivalDef; trophyName: string } | null {
  const fest = KITA_FESTIVALS.find(f => f.id === festId);
  if (!fest) return null;
  if (!Array.isArray(st.farm32.festivalsDone)) st.farm32.festivalsDone = [];
  if (st.farm32.festivalsDone.includes(fest.id)) return null;
  if (!canFulfillFestival(st, fest)) return null;

  for (const n of fest.needs) {
    st.farm32.basket[n.cropId] = Math.max(0, (st.farm32.basket[n.cropId] || 0) - n.qty);
    if (st.farm32.basket[n.cropId] === 0) delete st.farm32.basket[n.cropId];
  }

  st.sun += fest.rewardSun;
  st.water += fest.rewardWater;
  st.farm32.festivalsDone.push(fest.id);
  if (!st.farm32.decoInventory) st.farm32.decoInventory = {};
  st.farm32.decoInventory[fest.trophyDeco] = (st.farm32.decoInventory[fest.trophyDeco] || 0) + 1;
  recordTodayStat(st, { orders: 1, sunEarned: fest.rewardSun });

  const trophy = FESTIVAL_DECOS[fest.trophyDeco];
  pushMailOnce(st, {
    id: `mail_${fest.id}`,
    from: 'karl',
    title: `🎉 ${fest.title} war ein voller Erfolg!`,
    body: `Die Kinder, Eltern und das ganze Kita-Team strahlen! Als Erinnerung liegt deine exklusive Fest-Deko „${trophy.name}“ bereit in deinem Deko-Lager – stell sie gern auf die Wiese!`,
    giftSun: 10,
    read: false,
    claimed: false
  });

  playSfx('win');
  hapticSuccess();
  logMilestone(st, fest.ico, `Kita-Fest „${fest.title}“ gefeiert & exklusive Deko „${trophy.name}“ erhalten!`);
  saveState(st);
  return { fest, trophyName: trophy.name };
}
