"""Known answers independent of the game's calculation, with reloads and remediation."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
answers=[(2,5,8),(5,7),(2,5,8),(3,11),(4,3),(7,12),(7,12),(1,2),(1,2),1,
         (11,20),(11,18),(3,4),(5,12),(4,3),(7,11),(3,5),(13,20),(13,24),(1,2)]
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
 for w,h in [(390,844),(1280,760),(320,620),(740,360)]:
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce' if w==320 else 'no-preference')
  t.set_default_timeout(7000)
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  t.goto(os.getenv('URL') or Path('Lindenhain.html').resolve().as_uri())
  t.wait_for_function('ready')
  def click(label):t.locator('#panel').get_by_text(label,exact=True).click()
  def capture(name,delay=330):
   t.wait_for_timeout(delay)
   t.screenshot(path='/tmp/'+name+str(w)+'.png')
  def fill(values):
   for j,n in enumerate(values):t.fill('#in'+str(j),str(n))
  def resume():
   t.reload();t.wait_for_function('ready');t.click('#quest')
  if w==320:
   t.click('#map');click('Lernweg');click('1.4 · Addieren und Subtrahieren')
  else:
   t.evaluate('()=>{s.chapter=3;s.growth=8;s.watered=true;s.step=19;s.marks=[true,true,true,true,true];caption();save();lesson()}')
   if w==1280:resume()
   else:click('Weiter zu 1.4')
  capture('pavilion',810)
  click('Wimpel verteilen')
  for i,v in enumerate(answers,1):
   assert t.evaluate('s.chapter===4&&s.step')==i,(i,errors,t.inner_text('#body'))
   if w==390:
    if i==1:
     fill([2,5,10]);click('Prüfen');assert 'Nenner bleibt' in t.inner_text('#feedback')
    if i==5:
     click('In Zwölftel teilen');resume()
     assert t.locator('.roseBand').count()==4 and t.locator('.goldBand').count()==3
     capture('split')
    if i==6:
     fill([2,7]);click('Prüfen');assert 'Nenner verrechnet' in t.inner_text('#feedback')
     click('Lernheft');click('Zurück');resume()
     assert t.input_value('#in1')=='7'
    if i==8:
     fill([3,6]);click('Prüfen');assert 'Wert stimmt' in t.inner_text('#feedback')
     fill([1,0]);click('Prüfen');assert 'null' in t.inner_text('#feedback')
    if i==15:
     fill([10,8]);click('Prüfen');assert t.evaluate('!s.garland&&!s.draft.ok')
   if i>15:assert not t.locator('.quiet').count()
   if i==10:t.click('[data-j="1"]')
   else:fill((6,10) if w==390 and i==17 else v)
   if i in (1,7,15) and w in (390,320):capture('ribbon%d-'%i)
   t.click('.go')
   if i<=15:
    assert t.evaluate('!!s.draft.ok'),(i,t.inner_text('#body'))
    if i==15:
     assert t.evaluate('!s.garland')
     if w==390:resume()
     capture('ready',820);click('Kette aufhängen')
     assert t.evaluate('s.garland')
     capture('fest',1400)
     if w==390:
      resume()
      assert not t.locator('#panel').get_by_text('Kette aufhängen').count()
    t.click('.go')
  assert t.evaluate('s.marks.filter(Boolean).length')==(4 if w==390 else 5)
  if w==390:
   click('Fehler nacharbeiten');fill((3,5));click('Prüfen');click('Weiter')
   assert t.evaluate('!s.review.length&&!s.marks[1]')
  click('Lernweg')
  if w!=320:
   t.locator('#panel').get_by_text('1.3 · Brüche',exact=False).click()
   assert t.evaluate('s.step===19&&s.watered&&s.garland')
   click('Weiter zu 1.4')
   assert t.evaluate('s.step===21&&s.garland')
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
