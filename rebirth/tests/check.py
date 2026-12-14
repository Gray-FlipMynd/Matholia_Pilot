import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(**({"executable_path":os.environ["CHROME"]} if os.getenv("CHROME") else {}))
 for w,h in [(1350,820),(390,844),(820,600)]:
  t=b.new_page(viewport=dict(width=w,height=h))
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  t.set_default_timeout(4500)
  t.goto(Path('Lindenhain.html').resolve().as_uri())
  t.wait_for_function('ready')
  t.click('#quest')
  t.get_by_text('Holz',exact=True).click()
  t.click('[data-j="0"]')
  t.reload()
  t.wait_for_function('ready')
  t.click('#quest')
  assert t.get_attribute('[data-j="0"]','aria-pressed')=='true'
  t.click('.go')
  t.click('.go')
  for i in range(90):
   assert not errors,errors
   if 'Erstversuch' in t.text_content('small'):break
   t.evaluate("""()=>{
    if(s.draft.ok)return document.querySelector('.go').click()
    let task=current()
    task.fields.forEach((f,i)=>{
      let v=task.solution[i]
      if(task===tasks[checkpoint]&&s.step<=tasks.length&&innerWidth===390)v=5
      if(task.g===18&&!s.extra&&innerWidth===390&&!s.draft.errors){
       v=2;document.querySelector('.quiet').click()
      }
      const tap=j=>document.querySelector('[data-j="'+j+'"]').click()
      if(f.pots)for(let j=0;j<20;j++)tap(j%4)
      else if(f.tiles)for(let j=0;j<v;j++)tap(j)
      else if(f.choices)tap(v)
      else {let a=$('in'+i);a.value=v;a.dispatchEvent(new Event('input'))}
    })
    document.querySelector('.go').click()
   }""")
   assert t.evaluate('panel.scrollWidth<=panel.clientWidth+1'),t.inner_text('h2')
   if t.evaluate('!!document.querySelector("#photo")&&[3,8].includes(s.growth)||!!current()?.mix&&!s.draft.ok'):
    t.wait_for_timeout(450)
    t.screenshot(path='/tmp/view%d-%s.png'%(w,t.evaluate('s.growth')))
  assert t.evaluate('s.marks.filter(Boolean).length')==(4 if w==390 else 5),t.inner_text('#body')
  if w==390:
   t.click('.go');t.fill('#in0','8');t.click('.go');t.click('.go')
   assert t.evaluate('s.review.length===0&&s.growth===8&&s.marks[0]===false')
  t.click('#close');t.click('#options');t.get_by_text('Neustart',exact=True).click()
  t.get_by_text('Zurücksetzen',exact=True).click()
  assert t.evaluate('s.step===0&&s.growth===0')
  print(w,'ok');t.close()
