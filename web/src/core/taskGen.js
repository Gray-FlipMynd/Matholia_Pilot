// Auto-generated from /home/antigravity/task_gen_js.py via tools/sync_content.py
// 98 dynamic procedural subtopics + 7 randomized bank subtopics, 3 adaptive tiers.
/* eslint-disable */
export function createTaskGenerator(getBank, getState) {
  let BANK = null;
  let st = null;

// ---------------------------------------------------------------------------
// PROCEDURAL DYNAMIC TASK GENERATOR (98/105 Subtopics + Anti-Repeat Memory)
// ---------------------------------------------------------------------------
const bankOnly = new Set(['4,3','10,2','10,3','11,3','15,0','16,2','16,4']);
const _recentAsks = Object.create(null);

function _ri(min, max){ return Math.floor(Math.random() * (max - min + 1)) + min; }
function _pick(arr){ return arr[Math.floor(Math.random() * arr.length)]; }
function _gcd(a, b){ a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b){ const t = b; b = a % b; a = t; } return a || 1; }
function _frac(n, d){
  if(d < 0){ n = -n; d = -d; }
  const g = _gcd(n, d);
  n /= g; d /= g;
  return d === 1 ? String(n) : `${n}/${d}`;
}
function _r2(v){ return Math.round(v * 100) / 100; }
function _de(v){ return String(v).replace('.', ','); }
function _de2(v){ return _r2(v).toFixed(2).replace('.', ','); }
function _sgn(v){ return v < 0 ? '−' + Math.abs(v) : String(v); }
function _term(v){ return v < 0 ? ' − ' + Math.abs(v) : ' + ' + v; }

function _svgNumLine(a, b){
  const r = a + b;
  const lo = Math.min(-10, a - 1), hi = Math.max(10, r + 1);
  const toX = v => 28 + ((v - lo) / (hi - lo)) * 384;
  const x1 = toX(a), x2 = toX(r);
  let ticks = '';
  for(let t = Math.ceil(lo/2)*2; t <= hi; t += 2){
    const tx = toX(t);
    ticks += `<line x1="${tx.toFixed(1)}" y1="48" x2="${tx.toFixed(1)}" y2="58" stroke="var(--svg-line)" stroke-width="1.4"/><text x="${tx.toFixed(1)}" y="73" text-anchor="middle" font-size="11" fill="var(--svg-ink)">${t}</text>`;
  }
  return `<svg class="figure" viewBox="0 0 440 84" aria-hidden="true"><line x1="18" y1="53" x2="422" y2="53" stroke="var(--svg-line)" stroke-width="2"/>${ticks}<circle cx="${x1.toFixed(1)}" cy="53" r="5.5" fill="var(--accent)"/><text x="${x1.toFixed(1)}" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">Start (${a})</text></svg>`;
}

function _svgTable(xs, ys, xLbl='x', yLbl='y'){
  const cols = xs.length;
  const w = 68, x0 = 76;
  const totalW = x0 + cols * w + 12;
  let cells = `<rect x="8" y="10" width="${totalW-16}" height="68" rx="10" fill="var(--surface-soft)" stroke="var(--border-strong)" stroke-width="1.4"/>`;
  cells += `<line x1="8" y1="44" x2="${totalW-8}" y2="44" stroke="var(--border-strong)" stroke-width="1.2"/>`;
  cells += `<text x="42" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="var(--svg-ink)">${xLbl}</text>`;
  cells += `<text x="42" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="var(--svg-ink)">${yLbl}</text>`;
  for(let k = 0; k < cols; k++){
    const cx = x0 + k * w;
    cells += `<line x1="${cx}" y1="10" x2="${cx}" y2="78" stroke="var(--border)" stroke-width="1.2"/>`;
    cells += `<text x="${cx + w/2}" y="32" text-anchor="middle" font-size="13.5" fill="var(--svg-ink)">${xs[k]}</text>`;
    cells += `<text x="${cx + w/2}" y="65" text-anchor="middle" font-size="13.5" font-weight="700" fill="${ys[k]==='?'?'var(--accent)':'var(--svg-accent)'}">${ys[k]}</text>`;
  }
  return `<svg class="figure" viewBox="0 0 ${totalW} 88" aria-hidden="true">${cells}</svg>`;
}

function _svgLineGraph(m, b){
  const sx = x => 170 + x * 28, sy = y => 110 - y * 22;
  let grid = '';
  for(let x = -5; x <= 5; x++){
    const gx = sx(x);
    grid += `<line x1="${gx}" y1="14" x2="${gx}" y2="206" stroke="var(--border)" stroke-width="1"/>`;
    if(x !== 0 && x % 2 === 0) grid += `<text x="${gx}" y="125" text-anchor="middle" font-size="10.5" fill="var(--muted)">${x}</text>`;
  }
  for(let y = -4; y <= 4; y++){
    const gy = sy(y);
    grid += `<line x1="24" y1="${gy}" x2="316" y2="${gy}" stroke="var(--border)" stroke-width="1"/>`;
    if(y !== 0 && y % 2 === 0) grid += `<text x="158" y="${gy+4}" text-anchor="end" font-size="10.5" fill="var(--muted)">${y}</text>`;
  }
  let pts = [];
  for(let x = -5; x <= 5; x += 0.25){
    const y = m * x + b;
    if(y >= -4.2 && y <= 4.2) pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
  }
  const p2x = (b + m >= -4 && b + m <= 4) ? 1 : -1;
  const p2y = m * p2x + b;
  return `<svg class="figure" viewBox="0 0 340 220" aria-hidden="true">${grid}
    <line x1="24" y1="110" x2="316" y2="110" stroke="var(--svg-line)" stroke-width="1.8"/>
    <line x1="170" y1="14" x2="170" y2="206" stroke="var(--svg-line)" stroke-width="1.8"/>
    <text x="310" y="103" font-size="11" font-weight="700" fill="var(--svg-ink)">x</text>
    <text x="177" y="24" font-size="11" font-weight="700" fill="var(--svg-ink)">y</text>
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--svg-accent)" stroke-width="2.8"/>
    <circle cx="${sx(0)}" cy="${sy(b)}" r="4.5" fill="var(--accent)"/>
    <circle cx="${sx(p2x)}" cy="${sy(p2y)}" r="4.5" fill="var(--svg-accent)"/>
  </svg>`;
}

function _svgRightTri(aLbl, bLbl, cLbl, showAlpha){
  return `<svg class="figure" viewBox="0 0 320 175" aria-hidden="true">
    <polygon points="56,144 256,144 56,36" fill="rgba(58,106,88,.12)" stroke="var(--svg-accent)" stroke-width="2.4"/>
    <rect x="56" y="128" width="16" height="16" fill="none" stroke="var(--svg-line)" stroke-width="1.5"/>
    <circle cx="64" cy="136" r="1.8" fill="var(--svg-line)"/>
    ${showAlpha ? '<path d="M224 144 A32 32 0 0 1 228 128" fill="none" stroke="var(--accent)" stroke-width="2"/><text x="206" y="137" font-size="13" font-weight="700" fill="var(--accent)">α</text>' : ''}
    <text x="44" y="95" text-anchor="end" font-size="13.5" font-weight="700" fill="var(--svg-ink)">${aLbl}</text>
    <text x="156" y="164" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--svg-ink)">${bLbl}</text>
    <text x="172" y="80" font-size="13.5" font-weight="700" fill="var(--accent)">${cLbl}</text>
  </svg>`;
}

function _svgFourField(ab, anb, nab, nanb){
  const aTot = ab + anb, naTot = nab + nanb, bTot = ab + nab, nbTot = anb + nanb, tot = aTot + naTot;
  return `<svg class="figure" viewBox="0 0 380 142" aria-hidden="true">
    <rect x="10" y="10" width="360" height="122" rx="10" fill="var(--surface-soft)" stroke="var(--border-strong)" stroke-width="1.4"/>
    <line x1="10" y1="42" x2="370" y2="42" stroke="var(--border-strong)" stroke-width="1.3"/>
    <line x1="10" y1="74" x2="370" y2="74" stroke="var(--border)" stroke-width="1.1"/>
    <line x1="10" y1="104" x2="370" y2="104" stroke="var(--border-strong)" stroke-width="1.3"/>
    <line x1="96" y1="10" x2="96" y2="132" stroke="var(--border-strong)" stroke-width="1.3"/>
    <line x1="188" y1="10" x2="188" y2="132" stroke="var(--border)" stroke-width="1.1"/>
    <line x1="280" y1="10" x2="280" y2="132" stroke="var(--border-strong)" stroke-width="1.3"/>
    <g font-size="13" text-anchor="middle" fill="var(--svg-ink)">
      <text x="142" y="31" font-weight="700">B</text><text x="234" y="31" font-weight="700">nicht B</text><text x="325" y="31" font-weight="700">Summe</text>
      <text x="53" y="63" font-weight="700">A</text><text x="142" y="63">${ab}</text><text x="234" y="63">${anb}</text><text x="325" y="63" font-weight="700" fill="var(--accent)">?</text>
      <text x="53" y="94" font-weight="700">nicht A</text><text x="142" y="94">${nab}</text><text x="234" y="94">${nanb}</text><text x="325" y="94">${naTot}</text>
      <text x="53" y="123" font-weight="700">Summe</text><text x="142" y="123">${bTot}</text><text x="234" y="123">${nbTot}</text><text x="325" y="123" font-weight="700">${tot}</text>
    </g>
  </svg>`;
}

const _TRIPLES = [[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15],[12,16,20],[10,24,26]];

