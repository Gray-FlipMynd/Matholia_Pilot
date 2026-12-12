import type { TaskField } from '../types';

export function normStr(s: string): string {
  return String(s || '')
    .trim()
    .replace(/\u2212|\u2013|\u2014/g, '-')
    .replace(/\s+/g, '')
    .replace(/%/g, '')
    .replace(/€/g, '')
    .replace(/°/g, '');
}

export function parseNum(raw: string): number {
  const s = normStr(raw).replace(',', '.');
  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(s)) return NaN;
  return Number(s);
}

export function parseFrac(raw: string): [number, number] | null {
  const trimmed = String(raw || '').trim().replace(/\u2212|\u2013|\u2014/g, '-');
  // Optional mixed number like "1 1/2" or "-2 3/4"
  const mix = trimmed.match(/^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mix) {
    const whole = Number(mix[1]);
    const num = Number(mix[2]);
    const den = Number(mix[3]);
    if (!den) return null;
    const sign = whole < 0 || trimmed.startsWith('-') ? -1 : 1;
    return [sign * (Math.abs(whole) * den + num), den];
  }
  const s = normStr(trimmed);
  const m = s.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (!m) return null;
  const n = Number(m[1]), d = Number(m[2]);
  if (!d) return null;
  return d < 0 ? [-n, -d] : [n, d];
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { const t = a % b; a = b; b = t; }
  return a || 1;
}

function getFieldVal(field: TaskField): number | string | [number, number] | undefined {
  return field.v !== undefined ? field.v : field.val;
}

function parseExpectedFrac(expected: number | string | [number, number]): [number, number] | null {
  if (Array.isArray(expected)) {
    const [n, d] = expected;
    if (!d) return null;
    return d < 0 ? [-n, -d] : [n, d];
  }
  const str = String(expected).trim();
  const pf = parseFrac(str);
  if (pf) return pf;
  const num = parseNum(str);
  if (Number.isFinite(num)) {
    if (Number.isInteger(num)) return [num, 1];
    // Convert finite decimal cleanly to exact fraction (up to 6 decimal places)
    const scale = 1000000;
    const n = Math.round(num * scale);
    const g = gcd(n, scale);
    return [n / g, scale / g];
  }
  return null;
}

export function matchField(field: TaskField, raw: string): boolean {
  const s = String(raw || '').trim();
  if (!s) return false;
  if (field.kind !== 'c' && field.kind !== 's' && /\d\s+\d/.test(s) && !parseFrac(s)) return false;
  const expected = getFieldVal(field);
  if (expected === undefined) return false;

  if (field.kind === 'c' || (field.opts && field.opts.length > 0)) {
    return s.toLowerCase() === String(expected).trim().toLowerCase();
  }
  if (field.kind === 's') {
    const clean = (v: string) => normStr(v).toLowerCase().replace(/\*/g, '').replace(/·/g, '');
    return clean(s) === clean(String(expected));
  }
  if (field.kind === 'f') {
    const expFrac = parseExpectedFrac(expected);
    if (!expFrac) return false;
    let [tn, td] = expFrac;
    const g = gcd(tn, td);
    tn /= g; td /= g;
    const got = parseFrac(s);
    if (/gekürzt/i.test(field.label)) {
      if (!/^[+−–—-]?\d+(?:\s*\/\s*\d+)?$/.test(s)) return false;
      if (!got) return td === 1 && parseNum(s) === tn;
      return got[0] === tn && got[1] === td;
    }
    if (got) {
      const gg = gcd(got[0], got[1]);
      return (got[0] / gg === tn) && (got[1] / gg === td);
    }
    const num = parseNum(s);
    if (Number.isFinite(num)) return Math.abs(num - tn / td) < 1e-4;
    return false;
  }

  // Numeric ('n')
  const target = Number(expected);
  const tol = field.tol ?? 1e-8;
  const num = parseNum(s);
  if (Number.isFinite(num)) return Math.abs(num - target) <= tol;
  const fr = parseFrac(s);
  if (fr) return Math.abs(fr[0] / fr[1] - target) <= tol;
  return false;
}

export function diagnoseWrongField(field: TaskField, raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return 'Bitte gib ein Ergebnis ein.';
  const expected = getFieldVal(field);
  if (field.kind === 'n' && expected !== undefined) {
    const target = Number(expected);
    const num = parseNum(s);
    if (!Number.isFinite(num)) return 'Nutze eine Zahl (z. B. 12 oder 3,5) – ohne Einheit im Feld.';
    if (Math.abs(num + target) <= (field.tol ?? 1e-8) && target !== 0) {
      return 'Fast! Der Betrag stimmt genau – prüfe noch einmal das Vorzeichen (+ oder −)!';
    }
    if (target !== 0 && (Math.abs(num / target - 10) < 0.05 || Math.abs(num / target - 0.1) < 0.05 || Math.abs(num / target - 100) < 0.05 || Math.abs(num / target - 0.01) < 0.05)) {
      return 'Deine Ziffern passen schon – schau noch einmal auf die Kommastelle oder die Einheit!';
    }
    if (Math.abs(num-target) < 0.015) return 'Prüfe die letzte Stelle. Runde erst am Ende der Rechnung.';
    if (Math.abs(num - target) <= Math.max(0.5, Math.abs(target) * 0.06)) {
      return 'Du bist ganz nah dran! Prüfe deinen letzten Rechen- oder Rundungsschritt.';
    }
  } else if (field.kind === 'f' && expected !== undefined) {
    const expFrac = parseExpectedFrac(expected) || [0, 1];
    const [tn, td] = expFrac;
    const got = parseFrac(s);
    const gotNum = got ? got[0] / got[1] : parseNum(s);
    if (/gekürzt/i.test(field.label) && Math.abs(gotNum - tn / td) < 1e-8) {
      if (got && gcd(...got) > 1) return 'Der Wert stimmt! Teile Zähler und Nenner noch durch ' + gcd(...got) + '.';
      return 'Der Wert stimmt. Schreibe ihn jetzt als vollständig gekürzten Bruch mit einem Schrägstrich.';
    }
    if (!got && !Number.isFinite(gotNum)) {
      return 'Gib einen Bruch mit Schrägstrich (z. B. 3/4) oder eine ganze Zahl ein.';
    }
    if (Number.isFinite(gotNum) && Math.abs(gotNum + tn / td) < 1e-4 && tn !== 0) {
      return 'Fast! Der Wert stimmt – prüfe das Vorzeichen (−).';
    }
    if (got && got[0] * tn === got[1] * td && tn !== td) {
      return 'Achtung: Zähler und Nenner sind genau vertauscht (Kehrwert)!';
    }
  }
  return 'Noch nicht ganz – probiere es ruhig noch einmal oder nutze „In kleine Schritte teilen“.';
}
