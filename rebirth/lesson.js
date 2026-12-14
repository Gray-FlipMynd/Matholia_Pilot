const phases = [
  'Milas Naschgarten',
  'Gleich große Teile',
  'Brüche lesen',
  'Bruchteile berechnen',
  'Selbst üben',
  'Die Ernte',
  'Kita-Frühstück',
  'Kompetenzcheck',
]
const stages = [
  '',
  'Dein Beet ist bereit',
  'Vier gleich große Felder',
  '15 Setzlinge im Beet',
  'Die Blätter wachsen',
  'Die ersten Blüten',
  '36 reife Erdbeeren',
  'Die Ernte ist im Korb',
  'Der Tisch ist gedeckt',
]
const tasks = []
let phase = 1
function task(title, text, fields, solution, hints = [], extra = {}) {
  tasks.push({ phase, title, text, fields, solution, hints, ...extra })
}
function mark(n, a, title, text, growth) {
  task(
    title,
    text,
    [{ tiles: n }],
    [a],
    [
      'Zähle zuerst alle gleich großen Teile.',
      'Die obere Zahl gibt an, wie viele du markierst.',
      'Markiere ' + a + ' von ' + n + ' Teilen.',
    ],
    { growth },
  )
}
function calc(g, a, b, rest = false, extra = {}) {
  const q = g / b,
    p = q * a
  return {
    phase: 4,
    title: rest ? 'Was bleibt übrig?' : 'Bestimme den Anteil',
    text: rest
      ? 'Von ' +
        g +
        ' Pflanzen setzt du ' +
        a +
        '/' +
        b +
        ' ins Beet. Wie viele bleiben übrig?'
      : '<div class="sum">' + frac(a, b) + ' von ' + g + '</div>',
    fields: [rest ? 'Übrig' : 'Ergebnis'],
    solution: [rest ? g - p : p],
    hints: [
      'In wie viele gleich große Gruppen teilst du ' + g + '?',
      g +
        ' ÷ ' +
        b +
        ' = ' +
        q +
        '. Nimm ' +
        a +
        ' solche Gruppen.' +
        (rest ? ' Ziehe den Anteil vom Ganzen ab.' : ''),
      q +
        ' × ' +
        a +
        ' = ' +
        p +
        (rest ? '. Übrig bleiben ' + g + ' − ' + p + ' = ' + (g - p) : ''),
    ],
    g,
    a,
    b,
    rest,
    ...extra,
  }
}
function frac(a, b) {
  return (
    '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'
  )
}
mark(
  2,
  1,
  'Die Hälfte für Erdbeeren',
  'Tippe auf eine der beiden gleich großen Flächen. So markierst du eine Hälfte des Beets.',
)
mark(
  4,
  1,
  'Ein Viertel',
  'Jetzt teilen wir das gleiche Beet in vier gleiche Teile. Markiere ein Viertel.',
)
mark(
  4,
  3,
  'Platz für die Nachbargruppe',
  'Markiere drei Viertel für unsere Erdbeeren. Das freie Viertel reservieren wir für die Nachbargruppe.',
  2,
)
task(
  'Ist das wirklich ein Viertel?',
  'Welches Beet zeigt genau ein Viertel in Grün?',
  [
    {
      choices: [
        [2, 1, 1, 1],
        [1, 1, 1, 1],
        [1, 1, 1],
      ].map(
        (row) =>
          '<span class="strip">' +
          row.map((w) => '<i style="flex:' + w + '"></i>').join('') +
          '</span>',
      ),
    },
  ],
  [1],
  [
    'Sind alle Stücke gleich groß?',
    'Suche vier gleiche Teile.',
    'Im zweiten Beet ist eins von vier gleichen Feldern grün.',
  ],
)
phase = 2
task(
  'Was bedeutet ¾?',
  'Verändere beide Zahlen. Der Nenner unten teilt das Beet in gleiche Teile. Der Zähler oben markiert, wie viele wir nutzen. Stelle drei Viertel ein.',
  [
    { range: 8, name: 'Zähler', start: 1 },
    { range: 8, name: 'Nenner', start: 2 },
  ],
  [3, 4],
  [
    'Wie viele Teile brauchst du insgesamt?',
    'Unten stehen vier Teile.',
    'Zähler 3, Nenner 4.',
  ],
  { lab: true },
)
task(
  'Die Sprache der Brüche',
  'Ordne jedem Bestandteil von ' +
    frac(3, 4) +
    ' den richtigen Namen zu. Der Strich bedeutet „geteilt durch“.',
  ['Oben · 3', 'Mitte · —', 'Unten · 4'].map((name) => ({
    name,
    select: ['Nenner', 'Bruchstrich', 'Zähler'],
  })),
  [2, 1, 0],
  [
    'Welche Zahl zählt die markierten Teile?',
    'Der Nenner steht unten.',
    'Von oben nach unten liest du Zähler, Bruchstrich, Nenner.',
  ],
)
for (const [a, b] of [
  [2, 5],
  [3, 8],
  [5, 6],
])
  task(
    'Vom Bild zum Bruch',
    'Welcher Bruch ist grün? Gib ihn passend zur Einteilung an.',
    ['Zähler', 'Nenner'],
    [a, b],
    [
      'Zähle die grünen Teile.',
      'Wie viele Teile sind es insgesamt?',
      a + ' von ' + b + ' Teilen sind grün.',
    ],
    { picture: [a, b] },
  )