function generateDynamicTask(li, si, tier=2){
  const name = BANK[li].tasks[si][0].name;

  if(tier===3 && li===0){
    const number=(label,v)=>({kind:'n',label,v});
    const task=(ask,f,hint,sol)=>({name,transfer:true,ask,f:[f],hint,sol});
    if(si===0){
      const start=_ri(1,8),drop=_ri(2,5),hours=_ri(2,4),rise=_ri(3,10);
      return task(`Bei der Apfelernte zeigt das Thermometer <b>−${start} °C</b>. Dann sinkt die Temperatur ${hours} Stunden lang um je ${drop} Grad. Am Morgen steigt sie um ${rise} Grad. Was zeigt das Thermometer jetzt?`,number('Temperatur in °C',-start-hours*drop+rise),'Beginne unter null. Jeder Temperaturabfall führt weiter nach links.',`−${start} − ${hours} · ${drop} + ${rise} = ${_sgn(-start-hours*drop+rise)} °C.`);
    }
    if(si===1){
      const budget=_ri(20,40),apples=_ri(6,12),cups=_ri(3,7),credit=_ri(1,4);
      return task(`Für die Apfelküche sind ${budget} € da. Der Bon enthält ${apples} € für Äpfel, ${cups} € für Becher und ${credit} € Pfandgutschrift. Wie viel bleibt nach dem Bezahlen übrig?`,number('Rest in €',budget-apples-cups+credit),'Schreibe den Bon als Klammer. Die Gutschrift senkt den Rechnungsbetrag.',`${budget} − (${apples} + ${cups} − ${credit}) = ${budget} − ${apples} − ${cups} + ${credit} = ${budget-apples-cups+credit} €.`);
    }
    if(si===2){
      const a=_pick([5,7,9,11]),b=_pick([1,3,5,7]),v=_frac(2*a-b,8);
      return task(`Im Krug sind ${a}/4 Liter Saft. Für das Kompott entnimmt Mila ${b}/8 Liter. Wie viel bleibt im Krug? Gib den Rest als gekürzten Bruch an.`,{kind:'f',label:'Vollständig gekürzter Bruch in Litern',v},'Erweitere die Viertel auf Achtel.',`${2*a}/8 − ${b}/8 = ${v} Liter.`);
    }
    if(si===3){
      const a=_pick([3,5,7,9,11]),d=_pick([4,8]),v=a*d/4;
      return task(`Die Gruppe verteilt ${a}/4 Liter Saft auf kleine Becher. In jeden kommen 1/${d} Liter. Für wie viele volle Becher reicht der Saft?`,number('Anzahl der Becher',v),'Teile die Saftmenge durch die Menge pro Becher. Nutze den Kehrwert.',`${a}/4 ÷ 1/${d} = ${a}/4 · ${d} = ${v} Becher.`);
    }
    if(si===4){
      const boxes=_ri(3,6),each=_ri(5,9),bad=_ri(1,4),groups=_pick([2,3,4]),total=boxes*each*groups;
      return task(`Die Küche hat ${boxes} Kisten mit je ${each*groups} Äpfeln. ${bad*groups} Äpfel kommen ins Kompott. Den Rest teilen sich ${groups} Gruppen gleichmäßig. Wie viele bekommt jede?`,number('Äpfel je Gruppe',boxes*each-bad),'Ermittle die Gesamtmenge. Ziehe die Äpfel für das Kompott vor dem Teilen ab.',`(${boxes} · ${each*groups} − ${bad*groups}) ÷ ${groups} = ${total-bad*groups} ÷ ${groups} = ${boxes*each-bad}.`);
    }
  }
  if(tier===3 && li===1 && si!==2){
    const task=(ask,label,v,hint,sol,kind='n')=>({name,transfer:true,ask,f:[{kind,label,v}],hint,sol});
    if(si===0){
      const p=_pick([12,15,16,24,32,35,45,55,64,65,75,85]),dec=_de2(p/100),v=_frac(p,100);
      return task(`Für eine Portion Obstsalat werden ${dec} kg Obst benötigt. Welcher vollständig gekürzte Bruch eines Kilogramms ist das?`,'Vollständig gekürzter Bruch',v,'Zwei Nachkommastellen stehen für Hundertstel.',`${dec} = ${p}/100 = ${v}.`,'f');
    }
    const n=_pick([20,25,40]),p=_pick([20,40,60,80]),a=n*p/100;
    if(si===1)return task(`Beim Frühstück wählen ${_frac(a,n)} der Kinder Vollkornbrot, die übrigen Haferflocken. Wie viel Prozent wählen Haferflocken?`,'Anteil in %',100-p,'Wandle den Bruch um. Welcher Anteil fehlt noch zum Ganzen?',`${_frac(a,n)} = ${p} %. Also bleiben 100 % − ${p} % = ${100-p} %.`);
    if(si===3)return task(`Heute essen ${a} Kinder Müsli. Das sind ${p} % aller Kinder am Buffet. Für wie viele Kinder wurde insgesamt gedeckt?`,'Kinder insgesamt',n,'Teile zuerst durch den Prozentsatz und rechne dann auf 100 % hoch.',`${a} ÷ ${p} · 100 = ${n} Kinder.`);
    if(si===4)return task(`Auf dem Frühstückstisch liegen ${n} Brötchen. Nach dem Essen sind ${n-a} übrig. Wie viel Prozent wurden gegessen?`,'Gegessener Anteil in %',p,'Berechne zuerst, wie viele Brötchen fehlen.',`(${n} − ${n-a}) ÷ ${n} · 100 = ${p} %.`);
  }
  if(tier === 3 && li === 7 && si === 3){
    const base = _ri(3,10)*10, m = _ri(2,6), x = _ri(2,5)*10, y = x+_ri(1,3)*10, z = y+10;
    return {name,transfer:true,ask:`Für zwei Ausflüge berechnet ein Busbetrieb dieselbe Grundgebühr und einen festen Kilometerpreis. <b>${x} km kosten ${base+m*x} €</b>, <b>${y} km kosten ${base+m*y} €</b>. Was kostet die nächste Fahrt über ${z} km?`,
      f:[{kind:'n',label:'Preis pro km in €',v:m},{kind:'n',label:'Fahrtpreis in €',v:base+m*z}],
      hint:'Die Grundgebühr fällt bei beiden Fahrten an. Was kosten nur die zusätzlichen Kilometer?',
      sol:`(${base+m*y} − ${base+m*x}) : (${y} − ${x}) = ${m} €/km. Für 10 km mehr kommen ${10*m} € dazu. Gesamtpreis ${base+m*z} €.`};
  }
  if(tier === 3 && li === 1 && si === 2){
    const total = _pick([80,120,160,240]), p = _pick([15,20,25,30]), paid=total*(100-p)/100;
    return {name,transfer:true,ask:`Die Kita bekommt <b>${p} % Rabatt</b> auf ein Hochbeet für ${total} €. Dazu kommen <b>8 € Versand</b> ohne Rabatt. Wie viel überweist die Kita?`,
      f:[{kind:'n',label:'Endpreis in €',v:paid+8}],hint:'Welcher Teil des Preises wird rabattiert? Berechne zuerst den Preis des Beets.',
      sol:`${total} · ${100-p}/100 + 8 = ${paid+8} €.`};
  }
  if(tier === 3 && li === 8 && si === 3){
    const a=_ri(2,6),b=a+_ri(1,5);
    return {name,transfer:true,ask:`Ein rechteckiger Garten hat <b>${a*b} m² Fläche</b>. Für den Zaun sind genau <b>${2*(a+b)} m</b> nötig. Bestimme die Seitenlängen.`,
      f:[{kind:'n',label:'Kürzere Seite in m',v:a},{kind:'n',label:'Längere Seite in m',v:b}],
      hint:'Die beiden Seiten ergeben zusammen den halben Umfang. Ihr Produkt ist die Fläche.',
      sol:`x · (${a+b} − x) = ${a*b}. Damit gilt x² − ${a+b}x + ${a*b} = 0. Die Seiten messen ${a} m und ${b} m.`};
  }
  // --- L01: Rationale Zahlen ---
  if(li === 0){
    if(si === 0){
      const a = tier === 1 ? -_ri(2, 5) : -_ri(3, 11);
      const b = tier === 1 ? _ri(2, 4) : _ri(3, 8);
      const c = tier === 1 ? _ri(2, 4) : _ri(3, 7);
      const res = a + b * (-c);
      const ask = tier === 3
        ? `Im Kita-Kassenbuch stehen <b>${_sgn(a)} €</b>. Dazu kommen <b>${b} Auslagen</b> von je <b>−${c} €</b>. Berechne: <b>${_sgn(a)} + ${b} · (−${c})</b>.`
        : `Berechne: <b>${_sgn(a)} + ${b} · (−${c})</b>.`;
      return {name, ask, f:[{kind:'n', label:'Ergebnis', v:res}],
        hint:`Punkt vor Strich: Rechnest du zuerst ${b} · (−${c}) = −${b*c}?`,
        sol:`${b} · (−${c}) = −${b*c}; ${_sgn(a)} + (−${b*c}) = ${_sgn(res)}.`};
    }
    if(si === 1){
      const a = tier === 1 ? _ri(2, 5) : _ri(3, 10), b = _ri(a + 2, a + (tier === 1 ? 6 : 10)), res = -a + b;
      const ask = tier === 3
        ? `Morgens zeigt das Kita-Thermometer <b>−${a} °C</b>. Berechne den Temperatur-Unterschied <b>−${a} − (−${b})</b>.`
        : `Berechne: <b>−${a} − (−${b})</b>.`;
      return {name, ask, art:_svgNumLine(-a, b), f:[{kind:'n', label:'Ergebnis', v:res}],
        hint:`Ein Minus vor der Klammer dreht das Vorzeichen: −(−${b}) wird zu +${b}.`,
        sol:`−${a} − (−${b}) = −${a} + ${b} = ${res}.`};
    }
    if(si === 2){
      const easy = [[3,4,1,2],[5,6,1,3],[7,8,1,4],[4,5,3,10],[7,10,1,5],[3,4,1,4]];
      const std = [[3,4,1,3],[5,6,1,4],[4,5,1,2],[7,8,1,4],[5,6,1,3],[7,10,1,5],[3,4,1,6],[5,8,1,4],[4,5,3,10],[7,12,1,4],[2,3,1,4],[5,6,2,9]];
      const [n1,d1,n2,d2] = _pick(tier === 1 ? easy : std);
      const num = n1*d2 - n2*d1, den = d1*d2, ans = _frac(num, den);
      const lcd = (d1*d2) / _gcd(d1,d2);
      const ask = tier === 3
        ? `Für ein Kinder-Rezept hast du <b>${n1}/${d1} Liter</b> Milch und verbrauchst <b>${n2}/${d2} Liter</b>. Berechne den Rest (vollständig gekürzt).`
        : `Berechne <b>${n1}/${d1} − ${n2}/${d2}</b>. Kürze vollständig.`;
      return {name, ask, f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Bringe beide Brüche auf den gemeinsamen Nenner ${lcd} und kürze am Ende vollständig.`,
        sol:`${n1*(lcd/d1)}/${lcd} − ${n2*(lcd/d2)}/${lcd} = ${n1*(lcd/d1)-n2*(lcd/d2)}/${lcd} = ${ans}.`};
    }
    if(si === 3){
      const a = _ri(2, tier === 1 ? 4 : 6), b = _ri(3, tier === 1 ? 6 : 8), c = _ri(2, tier === 1 ? 4 : 6), d = _ri(3, tier === 1 ? 6 : 9);
      const ans = _frac(a * d, b * c);
      return {name, ask:`Berechne <b>${a}/${b} : ${c}/${d}</b>. Kürze vollständig.`, f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Durch einen Bruch teilen = mit dem Kehrwert (${d}/${c}) multiplizieren.`,
        sol:`${a}/${b} · ${d}/${c} = ${a*d}/${b*c} = ${ans}.`};
    }
    if(si === 4){
      const a = _ri(2, 6), b = _ri(a + 2, a + (tier === 1 ? 5 : 8)), c = _ri(2, tier === 1 ? 4 : 7), res = (a - b) * (-c);
      return {name, ask:`Berechne <b>(${a} − ${b}) · (−${c})</b>.`, f:[{kind:'n', label:'Ergebnis', v:res}],
        hint:`Rechne zuerst die Klammer (${a} − ${b} = −${b-a}) aus, dann Minus mal Minus = Plus.`,
        sol:`(${a} − ${b}) · (−${c}) = (−${b-a}) · (−${c}) = ${res}.`};
    }
  }

  // --- L02: Brüche, Dezimalzahlen und Prozent ---
  if(li === 1){
    if(si === 0){
      const decs = tier === 1 ? [10,20,25,40,50,60,75,80] : [5,8,12,15,16,24,25,32,35,45,55,64,65,75,85,95];
      const p = _pick(decs), ans = _frac(p, 100);
      const txt = '0,' + String(p).padStart(2, '0');
      return {name, ask:`Schreibe <b>${txt}</b> als vollständig gekürzten Bruch.`, f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Schreibe zuerst ${p}/100 und teile Zähler und Nenner durch den größten gemeinsamen Teiler.`,
        sol:`${txt} = ${p}/100 = ${ans}.`};
    }
    if(si === 1){
      const pool = tier === 1 ? [[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,2],[3,10],[7,20]] : [[1,3],[2,3],[1,6],[5,6],[1,8],[3,8],[5,8],[7,8],[2,6],[3,12],[5,12],[7,12],[3,15],[4,15],[7,20],[9,25]];
      const [n, d] = _pick(pool), res = _r2((n / d) * 100);
      return {name, ask:`Wie viel Prozent sind <b>${n}/${d}</b>? Runde auf zwei Nachkommastellen.`, f:[{kind:'n', label:'Prozent', v:res}],
        hint:`Teile ${n} durch ${d} und multipliziere mit 100.`,
        sol:`${n} : ${d} · 100 % ≈ ${_de(res)} %.`};
    }
    if(si === 2){
      const p = _pick(tier === 1 ? [10,20,25,50] : [5,10,12,15,20,25,30,35,40]);
      const Gv = _pick(tier === 1 ? [100,200,300,400] : [120,160,200,240,300,320,400,500]);
      const res = _r2(Gv * p / 100);
      const ctxs = tier === 1
        ? [`Berechne <b>${p} % von ${Gv}</b>.`]
        : [
            `Für ein Kita-Bastelprojekt stehen <b>${Gv} €</b> bereit. <b>${p} %</b> davon werden für Naturmaterial genutzt. Wie viel Euro sind das?`,
            `Beim Einkauf für die Gruppe (<b>${Gv} €</b>) gibt es <b>${p} %</b> Rabatt. Wie hoch ist der Rabatt?`,
            `Von <b>${Gv} €</b> Sommerfest-Einnahmen gehen <b>${p} %</b> in neue Bilderbücher. Wie viel Euro sind das?`
          ];
      return {name, ask:_pick(ctxs), f:[{kind:'n', label:'Prozentwert', v:res}],
        hint:`1 % von ${Gv} sind ${_de(Gv/100)}. Multipliziere mit ${p}.`,
        sol:`${Gv} · ${p}/100 = ${_de(res)}.`};
    }
    if(si === 3){
      const p = _pick([10,15,20,25,30,40]), Gv = _pick([120,160,200,240,300,400,500]);
      const W = _r2(Gv * p / 100);
      return {name, ask:`<b>${_de(W)}</b> sind <b>${p} %</b> einer Zahl. Wie groß ist die ganze Zahl (100 %)?`, f:[{kind:'n', label:'Grundwert', v:Gv}],
        hint:`Teile ${_de(W)} durch ${p} (ergibt 1 %) und multipliziere dann mit 100.`,
        sol:`1 % = ${_de(W)} : ${p} = ${_de(W/p)}; 100 % = ${Gv}.`};
    }
    if(si === 4){
      const tot = _pick([20,25,40,50,80,100]), pct = _pick([10,15,20,25,30,40,45,60,75]);
      const part = Math.round(tot * pct / 100);
      const exactPct = _r2(part / tot * 100);
      const ctxs = [
        `Von <b>${tot} Feldern</b> sind <b>${part}</b> markiert. Wie groß ist der markierte Anteil in Prozent?`,
        `Von <b>${tot} eingeladenen Eltern</b> haben <b>${part}</b> für das Kita-Fest zugesagt. Wie viel Prozent sind das?`
      ];
      return {name, ask:_pick(ctxs), f:[{kind:'n', label:'Prozent', v:exactPct}],
        hint:`Teile den Teil (${part}) durch das Ganze (${tot}) und mal 100.`,
        sol:`${part} : ${tot} · 100 % = ${_de(exactPct)} %.`};
    }
  }

  // --- L03: Potenzen und Wurzeln ---
  if(li === 2){
    if(si === 0){
      const a = _ri(2, 10);
      return {name, ask:`Berechne beide Werte: <b>(−${a})²</b> und <b>−${a}²</b>.`, f:[{kind:'n', label:'Mit Klammer', v:a*a}, {kind:'n', label:'Ohne Klammer', v:-(a*a)}],
        hint:`Mit Klammer wird das Minus mitquadriert; ohne Klammer bleibt das Minus vor ${a}² stehen.`,
        sol:`(−${a})² = ${a*a}, aber −${a}² = −(${a} · ${a}) = −${a*a}.`};
    }
    if(si === 1){
      const v = _pick(['z','x','a','m']), e1 = _ri(2, 8), e2 = _ri(2, 9);
      return {name, ask:`Ergänze: <b>${v}<sup>${e1}</sup> · ${v}<sup>${e2}</sup> = ${v}<sup>?</sup></b>.`, f:[{kind:'n', label:'Exponent', v:e1+e2}],
        hint:`Bei gleicher Basis werden die Hochzahlen (Exponenten) addiert.`,
        sol:`${e1} + ${e2} = ${e1+e2}.`};
    }
    if(si === 2){
      const d1 = _ri(1, 9), d2 = _ri(1, 9), k = -_ri(2, 5);
      const c = _r2(d1 + d2 / 10);
      const zeros = '0'.repeat(Math.abs(k) - 1);
      const decStr = `0,${zeros}${d1}${d2}`;
      return {name, ask:`Schreibe <b>${decStr}</b> als <b>c · 10<sup>k</sup></b> mit 1 ≤ c < 10.`, f:[{kind:'n', label:'c', v:c}, {kind:'n', label:'k', v:k}],
        hint:`Setze das Komma hinter die erste Ziffer ungleich 0 (${d1}) und zähle die Stellenverschiebung.`,
        sol:`${decStr} = ${_de(c)} · 10<sup>${k}</sup>.`};
    }
    if(si === 3){
      const lo = _ri(2, 10), n = _ri(lo*lo + 1, (lo+1)*(lo+1) - 1);
      return {name, ask:`Zwischen welchen benachbarten ganzen Zahlen liegt <b>√${n}</b>?`, f:[{kind:'n', label:'Untere Grenze', v:lo}, {kind:'n', label:'Obere Grenze', v:lo+1}],
        hint:`Vergleiche ${n} mit den Quadratzahlen ${lo}² = ${lo*lo} und ${lo+1}² = ${(lo+1)*(lo+1)}.`,
        sol:`${lo*lo} < ${n} < ${(lo+1)*(lo+1)}, also liegt √${n} zwischen ${lo} und ${lo+1}.`};
    }
    if(si === 4){
      const [b, e] = _pick([[2,2],[2,3],[2,4],[3,2],[3,3],[4,2],[5,2],[6,2]]);
      const ans = _frac(1, b ** e);
      return {name, ask:`Berechne <b>${b}<sup>−${e}</sup></b> als gekürzten Bruch.`, f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Negativer Exponent bedeutet: 1 geteilt durch ${b}<sup>${e}</sup>.`,
        sol:`${b}<sup>−${e}</sup> = 1/${b}<sup>${e}</sup> = ${ans}.`};
    }
  }

  // --- L04: Terme umformen ---
  if(li === 3){
    if(si === 0){
      const a = _ri(2, 7), b = _pick([-6,-5,-4,-3,-2,2,3,4,5,6]);
      return {name, ask:`Schreibe <b>${a}(x${_term(b)})</b> als <b>mx + c</b>.`, f:[{kind:'n', label:'m', v:a}, {kind:'n', label:'c', v:a*b}],
        hint:`Multipliziere ${a} sowohl mit x als auch mit ${_sgn(b)}.`,
        sol:`${a} · x + ${a} · (${_sgn(b)}) = ${a}x${_term(a*b)} → m = ${a}, c = ${_sgn(a*b)}.`};
    }
    if(si === 1){
      const a = _ri(4, 11), c = _ri(2, a - 1), b = _pick([-7,-5,-4,-3,3,4,5,7,8]);
      const m = a - c;
      return {name, ask:`Schreibe <b>${a}x${_term(b)} − ${c}x</b> als <b>mx + c</b>.`, f:[{kind:'n', label:'m', v:m}, {kind:'n', label:'c', v:b}],
        hint:`Fasse nur die x-Terme zusammen: ${a}x − ${c}x.`,
        sol:`(${a} − ${c})x${_term(b)} = ${m}x${_term(b)} → m = ${m}, c = ${_sgn(b)}.`};
    }
    if(si === 2){
      const a = _ri(2, 4), b = _ri(2, 4), c = _ri(1, 5), d = _ri(1, 6);
      const m = a * b - 1, cst = -a * c - d;
      return {name, ask:`Schreibe <b>${a}(${b}x − ${c}) − (x + ${d})</b> als <b>mx + c</b>.`, f:[{kind:'n', label:'m', v:m}, {kind:'n', label:'c', v:cst}],
        hint:`Erst ${a}(${b}x − ${c}) = ${a*b}x − ${a*c}, dann bei −(x + ${d}) beide Vorzeichen umdrehen: −x − ${d}.`,
        sol:`${a*b}x − ${a*c} − x − ${d} = ${m}x${_term(cst)} → m = ${m}, c = ${_sgn(cst)}.`};
    }
    if(si === 3){
      const b = _ri(2, 8), minus = Math.random() < 0.65;
      const m = minus ? -2*b : 2*b, cst = b*b;
      return {name, ask:`Ergänze <b>(x ${minus ? '−' : '+'} ${b})² = x² + mx + c</b>.`, f:[{kind:'n', label:'m', v:m}, {kind:'n', label:'c', v:cst}],
        hint:`Binomische Formel: mittlerer Term ist ${minus ? '−2·'+b : '+2·'+b}, hinterer Term ist ${b}².`,
        sol:`(x ${minus ? '−' : '+'} ${b})² = x²${_term(m)}x + ${cst} → m = ${_sgn(m)}, c = ${cst}.`};
    }
    if(si === 4){
      const fVal = _ri(2, 7), c = _ri(2, 7);
      return {name, ask:`Klammere in <b>${fVal}x² − ${fVal*c}x</b> den größten gemeinsamen Faktor aus: <b>f · x · (x − c)</b>.`, f:[{kind:'n', label:'f (positiv)', v:fVal}, {kind:'n', label:'c', v:c}],
        hint:`Durch welche größte Zahl sind ${fVal} und ${fVal*c} beide teilbar?`,
        sol:`${fVal}x² − ${fVal*c}x = ${fVal}x(x − ${c}) → f = ${fVal}, c = ${c}.`};
    }
  }

  // --- L05: Gleichungen und Formeln ---
  if(li === 4){
    if(si === 0){
      const a = _ri(2, 7), x = _ri(2, 10), b = _ri(2, 12), plus = Math.random() < 0.6;
      const rhs = plus ? a*x + b : a*x - b;
      return {name, ask:`<b>${a}x ${plus?'+':'−'} ${b} = ${rhs}</b>. Bestimme x.`, f:[{kind:'n', label:'x', v:x}],
        hint:`Rechne zuerst auf beiden Seiten ${plus?'− '+b:'+ '+b}, dann durch ${a}.`,
        sol:`${a}x = ${a*x} → x = ${x}.`};
    }
    if(si === 1){
      const a = _ri(3, 6), b = _ri(2, 5), c = _ri(2, 8);
      const x = a*b + c;
      return {name, ask:`<b>${a}(x − ${b}) = ${a-1}x + ${c}</b>. Bestimme x.`, f:[{kind:'n', label:'x', v:x}],
        hint:`Klammer ausmultiplizieren: ${a}x − ${a*b} = ${a-1}x + ${c}.`,
        sol:`${a}x − ${a*b} = ${a-1}x + ${c} → x − ${a*b} = ${c} → x = ${x}.`};
    }
    if(si === 2){
      const a = _ri(2, 6), k = _ri(2, 7), isLt = Math.random() < 0.65;
      const b = a * k;
      return {name, ask:`Löse <b>−${a}x ${isLt?'<':'>'} ${b}</b>. Ergänze x … Grenze.`, f:[{kind:'s', label:'Zeichen', v:isLt?'>':'<', opts:['<','>','≤','≥']}, {kind:'n', label:'Grenze', v:-k}],
        hint:`Achtung: Beim Teilen durch −${a} dreht sich das Ungleichheitszeichen um!`,
        sol:`Beide Seiten durch −${a} teilen (Zeichen drehen!): x ${isLt?'>':'<'} −${k}.`};
    }
    if(si === 4){
      const a = _ri(2, 6), b = _ri(2, 9), x = _ri(2, 6), isOk = Math.random() < 0.5;
      const lhs = a*x - b, rhs = isOk ? lhs : lhs + _pick([-3,-2,-1,1,2,3]);
      return {name, ask:`Jemand schlägt <b>x = ${x}</b> für <b>${a}x − ${b} = ${rhs}</b> vor. Berechne die linke Seite und entscheide.`, f:[{kind:'n', label:'Linke Seite', v:lhs}, {kind:'s', label:'Lösung?', v:isOk?'Ja':'Nein', opts:['Ja','Nein']}],
        hint:`Setze ${x} für x ein: ${a} · ${x} − ${b}.`,
        sol:`${a} · ${x} − ${b} = ${lhs} ${isOk?'=':'≠'} ${rhs} → ${isOk?'Ja':'Nein'}.`};
    }
  }

  // --- L06: Lineare Gleichungssysteme ---
  if(li === 5){
    if(si === 0){
      const x = _ri(3, 9), y = _ri(1, x - 1);
      return {name, ask:`<b>x + y = ${x+y}</b> und <b>x − y = ${x-y}</b>. Bestimme das Paar.`, f:[{kind:'n', label:'x', v:x}, {kind:'n', label:'y', v:y}],
        hint:`Addiere beide Zeilen: +y und −y fallen weg → 2x = ${2*x}.`,
        sol:`2x = ${2*x} → x = ${x}; in Zeile 1: ${x} + y = ${x+y} → y = ${y}.`};
    }
    if(si === 1){
      const k = _ri(2, 4), x = _ri(2, 7), y = k * x;
      return {name, ask:`<b>y = ${k}x</b> und <b>x + y = ${x+y}</b>. Löse das System.`, f:[{kind:'n', label:'x', v:x}, {kind:'n', label:'y', v:y}],
        hint:`Setze y = ${k}x in die zweite Gleichung ein: x + ${k}x = ${x+y}.`,
        sol:`${k+1}x = ${x+y} → x = ${x}, y = ${k} · ${x} = ${y}.`};
    }
    if(si === 2){
      const x = _ri(2, 6), y = _ri(1, 5), isOk = Math.random() < 0.5;
      const val = 2*x - y, rhs = isOk ? val : val + _pick([-2,-1,1,2]);
      return {name, ask:`Prüfe <b>(${x} | ${y})</b> für <b>x + y = ${x+y}</b> und <b>2x − y = ${rhs}</b>.`, f:[{kind:'n', label:'Wert von 2x − y', v:val}, {kind:'s', label:'Löst beide?', v:isOk?'Ja':'Nein', opts:['Ja','Nein']}],
        hint:`Zeile 1 passt (${x}+${y}=${x+y}). Berechne nun 2·${x} − ${y} für Zeile 2.`,
        sol:`2·${x} − ${y} = ${val} ${isOk?'=':'≠'} ${rhs} → ${isOk?'Ja':'Nein'}.`};
    }
    if(si === 3){
      const mode = _pick(['none','one','inf']), m = _ri(2, 5), b = _ri(1, 6);
      let ask = '', v = '', sol = '';
      if(mode === 'none'){ ask = `<b>y = ${m}x + ${b}</b> und <b>y = ${m}x + ${b+2}</b>. Wie viele Lösungen gibt es?`; v = 'keine'; sol = 'Gleiche Steigung, verschiedener Achsenabschnitt → parallel → keine Lösung.'; }
      else if(mode === 'one'){ ask = `<b>y = ${m}x + ${b}</b> und <b>y = ${m+1}x + ${b}</b>. Wie viele Lösungen gibt es?`; v = 'genau eine'; sol = 'Verschiedene Steigungen → die Geraden schneiden sich in genau einem Punkt.'; }
      else { ask = `<b>y = ${m}x + ${b}</b> und <b>2y = ${2*m}x + ${2*b}</b>. Wie viele Lösungen gibt es?`; v = 'unendlich viele'; sol = 'Die zweite Gleichung ist genau das Doppelte der ersten → identische Geraden → unendlich viele Lösungen.'; }
      return {name, ask, f:[{kind:'s', label:'Anzahl', v, opts:['keine','genau eine','unendlich viele']}],
        hint:`Vergleiche die Steigungen m und Achsenabschnitte b beider Geraden.`, sol};
    }
    if(si === 4){
      const x = _ri(1, 6), y = _ri(x + 1, x + 7);
      const b1 = y - x, b2 = y + x;
      return {name, ask:`<b>y = x + ${b1}</b> und <b>y = −x + ${b2}</b>. Wo schneiden sich die Geraden?`, f:[{kind:'n', label:'x', v:x}, {kind:'n', label:'y', v:y}],
        hint:`Gleichsetzen: x + ${b1} = −x + ${b2} → 2x = ${b2 - b1}.`,
        sol:`2x = ${b2 - b1} → x = ${x}; y = ${x} + ${b1} = ${y}.`};
    }
  }

  // --- L07: Zuordnungen und Verhältnisse ---
  if(li === 6){
    if(si === 0){
      const m = _pick([1.5, 2, 2.5, 3, 4, 5, 6]);
      const xs = [1, 2, 4, 6], ys = xs.map(x => _de(m * x));
      return {name, ask:`Welcher Faktor <b>m</b> passt zu <b>y = m · x</b>?`, art:_svgTable(xs, ys), f:[{kind:'n', label:'m', v:m}],
        hint:`Teile einen y-Wert durch den zugehörigen x-Wert (am einfachsten bei x = 1).`,
        sol:`m = y : x = ${_de(m)}.`};
    }
    if(si === 1){
      const [K, x1, x2] = _pick([[24,3,6],[36,4,6],[48,4,8],[30,3,6],[60,5,10],[40,4,8],[18,3,6]]);
      return {name, ask:`<b>f(x) = ${K}/x</b>. Berechne <b>f(${x1})</b> und <b>f(${x2})</b>.`, f:[{kind:'n', label:`f(${x1})`, v:K/x1}, {kind:'n', label:`f(${x2})`, v:K/x2}],
        hint:`Setze erst ${x1} und dann ${x2} in den Nenner ein.`,
        sol:`f(${x1}) = ${K}/${x1} = ${K/x1}; f(${x2}) = ${K}/${x2} = ${K/x2}.`};
    }
    if(si === 2){
      const prop = Math.random() < 0.45;
      const k = _ri(2, 6);
      if(prop){
        return {name, ask:`<b>f(x) = ${k} · x</b>. Verdoppelt sich f(x), wenn x von 2 auf 4 steigt?`, f:[{kind:'n', label:'f(4)', v:4*k}, {kind:'s', label:'Verdopplung?', v:'Ja', opts:['Ja','Nein']}],
          hint:`Berechne f(2) = ${2*k} und f(4) = ${4*k}.`,
          sol:`f(2) = ${2*k}, f(4) = ${4*k} = 2 · ${2*k} → Ja (proportional).`};
      }
      return {name, ask:`<b>f(x) = x + ${k}</b>. Verdoppelt sich f(x), wenn x von 2 auf 4 steigt?`, f:[{kind:'n', label:'f(4)', v:4+k}, {kind:'s', label:'Verdopplung?', v:'Nein', opts:['Ja','Nein']}],
        hint:`Berechne f(2) = ${2+k} und f(4) = ${4+k} und vergleiche f(4) mit 2 · f(2).`,
        sol:`f(2) = ${2+k}, aber 2 · f(2) = ${2*(2+k)} ≠ ${4+k} → Nein.`};
    }
    if(si === 3){
      const [a, b] = _pick([[2,3],[1,3],[2,5],[3,4],[1,4],[3,5]]), mult = _ri(3, 9);
      const tot = (a + b) * mult, shorter = Math.min(a, b) * mult;
      const ctxs = [
        `Zwei Teilstücke stehen im Verhältnis <b>${a} : ${b}</b>. Zusammen sind sie <b>${tot} cm</b> lang. Wie lang ist das kürzere Stück?`,
        `Für Kita-Salzteig werden Salz und Mehl im Verhältnis <b>${a} : ${b}</b> gemischt (gesamt <b>${tot} Tassen</b>). Wie viele Tassen sind der kleinere Anteil?`
      ];
      return {name, ask:_pick(ctxs), f:[{kind:'n', label:'Kleinerer Anteil', v:shorter}],
        hint:`Insgesamt sind es ${a} + ${b} = ${a+b} Anteile. Teile ${tot} durch ${a+b}.`,
        sol:`1 Anteil = ${tot} : ${a+b} = ${mult}; kleinerer Anteil = ${Math.min(a,b)} · ${mult} = ${shorter}.`};
    }
    if(si === 4){
      const [K, xs] = _pick([[24,[2,3,4,6]],[36,[2,3,4,6]],[48,[2,3,6,8]],[60,[3,4,5,6]],[30,[2,3,5,6]]]);
      const ys = xs.map((x, idx) => idx === 3 ? '?' : String(K / x));
      const ans = K / xs[3];
      return {name, ask:`Ergänze den fehlenden Wert einer <b>antiproportionalen</b> Zuordnung.`, art:_svgTable(xs, ys), f:[{kind:'n', label:'Fehlender y-Wert', v:ans}],
        hint:`Bei antiproportionalen Zuordnungen ist das Produkt x · y immer gleich (${xs[0]} · ${K/xs[0]} = ${K}).`,
        sol:`Produkt = ${K}; ${K} : ${xs[3]} = ${ans}.`};
    }
  }

  // --- L08: Lineare Funktionen ---
  if(li === 7){
    if(si === 0){
      const m = _pick([-2,-1,1,2]), b = _pick([-3,-2,-1,1,2,3]);
      return {name, ask:`Lies <b>m</b> und <b>b</b> aus dem Graphen von <b>y = mx + b</b> ab.`, art:_svgLineGraph(m, b), f:[{kind:'n', label:'m', v:m}, {kind:'n', label:'b', v:b}],
        hint:`b ist der Schnittpunkt mit der y-Achse (bei x = 0). Gehst du 1 nach rechts, ändert sich y um m.`,
        sol:`Schnittpunkt mit y-Achse bei (0 | ${_sgn(b)}) → b = ${_sgn(b)}; Steigung m = ${_sgn(m)}.`};
    }
    if(si === 1){
      const m = _pick([-3,-2,-1,2,3,4]), x0 = _pick([-5,-4,-3,-2,-1,2,3,4,5]), b = -m * x0;
      return {name, ask:`<b>g(x) = ${_sgn(m)}x${_term(b)}</b>. Wo schneidet g die x-Achse (Nullstelle)?`, f:[{kind:'n', label:'x', v:x0}],
        hint:`Setze g(x) = 0: ${_sgn(m)}x${_term(b)} = 0 und löse nach x auf.`,
        sol:`${_sgn(m)}x = ${_sgn(-b)} → x = ${_sgn(x0)}.`};
    }
    if(si === 2){
      const m = _pick([-3,-2,2,3]), b = _pick([-4,-3,-2,2,3,4]), x = _pick([-3,-2,-1,1,2,3]);
      const yReal = m * x + b, onLine = Math.random() < 0.5;
      const yGiven = onLine ? yReal : yReal + _pick([-3,-2,-1,1,2,3]);
      return {name, ask:`<b>h(x) = ${_sgn(m)}x${_term(b)}</b>. Prüfe <b>P(${_sgn(x)} | ${_sgn(yGiven)})</b>.`, f:[{kind:'n', label:`h(${_sgn(x)})`, v:yReal}, {kind:'s', label:'Liegt P auf h?', v:onLine?'Ja':'Nein', opts:['Ja','Nein']}],
        hint:`Setze x = ${_sgn(x)} in h(x) ein und vergleiche mit y = ${_sgn(yGiven)}.`,
        sol:`h(${_sgn(x)}) = ${_sgn(m)}·(${_sgn(x)})${_term(b)} = ${_sgn(yReal)} ${onLine?'=':'≠'} ${_sgn(yGiven)} → ${onLine?'Ja':'Nein'}.`};
    }
    if(si === 3){
      const x1 = _ri(0, 3), dx = _ri(2, 4), m = _pick([-3,-2,-1,1,2,3,4]), y1 = _ri(-2, 4);
      const x2 = x1 + dx, y2 = y1 + m * dx;
      return {name, ask:`Eine Gerade geht durch <b>(${x1} | ${_sgn(y1)})</b> und <b>(${x2} | ${_sgn(y2)})</b>. Bestimme die Steigung <b>m</b>.`, f:[{kind:'n', label:'m', v:m}],
        hint:`Steigungsformel: m = (y₂ − y₁) / (x₂ − x₁).`,
        sol:`m = (${_sgn(y2)} − (${_sgn(y1)})) / (${x2} − ${x1}) = ${y2 - y1} / ${dx} = ${_sgn(m)}.`};
    }
    if(si === 4){
      const m = _pick([-3,-2,2,3,4]), x = _ri(1, 4), b = _pick([-5,-4,-3,-2,2,3,4,5]), y = m*x + b;
      return {name, ask:`Eine Gerade mit Steigung <b>${_sgn(m)}</b> geht durch <b>(${x} | ${_sgn(y)})</b>. Bestimme <b>b</b> in y = mx + b.`, f:[{kind:'n', label:'b', v:b}],
        hint:`Setze m, x und y in y = m·x + b ein: ${_sgn(y)} = ${_sgn(m)}·${x} + b.`,
        sol:`${_sgn(y)} = ${_sgn(m*x)} + b → b = ${_sgn(b)}.`};
    }
  }

  // --- L09: Quadratische Funktionen und Gleichungen ---
  if(li === 8){
    if(si === 0){
      const d = _pick([-5,-4,-3,-2,-1,1,2,3,4,5]), e = _pick([-6,-5,-4,-3,-2,-1,1,2,3,4,5]);
      const inner = d > 0 ? `x − ${d}` : `x + ${-d}`;
      return {name, ask:`<b>f(x) = (${inner})²${_term(e)}</b>. Gib den Scheitelpunkt S(x | y) an.`, f:[{kind:'n', label:'x', v:d}, {kind:'n', label:'y', v:e}],
        hint:`In der Klammer steht (x − d)², also dreht sich das Vorzeichen für x um!`,
        sol:`Scheitelpunkt S(${_sgn(d)} | ${_sgn(e)}).`};
    }
    if(si === 1){
      const d = _pick([-4,-3,-2,-1,1,2,3,4]), k = _ri(2, 6);
      const inner = d > 0 ? `x − ${d}` : `x + ${-d}`;
      return {name, ask:`Löse <b>(${inner})² = ${k*k}</b>.`, f:[{kind:'n', label:'Kleinere Lösung', v:d-k}, {kind:'n', label:'Größere Lösung', v:d+k}],
        hint:`Ziehe auf beiden Seiten die Wurzel: ${inner} = +${k} oder ${inner} = −${k}.`,
        sol:`x = ${_sgn(d)} ± ${k} → x₁ = ${_sgn(d-k)}, x₂ = ${_sgn(d+k)}.`};
    }
    if(si === 2){
      const r = _ri(1, 6), u = _ri(1, 6), right = Math.random() < 0.6, up = Math.random() < 0.6;
      const c = right ? -r : r, d = up ? u : -u;
      return {name, ask:`Die Normalparabel wandert <b>${r} nach ${right?'rechts':'links'}</b> und <b>${u} nach ${up?'oben':'unten'}</b>. Ergänze <b>(x + c)² + d</b>.`, f:[{kind:'n', label:'c', v:c}, {kind:'n', label:'d', v:d}],
        hint:`Nach rechts bedeutet ein Minus in der Klammer (c negativ), nach links ein Plus.`,
        sol:`(x${_term(c)})²${_term(d)} → c = ${_sgn(c)}, d = ${_sgn(d)}.`};
    }
    if(si === 3){
      const r1 = _ri(1, 5), r2 = _ri(r1 + 1, r1 + 5);
      const p = -(r1 + r2), q = r1 * r2;
      return {name, ask:`Löse <b>x² − ${-p}x + ${q} = 0</b>.`, f:[{kind:'n', label:'Kleinere Lösung', v:r1}, {kind:'n', label:'Größere Lösung', v:r2}],
        hint:`p-q-Formel oder Vieta: Zwei Zahlen, deren Produkt ${q} und deren Summe ${-p} ist!`,
        sol:`(x − ${r1})(x − ${r2}) = 0 → x₁ = ${r1}, x₂ = ${r2}.`};
    }
    if(si === 4){
      const d = _ri(1, 5), e = _pick([-5,-4,-3,-1,0,0,1,2,4,5]);
      const cnt = e < 0 ? 2 : (e === 0 ? 1 : 0);
      const tail = e === 0 ? '' : _term(e);
      return {name, ask:`Wie viele verschiedene Nullstellen hat <b>y = (x − ${d})²${tail}</b>?`, f:[{kind:'n', label:'Anzahl', v:cnt}],
        hint:`Schau auf die Höhe des Scheitelpunkts (y = ${_sgn(e)}) der nach oben geöffneten Parabel.`,
        sol:`Scheitel liegt bei y = ${_sgn(e)} (${e<0?'unter':e===0?'auf':'über'} der x-Achse) → ${cnt} Nullstelle(n).`};
    }
  }

  // --- L10: Lineares und exponentielles Wachstum ---
  if(li === 9){
    if(si === 0){
      const isExp = Math.random() < 0.55;
      if(isExp){
        const a = _ri(2, 5), q = _pick([2, 3]);
        const ys = [a, a*q, a*q*q, a*q*q*q, '?'];
        return {name, ask:`Welche Regel setzt diese Reihe fort? Gib auch den nächsten Wert an.`, art:_svgTable([0,1,2,3,4], ys, 'Schritt', 'Wert'), f:[{kind:'s', label:'Wachstum', v:'exponentiell', opts:['linear','exponentiell']}, {kind:'n', label:'Nächster Wert', v:a*(q**4)}],
          hint:`Prüfe den Faktor zwischen benachbarten Werten (immer ×${q}).`,
          sol:`Immer ×${q} (exponentiell) → ${a*q*q*q} · ${q} = ${a*(q**4)}.`};
      }
      const a = _ri(3, 12), d = _ri(3, 9);
      const ys = [a, a+d, a+2*d, a+3*d, '?'];
      return {name, ask:`Welche Regel setzt diese Reihe fort? Gib auch den nächsten Wert an.`, art:_svgTable([0,1,2,3,4], ys, 'Schritt', 'Wert'), f:[{kind:'s', label:'Wachstum', v:'linear', opts:['linear','exponentiell']}, {kind:'n', label:'Nächster Wert', v:a+4*d}],
        hint:`Prüfe die Differenz zwischen benachbarten Werten (immer +${d}).`,
        sol:`Immer +${d} (linear) → ${a+3*d} + ${d} = ${a+4*d}.`};
    }
    if(si === 1){
      const loss = _pick([4,5,8,10,12,15,20,25,30]);
      const fac = _r2(1 - loss / 100);
      return {name, ask:`Pro Schritt wird ein Wert mit <b>${_de(fac)}</b> multipliziert. Wie viel Prozent gehen pro Schritt verloren?`, f:[{kind:'n', label:'Abnahme in %', v:loss}],
        hint:`${_de(fac)} entspricht ${100-loss} % Rest – wie viel fehlt zu 100 %?`,
        sol:`100 % − ${100-loss} % = ${loss} % Abnahme.`};
    }
    if(si === 2){
      const start = _pick([100,200,300,400,500,600]), fac = _pick([0.8,0.9,1.1,1.2]);
      const res = _r2(start * fac * fac);
      return {name, ask:`Bestimme <b>h(2)</b> für <b>h(x) = ${start} · ${_de(fac)}<sup>x</sup></b>.`, f:[{kind:'n', label:'h(2)', v:res}],
        hint:`Rechne ${start} · ${_de(fac)} · ${_de(fac)}.`,
        sol:`${start} · ${_de(_r2(fac*fac))} = ${_de(res)}.`};
    }
    if(si === 3){
      const a = _ri(2, 5), b = _pick([2, 3]), k = _ri(2, b === 2 ? 5 : 4);
      const tgt = a * (b ** k);
      return {name, ask:`<b>${a} · ${b}<sup>x</sup> = ${tgt}</b>. Bestimme <b>x</b>.`, f:[{kind:'n', label:'x', v:k}],
        hint:`Teile zuerst durch ${a}: ${b}<sup>x</sup> = ${b**k}.`,
        sol:`${b}<sup>x</sup> = ${b**k} = ${b}<sup>${k}</sup> → x = ${k}.`};
    }
    if(si === 4){
      const a = _pick([4,5,6,8,10,12]), q = _pick([1.5, 2, 3, 4]);
      const v1 = _r2(a * q), v2 = _r2(a * q * q);
      return {name, ask:`Ein Wert wächst exponentiell zuerst von <b>${a}</b> auf <b>${_de(v1)}</b>, dann auf <b>${_de(v2)}</b>. Bestimme den Wachstumsfaktor.`, f:[{kind:'n', label:'Faktor', v:q}],
        hint:`Teile den neuen Wert durch den vorherigen: ${_de(v1)} : ${a}.`,
        sol:`${_de(v1)} : ${a} = ${_de(q)}.`};
    }
  }

  // --- L11: Weitere Funktionsarten (0, 1, 4 dynamic; 2 & 3 use SVG bank) ---
  if(li === 10){
    if(si === 0){
      const d = _pick([-6,-5,-4,-3,-2,-1,1,2,3,4,5,6]);
      const den = d > 0 ? `x − ${d}` : `x + ${-d}`;
      return {name, ask:`Für welchen x-Wert ist <b>f(x) = 1/(${den})</b> nicht definiert?`, f:[{kind:'n', label:'Ausgeschlossenes x', v:d}],
        hint:`Setze den Nenner gleich 0: ${den} = 0.`,
        sol:`Der Nenner wird 0 bei x = ${_sgn(d)}.`};
    }
    if(si === 1){
      const x = _pick([-4,-3,-2,2,3,4]);
      return {name, ask:`<b>g(x) = x³</b>. Berechne <b>g(${_sgn(x)})</b>.`, f:[{kind:'n', label:`g(${_sgn(x)})`, v:x*x*x}],
        hint:`Multipliziere (${_sgn(x)}) dreimal mit sich selbst.`,
        sol:`(${_sgn(x)})³ = ${_sgn(x*x*x)}.`};
    }
    if(si === 4){
      const [K, x] = _pick([[6,-3],[8,-2],[10,-5],[12,-4],[12,-3],[15,-5],[18,-6],[20,-4],[16,-4]]);
      return {name, ask:`<b>f(x) = ${K}/x</b>. Berechne <b>f(${_sgn(x)})</b>.`, f:[{kind:'n', label:'Funktionswert', v:K/x}],
        hint:`Teile ${K} durch (${_sgn(x)}) – Plus durch Minus ergibt Minus.`,
        sol:`${K} : (${_sgn(x)}) = ${_sgn(K/x)}.`};
    }
  }

  // --- L12: Geometrische Grundlagen (0, 1, 2, 4 dynamic) ---
  if(li === 11){
    if(si === 0){
      const a = _ri(25, 85), b = _ri(25, Math.min(85, 155 - a)), c = 180 - a - b;
      return {name, ask:`Ein Dreieck hat die Innenwinkel <b>${a}°</b> und <b>${b}°</b>. Wie groß ist der dritte Winkel?`, f:[{kind:'n', label:'Winkel in Grad', v:c}],
        hint:`Die Innenwinkelsumme im Dreieck beträgt immer 180°.`,
        sol:`180° − ${a}° − ${b}° = ${c}°. `};
    }
    if(si === 1){
      const x = _pick([-5,-4,-3,-2,-1,1,2,3,4,5]), y = _pick([-5,-4,-3,-2,2,3,4,5]);
      const xAxis = Math.random() < 0.6;
      const nx = xAxis ? x : -x, ny = xAxis ? -y : y;
      return {name, ask:`Spiegle <b>P(${_sgn(x)} | ${_sgn(y)})</b> an der <b>${xAxis?'x-Achse':'y-Achse'}</b>.`, f:[{kind:'n', label:'Neues x', v:nx}, {kind:'n', label:'Neues y', v:ny}],
        hint:xAxis ? 'An der x-Achse bleibt x gleich und y ändert das Vorzeichen.' : 'An der y-Achse bleibt y gleich und x ändert das Vorzeichen.',
        sol:`P'(${_sgn(nx)} | ${_sgn(ny)}).`};
    }
    if(si === 2){
      const mx = _ri(-2, 6), my = _ri(-1, 6), dx = _ri(1, 4), dy = _ri(1, 4);
      const x1 = mx - dx, y1 = my - dy, x2 = mx + dx, y2 = my + dy;
      return {name, ask:`<b>A(${_sgn(x1)} | ${_sgn(y1)})</b> und <b>B(${_sgn(x2)} | ${_sgn(y2)})</b> bilden eine Strecke. Bestimme ihren Mittelpunkt.`, f:[{kind:'n', label:'x', v:mx}, {kind:'n', label:'y', v:my}],
        hint:`Mittelwert beider Koordinaten: ((x₁+x₂)/2 | (y₁+y₂)/2).`,
        sol:`M((${_sgn(x1)}+${_sgn(x2)})/2 | (${_sgn(y1)}+${_sgn(y2)})/2) = (${_sgn(mx)} | ${_sgn(my)}).`};
    }
    if(si === 4){
      const k = _ri(2, 6);
      return {name, ask:`<b>A(0 | 0)</b>, <b>B(${2*k} | 0)</b>. Auf welcher Geraden liegen alle Punkte mit gleichem Abstand zu A und B?`,
        f:[{kind:'s', label:'Gerade', v:`x = ${k}`, opts:[`x = ${k}`,`y = ${k}`,`x = ${2*k}`,`y = 0`]}],
        hint:`Die Mittelsenkrechte verläuft senkrecht genau durch die Mitte (${k} | 0).`,
        sol:`Mitte ist (${k} | 0), senkrecht zur x-Achse → Gerade x = ${k}.`};
    }
  }

  // --- L13: Einheiten, Flächen und Kreisteile ---
  if(li === 12){
    if(si === 0){
      const m2 = _pick([0.15, 0.25, 0.35, 0.4, 0.5, 0.75, 1.2, 1.5]);
      return {name, ask:`Wandle <b>${_de(m2)} m²</b> in <b>cm²</b> um.`, f:[{kind:'n', label:'cm²', v:Math.round(m2*10000)}],
        hint:`1 m = 100 cm → 1 m² = 100 · 100 = 10 000 cm².`,
        sol:`${_de(m2)} · 10 000 = ${Math.round(m2*10000)} cm².`};
    }
    if(si === 1){
      const cm3 = _pick([1500, 2000, 2500, 3200, 3500, 4500, 5000, 6500, 7500]);
      const dm3 = _r2(cm3 / 1000);
      return {name, ask:`Wandle <b>${cm3} cm³</b> in <b>dm³</b> (= Liter) um.`, f:[{kind:'n', label:'dm³', v:dm3}],
        hint:`1 dm³ = 10 · 10 · 10 = 1000 cm³ → teile durch 1000.`,
        sol:`${cm3} : 1000 = ${_de(dm3)} dm³.`};
    }
    if(si === 2){
      const g = _ri(3, 12), h = _ri(2, 10) * (g % 2 ? 2 : 1);
      const hh = Math.min(h, 14);
      const area = (g * hh) / 2;
      return {name, ask:`Die Grundseite eines Dreiecks misst <b>${g} cm</b>, die zugehörige Höhe <b>${hh} cm</b>. Berechne die Fläche.`, f:[{kind:'n', label:'cm²', v:area}],
        hint:`Dreiecksfläche: A = (g · h) / 2.`,
        sol:`A = (${g} · ${hh}) / 2 = ${_de(area)} cm².`};
    }
    if(si === 3){
      const r = _ri(2, 14);
      return {name, ask:`Der Radius eines Kreises beträgt <b>${r} cm</b>. Gib den Umfang als Vielfaches von π an: <b>U = ? · π cm</b>.`, f:[{kind:'n', label:'Faktor vor π', v:2*r}],
        hint:`Umfangsformel: U = 2 · π · r.`,
        sol:`U = 2 · ${r} · π = ${2*r} · π cm.`};
    }
    if(si === 4){
      const r = _pick([2,4,6,8,10]), half = Math.random() < 0.45;
      const aFac = half ? (r*r)/2 : (r*r)/4;
      const bFac = half ? r : r/2;
      return {name, ask:`Ein <b>${half?'Halbkreis':'Viertelkreis'}</b> hat Radius <b>${r} cm</b>. Gib Fläche und Bogenlänge als Vielfache von π an.`,
        f:[{kind:'n', label:'Fläche: Faktor vor π cm²', v:aFac}, {kind:'n', label:'Bogen: Faktor vor π cm', v:bFac}],
        hint:`Vollkreis: A = r²·π, U = 2r·π. Teile beides durch ${half?2:4}.`,
        sol:`Fläche = ${r*r}/${half?2:4}·π = ${aFac}·π cm²; Bogen = ${2*r}/${half?2:4}·π = ${bFac}·π cm.`};
    }
  }

  // --- L14: Pythagoras und Ähnlichkeit ---
  if(li === 13){
    if(si === 0){
      const [a, b, c] = _pick(_TRIPLES);
      return {name, ask:`Die Katheten sind <b>${a} cm</b> und <b>${b} cm</b> lang. Bestimme die Hypotenuse <b>c</b>.`, art:_svgRightTri(a+' cm', b+' cm', 'c = ?', false),
        f:[{kind:'n', label:'c in cm', v:c}],
        hint:`a² + b² = c² → ${a*a} + ${b*b} = ${c*c}, dann die Wurzel ziehen.`,
        sol:`c = √(${a}² + ${b}²) = √${c*c} = ${c} cm.`};
    }
    if(si === 1){
      const [a, b, c] = _pick(_TRIPLES), askA = Math.random() < 0.5;
      const given = askA ? b : a, ans = askA ? a : b;
      return {name, ask:`Hypotenuse: <b>${c} cm</b>; eine Kathete: <b>${given} cm</b>. Berechne die andere Kathete.`,
        f:[{kind:'n', label:'Kathete in cm', v:ans}],
        hint:`Für eine Kathete subtrahierst du: √(${c}² − ${given}²).`,
        sol:`√(${c*c} − ${given*given}) = √${ans*ans} = ${ans} cm.`};
    }
    if(si === 2){
      const isRight = Math.random() < 0.55;
      let [a, b, c] = _pick(_TRIPLES.slice(0, 5));
      if(!isRight) c += _pick([-1, 1, 2]);
      const sumSq = a*a + b*b;
      return {name, ask:`Seitenlängen: <b>${a}, ${b}, ${c}</b>. Ist das Dreieck rechtwinklig?`,
        f:[{kind:'n', label:'Summe der kleineren Seitenquadrate', v:sumSq}, {kind:'s', label:'Rechtwinklig?', v:isRight?'Ja':'Nein', opts:['Ja','Nein']}],
        hint:`Vergleiche ${a}² + ${b}² mit ${c}² = ${c*c}.`,
        sol:`${a}² + ${b}² = ${sumSq} ${isRight?'=':'≠'} ${c*c} → ${isRight?'Ja':'Nein'}.`};
    }
    if(si === 3){
      const a = _ri(2, 6), k = _ri(2, 4), b = _ri(2, 7);
      return {name, ask:`Eine Seite von <b>${a} cm</b> wird auf <b>${a*k} cm</b> vergrößert. Die entsprechende zweite Seite maß vorher <b>${b} cm</b>. Wie lang ist sie jetzt?`,
        f:[{kind:'n', label:'cm', v:b*k}],
        hint:`Bestimme den Streckfaktor k = ${a*k} : ${a} = ${k}.`,
        sol:`k = ${k} → ${b} · ${k} = ${b*k} cm.`};
    }
    if(si === 4){
      const a = _ri(2, 5), k = _ri(2, 4), b = _ri(2, 7);
      return {name, ask:`Zwei ähnliche Dreiecke haben entsprechende Seiten <b>${a} cm</b> und <b>${a*k} cm</b>. Im größeren Dreieck misst eine andere Seite <b>${b*k} cm</b>. Wie lang ist sie im kleineren?`,
        f:[{kind:'n', label:'cm', v:b}],
        hint:`Streckfaktor k = ${k}. Für das kleinere Dreieck teilst du durch ${k}.`,
        sol:`${b*k} : ${k} = ${b} cm.`};
    }
  }

  // --- L15: Trigonometrie ---
  if(li === 14){
    if(si === 0){
      const [a, b, c] = _pick(_TRIPLES.slice(0, 5));
      const ans = _frac(a, c);
      return {name, ask:`Gib <b>sin(α)</b> als vollständig gekürzten Bruch an.`, art:_svgRightTri(a, b, c, true),
        f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Sinus = Gegenkathete (${a}) geteilt durch Hypotenuse (${c}).`,
        sol:`sin(α) = ${a}/${c} = ${ans}.`};
    }
    if(si === 1){
      const [a, b, c] = _pick(_TRIPLES.slice(0, 5));
      const ans = _frac(b, c);
      return {name, ask:`Gib <b>cos(α)</b> als vollständig gekürzten Bruch an.`, art:_svgRightTri(a, b, c, true),
        f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Kosinus = Ankathete (${b}) geteilt durch Hypotenuse (${c}).`,
        sol:`cos(α) = ${b}/${c} = ${ans}.`};
    }
    if(si === 2){
      const ang = _pick([20,25,30,35,40,48,55,62]), hyp = _ri(8, 22);
      const res = _r2(hyp * Math.sin(ang * Math.PI / 180));
      return {name, ask:`<b>α = ${ang}°</b>, Hypotenuse = <b>${hyp} cm</b>. Bestimme die Gegenkathete auf zwei Nachkommastellen.`,
        f:[{kind:'n', label:'cm', v:res}],
        hint:`Gegenkathete = Hypotenuse · sin(α) im DEG-Modus.`,
        sol:`${hyp} · sin(${ang}°) ≈ ${_de2(res)} cm.`};
    }
    if(si === 3){
      const ang = _pick([22,28,35,40,45,52,60,65]), hyp = _ri(8, 22);
      const res = _r2(hyp * Math.cos(ang * Math.PI / 180));
      return {name, ask:`<b>α = ${ang}°</b>, Hypotenuse = <b>${hyp} cm</b>. Bestimme die Ankathete auf zwei Nachkommastellen.`,
        f:[{kind:'n', label:'cm', v:res}],
        hint:`Ankathete = Hypotenuse · cos(α) im DEG-Modus.`,
        sol:`${hyp} · cos(${ang}°) ≈ ${_de2(res)} cm.`};
    }
    if(si === 4){
      const g = _ri(2, 10), a = _ri(2, 10);
      const res = _r2(Math.atan(g / a) * 180 / Math.PI);
      return {name, ask:`Gegenkathete: <b>${g} cm</b>; Ankathete: <b>${a} cm</b>. Bestimme <b>α</b> auf zwei Nachkommastellen.`,
        f:[{kind:'n', label:'Winkel in Grad', v:res}],
        hint:`tan(α) = ${g}/${a} → nutze atan(${g}/${a}) im DEG-Rechner.`,
        sol:`α = atan(${g}/${a}) ≈ ${_de2(res)}°.`};
    }
  }

  // --- L16: Körper und Raumvorstellung (1, 2, 3, 4 dynamic) ---
  if(li === 15){
    if(si === 1){
      const a = _ri(2, 6), b = _ri(2, 6), c = _ri(2, 7);
      const V = a*b*c, O = 2*(a*b + a*c + b*c);
      return {name, ask:`Ein Quader misst <b>${a} cm × ${b} cm × ${c} cm</b>. Berechne Volumen und Oberfläche.`,
        f:[{kind:'n', label:'Volumen in cm³', v:V}, {kind:'n', label:'Oberfläche in cm²', v:O}],
        hint:`V = a·b·c · O = 2·(ab + ac + bc).`,
        sol:`V = ${a}·${b}·${c} = ${V} cm³; O = 2·(${a*b}+${a*c}+${b*c}) = ${O} cm².`};
    }
    if(si === 2){
      const r = _ri(2, 6), h = _pick([3,6,9,12]);
      const cyl = r*r*h, cone = cyl / 3;
      return {name, ask:`Zylinder und Kegel haben <b>r = ${r} cm</b> und <b>h = ${h} cm</b>. Gib beide Volumina als Vielfache von π an.`,
        f:[{kind:'n', label:'Zylinder: Faktor vor π cm³', v:cyl}, {kind:'n', label:'Kegel: Faktor vor π cm³', v:cone}],
        hint:`Zylinder = r²·h·π; Kegel ist genau ein Drittel davon.`,
        sol:`Zylinder = ${r}²·${h}·π = ${cyl}·π cm³; Kegel = ${cyl}/3·π = ${cone}·π cm³.`};
    }
    if(si === 3){
      const r = _ri(2, 8);
      return {name, ask:`Eine Kugel hat Radius <b>${r} cm</b>. Ergänze ihre Oberfläche: <b>O = ? · π cm²</b>.`,
        f:[{kind:'n', label:'Faktor vor π', v:4*r*r}],
        hint:`Oberfläche der Kugel: O = 4 · π · r².`,
        sol:`4 · ${r}² · π = ${4*r*r} · π cm².`};
    }
    if(si === 4){
      const a = _ri(2, 8), h = _pick([3,6,9,12]);
      const V = (a*a*h)/3;
      return {name, ask:`Eine quadratische Pyramide hat Grundkante <b>${a} cm</b> und senkrechte Höhe <b>${h} cm</b>. Berechne das Volumen.`,
        f:[{kind:'n', label:'cm³', v:V}],
        hint:`Spitzer Körper: V = ⅓ · a² · h.`,
        sol:`V = (${a}² · ${h}) / 3 = ${V} cm³.`};
    }
  }

  // --- L17: Daten und Diagramme (0, 1, 3 dynamic) ---
  if(li === 16){
    if(si === 0){
      const arr = Array.from({length: 6}, () => _ri(1, 14));
      const sorted = [...arr].sort((x,y)=>x-y);
      const med = (sorted[2] + sorted[3]) / 2;
      return {name, ask:`Daten: <b>${arr.join(' · ')}</b>. Bestimme den Median.`,
        f:[{kind:'n', label:'Median', v:med}],
        hint:`Sortiere die 6 Zahlen der Größe nach und bilde den Mittelwert aus der 3. und 4. Zahl.`,
        sol:`Sortiert: ${sorted.join(' · ')} → (${sorted[2]} + ${sorted[3]}) / 2 = ${_de(med)}.`};
    }
    if(si === 1){
      const m = _ri(4, 12), d1 = _ri(1, 3), d2 = _ri(1, 4);
      const arr = [m - d1, m + d1, m - d2, m + d2];
      // shuffle slightly
      arr.sort(() => Math.random() - 0.5);
      return {name, ask:`Bestimme das arithmetische Mittel (Durchschnitt) von <b>${arr.join(', ')}</b>.`,
        f:[{kind:'n', label:'Mittelwert', v:m}],
        hint:`Addiere alle 4 Werte (${4*m}) und teile durch 4.`,
        sol:`(${arr.join(' + ')}) / 4 = ${4*m} / 4 = ${m}.`};
    }
    if(si === 3){
      const n = _pick([8, 10]), tgt = _ri(1, 3), cnt = _ri(2, n - 2);
      const arr = Array(cnt).fill(tgt);
      while(arr.length < n){ const x = _ri(0, 4); if(x !== tgt) arr.push(x); }
      arr.sort(() => Math.random() - 0.5);
      const pct = _r2((cnt / n) * 100);
      return {name, ask:`Werte: <b>${arr.join(', ')}</b>. Bestimme absolute und relative Häufigkeit von <b>${tgt}</b>.`,
        f:[{kind:'n', label:'Absolute Häufigkeit', v:cnt}, {kind:'n', label:'Relative Häufigkeit in %', v:pct}],
        hint:`Zähle, wie oft ${tgt} vorkommt, und teile durch alle ${n} Werte (× 100 %).`,
        sol:`${tgt} kommt ${cnt}-mal bei ${n} Werten vor → ${cnt}/${n} = ${_de(pct)} %.`};
    }
  }

  // --- L18: Wahrscheinlichkeit (5/5 dynamic!) ---
  if(li === 17){
    if(si === 0){
      const opts = [
        ['Augenzahl > 2', 4], ['Augenzahl > 3', 3], ['Augenzahl > 4', 2],
        ['Augenzahl < 3', 2], ['Augenzahl < 5', 4], ['gerade Augenzahl', 3],
        ['Augenzahl durch 3 teilbar', 2]
      ];
      const [txt, fav] = _pick(opts), ans = _frac(fav, 6);
      return {name, ask:`Ein fairer Würfel wird einmal geworfen. Wie groß ist <b>P(${txt})</b>?`,
        f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Zähle die günstigen Augenzahlen von 1 bis 6 und teile durch 6 (vollständig kürzen).`,
        sol:`${fav} von 6 Ergebnissen günstig → ${fav}/6 = ${ans}.`};
    }
    if(si === 1){
      const q = _pick([5,6,8,10,12]), p = _ri(1, q - 1), ans = _frac(q - p, q);
      return {name, ask:`Für ein Ereignis E gilt <b>P(E) = ${p}/${q}</b>. Bestimme <b>P(nicht E)</b>.`,
        f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Gegenereignis: P(nicht E) = 1 − P(E) = ${q-p}/${q}.`,
        sol:`1 − ${p}/${q} = ${q-p}/${q} = ${ans}.`};
    }
    if(si === 2){
      const n = _pick([3, 4, 5]), mode = Math.random() < 0.5;
      if(mode){
        const ans = _frac(n, n * n);
        return {name, ask:`Ziehe zweimal mit Zurücklegen aus <b>1 bis ${n}</b>. Wie groß ist <b>P(beide Zahlen gleich)</b>?`,
          f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
          hint:`Es gibt ${n*n} mögliche Paare; davon haben ${n} Paare zwei gleiche Zahlen.`,
          sol:`${n}/${n*n} = ${ans}.`};
      }
      const ans = _frac(2, n * n);
      return {name, ask:`Ziehe zweimal mit Zurücklegen aus <b>1 bis ${n}</b>. Wie groß ist <b>P(Summe = 3)</b>?`,
        f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Günstige geordnete Paare für Summe 3 sind (1, 2) und (2, 1) bei ${n*n} Paaren gesamt.`,
        sol:`2 von ${n*n} Paaren → 2/${n*n} = ${ans}.`};
    }
    if(si === 3){
      const tot = _pick([20, 40, 50]);
      const ab = _ri(2, Math.floor(tot / 4)), anb = _ri(3, Math.floor(tot / 3));
      const aTot = ab + anb;
      const nab = _ri(2, Math.floor((tot - aTot) / 2)), nanb = tot - aTot - nab;
      const pAB = _frac(ab, tot);
      return {name, ask:`Wie viele Ergebnisse gehören zu <b>A</b>? Wie groß ist <b>P(A und B)</b>?`, art:_svgFourField(ab, anb, nab, nanb),
        f:[{kind:'n', label:'Anzahl in A', v:aTot}, {kind:'f', label:'Vollständig gekürzter Bruch', v:pAB}],
        hint:`Addiere die Zeile A (${ab} + ${anb}). Für P(A und B) teilst du ${ab} durch die Gesamtzahl ${tot}.`,
        sol:`Anzahl in A = ${ab} + ${anb} = ${aTot}; P(A und B) = ${ab}/${tot} = ${pAB}.`};
    }
    if(si === 4){
      const r = _ri(2, 5), b = _ri(2, 5), tot = r + b, ans = _frac(r*r, tot*tot);
      return {name, ask:`Eine Urne enthält <b>${r} rote</b> und <b>${b} blaue</b> Kugeln. Zweimal wird <b>mit Zurücklegen</b> gezogen. Wie groß ist <b>P(zweimal rot)</b>?`,
        f:[{kind:'f', label:'Vollständig gekürzter Bruch', v:ans}],
        hint:`Pfadregel: (${r}/${tot}) · (${r}/${tot}) und vollständig kürzen.`,
        sol:`(${r}/${tot}) · (${r}/${tot}) = ${r*r}/${tot*tot} = ${ans}.`};
    }
  }

  // --- L19: Potenzen, Wurzelterme und Logarithmen ---
  if(li === 18){
    if(si === 0){
      const [base, num, den, val] = _pick([[8,2,3,4],[27,2,3,9],[16,3,4,8],[9,3,2,27],[25,3,2,125],[32,2,5,4],[64,2,3,16],[81,3,4,27]]);
      return {name, ask:`Berechne <b>${base}<sup>${num}/${den}</sup></b>.`, f:[{kind:'n', label:'Wert', v:val}],
        hint:`Nenner ${den} = ${den}. Wurzel ziehen, Zähler ${num} = hoch ${num} nehmen.`,
        sol:`(${den}√${base})<sup>${num}</sup> = ${val}.`};
    }
    if(si === 1){
      const c = _ri(2, 7), r = _pick([2, 3, 5]);
      return {name, ask:`Ergänze <b>√${c*c*r} = c · √${r}</b>.`, f:[{kind:'n', label:'c', v:c}],
        hint:`Zerlege ${c*c*r} = ${c*c} · ${r} und ziehe die Wurzel aus ${c*c}.`,
        sol:`√(${c*c} · ${r}) = ${c} · √${r} → c = ${c}.`};
    }
    if(si === 2){
      const b = _pick([2, 3, 4, 5]), y = _pick([7, 10, 12, 15, 20, 30, 50]);
      const res = _r2(Math.log(y) / Math.log(b));
      return {name, ask:`Löse <b>${b}<sup>x</sup> = ${y}</b> auf zwei Nachkommastellen.`, f:[{kind:'n', label:'x', v:res}],
        hint:`Nutze im Rechner ln(${y}) / ln(${b}).`,
        sol:`x = ln(${y}) / ln(${b}) ≈ ${_de2(res)}.`};
    }
    if(si === 3){
      const k = _ri(2, 13);
      return {name, ask:`<b>√x = ${k}</b>. Bestimme <b>x</b>.`, f:[{kind:'n', label:'x', v:k*k}],
        hint:`Quadriere beide Seiten der Gleichung.`,
        sol:`x = ${k}² = ${k*k}.`};
    }
    if(si === 4){
      const [b, k] = _pick([[2,2],[2,3],[2,4],[2,5],[3,2],[3,3],[3,4],[4,2],[4,3],[5,2],[5,3],[10,3]]);
      return {name, ask:`Berechne <b>log<sub>${b}</sub>(${b**k})</b>.`, f:[{kind:'n', label:'Exponent', v:k}],
        hint:`Frage dich: ${b} hoch wie viel ergibt ${b**k}?`,
        sol:`${b}<sup>${k}</sup> = ${b**k}, also log<sub>${b}</sub>(${b**k}) = ${k}.`};
    }
  }

  // --- L20: Höhen-, Katheten-, Sinus- und Kosinussatz ---
  if(li === 19){
    if(si === 0){
      const [p, q, h] = _pick([[4,4,4],[2,8,4],[3,12,6],[4,9,6],[2,18,6],[4,16,8],[5,20,10],[9,16,12]]);
      return {name, ask:`<b>p = ${p} cm, q = ${q} cm</b>. Berechne die Höhe <b>h</b> auf die Hypotenuse.`, f:[{kind:'n', label:'cm', v:h}],
        hint:`Höhensatz: h² = p · q = ${p*q}.`,
        sol:`h = √(${p} · ${q}) = √${p*q} = ${h} cm.`};
    }
    if(si === 1){
      const [c, p, a] = _pick([[12,3,6],[16,4,8],[18,2,6],[20,5,10],[25,4,10],[25,9,15],[27,3,9]]);
      return {name, ask:`<b>c = ${c} cm</b>; die Projektion der Kathete a auf c ist <b>p = ${p} cm</b>. Berechne <b>a</b>.`, f:[{kind:'n', label:'cm', v:a}],
        hint:`Kathetensatz: a² = c · p = ${c*p}.`,
        sol:`a = √(${c} · ${p}) = √${c*p} = ${a} cm.`};
    }
    if(si === 2){
      const a = _ri(3, 12), al = _pick([30,40,45,50]);
      const be = _pick([45,55,60,70].filter(x => x !== al));
      const b = _r2(a * Math.sin(be * Math.PI / 180) / Math.sin(al * Math.PI / 180));
      return {name, ask:`<b>a = ${a} cm, α = ${al}°, β = ${be}°</b>. Berechne die gegenüber β liegende Seite <b>b</b> auf zwei Nachkommastellen.`,
        f:[{kind:'n', label:'cm', v:b}],
        hint:`Sinussatz: b = a · sin(β) / sin(α) im DEG-Modus.`,
        sol:`b = ${a} · sin(${be}°) / sin(${al}°) ≈ ${_de2(b)} cm.`};
    }
    if(si === 3){
      const a = _ri(3, 9), b = _ri(3, 10), ga = _pick([45, 60, 75, 110, 120]);
      const c = _r2(Math.sqrt(a*a + b*b - 2*a*b*Math.cos(ga * Math.PI / 180)));
      return {name, ask:`Zwei Seiten sind <b>${a} cm</b> und <b>${b} cm</b> lang; sie schließen <b>${ga}°</b> ein. Wie lang ist die dritte Seite (2 Nachkommastellen)?`,
        f:[{kind:'n', label:'cm', v:c}],
        hint:`Kosinussatz: c = √(a² + b² − 2ab · cos(${ga}°)).`,
        sol:`c = √(${a}² + ${b}² − 2·${a}·${b}·cos(${ga}°)) ≈ ${_de2(c)} cm.`};
    }
    if(si === 4){
      const [p, q, h] = _pick([[4,4,4],[2,8,4],[3,12,6],[4,9,6],[4,16,8],[5,20,10]]);
      return {name, ask:`Die Höhe <b>h = ${h} cm</b> zerlegt die Hypotenuse in <b>p = ${p} cm</b> und <b>q</b>. Bestimme <b>q</b>.`, f:[{kind:'n', label:'cm', v:q}],
        hint:`Aus h² = p · q folgt q = h² / p.`,
        sol:`q = ${h}² / ${p} = ${h*h} / ${p} = ${q} cm.`};
    }
  }

  // --- L21: Erwartungswert ---
  if(li === 20){
    if(si === 0){
      const q = _pick([4, 5, 8, 10]), k = _ri(2, 6);
      return {name, ask:`X nimmt mit Wahrscheinlichkeit <b>${q-1}/${q}</b> den Wert 0 und sonst den Wert <b>${k*q}</b> an. Bestimme <b>E(X)</b>.`,
        f:[{kind:'n', label:'E(X)', v:k}],
        hint:`E(X) = (${q-1}/${q})·0 + (1/${q})·${k*q}.`,
        sol:`(1/${q}) · ${k*q} = ${k}.`};
    }
    if(si === 1){
      const loss = _pick([2,4,6]), win = _pick([6,8,10,12]);
      const exp = (win - loss) / 2;
      return {name, ask:`Nettoergebnis: Mit Wahrscheinlichkeit <b>1/2</b> verlierst du <b>${loss} €</b>, sonst gewinnst du <b>${win} €</b>. Bestimme den Erwartungswert.`,
        f:[{kind:'n', label:'Euro', v:exp}],
        hint:`Verlust zählt negativ: (1/2)·(−${loss}) + (1/2)·${win}.`,
        sol:`−${loss/2} + ${win/2} = ${exp} €.`};
    }
    if(si === 2){
      const q = _pick([4, 5, 6, 8, 10]), k = _ri(2, 6);
      return {name, ask:`Eine Auszahlung beträgt mit Wahrscheinlichkeit <b>1/${q}</b> genau <b>${k*q} €</b>, sonst 0 €. Bestimme den fairen Einsatz.`,
        f:[{kind:'n', label:'Euro', v:k}],
        hint:`Fairer Einsatz = Erwartungswert der Auszahlung.`,
        sol:`(1/${q}) · ${k*q} € = ${k} €.`};
    }
    if(si === 3){
      const v1 = _pick([4, 8, 12]), v2 = _pick([4, 8, 12, 16]);
      const exp = (v1 + v2) / 4;
      return {name, ask:`Y nimmt die Werte <b>0, ${v1} und ${v2}</b> mit Wahrscheinlichkeiten <b>1/2, 1/4 und 1/4</b> an. Bestimme <b>E(Y)</b>.`,
        f:[{kind:'n', label:'E(Y)', v:exp}],
        hint:`Multipliziere jeden Wert mit seiner Wahrscheinlichkeit und addiere.`,
        sol:`0·1/2 + ${v1}·1/4 + ${v2}·1/4 = ${v1/4} + ${v2/4} = ${exp}.`};
    }
    if(si === 4){
      const e = _pick([0.2, 0.25, 0.4, 0.5, 0.8, 1.2]), rounds = _pick([20, 40, 50, 100]);
      const tot = _r2(e * rounds);
      return {name, ask:`Der erwartete Nettogewinn pro Runde beträgt <b>${_de(e)} €</b>. Wie hoch ist der erwartete Gesamtgewinn nach <b>${rounds} Runden</b>?`,
        f:[{kind:'n', label:'Euro', v:tot}],
        hint:`Multipliziere den Erwartungswert pro Runde mit der Rundenzahl.`,
        sol:`${_de(e)} € · ${rounds} = ${_de(tot)} €.`};
    }
  }

  return null;
}

function pickFreshTask(li, si, forcedTier=0){
  const tier = forcedTier || Math.min(3, ((st.levels[li]?.stars?.[si]) || 0) + 1);
  const tierLabel = ['', 'Stufe 1 · Einstieg', 'Stufe 2 · MBA-Standard', 'Stufe 3 · Festigen'][tier];
  const key = li + '_' + si;
  const recent = _recentAsks[key] || [];
  const lastFp = recent[recent.length - 1] || '';
  const fp = item => item.ask + '|' + (item.art || '');
  let q = null, nonRepeat = null;
  for(let tries = 0; tries < 14; tries++){
    const cand = generateDynamicTask(li, si, tier);
    if(!cand) break;
    const wrapped = {...cand, dynamic: true, tier, tierLabel: cand.transfer ? 'Stufe 3 · Transfer' : tierLabel};
    const f = fp(wrapped);
    if(!recent.includes(f)){ q = wrapped; break; }
    if(f !== lastFp && !nonRepeat) nonRepeat = wrapped;
    q = wrapped;
  }
  if(q && fp(q) === lastFp && nonRepeat) q = nonRepeat;
  if(!q){
    // Fallback for custom-illustrated SVG tasks: pick a random non-repeating bank variant
    const list = BANK[li].tasks[si];
    let idxs = list.map((_, ix) => ix).filter(ix => !recent.includes(fp(list[ix])));
    if(!idxs.length) idxs = list.map((_, ix) => ix).filter(ix => fp(list[ix]) !== lastFp);
    const chosen = idxs.length ? _pick(idxs) : Math.floor(Math.random() * list.length);
    st.levels[li].ver[si] = chosen;
    q = {...list[chosen], dynamic: false, tier, tierLabel};
  }
  recent.push(fp(q));
  if(recent.length > (q.dynamic ? 5 : 3)) recent.shift();
  _recentAsks[key] = recent;
  return q;
}

  return {
    pickFreshTask(li, si, forcedTier) {
      BANK = getBank();
      st = getState();
      return pickFreshTask(li, si, forcedTier);
    },
    hasDynamicGen(li, si) { return Number.isInteger(li) && Number.isInteger(si) && li>=0 && li<21 && si>=0 && si<5 && !bankOnly.has(li+','+si); }
  };
}
