import type { SaveState, SrsCard } from '../types';
import { addDaysISO, todayKey } from './state';

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsQueueItem {
  key: string;
  li: number;
  si: number;
  card: SrsCard;
  retrievability: number; // 0..1
  freshnessPct: number;   // 0..100
  dueNow: boolean;
  statusIcon: string;
  statusLabel: string;
}

export interface SrsReviewOutcome {
  card: SrsCard;
  intervalDays: number;
  nextDue: string;
  freshnessPct: number;
  statusIcon: string;
  statusLabel: string;
  examCapped: boolean;
}

export interface SrsOverview {
  trackedCount: number;
  dueCount: number;
  strongCount: number;
  avgFreshnessPct: number;
  dailyQueue: SrsQueueItem[]; // Calm anti-burnout cap (max 5)
}

export const DAILY_SRS_CAP = 5;

export function srsKey(li: number, si: number): string {
  return `${li}:${si}`;
}

export function parseSrsKey(key: string): [number, number] | null {
  const m = /^(\d+):(\d+)$/.exec(key);
  if (!m) return null;
  const li = Number(m[1]);
  const si = Number(m[2]);
  if (li < 0 || li >= 21 || si < 0 || si >= 5) return null;
  return [li, si];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

/** Days elapsed between two ISO YYYY-MM-DD dates (can be negative if b < a). */
export function daysBetweenISO(fromIso: string, toIso: string): number {
  const pa = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fromIso);
  const pb = /^(\d{4})-(\d{2})-(\d{2})$/.exec(toIso);
  if (!pa || !pb) return 0;
  const da = Date.UTC(Number(pa[1]), Number(pa[2]) - 1, Number(pa[3]));
  const db = Date.UTC(Number(pb[1]), Number(pb[2]) - 1, Number(pb[3]));
  return Math.round((db - da) / 86400000);
}

/**
 * FSRS power-law forgetting curve:
 * R(t, S) = (1 + t / (9 * S)) ^ -1
 * At t = S days, recall probability is exactly 90% (0.90).
 */
export function computeRetrievability(card: SrsCard, today: string = todayKey()): number {
  const elapsed = Math.max(0, daysBetweenISO(card.last, today));
  const stability = Math.max(0.5, card.s);
  return 1 / (1 + elapsed / (9 * stability));
}

export function describeSrsStatus(
  card: SrsCard,
  retrievability: number,
  today: string = todayKey()
): { dueNow: boolean; statusIcon: string; statusLabel: string } {
  const dueNow = card.due <= today || retrievability < 0.85;
  if (dueNow) {
    return {
      dueNow: true,
      statusIcon: card.lapses > 0 && card.reps === 0 ? '🔁' : '💧',
      statusLabel: card.lapses > 0 && card.reps === 0 ? 'Fehler auffrischen' : 'Kurz gießen'
    };
  }
  if (card.s >= 14) {
    return { dueNow: false, statusIcon: '🌳', statusLabel: 'Langzeit-sicher' };
  }
  if (card.s >= 4) {
    return { dueNow: false, statusIcon: '🌿', statusLabel: 'Festigt sich' };
  }
  return { dueNow: false, statusIcon: '🌱', statusLabel: 'Frisch gelernt' };
}

