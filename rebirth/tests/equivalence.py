"""Play both chapter entry paths and verify independent progress and review."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
 for w,h in [(390,844),(1280,800),(320,620)]:
  t=b.new_page(viewport=dict(width=w,height=h))
  t.set_default_timeout(5000)
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  t.goto(Path('Lindenhain.html').resolve().as_uri())
  t.wait_for_function('ready')
  def click(label):t.locator('#panel').get_by_text(label,exact=True).click()
  if w==390:
   t.evaluate('()=>{s.step=34;s.growth=8;s.marks=[true,true,true,true,true];lesson()}')
   click('Weiter zu 1.2')
  else:
   t.evaluate('()=>{s.step=3;s.draft={picked:[0],values:[1]};save()}')
   t.click('#map');click('Lernweg');click('1.2 · Erweitern und Kürzen')
  click('Plan untersuchen')
  t.fill('#in0','3')
  t.reload();t.wait_for_function('ready');t.click('#quest')
  assert t.input_value('#in0')=='3'
  for _ in range(60):
   assert not errors,errors
   if t.evaluate('placing()'):
    click('Weiter zum Pflanzplan' if t.evaluate('!!s.nursery') else 'Kasten hier aufstellen')
    continue
   if 'Erstversuch' in t.text_content('small'):break
   assert t.evaluate('box.scrollWidth<=box.clientWidth+1'),t.inner_text('#body')
   if t.evaluate('([1,13].includes(s.step)&&!s.draft.ok)||(s.step===14&&s.draft.ok)'):
    t.wait_for_timeout(450)
    t.screenshot(path='/tmp/ch%d-%d.png'%(w,t.evaluate('s.step')))
   if t.evaluate('s.step===10&&!s.draft.ok'):
    t.fill('#in0','10');t.fill('#in1','16');click('Prüfen')
    assert 'Anteil stimmt' in t.inner_text('#feedback')
   t.evaluate("""()=>{
    if(s.draft.ok)return document.querySelector('.go').click()
    const task=current()
    task.fields.forEach((f,i)=>{
      let v=task.solution[i]
      if(innerWidth===390&&s.step===15&&i===0)v=99
      const tap=j=>document.querySelector('[data-j="'+j+'"]').click()
      if(f.tiles)[0,2,4,5].forEach(tap)
      else if(f.choices)tap(v)
      else {let a=$('in'+i);a.value=v;a.dispatchEvent(new Event('input'))}
    })
    document.querySelector('.go').click()
   }""")
  assert t.evaluate('s.marks.length===5&&s.nursery===4&&s.berryPairs.join()==="0,2,4,5"'),t.inner_text('#body')
  if w==390:
   click('Fehler nacharbeiten');t.fill('#in0','12');t.fill('#in1','28');click('Prüfen');click('Weiter')
   assert t.evaluate('!s.review.length&&!s.marks[0]')
  click('Lernweg');t.get_by_text('1.1 · Bruchteile bestimmen',exact=False).click()
  assert t.evaluate('s.step===34&&s.marks.every(Boolean)&&s.growth===8' if w==390 else 's.step===3&&s.draft.picked[0]===0')
  t.click('#close');t.click('#map');click('Lernweg');t.get_by_text('1.2 · Erweitern',exact=False).click()
  assert t.evaluate('s.step===20&&s.marks.length===5')
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
