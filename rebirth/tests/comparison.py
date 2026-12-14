"""Follow the chapter bridge, adjust water, correct a mistake and resume after watering."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
answers=[2,4,2,0,0,2,(8,9),0,1,2,0,1,1,0,2,1,0,0]
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
 for w,h in [(390,844),(1280,760),(320,620)]:
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce' if w==320 else 'no-preference')
  t.set_default_timeout(6500)
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  t.goto(os.getenv('URL') or Path('Lindenhain.html').resolve().as_uri())
  t.wait_for_function('ready')
  def click(label):t.locator('#panel').get_by_text(label,exact=True).click()
  def capture(name,delay=330):
   t.wait_for_timeout(delay)
   t.screenshot(path='/tmp/'+name+str(w)+'.png')
  if w==320:
   t.click('#map');click('Lernweg');click('1.3 · Brüche vergleichen')
  else:
   t.evaluate('()=>{s.chapter=2;s.nursery=4;s.step=20;s.marks=[true,true,true,true,true];caption();save();lesson()}')
   capture('handoff')
   if w==390:click('Weiter zu 1.3')
   else:
    t.click('#close');t.reload();t.wait_for_function('ready');t.click('#quest')
  capture('intro',840)
  click('Krüge vergleichen')
  for i,v in enumerate(answers,1):
   assert t.evaluate('s.chapter===3&&s.step')==i,(i,errors,t.inner_text('#body'))
   if i==2:
    t.fill('#in0','3');click('Prüfen')
    assert t.evaluate('!!s.draft.errors')
    click('Lernheft');click('Zurück')
    t.reload();t.wait_for_function('ready');t.click('#quest')
    assert t.input_value('#in0')=='3'
    t.fill('#in0',str(v))
   elif i==7:
    for j,n in enumerate(v):t.fill('#in'+str(j),str(n))
   else:
    if i==13:
     t.click('[data-j="0"]');click('Prüfen')
     assert t.evaluate('!s.watered&&!s.draft.ok')
    t.click('[data-j="%d"]'%(2 if i==14 and w==390 else v))
   if i in (2,3,7,13) and w!=1280:capture('compare'+str(i)+'-')
   if i>13:assert not t.locator('.quiet').count()
   t.click('.go')
   if i<=13:
    assert t.evaluate('!!s.draft.ok'),(i,t.inner_text('#body'))
    if i==13:
     assert t.evaluate('!s.watered')
     if w==390:
      t.click('#close');t.reload();t.wait_for_function('ready');t.click('#quest')
     t.wait_for_timeout(720);click('Jetzt gießen')
     assert t.evaluate('s.watered')
     capture('bloom',1800)
     if w==390:
      t.reload();t.wait_for_function('ready');t.click('#quest')
      assert not t.locator('#panel').get_by_text('Jetzt gießen').count()
    t.click('.go')
  assert t.evaluate('s.marks.filter(Boolean).length')==(4 if w==390 else 5)
  if w==390:
   click('Fehler nacharbeiten');t.click('[data-j="0"]');click('Prüfen');click('Weiter')
   assert t.evaluate('s.review.length===0&&!s.marks[0]')
  click('Lernweg')
  if w!=320:
   t.locator('#panel').get_by_text('1.2 · Erweitern',exact=False).click()
   assert t.evaluate('s.step===20&&s.nursery===4&&s.watered')
   click('Weiter zu 1.3')
   assert t.evaluate('s.step===19&&s.watered')
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