task(
  'Vom Bruch zum Bild',
  'Welche Gruppe zeigt ⅔ grüne Punkte?',
  [
    {
      choices: [2,3,4].map(n => '<span class="beads">'+
        '<i class="green"></i>'.repeat(n)+'<i></i>'.repeat(6-n)+'</span>'),
    },
  ],
  [2],
  [
    'Teile sechs Punkte in drei Gruppen.',
    'Eine Gruppe enthält zwei Punkte.',
    'Zwei Gruppen sind vier grüne Punkte.',
  ],
)
phase = 3
task(
  '20 Töpfe, vier Schalen',
  'Wir behalten ¾ der Pflanzen. Verteile zuerst alle 20 Töpfe gleichmäßig. Tippe auf die Schalen. Mit dem sechsten Tipp leerst du eine Schale wieder.',
  [{ pots: true }],
  [20],
  [
    'Vier Schalen bilden das Ganze.',
    '20 ÷ 4 = 5.',
    'Fülle jede Schale mit fünf Töpfen.',
  ],
)
task(
  'Drei Schalen für uns',
  'Eine Schale enthält fünf Pflanzen. Wähle ¾ aller Schalen für unser Beet aus.',
  [{ tiles: 4, potsImage: true }],
  [3],
  [
    'Eine Schale ist ¼.',
    'Der Zähler gibt die Anzahl der Schalen an.',
    'Wähle drei Schalen aus.',
  ],
)
task(
  'Wie viele Pflanzen sind das?',
  'Berechne ¾ von 20. Die übrigen Töpfe bekommt die Nachbargruppe.',
  ['20 ÷ 4', 'Dein Ergebnis × 3'],
  [5, 15],
  [
    'Berechne zuerst eine Gruppe.',
    'Eine Schale enthält fünf Pflanzen.',
    '20 ÷ 4 = 5 und 5 × 3 = 15.',
  ],
  { groups: true, growth: 3 },
)
task(
  'Jetzt mit zwei Fünfteln',
  'Bestimme ⅖ von 30. Teile zuerst durch den Nenner und multipliziere dann mit dem Zähler.',
  ['30 teilen durch', 'Eine Gruppe', 'Zwei Gruppen'],
  [5, 6, 12],
  [
    'Lies den Nenner ab.',
    '30 ÷ 5 = 6.',
    '5 Gruppen mit je 6 ergeben 30. Zwei Gruppen enthalten 12.',
  ],
)
phase = 4
for (const [g, a, b, growth] of [
  [18, 1, 2],
  [24, 1, 3],
  [36, 1, 4],
  [40, 1, 5, 4],
  [27, 2, 3],
  [32, 3, 4],
  [45, 3, 5],
  [48, 5, 8, 5],
  [42, 5, 7],
])
  tasks.push(calc(g, a, b, b === 7, { growth }))
task(
  'Finde den Denkfehler',
  '„¾ von 24 sind 24 ÷ 3 × 4 = 32.“ Was stimmt hier nicht? Korrigiere auch das Ergebnis.',
  [
    {
      choices: [
        'Zähler und Nenner vertauscht',
        'Nur das Ergebnis ist falsch',
        'Die Rechnung stimmt',
      ],
    },
    '¾ von 24',
  ],
  [0, 18],
  [
    'Kann ¾ von 24 größer als 24 sein?',
    'Teile durch die untere Zahl.',
    'Zähler und Nenner sind vertauscht. 24 ÷ 4 × 3 = 18.',
  ],
  { growth: 6 },
)
phase = 5
task(
  'Zwei Körbe für die Ernte',
  'Ernte 36 Erdbeeren. Lege ⅔ für das Frühstück zurück. Den Rest bekommt die Nachbargruppe.',
  [{ tiles: 3, berries: true }],
  [2],
  [
    'Ein Korbabschnitt enthält ein Drittel.',
    'Jeder Abschnitt enthält zwölf Beeren.',
    'Wähle zwei Abschnitte mit je zwölf Beeren.',
  ],
  { growth: 7 },
)
task(
  'Fruchtschorle mischen',
  'Wir brauchen 2 000 ml Schorle. Ein Viertel soll Saft sein, der Rest Wasser. Stelle die Messbecher ein.',
  ['Saft', 'Wasser'].map((name) => ({ name, range: 2000, start: 0, step: 50 })),
  [500, 1500],
  [
    'Berechne zuerst ein Viertel der Gesamtmenge.',
    '2 000 ÷ 4 = 500 ml Saft.',
    'Mische 500 ml Saft mit 1 500 ml Wasser.',
  ],
  { mix: true },
)
tasks.push(
  calc(28, 3, 7, true, {
    phase,
    title: 'Unterwegs mit der Kita',
    text: 'Von 28 Kindern machen 3/7 einen Ausflug. Wie viele Kinder bleiben in der Kita?',
  }),
)
phase = 6
task(
  'Frühstück für 24 Kinder',
  'Drei Viertel möchten Erdbeerjoghurt, die anderen Obstsalat. Stelle ⅗ von 40 Bechern und ⅔ von 36 Servietten bereit.',
  ['Erdbeerjoghurt', 'Obstsalat', 'Becher', 'Servietten'],
  [18, 6, 24, 24],
  [
    'Jedes Kind bekommt genau eine Portion.',
    '24 ÷ 4 = 6. Rechne bei Bechern und Servietten jeweils mit dem eigenen Vorrat.',
    '18 Joghurts und 6 Obstsalate. 40 ÷ 5 × 3 = 24 Becher und 36 ÷ 3 × 2 = 24 Servietten.',
  ],
  { growth: 8 },
)
phase = 7
const checkpoint = tasks.length
task(
  'Fachbegriffe',
  'Wie lautet der Nenner von ⅝?',
  ['Nenner'],
  [8],
  ['Der Nenner steht unten.', 'Lies die untere Zahl ab.', 'Der Nenner ist 8.'],
)
mark(5, 3, 'Flächen', 'Markiere ⅗ der Fläche.')
tasks.push(
  calc(35, 4, 7, false, { phase }),
  calc(64, 5, 8, false, { phase }),
  calc(30, 2, 5, true, {
    phase,
    title: 'Im Gruppenraum',
    text: 'Von 30 Kindern spielen ⅖ draußen. Wie viele bleiben drinnen?',
  }),
)
// Use the same art as the location, without shipping another image bundle.
// Explicit atlas bounds keep neighbouring silhouettes out of each icon.
const inventory = new Image()
inventory.src = 'inventory.webp'
const art = {}
function decorate(){
  const stamps = {
    berry:[32,14,270,296], pot:[347,11,245,299], plant:[630,10,306,299],
    basket:[940,50,308,249], check:[19,344,292,264], hint:[360,327,220,292],
    book:[620,342,318,269], arrow:[948,354,300,238], clasp:[23,624,272,306],
    flower:[314,641,309,284],green:[657,658,249,250],pearl:[969,650,249,256],
    pitcher:[635,941,300,305],star:[944,943,300,301]
  }
  function stamp(name,source,x,y,w,h,limit=160) {
    const canvas=document.createElement('canvas'), scale=Math.min(1,limit/Math.max(w,h))
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
    const c=canvas.getContext('2d')
    c.imageSmoothingQuality='high'
    c.drawImage(source,x,y,w,h,0,0,canvas.width,canvas.height)
    art[name]=canvas.toDataURL()
    panel.style.setProperty('--'+name,'url('+art[name]+')')
  }
  for(const [name,bounds] of Object.entries(stamps))stamp(name,inventory,...bounds)
  stamp('rim',beds,49,207,420,46,420)
  stamp('wood',beds,75,218,375,29,375)
  stamp('tray',beds,20,19,510,232,510)
}

