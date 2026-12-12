/**
 * Safe, zero-eval recursive-descent calculator expression evaluator
 * for MBA levels where a calculator is permitted (`lvl.calc === true`).
 */
export function evalCalcExpr(raw: string): number | null {
  const s = raw
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/×|·/g, '*')
    .replace(/÷|:/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, String(Math.PI));
  if (!s) return null;
  let i = 0;

  const parseExpr = (): number => {
    let val = parseTerm();
    while (i < s.length && (s[i] === '+' || s[i] === '-')) {
      const op = s[i++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (i < s.length && (s[i] === '*' || s[i] === '/')) {
      const op = s[i++];
      const rhs = parsePower();
      if (op === '/' && Math.abs(rhs) < 1e-12) return NaN;
      val = op === '*' ? val * rhs : val / rhs;
    }
    return val;
  };

  const parsePower = (): number => {
    let val = parseUnary();
    if (i < s.length && s[i] === '^') {
      i++;
      const exp = parsePower();
      val = Math.pow(val, exp);
    }
    return val;
  };

  const parseUnary = (): number => {
    if (s[i] === '+') { i++; return parseUnary(); }
    if (s[i] === '-') { i++; return -parseUnary(); }
    if (s[i] === '√') {
      i++;
      const inner = parseUnary();
      return inner < 0 ? NaN : Math.sqrt(inner);
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    if (s[i] === '(') {
      i++;
      const val = parseExpr();
      if (s[i] !== ')') return NaN;
      i++;
      return val;
    }
    const start = i;
    while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) i++;
    if (i === start) return NaN;
    return Number(s.slice(start, i));
  };

  const res = parseExpr();
  if (i !== s.length || !Number.isFinite(res)) return null;
  return Math.round(res * 1e8) / 1e8;
}

export function formatCalcDE(val: number): string {
  const rounded = Math.round(val * 10000) / 10000;
  return String(rounded).replace('.', ',');
}

export function mountMiniCalculator(
  host: HTMLElement,
  onInsertResult: (formatted: string) => void
): void {
  let expr = '';
  let lastResult: number | null = null;

  host.innerHTML = `
    <div class="mini-calc">
      <div class="row" style="margin-bottom:6px">
        <span class="kicker" style="font-size:10.5px">🧮 MBA-Taschenrechner (in diesem Level erlaubt)</span>
        <button type="button" class="ghost" id="mcInsertBtn" style="min-height:28px;padding:2px 8px;font-size:12px" disabled>↓ Übernehmen</button>
      </div>
      <div class="mc-display" id="mcDisp" aria-live="polite">0</div>
      <div class="mc-grid">
        <button type="button" class="tk key-util" data-mc="C">C</button>
        <button type="button" class="tk key-op" data-mc="(">(</button>
        <button type="button" class="tk key-op" data-mc=")">)</button>
        <button type="button" class="tk key-op" data-mc="÷">÷</button>

        <button type="button" class="tk" data-mc="7">7</button>
        <button type="button" class="tk" data-mc="8">8</button>
        <button type="button" class="tk" data-mc="9">9</button>
        <button type="button" class="tk key-op" data-mc="×">×</button>

        <button type="button" class="tk" data-mc="4">4</button>
        <button type="button" class="tk" data-mc="5">5</button>
        <button type="button" class="tk" data-mc="6">6</button>
        <button type="button" class="tk key-op" data-mc="−">−</button>

        <button type="button" class="tk" data-mc="1">1</button>
        <button type="button" class="tk" data-mc="2">2</button>
        <button type="button" class="tk" data-mc="3">3</button>
        <button type="button" class="tk key-op" data-mc="+">+</button>

        <button type="button" class="tk key-op" data-mc="√">√</button>
        <button type="button" class="tk" data-mc="0">0</button>
        <button type="button" class="tk" data-mc=",">,</button>
        <button type="button" class="tk key-go" data-mc="=">=</button>

        <button type="button" class="tk key-op" data-mc="^2">x²</button>
        <button type="button" class="tk key-op" data-mc="π">π</button>
        <button type="button" class="tk key-util" data-mc="BS" style="grid-column:span 2">⌫ Löschen</button>
      </div>
    </div>
  `;

  const disp = host.querySelector<HTMLElement>('#mcDisp')!;
  const insBtn = host.querySelector<HTMLButtonElement>('#mcInsertBtn')!;

  const refresh = (errText?: string) => {
    if (errText) {
      disp.textContent = errText;
      insBtn.disabled = true;
      return;
    }
    disp.textContent = expr || '0';
    insBtn.disabled = lastResult === null;
  };

  host.querySelectorAll<HTMLButtonElement>('[data-mc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.mc!;
      if (k === 'C') {
        expr = '';
        lastResult = null;
        refresh();
        return;
      }
      if (k === 'BS') {
        expr = expr.slice(0, -1);
        lastResult = null;
        refresh();
        return;
      }
      if (k === '=') {
        const res = evalCalcExpr(expr);
        if (res === null) {
          lastResult = null;
          refresh('Ungültige Eingabe');
        } else {
          lastResult = res;
          expr = formatCalcDE(res);
          refresh();
        }
        return;
      }
      expr += k;
      lastResult = null;
      refresh();
    });
  });

  insBtn.addEventListener('click', () => {
    if (lastResult !== null) {
      onInsertResult(formatCalcDE(lastResult));
    }
  });
}