/** Ensures `st.farm32.srs` exists and gently seeds cards from legacy pilot saves (retryQueue & stars). */
export function ensureSrsMap(st: SaveState, today: string = todayKey()): Record<string, SrsCard> {
  if (!st.farm32.srs || typeof st.farm32.srs !== 'object') {
    st.farm32.srs = {};
  }
  const map = st.farm32.srs;

  // Seed any existing legacy retryQueue items so nothing is lost on upgrade
  for (const r of st.farm32.retryQueue || []) {
    const key = srsKey(r.li, r.si);
    if (!map[key]) {
      const stage = r.stage || 0;
      const added = r.added || today;
      const due = r.nextDue || today;
      map[key] = {
        s: stage >= 1 ? 2.5 : 0.9,
        d: clamp(5.5 + (r.wrongCount || 1) * 0.5, 1, 10),
        reps: stage >= 1 ? 1 : 0,
        lapses: Math.max(1, r.wrongCount || 1),
        last: added,
        due
      };
    }
  }

  // Seed already-practiced subtopics from existing level progress (non-intrusive future due date)
  st.levels.forEach((lvl, li) => {
    lvl.stars.forEach((stars, si) => {
      if (stars <= 0) return;
      const key = srsKey(li, si);
      if (map[key]) return;
      const last = lvl.last && /^\d{4}-\d{2}-\d{2}$/.test(lvl.last) ? lvl.last : today;
      const s = stars >= 3 ? 10 : stars === 2 ? 5 : 2.5;
      const d = lvl.help[si] ? 6.0 : 4.5;
      map[key] = {
        s,
        d,
        reps: stars,
        lapses: lvl.help[si] ? 1 : 0,
        last,
        due: addDaysISO(last, Math.round(s))
      };
    });
  });

  return map;
}

/**
 * Records a review for skill `(li, si)` using the FSRS-Lite stability/difficulty update,
 * automatically respecting `st.examDate` so skills refresh before the exam.
 */
export function recordSrsReview(
  st: SaveState,
  li: number,
  si: number,
  rating: SrsRating,
  today: string = todayKey()
): SrsReviewOutcome {
  const map = ensureSrsMap(st, today);
  const key = srsKey(li, si);
  const prev = map[key];

  let s = prev ? prev.s : 1.5;
  let d = prev ? prev.d : 5.0;
  let reps = prev ? prev.reps : 0;
  let lapses = prev ? prev.lapses : 0;

  const rNow = prev ? computeRetrievability(prev, today) : 0.9;
  const elapsed = prev ? Math.max(0, daysBetweenISO(prev.last, today)) : 0;
  // Avoid inflating stability infinitely from 5 same-day repeats; allow modest same-day gain
  const spacingFactor = prev && elapsed === 0 ? 0.55 : 1.0;

  let intervalDays = 1;

  if (rating === 'again') {
    d = clamp(round2(d + 0.85), 1, 10);
    s = prev ? Math.max(0.8, round2(s * 0.45)) : 0.8;
    lapses += 1;
    // Immediately trainable in Fehler-Werkstatt today!
    intervalDays = 0;
  } else if (rating === 'hard') {
    d = clamp(round2(d + 0.35), 1, 10);
    if (reps === 0) {
      s = 1.6;
    } else {
      const mult = 1 + 0.30 * spacingFactor;
      s = clamp(round2(Math.max(1.5, s * mult)), 1.5, 45);
    }
    reps += 1;
    intervalDays = clamp(Math.round(s * 1.1), 2, 45);
  } else if (rating === 'good') {
    d = clamp(round2(d - 0.18), 1, 10);
    if (reps === 0) {
      s = 2.6;
    } else {
      const rawGain = 1 + (11 - d) * 0.22 * (1 + (1 - rNow) * 1.6);
      const mult = 1 + (Math.max(1.6, rawGain) - 1) * spacingFactor;
      s = clamp(round2(s * mult), 2.0, 110);
    }
    reps += 1;
    intervalDays = clamp(Math.round(s * 1.15), 2, 90);
  } else {
    // 'easy'
    d = clamp(round2(d - 0.45), 1, 10);
    if (reps === 0) {
      s = 4.2;
    } else {
      const rawGain = 1 + (11 - d) * 0.30 * (1 + (1 - rNow) * 1.8);
      const mult = 1 + (Math.max(2.0, rawGain) - 1) * spacingFactor;
      s = clamp(round2(s * mult), 3.0, 140);
    }
    reps += 1;
    intervalDays = clamp(Math.round(s * 1.3), 4, 120);
  }

  // Gentle exam-date pacing: if examDate is within 45 days, pull final refresh before the exam
  let examCapped = false;
  if (intervalDays > 1 && st.examDate && /^\d{4}-\d{2}-\d{2}$/.test(st.examDate)) {
    const daysToExam = daysBetweenISO(today, st.examDate);
    if (daysToExam >= 2 && daysToExam <= 45) {
      const maxBeforeExam = Math.max(1, Math.floor(daysToExam * 0.72));
      if (intervalDays > maxBeforeExam) {
        intervalDays = maxBeforeExam;
        examCapped = true;
      }
    }
  }

  const nextDue = intervalDays <= 0 ? today : addDaysISO(today, intervalDays);
  const updated: SrsCard = { s, d, reps, lapses, last: today, due: nextDue };
  map[key] = updated;

  const rAfter = 1.0;
  const desc = describeSrsStatus(updated, rAfter, today);
  return {
    card: updated,
    intervalDays,
    nextDue,
    freshnessPct: Math.round(rAfter * 100),
    statusIcon: desc.statusIcon,
    statusLabel: desc.statusLabel,
    examCapped
  };
}

