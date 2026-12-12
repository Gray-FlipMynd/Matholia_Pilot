import { hapticLight } from '../core/native';

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c] || c));
}

export function scrollFeedbackIntoView(
  el: HTMLElement | null | undefined,
  opts?: { blur?: boolean; block?: ScrollLogicalPosition }
): void {
  if (!el) return;
  if (opts?.blur && document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  // Wait one frame so newly inserted DOM has its final height before smooth scrolling
  requestAnimationFrame(() => {
    const h = el.getBoundingClientRect().height;
    const block: ScrollLogicalPosition = opts?.block ?? (h > window.innerHeight * 0.62 ? 'start' : 'center');
    el.scrollIntoView({ behavior: 'smooth', block, inline: 'nearest' });
  });
}

export function renderKeypadHTML(): string {
  const keys: Array<[string, string, string]> = [
    ['7', '7', ''], ['8', '8', ''], ['9', '9', ''], ['del', '⌫', 'key-util'],
    ['4', '4', ''], ['5', '5', ''], ['6', '6', ''], ['-', '−', 'key-op'],
    ['1', '1', ''], ['2', '2', ''], ['3', '3', ''], ['/', '/', 'key-op'],
    ['0', '0', ''], [',', ',', ''], ['x', 'x', 'key-op'], ['submit', 'Prüfen ✓', 'key-go']
  ];
  return `<div class="touch-keypad" role="group" aria-label="Mathe-Touch-Tastatur">
    ${keys.map(([k, lbl, cls]) => `<button type="button" class="tk ${cls}" data-tk="${k}">${lbl}</button>`).join('')}
  </div>`;
}

export function bindTouchKeypad(
  container: HTMLElement,
  getActiveInput: () => HTMLInputElement | null,
  onSubmit: () => void
): void {
  container.querySelectorAll<HTMLButtonElement>('[data-tk]').forEach(btn => {
    btn.addEventListener('click', () => {
      hapticLight();
      const k = btn.dataset.tk || '';
      if (k === 'submit') { onSubmit(); return; }
      const inp = getActiveInput();
      if (!inp || inp.disabled) return;
      if (k === 'del') {
        inp.value = inp.value.slice(0, -1);
      } else {
        inp.value += k;
      }
      inp.focus();
    });
  });
}

export function renderScratchpadHTML(title = '✍️ Kariertes Finger-Schmierblatt (Nebenrechnung)'): string {
  return `
    <details class="drawer scratch-drawer">
      <summary>${title}</summary>
      <div style="margin-top:8px">
        <div class="scratch-bar">
          <div class="scratch-pens" role="group" aria-label="Stiftfarben">
            <button type="button" class="pen-dot on" data-pen="#254238" style="background:#254238" aria-label="Stift Tinte" title="Tinte"></button>
            <button type="button" class="pen-dot" data-pen="#2a5c99" style="background:#2a5c99" aria-label="Stift Blau" title="Blau"></button>
            <button type="button" class="pen-dot" data-pen="#c04632" style="background:#c04632" aria-label="Stift Rot" title="Rot"></button>
            <button type="button" class="aux scratch-eraser" style="min-height:30px;padding:3px 8px;font-size:12px" aria-label="Radierer">🧽 Radierer</button>
          </div>
          <div style="display:flex;gap:5px">
            <button type="button" class="aux scratch-undo" style="min-height:30px;padding:3px 8px;font-size:12px">↶ Zurück</button>
            <button type="button" class="aux scratch-clear" style="min-height:30px;padding:3px 8px;font-size:12px">🗑️ Leeren</button>
          </div>
        </div>
        <canvas class="scratch-canvas" width="560" height="220"></canvas>
      </div>
    </details>
  `;
}

export function bindScratchpad(container: HTMLElement): void {
  const cv = container.querySelector<HTMLCanvasElement>('.scratch-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;

  type Stroke = { color: string; width: number; eraser: boolean; pts: Array<{ x: number; y: number }> };
  const strokes: Stroke[] = [];
  let penColor = '#254238';
  let isEraser = false;

  const drawGrid = () => {
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = '#e2ece6';
    ctx.lineWidth = 1;
    for (let x = 20; x < cv.width; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, cv.height); ctx.stroke();
    }
    for (let y = 20; y < cv.height; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cv.width, y); ctx.stroke();
    }
  };

  const redrawAll = () => {
    drawGrid();
    for (const s of strokes) {
      if (s.pts.length < 1) continue;
      ctx.save();
      ctx.strokeStyle = s.eraser ? '#fffdf8' : s.color;
      ctx.lineWidth = s.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(s.pts[0].x, s.pts[0].y);
      for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i].x, s.pts[i].y);
      if (s.pts.length === 1) ctx.lineTo(s.pts[0].x + 0.1, s.pts[0].y + 0.1);
      ctx.stroke();
      ctx.restore();
    }
  };
  drawGrid();

  const penBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-pen]'));
  const eraserBtn = container.querySelector<HTMLButtonElement>('.scratch-eraser');
  const undoBtn = container.querySelector<HTMLButtonElement>('.scratch-undo');
  const clearBtn = container.querySelector<HTMLButtonElement>('.scratch-clear');

  penBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      penColor = btn.dataset.pen || '#254238';
      isEraser = false;
      penBtns.forEach(b => b.classList.toggle('on', b === btn));
      eraserBtn?.classList.remove('kitchen-ready-btn');
    });
  });

  eraserBtn?.addEventListener('click', () => {
    isEraser = !isEraser;
    eraserBtn.classList.toggle('kitchen-ready-btn', isEraser);
    if (isEraser) penBtns.forEach(b => b.classList.remove('on'));
    else penBtns.find(b => b.dataset.pen === penColor)?.classList.add('on');
  });

  undoBtn?.addEventListener('click', () => {
    if (strokes.length > 0) {
      strokes.pop();
      redrawAll();
    }
  });

  clearBtn?.addEventListener('click', () => {
    strokes.length = 0;
    drawGrid();
  });

  let activeStroke: Stroke | null = null;
  const pt = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * cv.width, y: ((e.clientY - r.top) / r.height) * cv.height };
  };
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    const p = pt(e);
    activeStroke = { color: penColor, width: isEraser ? 14 : 2.6, eraser: isEraser, pts: [p] };
    strokes.push(activeStroke);
    ctx.strokeStyle = activeStroke.eraser ? '#fffdf8' : activeStroke.color;
    ctx.lineWidth = activeStroke.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  });
  cv.addEventListener('pointermove', e => {
    if (!activeStroke) return;
    const p = pt(e);
    activeStroke.pts.push(p);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });
  const end = () => {
    if (!activeStroke) return;
    const wasEraser = activeStroke.eraser;
    activeStroke = null;
    if (wasEraser) redrawAll(); // Restore crisp faint grid lines underneath erased strokes!
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
}
