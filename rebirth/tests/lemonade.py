"""Known results and interaction tests for chapter 1.5."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
answers=[(1,2),(4,),(3,4),(1,2),(6,5),(3,),(1,2),(3,10),1,(3,10),(6,35),(1,6),(5,14),(1,6),(6,35),(1,6),(1,4),(7,3),2,(3,8),(3,2),(125,250),(5,6),(6,35),(3,10),(2,9),(1,2)]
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
  def capture(name,delay=300):
   t.wait_for_timeout(delay);t.screenshot(path='/tmp/'+name+str(w)+'.png')
  def fill(values):
   for j,n in enumerate(values):t.fill('#in'+str(j),str(n))
  def resume():
   t.reload();t.wait_for_function('ready');t.click('#quest')
  if w==320:
   t.click('#map');click('Lernweg');click('1.5 · Brüche multiplizieren')
  else:
   t.evaluate('()=>{s.chapter=4;s.growth=8;s.garland=true;s.step=21;s.marks=[true,true,true,true,true];caption();save();lesson()}')
   if w==1280:resume()
   else:click('Weiter zu 1.5')
  capture('lemonIntro',800)
  click('Rezept öffnen')
  for i,v in enumerate(answers,1):
   assert t.evaluate('s.chapter===5&&s.step')==i,(i,errors,t.inner_text('#body'))
   if i==3:
    for _ in range(3):t.click('#visual button')
   if i in (7,8):
    for j in range(3 if i==7 else 2):t.click('.areaLab button:nth-child(%d)'%(j+1))
    click('In Zeilen teilen')
    for j in range(2 if i==7 else 3):t.click('.areaLab button:nth-child(%d)'%(j+1))
    if w==390 and i==7:
     resume();fill([5,7]);click('Prüfen')
     assert 'addiert' in t.inner_text('#feedback')
     fill([6,12]);click('Prüfen');assert 'Wert stimmt' in t.inner_text('#feedback')
     click('Lernheft');click('Zurück')
    assert t.locator('.overlap').count()==6
   if i==12:
    for j in (0,3,2,1):t.click('[data-k="%d"]'%j)
    assert t.evaluate('s.draft.numbers.join()')=='1,2,1,3'
   if i>=23:assert not t.locator('.quiet').count()
   if isinstance(v,int):t.click('[data-j="%d"]'%v)
   else:fill((6,20) if w==390 and i==25 else v)
   if w in (320,390) and i in (1,3,6,7,8,12,22):capture('drink%d-'%i)
   t.click('.go')
   if i<=22:
    assert t.evaluate('!!s.draft.ok'),(i,errors,t.inner_text('#body'))
    if i==19:
     assert t.evaluate('!s.dispenser')
     if w==390:resume()
     capture('place',800);click('Krug bereitstellen');capture('empty',810)
    if i==22:
     assert t.evaluate('s.batch.join()')=='375,1500,125,250'
     t.click('.go');assert t.evaluate('s.poured')==0
     for j,n in enumerate([375,1500,125,250]):
      t.fill('.meter input',str(n))
      if w==390 and j==1:
       resume();assert t.input_value('.meter input')=='1500'
      if j in (1,3):capture('pour%d-'%j)
      t.click('.go')
      if j==1 and w==390:capture('stream',500)
      t.wait_for_selector('.go:enabled')
      assert t.evaluate('s.poured')==j+1
     capture('lemonDone',800)
    t.click('.go')
  assert t.evaluate('s.marks.filter(Boolean).length')==(4 if w==390 else 5)
  if w==390:
   click('Fehler nacharbeiten');fill((3,10));click('Prüfen');click('Weiter')
   assert t.evaluate('!s.review.length&&!s.marks[2]')
  click('Lernweg')
  if w!=320:
   t.locator('#panel').get_by_text('1.4 · Addieren',exact=False).click()
   assert t.evaluate('s.step===21&&s.garland&&s.poured===4')
   click('Weiter zu 1.5')
   assert t.evaluate('s.step===28&&s.dispenser')
  assert not errors,errors
  print(w,'OK',flush=True);t.close()