/** Returns all tracked SRS items sorted by recall urgency (most urgent first). */
export function getAllSrsItems(st: SaveState, today: string = todayKey()): SrsQueueItem[] {
  const map = ensureSrsMap(st, today);
  const items: SrsQueueItem[] = [];
  for (const [key, card] of Object.entries(map)) {
    const parsed = parseSrsKey(key);
    if (!parsed) continue;
    const [li, si] = parsed;
    const retrievability = computeRetrievability(card, today);
    const freshnessPct = Math.round(retrievability * 100);
    const desc = describeSrsStatus(card, retrievability, today);
    items.push({
      key,
      li,
      si,
      card,
      retrievability,
      freshnessPct,
      dueNow: desc.dueNow,
      statusIcon: desc.statusIcon,
      statusLabel: desc.statusLabel
    });
  }

  // Sort: due items first, then active lapses (reps === 0), then lowest retrievability, then earliest due date
  items.sort((a, b) => {
    if (a.dueNow !== b.dueNow) return a.dueNow ? -1 : 1;
    const aUrgent = a.card.lapses > 0 && a.card.reps === 0 ? 1 : 0;
    const bUrgent = b.card.lapses > 0 && b.card.reps === 0 ? 1 : 0;
    if (aUrgent !== bUrgent) return bUrgent - aUrgent;
    if (Math.abs(a.retrievability - b.retrievability) > 0.005) {
      return a.retrievability - b.retrievability;
    }
    return a.card.due.localeCompare(b.card.due);
  });

  return items;
}

/** Returns a calm, burnout-safe daily SRS overview (capped at DAILY_SRS_CAP = 5 items). */
export function getSrsOverview(
  st: SaveState,
  cap: number = DAILY_SRS_CAP,
  today: string = todayKey()
): SrsOverview {
  const all = getAllSrsItems(st, today);
  const due = all.filter(x => x.dueNow);
  const strongCount = all.filter(x => !x.dueNow && x.card.s >= 14).length;
  const avgFreshnessPct = all.length > 0
    ? Math.round(all.reduce((acc, x) => acc + x.freshnessPct, 0) / all.length)
    : 100;

  return {
    trackedCount: all.length,
    dueCount: due.length,
    strongCount,
    avgFreshnessPct,
    dailyQueue: due.slice(0, cap)
  };
}

/** Returns compact freshness info for a whole level (averaged over its tracked subtopics). */
export function getLevelFreshness(
  st: SaveState,
  li: number,
  today: string = todayKey()
): { tracked: number; due: number; avgPct: number; icon: string } | null {
  const map = ensureSrsMap(st, today);
  let tracked = 0;
  let due = 0;
  let sumR = 0;
  let strong = 0;
  for (let si = 0; si < 5; si++) {
    const c = map[srsKey(li, si)];
    if (!c) continue;
    tracked++;
    const r = computeRetrievability(c, today);
    sumR += r;
    if (c.due <= today || r < 0.85) due++;
    else if (c.s >= 14) strong++;
  }
  if (tracked === 0) return null;
  const avgPct = Math.round((sumR / tracked) * 100);
  const icon = due > 0 ? '💧' : strong === tracked ? '🌳' : '🌿';
  return { tracked, due, avgPct, icon };
}
