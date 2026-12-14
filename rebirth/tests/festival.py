"""Tap the real pavilion and check saves, direct entry and replay isolation."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 for w,h in [(390,844),(740,360),(320,620),(1280,760)]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=2 if w==390 else 1,has_touch=True,reduced_motion='reduce')
  t.set_default_timeout(10000)
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  t.goto(Path('Lindenhain.html').resolve().as_uri())
  t.wait_for_function('ready')
  t.evaluate("""()=>{Object.assign(s,{chapter:6,step:15,draft:{ok:true,ml:125},growth:8,watered:true,garland:true,dispenser:true,poured:4});lesson()}""")
  t.click('.go')
  for i,group in enumerate([1,0,2]):
   t.wait_for_function('n=>groupTargets.length===5*n',arg=3-i)
   point=t.evaluate('i=>groupTargets.filter(p=>p.group===i)[i===0?2:0]',group)
   assert point['y']<t.locator('#panel').bounding_box()['y'] or w==740,point
   t.touchscreen.tap(point['x'],point['y'])
   assert t.evaluate('cupsGiven()')==4*(i+1),(w,i,point,errors)
   if i==1:
    t.reload();t.wait_for_function('ready');t.click('#quest')
  t.evaluate("""()=>{s.step=21;s.draft={};s.marks=[true,true,true,true,false];s.review=[19];save();lesson()}""")
  t.get_by_text('Zum Ergebnis',exact=True).click()
  before=t.evaluate('JSON.stringify(s)')
  t.get_by_text('Kapitel wiederholen',exact=True).click()
  t.reload();t.wait_for_function('ready');t.click('#quest')
  assert t.evaluate('!!s.original&&!s.served&&!s.tables&&s.marks.length===0')
  t.click('#close');t.click('#map');t.get_by_text('Wiederholung beenden',exact=True).click()
  assert t.evaluate('JSON.stringify(s)')==before
  assert not errors,errors
  print('Touch and restore OK',w,flush=True)
  t.close()
