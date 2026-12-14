"""Chapter 1.6 with independent answers, restart and review."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
answers=[(4,),(3,),(6,),(3,),(1,4),(3,8),(3,2),(1,5),(9,8),(6,5),(5,12),(5,4),(4,15),(10,9),(12,),(5,),(5,32),(15,14),(4,15),(5,)]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 for w,h in [(390,844),(320,620),(1280,760)]:
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce' if w==320 else 'no-preference')
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  t.set_default_timeout(5000)
  t.goto(Path('Lindenhain.html').resolve().as_uri())
  t.wait_for_function('ready')
  def click(label):t.locator('#panel').get_by_text(label,exact=True).click()
  def fill(v):
   for j,n in enumerate(v):t.fill('#in'+str(j),str(n))
  def resume():
   t.reload();t.wait_for_function('ready');t.click('#quest')
  def capture(name):
   if w==390:
    t.wait_for_timeout(800);t.screenshot(path='/tmp/div-'+name+'.png')
  if w==320:
   t.click('#map');click('Lernweg');click('1.6 · Brüche dividieren')
  else:
   t.evaluate('()=>{Object.assign(s,{chapter:5,step:28,growth:8,garland:true,dispenser:true,poured:4,marks:Array(5).fill(true)});save();lesson()}')
   click('Weiter zu 1.6')
  capture('intro')
  click('Portionen planen')
  for i,v in enumerate(answers,1):
   assert t.evaluate('s.chapter===6&&s.step')==i,(i,errors)
   if i<=4:
    click('Becher füllen')
    if i==3:
     resume();assert t.evaluate('s.draft.filled')==1
     click('Becher füllen');capture('jug')
   if i==9:
    click('Lernheft');click('Zurück')
    fill((1,2));click('Prüfen');assert 'Teiler' in t.inner_text('#feedback')
    fill((18,16));click('Prüfen');assert 'Kürze' in t.inner_text('#feedback')
    capture('rule')
   if i>15:assert not t.locator('.quiet').count()
   fill((1,2) if i==18 else v);t.click('.go')
   if i<=15:
    assert t.evaluate('s.draft.ok'),(i,errors,t.inner_text('#body'))
    if i==15:
     t.fill('.meter input','150');click('Ausschenken')
     assert not t.evaluate('!!s.served')
     resume();assert t.input_value('.meter input')=='150'
     t.fill('.meter input','125');capture('pour');click('Ausschenken')
     for j,name in enumerate(['Beeren','Blüten','Sterne']):
      click(name)
      assert t.evaluate('cupsGiven()')==4*(j+1)
      if j==0:resume()
     capture('served')
    t.click('.go')
  assert t.evaluate('s.marks.join()')=='true,true,false,true,true'
  click('Zum Ergebnis');click('Fehler nacharbeiten');fill((15,14));click('Prüfen');click('Weiter')
  assert t.evaluate('s.served&&!s.review.length&&!s.marks[2]')
  if w!=320:
   click('Lernweg');t.get_by_text('1.5 · Brüche multiplizieren',exact=False).click()
   assert t.evaluate('s.step===28&&s.poured===4')
   click('Weiter zu 1.6');assert t.evaluate('s.step===21')
  assert not errors,errors
  print(w,'OK',flush=True);t.close()
