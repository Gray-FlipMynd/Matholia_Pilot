export type FieldKind = 'n' | 'f' | 's' | 'c';

export interface TaskField {
  label: string;
  kind: FieldKind;
  v?: number | string | [number, number];
  val?: number | string | [number, number];
  tol?: number;
  opts?: string[];
  unit?: string;
}

export interface TaskItem {
  name: string;
  ask: string;
  f: TaskField[];
  hint: string;
  sol: string;
  art?: string;
  dynamic?: boolean;
  tier?: number;
  tierLabel?: string;
}

export interface LevelCardData {
  rule: string;
  trap: string;
  tip: string;
}

export interface LevelData {
  title: string;
  short?: string;
  kita: string;
  plant: string;
  calc: boolean;
  lab: string | null;
  card: LevelCardData;
  steps: string[][];
  tasks: TaskItem[][];
}

export interface MissionStep {
  name: string;
  ask: string;
  f: TaskField[];
  hint: string;
  sol: string;
}

export interface MissionData {
  id: string;
  title: string;
  chapter: string;
  unlockAfter?: number;
  story: string;
  steps: MissionStep[];
}

export interface GlossaryEntry {
  term: string;
  lvl: string;
  simple: string;
  ex: string;
}

export interface ErrorCase {
  id: string;
  lvl: string;
  persona: string;
  lines: string[];
  wrongLine: number;
  choices: string[];
  rightChoice: number;
  takeaway: string;
}

export interface WordMarkerToken {
  t: string;
  r: 'given' | 'asked' | 'extra' | 'text';
}

export interface WordMarkerCase {
  id: string;
  lvl: string;
  title: string;
  tokens: WordMarkerToken[];
  ask: string;
  f: TaskField[];
  sol: string;
}

export interface VaultEnvelope {
  v: number;
  r: number;
  lic: string;
  exp: string;
  s: string;
  t: string;
  c: string;
}

export interface VaultPayload {
  bank: LevelData[];
  missions: MissionData[];
  diagnostic: unknown[];
  glossary: GlossaryEntry[];
  errorCases: ErrorCase[];
  wordMarkers: WordMarkerCase[];
}

export interface LevelProgress {
  stars: number[];
  ver: number[];
  help: number[];
  trained: number[];
  seen: number;
  last: string;
  conf: number;
}

export interface FarmPlot {
  tilled: boolean;
  moisture: number;
  cropId: string | null;
  stage: number; // 0..4
}

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherId = 'sunny' | 'rain' | 'breeze';
export type NpcId = 'kaya' | 'lea' | 'karl';

export interface MailLetter {
  id: string;
  from: NpcId;
  title: string;
  body: string;
  giftSun?: number;
  giftWater?: number;
  read: boolean;
  claimed: boolean;
}

export interface TodayStats {
  date: string;
  tasks: number;
  harvests: number;
  orders: number;
  sunEarned: number;
}

export interface RetryEntry {
  li: number;
  si: number;
  added: string;
  nextDue?: string; // ISO YYYY-MM-DD (Spaced Repetition: +2d -> +5d -> mastered)
  stage?: number;   // 0 = neu, 1 = einmal gefestigt, 2 = dauerhaft gemeistert
  wrongCount?: number;
}

export interface ExamRecord {
  date: string;
  mode: 'short' | 'full';
  score: number;
  total: number;
  grade: string;
  weakLvls: number[];
}

export type LandmarkId = 'pond' | 'greenhouse';

export interface WeeklyMottoState {
  week: string;
  mottoId: string;
  count: number;
  claimed: boolean;
}

export type SkinToneId = 'fair' | 'light' | 'warm' | 'tan' | 'deep';
export type HairColorId = 'chestnut' | 'blonde' | 'black' | 'copper' | 'caramel' | 'lilac';
export type OutfitColorId = 'sage' | 'denim' | 'berry' | 'mustard' | 'lavender' | 'terracotta';
export type HatStyleId = 'straw' | 'ribbon_bow' | 'beanie' | 'flower_crown' | 'gold_crown';
export type PetKindId = 'ginger_cat' | 'calico_cat' | 'bunny' | 'puppy';

export interface AvatarConfig {
  skin: SkinToneId;
  hair: HairColorId;
  outfit: OutfitColorId;
  hat: HatStyleId;
}

export interface PetConfig {
  kind: PetKindId;
  name: string;
}

export interface SrsCard {
  s: number;       // Memory stability in days (FSRS-Lite)
  d: number;       // Difficulty 1..10
  reps: number;    // Successful reviews
  lapses: number;  // Mistakes / reveals
  last: string;    // ISO YYYY-MM-DD last reviewed
  due: string;     // ISO YYYY-MM-DD next due date
}

export interface GardenScenePos {
  mode: 'outdoor' | 'indoor';
  x: number;
  y: number;
  dir: 'down' | 'up' | 'left' | 'right';
}

export interface Farm32State {
  day: number;
  season: SeasonId;
  evening: boolean;
  weather: WeatherId;
  tomorrowWeather: WeatherId;
  music: boolean;
  harvested: number;
  unlockedZones: string[];
  upgrades: string[];
  hearts: Record<NpcId, number>;
  mail: MailLetter[];
  todayStats: TodayStats;
  plots: Record<string, FarmPlot>;
  decos: Record<string, string>;
  decoInventory: Record<string, number>;
  basket: Record<string, number>;
  activeOrders: string[];
  ordersDone: number;
  spottedWildlife: string[];
  retryQueue: RetryEntry[];
  weeklyRewardWeek: string;
  festivalsDone: string[];
  tourSeen: boolean;
  gardenName: string;
  avatar: AvatarConfig;
  pet: PetConfig;
  showcase: string[];
  examHistory: ExamRecord[];
  recipesCooked: string[];
  recipesCount: number;
  landmarks: LandmarkId[];
  mottoProgress: WeeklyMottoState | null;
  petPets: number;
  srs?: Record<string, SrsCard>;
  scene?: GardenScenePos;
}

export interface HwPackState {
  code: string;
  lvls: number[];
  target: number;
  done: number;
  claimed: boolean;
}

export interface PilotFeedbackEntry {
  d: string;
  l: number;
  s: number;
  tag: string;
  note: string;
}

export interface JournalEntry {
  d: string;
  ico: string;
  txt: string;
}

/**
 * 100 % kompatibel mit Mathepfad_Lehrkraft_Auswertung.html (v2 Schema)
 * plus Erweiterung `farm32` für den interaktiven Kita-Garten & Ernte-Korb.
 */
export interface SaveState {
  tasted?:boolean; route?:number; visits?:{steps:number;after:number};
  year?: import("./core/year").Year;
  summer?: import("./core/summer").Summer;
  soup?:'planted'|'served';
  dinners?:import('./core/harvest').HarvestChoice[];
  transfer?:boolean[];
  dayStory?:import('./core/day').Day;
  metLumi?:boolean;
  skyHelp?: boolean[];
  skyStars?: number[];
  v: 2;
  name: string;
  sun: number;
  water: number;
  theme: string;
  unlockedThemes: string[];
  avatar: string;
  unlockedAvatars: string[];
  worn: string;
  freeMode: boolean;
  focusMode: boolean;
  sound: boolean;
  examDate: string;
  missions: string[];
  examsDone: number;
  errorsDone: number;
  markersDone: number;
  days: string[];
  daily: { date: string; count: number; claimed: boolean };
  journal: JournalEntry[];
  feedback: PilotFeedbackEntry[];
  hwPack: HwPackState | null;
  levels: LevelProgress[];
  pos: [number, number];
  farm32: Farm32State;
}
