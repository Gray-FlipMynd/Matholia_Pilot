import type { ExamRecord, SaveState, TaskItem, VaultPayload } from '../types';
import type { TaskGenerator } from './taskGen';
import { matchField } from './mathEval';
import { recordSrsReview } from './srs';
import { addRetryEntry, todayKey } from './state';

export type ExamMode = 'short' | 'full';

export interface ExamQuestion {
  li: number;
  si: number;
  q: TaskItem;
  answers: string[];
}

export interface ExamGradeResult {
  score: number;
  total: number;
  pct: number;
  grade: string;
  verdict: string;
  perQuestion: Array<{ li: number; si: number; q: TaskItem; answers: string[]; ok: boolean }>;
  topRecommendations: Array<{ li: number; title: string; missed: number; reason: string }>;
  record: ExamRecord;
}

/** Realistic German MBA / KMK grade mapping from percentage score (0..100). */
export function computeMbaGrade(pct: number): { grade: string; verdict: string } {
  if (pct >= 95) return { grade: '1,0', verdict: 'Herausragend! Du bist absolut sicher für den MBA.' };
  if (pct >= 90) return { grade: '1,3', verdict: 'Sehr stark! Deine Rechenwege sitzen richtig sicher.' };
  if (pct >= 85) return { grade: '1,7', verdict: 'Sehr gut bis gut – klasse Prüfungsform!' };
  if (pct >= 80) return { grade: '2,0', verdict: 'Gut! Ein solides, verlässliches Prüfungsergebnis.' };
  if (pct >= 74) return { grade: '2,3', verdict: 'Gut minus – mit 1–2 gezielten Themen noch Richtung Eins!' };
  if (pct >= 68) return { grade: '2,7', verdict: 'Befriedigend plus – schon richtig stabil!' };
  if (pct >= 62) return { grade: '3,0', verdict: 'Solides Befriedigend – die Grundlagen tragen dich gut.' };
  if (pct >= 56) return { grade: '3,3', verdict: 'Bestanden mit Luft nach oben – die 2 Fokus-Themen helfen sofort.' };
  if (pct >= 50) return { grade: '3,7', verdict: 'Bestanden! Mit den 2 Empfehlungen springst du schnell auf eine 2–3.' };
  if (pct >= 45) return { grade: '4,0', verdict: 'Knapp bestanden – konzentriere dich jetzt auf die 2 Top-Themen!' };
  if (pct >= 30) return { grade: '5,0', verdict: 'Noch nicht ganz sicher – kein Grund zur Sorge: Mit den 2 Fokus-Themen holst du rasch auf!' };
  return { grade: '5,5', verdict: 'Super, dass du den Check gemacht hast – starte jetzt in Ruhe mit den 2 Fokus-Themen!' };
}

/**
 * Generates a balanced mix of real MBA topics across all 4 core exam domains
 * (Zahlen & Algebra, Funktionen, Geometrie, Daten & Zufall).
 */
export function buildExamQuestions(gen: TaskGenerator, mode: ExamMode): ExamQuestion[] {
  // Core 18 MBA levels grouped by exam domain so every probe exam is genuinely balanced
  const domains: number[][] = [
    [0, 1, 2, 3, 4, 5],   // Zahlen & Algebra (inkl. Prozent, Zins, Gleichungen)
    [6, 7, 8, 9, 10],     // Funktionen (Dreisatz, Lineare, Quadratische)
    [11, 12, 13, 14, 15], // Geometrie (Pythagoras, Flächen, Körper, Trig)
    [16, 17]              // Daten & Zufall
  ];
  const counts = mode === 'full' ? [4, 3, 3, 2] : [3, 2, 2, 1]; // 12 or 8 questions

  const chosenLevels: number[] = [];
  domains.forEach((pool, di) => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    chosenLevels.push(...shuffled.slice(0, counts[di]));
  });

  return chosenLevels.map(li => {
    const si = Math.floor(Math.random() * 5);
    const q = gen.pickFreshTask(li, si, 2);
    return {
      li,
      si,
      q,
      answers: q.f.map(() => '')
    };
  });
}

/** Evaluates a completed Probeprüfung, registers mistakes into Fehler-Werkstatt, and picks the Top-2 grade-boost topics. */
export function evaluateExam(
  st: SaveState,
  payload: VaultPayload,
  questions: ExamQuestion[],
  mode: ExamMode
): ExamGradeResult {
  const perQuestion = questions.map(item => {
    const ok = item.q.f.every((f, idx) => matchField(f, (item.answers[idx] || '').trim()));
    if (!ok) {
      addRetryEntry(st, item.li, item.si);
    }
    recordSrsReview(st, item.li, item.si, ok ? 'good' : 'again');
    return { ...item, ok };
  });

  const score = perQuestion.filter(x => x.ok).length;
  const total = perQuestion.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const { grade, verdict } = computeMbaGrade(pct);

  // Rank topics for the Top-2 "Größter Notensprung" recommendation
  const missedByLvl = new Map<number, number>();
  perQuestion.forEach(x => {
    if (!x.ok) missedByLvl.set(x.li, (missedByLvl.get(x.li) || 0) + 1);
  });

  const candidates = [...missedByLvl.entries()]
    .map(([li, missed]) => {
      const lp = st.levels[li]?.stars.reduce((a, b) => a + b, 0) || 0;
      return { li, missed, lp };
    })
    .sort((a, b) => b.missed - a.missed || a.lp - b.lp)
    .slice(0, 2);

  // If the student got 100 % (0 missed), recommend their 2 lowest-LP MBA levels for an even safer exam!
  if (candidates.length < 2) {
    const extra = payload.bank
      .slice(0, 18)
      .map((_, li) => ({ li, missed: 0, lp: st.levels[li]?.stars.reduce((a, b) => a + b, 0) || 0 }))
      .filter(x => !candidates.some(c => c.li === x.li))
      .sort((a, b) => a.lp - b.lp)
      .slice(0, 2 - candidates.length);
    candidates.push(...extra);
  }

  const topRecommendations = candidates.map(c => ({
    li: c.li,
    title: payload.bank[c.li]?.title || `Level ${c.li + 1}`,
    missed: c.missed,
    reason: c.missed > 0
      ? 'Hier lagen heute die meisten ungenutzten Prüfungspunkte – 5 Min Üben bringt direkt einen Notensprung!'
      : 'Noch wenig geübtes MBA-Thema – ideal als nächster Sicherheits-Baustein!'
  }));

  const record: ExamRecord = {
    date: todayKey(),
    mode,
    score,
    total,
    grade,
    weakLvls: topRecommendations.map(r => r.li)
  };

  if (!Array.isArray(st.farm32.examHistory)) st.farm32.examHistory = [];
  st.farm32.examHistory.unshift(record);
  if (st.farm32.examHistory.length > 10) st.farm32.examHistory.length = 10;

  return { score, total, pct, grade, verdict, perQuestion, topRecommendations, record };
}
