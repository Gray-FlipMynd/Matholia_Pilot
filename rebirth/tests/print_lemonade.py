"""Rebuild the chapter handouts from the exact game prompts and hints."""
from pathlib import Path
from base64 import b64encode
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def data(file): return 'data:font/woff2;base64,'+b64encode((root/file).read_bytes()).decode()
css="""@font-face{font-family:Source;src:url(SOURCE);font-weight:200 900}@font-face{font-family:Lora;src:url(LORA);font-weight:700}
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#213e37;font:11.5pt/1.29 Source}
main{width:210mm;height:297mm;padding:15mm 17mm 17mm;position:relative;break-after:page;border-top:3mm solid #205443}
main:last-child{break-after:auto}header,footer{display:flex;justify-content:space-between;font-size:10pt;color:#796042;font-weight:650;letter-spacing:.6px}
footer{position:absolute;bottom:9mm;left:17mm;right:17mm;border-top:1px solid #d5cca9;padding-top:2mm}
h1,h2{font-family:Lora;color:#164934}h1{font-size:21pt;margin:5mm 0 3mm}h2{font-size:13pt;margin:0 0 2mm}
p{margin:2mm 0}article{border-top:1px solid #cfbe95;padding:3mm 0}b,strong{color:#8f392d}
blockquote{background:#fcf1d8;padding:3mm 4mm;margin:3mm 0;border-left:3px solid #c78138}
.hints{padding:1.7mm 3mm;background:#eef5e9;font-size:10.7pt;margin-top:2mm}.hints p{margin:1mm 0}
.frac{display:inline-grid;text-align:center;vertical-align:middle;line-height:1;font-weight:650;padding:0 2px}.frac span:first-child{border-bottom:1px solid}
.fractionView{display:inline-block;margin:1mm 3mm;font-size:1.12em}.reduceNote{display:inline;font-size:10pt}
.recipe{display:grid;grid-template-columns:1fr 1fr;max-width:90mm;background:#fff7e2;padding:2mm 4mm;margin:1mm 0}
table{width:100%;border-collapse:collapse;margin:3mm 0}td,th{padding:2mm 2mm;text-align:left;border-bottom:1px solid #d3ddce}th{background:#205443;color:white}
.compact{font-size:10.5pt}.compact article{padding:1.6mm 0}.compact .hints{font-size:10pt;padding:1mm 3mm}.compact h2{margin-bottom:1mm}.compact .hints p{margin:.5mm 0}
.grid{height:20mm;margin-top:2mm;background-size:5mm 5mm;background-image:linear-gradient(to right,#cdd9d7 1px,transparent 1px),linear-gradient(to bottom,#cdd9d7 1px,transparent 1px);border:1px solid #ccd9d7}
.paper article{padding:2mm 0}.paper h2{font:700 11pt Source;display:inline;margin-right:3mm}.paper .fractionView{font-size:13pt}
.model{display:grid;grid-template-columns:repeat(4,1fr);gap:1mm;width:78mm;margin:4mm auto}
.model div{height:10mm;background:#f9edca}.model .pink{background:#efa494}.model .berry{background:repeating-linear-gradient(135deg,#9e2f45 0 6px,#cb5360 6px 10px)}
""".replace('SOURCE',data('source-sans.woff2')).replace('LORA',data('lora.woff2'))
def page(title,body,n,kind=''):
 return f'<main class="{kind}"><header><span>LINDENHAIN　 /　 KAPITEL 1.5</span><span>{"ABSCHLUSSPRÜFUNG" if kind=="paper" else "UNTERRICHTSFASSUNG"}</span></header><h1>{title}</h1>{body}<footer><span>Gartenfest　·　Brüche multiplizieren</span><span>{n:02}</span></footer></main>'