// The illuminated glass rim and handle come from the atlas. Draw the inner
// chamber in volume coordinates so the illustration never gives away a ratio.
function pour(canvas,amount,hue,capacity,dilution=0){
  canvas.width=300;canvas.height=292
  const c=canvas.getContext('2d')
  c.drawImage(inventory,13,952,300,292,0,0,300,292)
  const bottom=256, top=bottom-192*amount/capacity
  c.save()
  const chamber=new Path2D('M47 54 Q133 70 214 54 L204 255 Q136 277 59 255 Z')
  c.clip(chamber)
  function gradient(colors){
    const g=c.createLinearGradient(51,0,210,0)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  c.fillStyle=gradient(['#84969d','#e2f5f2','#fffbea','#e9eddf','#b7d2d3','#8d9199'])
  c.fillRect(0,0,300,292)
  if(amount){
    c.fillStyle=gradient([32,54,46,61,44,32].map(l=>'hsl('+hue+' 76% '+(l+(94-l)*dilution)+'%)'))
    c.fillRect(0,top,300,292)
    c.fillStyle='hsl('+hue+' 95% 77%)'
    c.beginPath();c.ellipse(131,top,79,8,0,0,Math.PI*2);c.fill()
    c.fillStyle='#fffb'
    for(let i=0;i<14;i++)c.fillRect(72+i*9,top+Math.sin(i*28)*4,4,3)
  }
  c.fillStyle='#ffffffa3'
  c.fillRect(69,45,7,210);c.fillRect(81,66,3,155);c.fillRect(187,79,5,142)
  for(let i=0;i<=8;i++){
    const y=62+i*24
    c.fillStyle='#593523';c.fillRect(126,y,i%2?18:32,5)
    c.fillStyle='#ffc972';c.fillRect(127,y+1,i%2?15:29,2)
  }
  c.restore()
}
function drawScene(canvas, tag) {
  const phase = current()?.phase ?? 0
  const views = [
    [96,85,675,140], [0,227,390,82], [325,76,440,92],
    [968,134,365,76], [4,320,343,72], [1220,390,365,76],
    [94,701,361,75], [160,136,592,123]
  ]
  const [x,y,w,h] = views[tag.startsWith('Mila') ? 0 : phase]
  canvas.width = 720
  canvas.height = 150
  const c = canvas.getContext('2d')
  c.scale(1.5,1.5)
  c.drawImage(bg,x,y,w,h,0,0,480,100)
  const dusk = c.createLinearGradient(0,49,0,100)
  dusk.addColorStop(0,'#1b281d00')
  dusk.addColorStop(1,'#1b2418a8')
  c.fillStyle=dusk
  c.fillRect(0,0,480,100)
}
function token(label) {
  const sprite = {Sterne:'star',Beeren:'berry',Blüten:'flower',Tipp:'hint',Lernheft:'book',Prüfen:'check',Weiter:'arrow',
    Abgeben:'check','Garten ansehen':'plant','Zum Garten':'plant','Check starten':'star',
    'Fehler nacharbeiten':'book','Noch einmal selbst':'arrow','Zurück':'clasp'}[label]
  if(!sprite)return
  const icon=new Image()
  icon.className='token'
  icon.alt=''
  icon.src=art[sprite]
  return icon
}
function show(tag, title, html, actions = []) {
  panel.onclick=null
  panel.classList.remove('placement','visit','beside')
  keys.clear()
  goal = null
  path = []
  walking = false
  box.innerHTML =
    '<canvas class="scene" aria-hidden="true"></canvas><small>' +
    tag.replace(/(\d+ von \d+)$/, '<span style="white-space:nowrap">$1</span>') +
    '</small><h2>' +
    title +
    '</h2>' +
    html +
    '<div role="status" id="feedback"></div><div class="actions"></div>'
  if (!panel.style.getPropertyValue('--berry')) decorate()
  drawScene(box.firstChild,tag)
  for (let [label, fn, style] of actions) {
    let b = document.createElement('button')
    b.className = style || 'go'
    b.textContent = label
    const icon=token(label)
    if(icon)b.prepend(icon)
    b.onclick = fn
    box.lastChild.append(b)
  }
  if (!panel.open) panel.showModal()
  const mila=box.querySelector('img.portrait')
  if(mila)animatePortrait(mila)
  box.scrollTop = 0
}
function done() {
  panel.close()
  save()
}
function group(n, count, active) {
  let html = '<div class="groups">'
  for (let i = 0; i < n; i++)
    html +=
      '<div class="group ' +
      (i < active ? 'active' : '') +
      '">' +
      '<i></i>'.repeat(count) +
      '</div>'
  return html + '</div>'
}
function success(label, detail) {
  return (
    '<div class="success" role="status"><div><strong>' +
    label +
    '</strong>' +
    detail +
    '</div></div>'
  )
}
function visit(i) {
  if (i === 3 && chapter()>1)return lesson()
  if(i===5 && (s.dispenser||gathering())){
    if(chapter()===6&&celebrating())return gardenParty()
    if(chapter()>=5)return lesson()
    if(!s.original)return changeChapter(s.served||s.tables?6:5)
  }
  if (i === 5 && s.growth === 8) return album()
  if (i < 2) return lesson()
  let [name, text] = [
    [
      'Kita Lindenhain',
      'Die Gummistiefel trocknen auf der Veranda. Mila ist draußen am Erdbeerbeet.',
    ],
    [
      'Im Gewächshaus',
      'Hier haben wir die Jungpflanzen vorgezogen. Die Schalen helfen uns beim Aufteilen.',
    ],
    [
      'Unter der Linde',
      'Auf der runden Bank ist noch ein Platz im Schatten frei.',
    ],
    [
      'Frühstücksplatz',
      'Von hier kannst du die Erdbeeren sehen. Bald kommt die Nachbargruppe zum Frühstück.',
    ],
    ['Am Bach', 'Unter der Brücke blitzt ein kleiner Fisch auf.'],
  ][i - 2]
  show('Lindenhain', name, '<p>' + text + '</p>', [
    ['Zurück', done, 'quiet'],
    [
      'Zu Mila',
      () => {
        done()
        go(0)
      },
    ],
  ])
}
function init() {
  $('close').onclick = done
  panel.onclose = save
  $('quest').onclick = () => {
    if (!ready) return
    if (canContinue()) return changeChapter(following())
    if (s.draft.ok && !s.draft.more && current()?.nursery!==1 && !current()?.irrigate && !current()?.hang && !current()?.station && !current()?.serve) return next()
    if (s.step || chapter()>1) lesson()
    else go(0)
  }
  $('map').onclick = () => {
    if (!ready) return
    show(
      'Lindenhain',
      'Wohin möchtest du?',
      '<p>Tippe auf einen Ort oder laufe mit WASD oder den Pfeiltasten. Mit E untersuchst du den nächsten Ort.</p>',
      [...(s.original?[['Wiederholung beenden',finishRepeat]]:[]),['Lernweg',chapters],...zones.map(([n], i) => [
        n,
        () => {
          done()
          go(i)
        },
        'quiet',
      ])],
    )
  }
  $('options').onclick = () => {
    show(
      'Project Bloom',
      'Einstellungen',
      '<div style="display:flex;align-items:center;gap:6px"><span id="motionPreview"></span>'+
      '<div style="flex:1;min-width:0"><label for="actorMotion" style="display:block;margin:0">Figurenanimationen</label>'+
      '<select id="actorMotion" style="width:100%;font-size:16px"><option value="auto">Automatisch</option><option value="on">Immer an</option><option value="off">Aus</option></select>'+
      '<div style="font-size:15px" role="status" id="motionState"></div></div></div>'+
      '<label>Wind und Blattschatten<input type="checkbox" id="wind" style="width:24px;height:24px;accent-color:#22604e"></label>' +
      ['Musik', 'Effekte']
        .map(
          (l, i) =>
            '<label>' +
            l +
            '<input type="range" min="0" max="100" id="vol' +
            i +
            '"></label>',
        )
        .join('') +
        '<p>' +
        (fail
          ? 'Speichern ist gesperrt.'
          : 'Dein Fortschritt bleibt in diesem Browser, sofern lokales Speichern erlaubt ist.') +
        '</p>',
      [
        [
          'Neustart',
          () =>
            show(
              'Neustart',
              'Garten zurücksetzen?',
              '<p>Alle Eingaben, Pflanzen und Fortschritte dieser Einheit werden gelöscht.</p>',
              [
                ['Abbrechen', done, 'quiet'],
                [
                  'Zurücksetzen',
                  () => {
                    focusBed = false
                    s = structuredClone(defaults)
                    face = 1
                    flip = false
                    caption()
                    done()
                  },
                ],
              ],
            ),
          'quiet',
        ],
        ['Fertig', done],
      ],
    )
    const motion=$('actorMotion')
    motion.value=s.actorMotion==null?'auto':s.actorMotion?'on':'off'
    motion.onchange=()=>{
      for(const state of [s,s.original].filter(Boolean)){
        if(motion.value==='auto')delete state.actorMotion
        else state.actorMotion=motion.value==='on'
      }
      save()
    }
    animatePortrait($('motionPreview'),true)
    $('wind').checked = windOn()
    $('wind').onchange = e => {
      s.wind = e.target.checked
      save()
    }
    ;['music', 'sound'].forEach((n, i) => {
      let a = $('vol' + i)
      a.value = s[n] * 100
      a.oninput = () => {
        s[n] = +a.value / 100
        save()
      }
      a.onchange = () => tone(523, 0.16, 0.5, i === 0)
    })
  }
}
function current() {
  return s.extra || activeTasks()[s.step - 1] || activeTasks()[s.review[0]]
}
function canContinue() {
  return !s.original && following() && s.step>activeTasks().length && !s.review.length
}
function practiceTitle(t){
  if(t.phase!==(chapter()<3?4:5)||s.extra)return t.title
  const index=s.step-1-activeTasks().findIndex(a=>a.phase===t.phase)
  if(chapter()===1&&t.g)return t.rest?'Rest von '+t.g+' Pflanzen':t.a+' von '+t.b+' Teilen bestimmen'
  const labels=[null,null,null,['Sechstel und Neuntel','Zehntel und Fünftel'],
    [null,'Zehntel und Viertel addieren','Sechstel abziehen','Drittel ergänzen'],
    ['Zwei Brüche multiplizieren','Über Kreuz kürzen','Den Bruch vereinfachen','Vier gleiche Portionen']]
  return labels[chapter()]?.[index]||t.title
}
function stationLabel() {
  const list=activeTasks(), phase=list[s.step-1].phase
  const name=[null,phases,topics,compareTopics,garlandTopics,drinkTopics,divisionTopics][chapter()][phase]
  const count=list.filter(t=>t.phase===phase).length
  const index=s.step-list.findIndex(t=>t.phase===phase)
  return count>1 ? name+' · '+index+' von '+count : name
}
function onward() {
  if(s.step>activeTasks().length) return 'Weiter'
  if(s.draft.more) return 'Noch einmal selbst'
  const upcoming=activeTasks()[s.step]
  if(!upcoming || upcoming.phase===current().phase) return 'Weiter'
  if(upcoming.phase===7) return 'Check starten'
  if(chapter()===6)return divisionTopics[upcoming.phase]
  if(chapter()===5)return ['','Becher füllen','Anteile untersuchen','Regel entdecken','Kürzen','Selbst üben','Zum Getränketisch'][upcoming.phase]||'Weiter'
  if(chapter()===4)return ['','','Teile abziehen','Gleichnamig machen','Kürzen','Selbst üben','Zur Festkette'][upcoming.phase]||'Weiter'
  if(chapter()===3)return ['','','Gleiche Nenner','Gleiche Zähler','Gleichnamig machen','Selbst üben','Zum Gießen'][upcoming.phase]||'Weiter'
  if(chapter()===2) return 'Weiter'
  return ['','','Brüche lesen','Bruchteile berechnen','Selbst üben','Zur Ernte','Zum Kita-Frühstück'][upcoming.phase] || 'Weiter'
}
function caption() {
  const second=s.chapter===2
  let label
  if(!s.step) label=['','Milas Naschgarten','Milas Pflanzplan','Krüge vergleichen','Zum Pavillon','Rezept öffnen','Portionen planen'][chapter()]
  else if(current()?.serve && s.draft.ok)label=s.served?'Check starten':s.tables?cupsGiven()+' von 12 versorgt':'Ausschenken'
  else if(current()?.station && s.draft.ok)label=!s.dispenser?'Krug bereitstellen':current().station==='set'?'Zutaten berechnen':s.poured===4?'Check starten':'Limonade mischen'
  else if(current()?.hang && s.draft.ok) label=s.garland?'Check starten':'Kette aufhängen'
  else if(current()?.irrigate && s.draft.ok) label=s.watered?'Check starten':'Jetzt gießen'
  else if(chapter()===6&&celebrating()&&!s.partySeen)label='Zum Gartenfest'
  else if(canContinue()) label='Weiter zu 1.'+following()
  else if(s.step>activeTasks().length) label=s.revising && s.review.length?'Nacharbeiten':'Ergebnis · 1.'+chapter()
  else if(second && s.step===1 && s.draft.ok && !s.nursery) label='Kasten aufstellen'
  else if(s.extra || s.draft.more) label='Zusatzübung'
  else if(s.draft.ok) label=onward()
  else label=stationLabel()
  $('title').textContent=(s.original?'Übung · ':'')+label
}
function next() {
  if (s.extra) delete s.extra
  if (s.step > activeTasks().length) s.review.shift()
  else s.step++
  s.draft = {}
  save()
  caption()
  lesson()
}
function notebook(back) {
  if(chapter()===6)return divisionBook(back)
  if(chapter()===5)return drinkBook(back)
  if(chapter()===4)return ribbonBook(back)
  if(chapter()===3)return compareBook(back)
  if(s.chapter===2)return equivalentBook(back)
  show(
    'Lernheft · 1.1',
    'Einen Bruchteil bestimmen',
    '<p>Der Nenner unten gibt die Anzahl gleich großer Teile an. Der Zähler oben zählt die ausgewählten Teile.</p><div class="sum">' +
      frac(3, 5) +
      ' von 40 = 24</div><p>1. Durch den Nenner teilen<br><b>40 ÷ 5 = 8</b> pro Gruppe.</p><p>2. Mit dem Zähler multiplizieren<br><b>8 × 3 = 24</b> in drei Gruppen.</p><p>Restmenge ≙ Ganzes − Anteil<br>40 − 24 = 16</p>',
    [['Zurück', back]],
  )
}
function album() {
  show(
    'Gartenalbum · Lindenhain',
    'Unser erstes Frühstück',
    '<canvas id="photo" width="510" height="210"></canvas><p>„Die Erdbeeren aus unserem Beet! Für alle 24 Kinder ist etwas da.“ – Mila</p>',
    [['Weiter', lesson]],
  )
  photoDraw(true)
}
function photoDraw(table) {
  const c = $('photo').getContext('2d')
  c.drawImage(bg, table ? 96 : 886, table ? 728 : 537, 340, 140, 0, 0, 510, 210)
  c.scale(1.5, 1.5)
  c.translate(table ? -96 : -886, table ? -728 : -537)
  if (table) picnic(c, 0)
  else bed(0, c)
}
function summary() {
  const second=chapter()===2, dest=s.original?0:following()
  const invitation=s.original?'Das ist dein Übungsergebnis. Dein erster Check bleibt erhalten.':
    !dest?'Alle zwölf Kinder haben ihren Anteil. Wähle im Lernweg ein abgeschlossenes Kapitel und dann „Kapitel wiederholen“.':
    s.records?.[dest]?.step?'In Kapitel 1.'+dest+' kannst du direkt weitermachen.':
    chapter()===5?'„Wie viele Becher bekommen wir aus einem Krug? Lass uns das beim Ausschenken herausfinden.“ – Mila':
    chapter()===4?'„Die Wimpel hängen! Komm, wir machen Erdbeerlimonade für die erste Gruppe.“ – Mila':
    chapter()===3?'„Die Kinder haben die Blüten entdeckt! Jetzt möchten sie den Pavillon genauso bunt schmücken. Hilfst du ihnen?“ – Mila':
    second?'„Der Pflanzkasten ist fertig. Hilfst du mir noch, die Jungpflanzen am Fenster zu gießen?“ – Mila':
    '„Die Nachbargruppe möchte auch Erdbeeren pflanzen. Komm mit zum Gewächshaus!“ – Mila'
  let score = s.marks.filter(Boolean).length
  const entries = s.marks
    .map(
      (ok, i) =>
        '<p>' +
        (ok ? '✓ ' : '↻ ') +
        (chapter()===6?['Portionen zählen','Gleich verteilen','Kehrwert','Kürzen','Restmenge']:chapter()===5?['Ganze Zahl','Zwei Brüche','Kürzen','Große Faktoren','Transfer']:chapter()===4?['Addition','Subtraktion und Kürzen','Addition mit Erweitern','Subtraktion mit Erweitern','Sachaufgabe']:chapter()===3?['Gleiche Nenner','Gleiche Zähler','Gleichwertigkeit','Gemeinsamer Nenner','Bezugsgröße']:second?['Erweitern','Kürzen','Zähler ergänzen','Gleichwertigkeit','Übertragen']:[
          'Begriffe',
          'Flächen',
          'Anteil mit Siebteln',
          'Anteil mit Achteln',
          'Restmenge',
        ])[i] +
        (ok
          ? ''
          : ' · ' +
            (s.review.includes(i + checkStart()) ? 'üben' : 'nachgeholt')) +
        '</p>',
    )
    .join('')
  show(
    'Kapitel 1.'+chapter()+(s.original?' · Wiederholung':' · Erstversuch'),
    score +
      ' / 5 · ' +
      (score === 5
        ? 'Sicher beherrscht'
        : score === 4
          ? 'Lernziel erreicht'
          : 'Weiter festigen'),
    '<div class="results">'+entries+'</div><p>'+invitation+'</p>',
    [
      ...(dest ? [['Weiter zu 1.'+dest,()=>changeChapter(dest)]] : []),
      ...(s.review.length
        ? [
            [
              'Fehler nacharbeiten',
              () => {
                s.revising = true
                caption()
                save()
                lesson()
              },
              dest?'quiet':'go',
            ],
          ]
        : []),
      ...(s.original?[['Zurück zum Erstversuch',finishRepeat,s.review.length?'quiet':'go']]:[
        ...(chapter()===6&&s.served?[['Zum Gartenfest',gardenParty,s.review.length?'quiet':'go']]:[]),
        ['Kapitel wiederholen',repeatChapter,'quiet'],
        ['Lernweg',chapters,'quiet']
      ]),
      ['Lernheft', () => notebook(summary), 'quiet'],
      ['Zum Garten', done, 'quiet'],
    ],
  )
}
function chart(a, b, circle = false) {
  return circle
    ? '<div class="pie" style="--angle:' +
        360 / b +
        'deg;--fill:' +
        (360 * a) / b +
        'deg"></div>'
    : '<div class="strip">' +
        Array.from(
          { length: b },
          (_, i) =>
            '<i style="background:' +
            (i < a ? '#43845b' : '#e6d3ac') +
            '"></i>',
        ).join('') +
        '</div>'
}
function lesson() {
  if(chapter()===6&&!s.step)return divisionIntro()
  if(chapter()===5&&!s.step)return drinkIntro()
  if(chapter()===4&&!s.step)return garlandIntro()
  if(chapter()===3&&!s.step)return compareIntro()
  if(s.chapter===2&&!s.step)return nurseryIntro()
  if (!s.step)
    return show(
      'Mila · Kapitel 1.1',
      'Unser Naschgarten',
      '<img class="portrait" src="' +
        sprites[13].toDataURL() +
        '"><p>„Können wir hier Erdbeeren fürs Frühstück anbauen? Ein paar Pflanzen würde ich gern der Nachbargruppe schenken.“</p><p>Du lernst, Brüche zu lesen, Mengen aufzuteilen und den Rest zu berechnen.</p><b>Wähle die Einfassung für dein Beet.</b>',
      ['Holz', 'Naturstein', 'Weide'].map((l, i) => [
        l,
        () => {
          s.wood = i
          s.growth = 1
          next()
        },
      ]),
    )
  if(chapter()===6&&celebrating()&&!s.partySeen&&!s.revising)return gardenParty()
  const review = s.step > activeTasks().length
  if (review && (!s.review.length || !s.revising)) return summary()
  const t = current(),
    d = s.draft,
    exam = !review && t.phase === 7
  const tag = review
    ? 'Nacharbeiten'
    : exam
      ? 'Check ohne Hilfe · ' + (s.step - checkStart()) + ' / 5'
      : s.extra
        ? 'Noch ein Versuch mit neuen Zahlen'
        : '1.'+chapter()+' · '+stationLabel()
  if (d.ok) {
    if(t.serve)return serveGroup()
    if(t.station)return stationStep(t.station)
    if(t.hang)return hangRibbon()
    if(t.irrigate)return watering()
    if(t.nursery===1)return siteVisit()
    const table = t.growth === 8
    show(
      tag,
      t.nursery ? ['','Der Kasten steht bereit','Acht Erdbeerpflanzen','Zwölf Plätze belegt','Der Pflanzplan stimmt!'][t.nursery] : t.growth ? stages[t.growth] : 'Richtig gelöst!',
      (t.growth || t.nursery
        ? '<canvas id="photo" width="510" height="210"></canvas>'
        : '') +
        success(
          table ? 'Alle 24 Kinder sind versorgt!' : 'Das stimmt!',
          d.explain,
        ) +
        (table
          ? '<p>„Die Erdbeeren aus unserem eigenen Garten!“ – Mila</p><p>Noch fünf Aufgaben ohne Hilfe, dann geht es mit Mila zum Gewächshaus in Kapitel 1.2.</p>'
          : t.growth===6
            ? '<p>„Die Erdbeeren sind reif! Teilen wir die Ernte fürs Frühstück und für die Nachbargruppe auf.“ – Mila</p>'
            : ''),
      [
        [
          onward(),
          () => {
            if (d.more) {
              s.extra = d.more
              s.draft = {}
              save()
              lesson()
            } else next()
          },
        ],
        ...(t.growth || t.nursery
          ? [
              [
                'Garten ansehen',
                () => {
                  if(t.nursery){done();route(1100,398);return}
                  focusBed = true
                  done()
                },
                'quiet',
              ],
            ]
          : []),
      ],
    )
    if(t.mix||t.growth===7)box.querySelector('.success').classList.add(t.mix?'drink':'harvest')
    if(t.nursery)planterPhoto()
    if (t.growth) photoDraw(table)
    return
  }
  const vals = (d.values ??= t.fields.map(
    (f) => f.start ?? (f.tiles || f.pots ? 0 : ''),
  ))
  const picked = (d.picked ??= []),
    pots = (d.pots ??= [0, 0, 0, 0])
  const plant = 'var(--pot)'
  let html =
    '<div class="track" style="--pos:'+Math.min(100,100*s.step/activeTasks().length)+'%"><progress aria-label="Lernfortschritt" max="' +
    activeTasks().length +
    '" value="' +
    Math.min(activeTasks().length, s.step) +
    '"></progress></div><section>' +
    (t.voice&&t.phase>0&&t.phase<7?'<p>„'+t.voice+'“ – Mila</p>':'')+
    (t.guide?'<p>'+t.guide+'</p>':'')+t.text +
    '</section>'
  if (t.picture) html += chart(...t.picture, t.picture[1] === 8)
  if (t.groups) html += group(4, 5, 3)
  html += '<div id="visual"></div>'
  t.fields.forEach((f, i) => {
    const id = 'id="in' + i + '"'
    if (f.tiles || f.pots || f.choices) {
      html +=
        '<div class="' +
        (t.relation?'choices signs':f.choices ? 'choices' : 'plate') +
        '" style="grid-template-columns:repeat(' +
        (f.tiles || 4) +
        ',1fr)">' +
        Array.from(
          { length: f.tiles || f.choices?.length || 4 },
          (_, j) =>
            '<button data-field="' +
            i +
            '" data-j="' +
            j +
            '" aria-label="' +
            (f.choices ? 'Antwort ' : 'Teil ') +
            (j + 1) +
            '">' +
            (f.choices?.[j] || '') +
            '</button>',
        ).join('') +
        '</div>'
    } else if (f.select)
      html +=
        '<label>' +
        f.name +
        '<select ' +
        id +
        '><option value="">Wählen</option>' +
        f.select
          .map((l, k) => '<option value="' + k + '">' + l + '</option>')
          .join('') +
        '</select></label>'
    else if (f.range)
      html +=
        '<label>' +
        f.name +
        '<input ' +
        id +
        ' type="range" min="' +
        (f.step ? 0 : 1) +
        '" step="' +
        (f.step || 1) +
        '" max="' +
        f.range +
        '"><output></output></label>'
    else
      html +=
        '<label>' +
        f +
        '<input ' +
        id +
        ' type="number" inputmode="numeric" min="0"></label>'
  })
  html += '<div id="count"></div><div id="hint"></div>'
  show(tag, practiceTitle(t), html, [
    [exam ? (s.step===activeTasks().length?'Zum Ergebnis':'Abgeben') : t.nursery===1?'Plan prüfen':'Prüfen', check],
    ...(!exam
      ? [
          [
            'Tipp',
            () => {
              d.h = Math.min(3, (d.h || 0) + 1)
              render()
              reveal('hint')
            },
            'quiet',
          ],
          [
            'Lernheft',
            () => {
              d.book = true
              save()
              notebook(lesson)
            },
            'quiet',
          ],
        ]
      : []),
  ])
  function reveal(id) {
    $(id).scrollIntoView({ block: 'nearest' })
  }
  function render() {
    const [a, b] = vals
    const factor=t.divider ? [1,2,4][a-1] : null
    if(t.portions)portionView(t,d)
    if(chapter()===5)drinkVisual(t,d,vals,exam)
    if(t.subdivide)splitRibbons(d)
    if(t.ribbon)ribbonView(t.ribbon,vals)
    if(t.water)waterView(t,a)
    if(t.divider){
      $('visual').innerHTML=plan(3*factor)+'<div class="fractionView">'+frac(2,3)+' = '+frac(2*factor,3*factor)+'</div>'
      $('in0').setAttribute('aria-valuetext',factor+' Teile je Drittel')
    }
    if (t.lab)
      $('visual').innerHTML =
        frac(a, b) + (a <= b ? chart(a, b) : ' Mehr als ein ganzes Beet.')
    if(t.mix){
      if(!$('visual').firstChild)$('visual').innerHTML='<div class="jugs">'+
        ['Saft','Wasser','Gesamt'].map(l=>'<div><canvas aria-hidden="true"></canvas><span>'+l+'</span></div>').join('')+'</div>'
      const jugs=$('visual').querySelectorAll('canvas')
      pour(jugs[0],a,355,2000)
      pour(jugs[1],b,198,2000)
      pour(jugs[2],Math.min(a+b,2000),a?348:198,2000,a?b/(a+b)*.77:0)
      jugs[2].nextSibling.textContent=(a+b)+' ml'
      jugs[2].nextSibling.style.color=a+b>2000?'#ab2d19':''
    }
    box
      .querySelectorAll('output')
      .forEach((el, i) => (el.textContent = t.divider ? factor : vals[i] + (t.mix ? ' ml' : '')))
    box.querySelectorAll('[data-j]').forEach((el) => {
      let j = +el.dataset.j,
        i = +el.dataset.field,
        f = t.fields[i],
        yes = f.choices ? vals[i] === j : picked.includes(j)
      el.setAttribute('aria-pressed', yes)
      if(t.relation)el.setAttribute('aria-label',['kleiner als','gleich','größer als'][j])
      else if(f.choices)el.setAttribute('aria-label',f.choices[j])
      if(t.nursery===3){
        el.setAttribute('aria-label','Gruppe '+(j+1)+(yes?' · 2 Erdbeerpflanzen':' · 2 Blütenpflanzen'))
        el.innerHTML='<span class="pair">'+('<i class="'+(yes?'fruitSlot':'bloomSlot')+'"></i>').repeat(2)+'</span>'
        $('count').textContent=2*a+' Erdbeeren · '+(12-2*a)+' Blütenpflanzen'
      }else if (!f.choices)
        el.innerHTML = f.berries
          ? '<span class="berries">' + '<i></i>'.repeat(12) + '</span>'
          : f.pots || f.potsImage
            ? '<span class="sprouts">' +
              ('<i style="background-image:' + plant + '"></i>').repeat(
                f.pots ? pots[j] : 5,
              ) +
              '</span>'
            : yes
              ? '<span class="seedling"></span>'
              : ''
    })
    if (t.fields[0].pots) $('count').textContent = 20 - a + ' Töpfe übrig'
    if (t.fields[0].berries)
      $('count').textContent =
        'Frühstück · ' + 12 * a + '   /   Nachbargruppe · ' + (36 - 12 * a)
    if (d.h)
      $('hint').innerHTML =
        '<p>Tipp ' +
        d.h +
        ' / 3 · ' +
        t.hints[d.h - 1] +
        '</p>' +
        (d.h === 2 && t.b ? chart(t.a, t.b) : '')
    save()
  }
  box.querySelectorAll('[data-j]').forEach(
    (el) =>
      (el.onclick = () => {
        const i = +el.dataset.field,
          j = +el.dataset.j,
          f = t.fields[i]
        if (f.choices) vals[i] = j
        else if (f.pots) {
          pots[j] = (pots[j] + 1) % 6
          vals[i] = pots.reduce((x, y) => x + y)
        } else {
          if (picked.includes(j)) picked.splice(picked.indexOf(j), 1)
          else picked.push(j)
          vals[i] = picked.length
        }
        $('feedback').textContent = ''
        render()
      }),
  )
  vals.forEach((v, i) => {
    const el = $('in' + i)
    if (!el) return
    el.value = v
    el.oninput = () => {
      vals[i] = el.value === '' ? '' : +el.value
      $('feedback').textContent = ''
      render()
    }
    if (el.type === 'number')
      el.onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          if ($('in' + (i + 1))) $('in' + (i + 1)).focus()
          else check()
        }
      }
  })
  render()
  function check() {
    const failMsg = (msg) => {
      $('feedback').textContent = msg
      reveal('feedback')
    }
    if(chapter()===5&&!exam){
      const gate=drinkGate(t,d)
      if(gate)return failMsg(gate)
    }
    if (vals.includes('') || (t.fields[0].tiles && !vals[0]))
      return failMsg('Ergänze deine Antwort vor dem Prüfen.')
    const k = vals.findIndex((v, i) => t.solution[i] !== v),
      ok = k === -1
    s.attempts.push({
      chapter:s.chapter||1,
      step: s.step,
      values: t.divider ? [[1,2,4][vals[0]-1]] : [...vals],
      help: d.h || 0,
      book: !!d.book,
      correct: ok,
      review,
      extra: !!s.extra,
    })
    if (exam) {
      s.marks.push(ok)
      if (!ok) s.review.push(s.step - 1)
      next()
      return
    }
    if (!ok) {
      d.errors = (d.errors || 0) + 1
      save()
      const v = vals[k]
      let msg = t.hints[Math.min(1, d.errors - 1)]
      if (t.g && v === t.g / t.b && t.a > 1)
        msg = 'Das ist eine Gruppe. Du brauchst ' + t.a + ' Gruppen.'
      else if (t.g && v >= t.g)
        msg = 'Dein Anteil muss kleiner als das Ganze sein.'
      else if (t.rest && v === (t.g / t.b) * t.a)
        msg = 'Das ist der Anteil. Ziehe ihn noch vom Ganzen ab.'
      else if(t.relation && v!==1 && t.solution[0]!==1 && d.errors===1)
        msg+=' Die Spitze zeigt zur kleineren Zahl.'
      if (t.mix && vals[0] + vals[1] !== 2000)
        msg = 'Die beiden Mengen müssen zusammen 2 000 ml ergeben.'
      else if (t.growth === 8 && vals[0] + vals[1] !== 24)
        msg = 'Prüfe, ob jedes der 24 Kinder eine Portion bekommt.'
      if(t.source){
        const [x,y]=t.source,[u,v]=vals
        if(!Number.isInteger(u)||!Number.isInteger(v)||u<1||v<1)msg='Verwende positive ganze Zahlen.'
        else if(u*y===v*x)msg=t.reduce?'Der Anteil stimmt. Zähler und Nenner haben noch einen gemeinsamen Teiler.':'Der Wert stimmt. Prüfe, mit welchem Faktor du erweitern sollst.'
        else if(u-x===v-y)msg='Du hast oben und unten dieselbe Zahl addiert oder abgezogen. So ändert sich der Anteil.'
        else msg='Der Anteil hat sich geändert. '+(t.reduce?'Teile beide Zahlen durch denselben Teiler.':'Verwende oben und unten denselben Faktor.')
      }
      if(t.factors){msg=productError(t,vals,msg);if(d.errors===2)drinkVisual(t,d,vals,false)}
      if(t.quotient)msg=divisionHint(t,vals,msg)
      if(t.arithmetic)msg=arithmeticHint(t,vals,msg)
      if(t.ribbon && !t.hang && vals[0]===2)msg=vals[2]!==8?'Die Kette hat weiter acht Plätze. Der Nenner bleibt 8.':'Zähle die farbigen Wimpel. Freie Plätze zählen nur beim Nenner mit.'
      if(t.hang && vals[0]+vals[1]>12)msg='Es gibt nur zwölf Plätze. Nimm Wimpel zurück.'
      if ($('in' + k)) $('in' + k).focus()
      return failMsg(msg)
    }
    if(chapter()===5&&t.phase===6){
      s.batch??=[]
      if(t.station==='mix')s.batch.push(...vals)
      else s.batch.push(1000*vals[0]/vals[1])
    }
    d.ok = true
    d.explain = t.g
      ? t.hints[2]
      : t.growth === 7
        ? '24 Beeren fürs Frühstück und 12 für die Nachbargruppe.'
        : t.fields[0].tiles
          ? vals[0] + ' von ' + t.fields[0].tiles + ' gleichen Teilen.'
          : t.picture
            ? vals[0] + ' von ' + vals[1] + ' Teilen sind grün.'
            : t.hints[2]
    if(chapter()>1)d.explain=t.hints[2]
    if(t.source){
      const [x,y]=t.source,[u,v]=t.solution
      d.explain='<div class="fractionView">'+frac(x,y)+' = '+frac(u,v)+'</div>'+t.hints[2]
    }
    if(t.nursery>1)s.nursery=t.nursery
    if(t.nursery===3)s.berryPairs=picked.slice()
    if (t.growth) s.growth = t.growth
    if (t.g && !review && !s.extra && (d.errors || d.h || d.book))
      d.more = calc(t.g + 2 * t.b, t.a, t.b, t.rest, { phase: t.phase })
    caption()
    tone(659)
    if (t.growth||t.nursery>1)
      [784, 988, 1175].forEach((f, i) =>
        setTimeout(() => tone(f), 160 * (i + 1)),
      )
    save()
    lesson()
  }
}
