from playwright.sync_api import sync_playwright
import ast,pathlib,sys,os
ans={}
for n,k in enumerate(['comparison','garland','lemonade','division'],3):
 ans[n]=ast.literal_eval(pathlib.Path('rebirth/tests/'+k+'.py').read_text().split('answers=')[1].split('with sync')[0].strip())
w=int(sys.argv[1]) if len(sys.argv)>1 else 390
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 t=b.new_page(viewport=dict(width=w,height=844 if w==390 else 760),reduced_motion='reduce' if w!=390 else 'no-preference')
 t.set_default_timeout(8000)
 errors=[];t.on('pageerror',lambda e: errors.append(str(e)))
 t.goto(pathlib.Path('Lindenhain.html').resolve().as_uri());t.wait_for_function('ready')
 def click(x):t.locator('#panel').get_by_text(x,exact=True).click()
 def snap(x):
  t.wait_for_timeout(800);t.screenshot(path='/tmp/walk%d-%s.png'%(w,x))
 def resume():
  t.reload();t.wait_for_function('ready');t.click('#quest')
 def go():t.locator('#panel .go').first.click()
 t.click('#quest');click('Holz')
 for ch in range(1,7):
  if ch>1:
   assert t.evaluate('chapter()')==ch
   print('intro',t.inner_text('#body')[:240]);snap('intro'+str(ch));go()
  count=t.evaluate('activeTasks().length')
  for i in range(1,count+1):
   assert t.evaluate('[chapter(),s.step,!!s.draft.ok]')==[ch,i,False],(i,t.inner_text('#body'))
   if ch==5:
    if i==3:
     for _ in range(3):t.click('#visual button')
    if i in (7,8):
     for j in range(3 if i==7 else 2):t.click('.areaLab button:nth-child(%d)'%(j+1))
     click('In Zeilen teilen')
     for j in range(2 if i==7 else 3):t.click('.areaLab button:nth-child(%d)'%(j+1))
   v=ans[ch][i-1] if ch>=3 else t.evaluate('current().solution')
   if type(v)==int:v=[v]
   t.evaluate("""values=>{
    current().fields.forEach((f,i)=>{
     let v=values[i],tap=j=>document.querySelector('[data-j="'+j+'"]').click()
     if(f.pots)for(let j=0;j<20;j++)tap(j%4)
     else if(f.tiles)for(let j=0;j<v;j++)tap(j)
     else if(f.choices)tap(v)
     else {let a=$('in'+i);a.value=v;a.dispatchEvent(new Event('input'))}
    });document.querySelector('.go').click()
   }""",v)
   if i>count-5:continue
   assert t.evaluate('!!s.draft.ok'),(ch,i,t.inner_text('#body'))
   action={(2,1):'Kasten hier aufstellen',(3,13):'Jetzt gießen',(4,15):'Kette aufhängen',(5,19):'Krug bereitstellen',(6,15):'Ausschenken'}.get((ch,i))
   if action:
    if ch==6:t.fill('.meter input','125')
    resume();snap('before'+str(ch));click(action);t.wait_for_selector('.go:enabled');snap('after'+str(ch))
    resume();assert not t.get_by_text(action,exact=True).count()
    if ch==6:
     for j,label in enumerate(['Blüten','Sterne','Beeren']):
      click(label);t.wait_for_selector('.go:enabled')
      assert t.evaluate('cupsGiven()')==4*(j+1)
      if j==1:resume()
     snap('toast')
   if ch==5 and i==22:
    go()
    for j,d in enumerate([375,1500,125,250]):
     t.fill('.meter input',str(d));go();t.wait_for_selector('.go:enabled')
     assert t.evaluate('s.poured')==j+1
    snap('mixed')
   t.wait_for_selector('.go:enabled')
   t.evaluate("document.querySelector('.go').click()")
  print('summary',ch,t.evaluate('[s.step,s.marks,s.growth,s.nursery,s.watered,s.garland,s.poured,s.served]'))
  assert t.evaluate('s.marks.length===5&&s.marks.every(Boolean)')
  if ch==6:
   snap('celebrate');click('Zum Ergebnis')
  snap('result'+str(ch))
  if ch<6:
   if w==390:click('Weiter zu 1.'+str(ch+1))
   else:resume()
 resume()
 assert t.evaluate('s.served&&s.garland&&s.watered&&s.poured===4&&s.nursery===4&&s.growth===8&&Object.keys(s.records).length===5')
 print('COMPLETE',t.evaluate('s.attempts.length'))

 for ch in range(6,0,-1):
  click('Lernweg')
  t.locator('#panel').get_by_text('1.'+str(ch)+' · ',exact=False).first.click()
  before=t.evaluate('JSON.stringify(s)')
  click('Kapitel wiederholen')
  if ch==1:click('Holz')
  else:go()
  assert t.evaluate('s.step===1&&!!s.original')
  if ch==6:resume()
  t.click('#close');t.click('#map');click('Wiederholung beenden')
  assert t.evaluate('JSON.stringify(s)')==before
 assert not errors,errors
 print('Repeat and restore OK')