def say(s):return '<blockquote><b>Mila</b>　„'+s+'“</blockquote>'
def table(rows):
 return '<table>'+''.join('<tr>'+''.join(f'<{tag}>{v}</{tag}>' for v in row.split('|'))+'</tr>' for i,row in enumerate(rows) for tag in ['td' if i else 'th'])+'</table>'
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
 t=b.new_page()
 t.goto((root.parent/'Lindenhain.html').as_uri());t.wait_for_function('ready')
 tasks,voices=t.evaluate('[drinks,voices]')
 def card(i):
  d=tasks[i-1]
  choices='<p>'+'　·　'.join(d['options'])+'</p>' if 'options' in d else ''
  desc=d.get('guide','')+' '+d['text']
  hints=''.join('<p><b>'+label+'</b>　'+h+'</p>' for label,h in zip(['H1','H2','H3 · Lösung'],d['hints']))
  return f'<article><h2>{i:02}　{d["title"]}</h2>{desc}{choices}<div class="hints">{hints}</div></article>'
 intro='<p>Die Lernenden skalieren ein Rezept von 24 auf zwölf Kinder. Sie stellen einen Anteil eines Anteils als Fläche dar, erklären die Multiplikationsregel, kürzen Produkte und prüfen die Mengen mit realen Einheiten.</p>'+say(voices[0])
 intro+=table(['Aufgaben|Lernhandlung|Richtzeit','01–02|Rezept lesen und Ausgangsmenge bestimmen|3 min','03–05|Wiederholte Addition als Produkt darstellen|4 min','06–08|Flüssigkeit halbieren und Flächen unterteilen|7 min','09–11|Multiplikationsregel entdecken|4 min','12–14|Vor oder nach der Rechnung kürzen|5 min','15–19|Selbst rechnen und eine Behauptung prüfen|6 min','20–22|Zutaten berechnen, abmessen und mischen|6 min','23–27|Einzelprüfung ohne Hilfen|10 min'])
 intro+='<h2>Durchführung · 45 Minuten als Planwert</h2><p>Die Klasse arbeitet im eigenen Tempo. Bei längeren Erkundungen nach Aufgabe 14 pausieren. Die Station und den Check dann in der nächsten Stunde fortsetzen.</p><h2>Hilfen dosieren</h2><p>H1 lenkt den Blick, H2 benennt die nächste Rechnung, H3 zeigt den Lösungsweg. Erst selbst versuchen lassen. Nach H3 die Rechnung ohne Vorlage begründen lassen.</p><h2>Beobachtungsfrage</h2><p>„Warum sind zwei Drittel von drei Vierteln weniger als drei Viertel?“ Die Antwort sollte sich auf die ausgewählte Teilfläche beziehen.</p>'
 pages=[page('Erdbeerlimonade fürs Gartenfest',intro,1)]
 model='<div class="model">'+''.join('<div class="'+('berry' if i<8 else 'pink')+'"></div>' if i%4!=3 else '<div></div>' for i in range(12))+'</div>'
 groups=[
 ('Vom Rezept zu den Bechern',1,3,'<p>Am Pavillon das Rezept öffnen. Vor dem ersten Eingießen die erwartete Füllhöhe zeigen lassen.</p>',''),
 ('Wie viel ist die Hälfte?',4,6,'<p>Den Unterschied zwischen drei ganzen Portionen und einer halben Portion versprachlichen lassen.</p>','<p><b>Diagnose</b>　Wer ½ Liter entnimmt, halbiert das Fassungsvermögen. Beide Füllstände bei ⅜ Liter vergleichen lassen.</p>'),
 ('Ein Anteil vom Anteil',7,8,'<p>Erst Spalten auswählen, dann „In Zeilen teilen“. Die Schraffur zeigt die Überschneidung. Das ganze Rechteck bleibt das Ganze.</p>',model+'<p><b>Aufgabe 07</b>　Drei von vier Spalten sind rosa. Zwei von drei Zeilen dieser Spalten sind schraffiert. Sechs von zwölf Feldern entsprechen der Hälfte des Rechtecks.</p>'+say('Was zählt die 6? Was zählt die 12? Erkläre mir, warum die weißen Felder beim Nenner mitgezählt werden.')),
 ('Das Muster erkennen',9,11,'','<p><b>Merksatz</b>　Multipliziere Zähler mit Zähler und Nenner mit Nenner. Ganze Zahlen lassen sich mit Nenner 1 schreiben.</p>'),
 ('Kürzen über Kreuz',12,14,'<p>Jeweils eine Zahl oben und eine unten antippen. Beim gemeinsamen Teiler 1 ein anderes Paar wählen. Der direkte Rechenweg bleibt möglich.</p>','<p><b>Rückfrage</b>　„Warum darf ich 3 und 9 kürzen?“ Beide sind Faktoren im Zähler und Nenner des gesamten Produkts.</p>'),
 ('Selbstständig rechnen',15,18,'',''),
 ('Vom Üben zum Getränketisch',19,20,'',say('Die Rechnung für den Saft stimmt. Zeig mir am Messbecher, wie du von drei Achtellitern zu 375 Millilitern kommst.')+'<p>Ein Achtelliter sind 125 ml. Dreimal 125 ml ergeben 375 ml. Das Spiel speichert die Menge für den späteren Mischvorgang.</p>'),
 ('Abmessen und mischen',21,22,'<p>Die Kinderzahl wird halbiert, also jede Zutat mit ½ multipliziert. Nach Aufgabe 22 folgen die vier Zutaten nacheinander. Nur die passende Menge lässt sich eingießen.</p>',table(['Zutat|Sollmenge','Erdbeersaft|375 ml','Mineralwasser|1 500 ml','Zitronensaft|125 ml','Erdbeeren|250 g'])+'<p><b>Kontrolle</b>　375 + 1 500 + 125 = 2 000 ml. Die Beeren wiegen 250 g und werden nicht als Flüssigkeit mitgezählt.</p>')]
 for title,start,end,pre,post in groups:
  content=pre
  for i in range(start,end+1):
   d=tasks[i-1]
   if i==20:content+=say('Hier rechts neben dem Pavillon steht unser Getränketisch gut. Stell ihn auf, dann passen wir das Rezept an.')+'<p>Erst nach „Tisch aufstellen“ erscheint die Station. Dann mit „Zutaten berechnen“ weitermachen.</p>'
   if d['voice'] and i>1:content+=say(d['voice'])
   content+=card(i)
  pages.append(page(title,content+post,len(pages)+1,'compact' if end-start>=3 else ''))
 pages.append(page('Auswertung und Nacharbeit',say(voices[7])+'<p>Je ein Punkt für das vollständig gekürzte Ergebnis. Die Einheit ist bei Aufgabe 5 vorgegeben. Im Spiel werden Hilfen erst bei der Nacharbeit freigeschaltet. Der Erstversuch bleibt gespeichert.</p>'+''.join(card(i) for i in range(23,26))+'<p>Die Aufgaben 23 bis 27 entsprechen den Nummern 1 bis 5 auf dem Prüfungsblatt. Die drei Hilfen pro Aufgabe gelten ausschließlich für die Nacharbeit.</p>',10))
 pages.append(page('Transfer und Rückmeldung',''.join(card(i) for i in range(26,28))+'<h2>Bewertung</h2>'+'<p><b>5 Punkte</b>　Sicher beherrscht　 ·　 <b>4</b>　Lernziel erreicht　 ·　 <b>0–3</b>　Weiter festigen</p><p>Bei Fehlern in 1 und 2 die Becher bzw. die Fläche wiederholen. Bei 3 und 4 Kürzungspartner markieren lassen. Bei 5 nach der Ausgangslänge fragen. Aufgabe 4 misst das Endergebnis. Den gewählten Kürzungsweg bei Bedarf mündlich erläutern lassen.</p>'+table(['Beobachtung|Nächster Lernschritt','Zähler und Nenner addiert|Das Malzeichen markieren und Aufgabe 07 mit dem Flächenmodell wiederholen.','Richtiger Wert, nicht gekürzt|Zähler und Nenner durch denselben Teiler teilen. Die Gleichheit begründen lassen.','Zweiten Bruch umgedreht|Die Ausgangslänge zeichnen und zwei von drei Teilen markieren.'])+say('Wie würdest du einem Kind zeigen, warum zwei Drittel von einem Dreiviertelmeter genau ein halber Meter sind?'),11))
 exam='<p>Name ___________________________________　 Datum __________________</p><p>10 Minuten · 5 Punkte · Ohne Hilfen. Notiere deinen Rechenweg. Kürze jedes Ergebnis vollständig. Jede richtige Lösung zählt einen Punkt.</p>'
 for i,d in enumerate(tasks[-5:],1):
  exam+='<article><h2>'+str(i)+'　'+d['title']+'</h2>'+d['text'].split('<div class="reduceNote">')[0]+'<div class="grid"></div></article>'
 for name,html in [('Lernpfad-1.5',''.join(pages)),('Abschlusspruefung-1.5',page('Brüche multiplizieren',exam,1,'paper'))]:
  q=b.new_page()
  q.set_content('<!doctype html><meta charset=utf-8><title>'+name+'</title><style>'+css+'</style>'+html)
  q.evaluate('document.fonts.ready')
  gaps=q.evaluate('Array.from(document.querySelectorAll("main"),m=>Math.round(m.lastChild.getBoundingClientRect().top-m.lastChild.previousElementSibling.getBoundingClientRect().bottom))')
  print(name,gaps)
  q.pdf(path=str(root/(name+'.pdf')),print_background=True,prefer_css_page_size=True)
  assert min(gaps)>3,gaps
