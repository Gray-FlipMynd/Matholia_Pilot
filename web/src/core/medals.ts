import type { LevelData, SaveState } from '../types';
import { LVL_MAX, LVL_PASS, levelLP, lvlTag } from './state';

export type MedalTier = 'locked' | 'bronze' | 'silver' | 'gold';

export interface ThemeMedal {
  id: string;
  kind: 'level';
  li: number;
  tag: string;
  ico: string;
  title: string;
  lp: number;
  maxLP: number;
  tier: MedalTier;
  tierLabel: string;
  earnedDate: string;
  levelData: LevelData;
}

export interface SpecialTrophy {
  id: string;
  kind: 'trophy';
  ico: string;
  title: string;
  desc: string;
  earned: boolean;
  progress: string;
}

export type AnyBadge = ThemeMedal | SpecialTrophy;

const LEVEL_ICONS: string[] = [
  '±',  // L01 Rationale Zahlen
  '🥧', // L02 Brüche
  '⚖️', // L03 Proportionalität
  '%',  // L04 Prozentrechnung
  '🧩', // L05 Terme
  '🔓', // L06 Gleichungen
  '📈', // L07 Koordinatensystem / Zuordnungen
  '📐', // L08 Lineare Funktionen
  '🔗', // L09 LGS
  '⚡', // L10 Potenzen / Wurzeln
  '🎯', // L11 Quadratische Gleichungen
  '📏', // L12 Flächen & Umfang
  '🔺', // L13 Dreiecke / Winkel
  '🏛️', // L14 Pythagoras
  '📦', // L15 Körper & Volumen
  '⭕', // L16 Kreis & Zylinder
  '📊', // L17 Statistik & Diagramme
  '🎲', // L18 Wahrscheinlichkeit
  '🌊', // Z1 Vertiefung 1
  '🔭', // Z2 Vertiefung 2
  '🌟'  // Z3 Vertiefung 3
];

export function computeThemeMedals(bank: LevelData[], st: SaveState): ThemeMedal[] {
  return bank.map((lvl, li) => {
    const lp = levelLP(st, li);
    let tier: MedalTier = 'locked';
    let tierLabel = 'Noch offen';
    if (lp >= LVL_MAX) { tier = 'gold'; tierLabel = '🥇 Gold (15/15 LP)'; }
    else if (lp >= LVL_PASS) { tier = 'silver'; tierLabel = '🥈 Silber (Bestanden)'; }
    else if (lp >= 5) { tier = 'bronze'; tierLabel = '🥉 Bronze (Gestartet)'; }
    return {
      id: `lvl_${li}`,
      kind: 'level',
      li,
      tag: lvlTag(li),
      ico: LEVEL_ICONS[li] || '⭐',
      title: lvl.short || lvl.title,
      lp,
      maxLP: LVL_MAX,
      tier,
      tierLabel,
      earnedDate: st.levels[li]?.last || '',
      levelData: lvl
    };
  });
}

export function computeSpecialTrophies(st: SaveState): SpecialTrophy[] {
  const f = st.farm32;
  const orders = f.ordersDone || 0;
  const wild = (f.spottedWildlife || []).length;
  const fests = (f.festivalsDone || []).length;
  const zones = (f.unlockedZones || []).length;
  return [
    {
      id: 'tr_kitchen',
      kind: 'trophy',
      ico: '👩‍🍳',
      title: 'Kita-Spitzenköchin',
      desc: '5 oder mehr Kita-Wünsche in der Küche frisch beliefert.',
      earned: orders >= 5,
      progress: `${Math.min(5, orders)} / 5 Wünsche`
    },
    {
      id: 'tr_wildlife',
      kind: 'trophy',
      ico: '🦌',
      title: 'Tierfreundin',
      desc: 'Alle 4 wilden Garten-Besucher (Fips, Hoppel, Piekser & Fini) begrüßt.',
      earned: wild >= 4,
      progress: `${wild} / 4 entdeckt`
    },
    {
      id: 'tr_errors',
      kind: 'trophy',
      ico: '🔍',
      title: 'Fehler-Detektivin',
      desc: 'Mindestens 1 Runde „Finde den Fehler!“ abgeschlossen.',
      earned: st.errorsDone >= 1,
      progress: `${st.errorsDone}× gelöst`
    },
    {
      id: 'tr_markers',
      kind: 'trophy',
      ico: '🖍️',
      title: 'Textaufgaben-Ass',
      desc: 'Mindestens 1 Textaufgaben-Markierer erfolgreich geknackt.',
      earned: st.markersDone >= 1,
      progress: `${st.markersDone}× gelöst`
    },
    {
      id: 'tr_exam',
      kind: 'trophy',
      ico: '🎓',
      title: 'Prüfungs-Ruhe',
      desc: 'Eine gemischte MBA-Generalprobe komplett absolviert.',
      earned: st.examsDone >= 1,
      progress: `${st.examsDone}× absolviert`
    },
    {
      id: 'tr_missions',
      kind: 'trophy',
      ico: '⭐',
      title: 'Kita-Projektprofi',
      desc: 'Mindestens 2 Kita-Praxis-Missionen abgeschlossen.',
      earned: st.missions.length >= 2,
      progress: `${st.missions.length} / 2 Missionen`
    },
    {
      id: 'tr_fest',
      kind: 'trophy',
      ico: '🎉',
      title: 'Kita-Fest-Stern',
      desc: 'Ein saisonales Kita-Fest ausgerichtet & gefeiert.',
      earned: fests >= 1,
      progress: `${fests} / 4 Feste`
    },
    {
      id: 'tr_zones',
      kind: 'trophy',
      ico: '🏡',
      title: 'Garten-Meisterin',
      desc: 'Alle 3 eingezäunten Gartenbereiche freigeschaltet.',
      earned: zones >= 3,
      progress: `${zones} / 3 Beete`
    }
  ];
}

export function isBadgeEarned(b: AnyBadge): boolean {
  return b.kind === 'level' ? b.tier !== 'locked' : b.earned;
}

export function toggleShowcaseBadge(st: SaveState, badgeId: string): { pinned: boolean; msg: string } {
  if (!Array.isArray(st.farm32.showcase)) st.farm32.showcase = [];
  const idx = st.farm32.showcase.indexOf(badgeId);
  if (idx !== -1) {
    st.farm32.showcase.splice(idx, 1);
    return { pinned: false, msg: 'Aus deiner Holz-Vitrine genommen.' };
  }
  if (st.farm32.showcase.length >= 4) {
    st.farm32.showcase.shift();
  }
  st.farm32.showcase.push(badgeId);
  return { pinned: true, msg: '✨ In deiner Holz-Vitrine ausgestellt!' };
}
