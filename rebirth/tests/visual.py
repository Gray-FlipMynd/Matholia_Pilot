"""Regression checks for the wind layers and task layouts in the offline build."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
    page = browser.new_page(viewport=dict(width=1585, height=992))
    page.goto(Path('Lindenhain.html').resolve().as_uri())
    page.wait_for_function('ready')
    for font in ['700 26px Lora','450 17px "Source Sans 3"','670 18px "Source Sans 3"']:
        assert page.evaluate('async f => (await document.fonts.load(f)).length > 0', font)
    page.evaluate('s.step=13; lesson()')
    for selector, family in [('h2','Lora'),('section','Source Sans 3'),('input','Source Sans 3'),('.go','Source Sans 3'),('small','Source Sans 3')]:
        assert family in page.locator('#panel '+selector).first.evaluate('el => getComputedStyle(el).fontFamily')
    result = page.evaluate('''() => {
      requestAnimationFrame=()=>{}
      scale=1;left=0;viewY=0
      function plants(time) {
        ctx.clearRect(0,0,1585,992)
        branches(time);branches(time,true)
        s.growth=5;bed(time)
        return new Uint32Array(ctx.getImageData(0,0,1585,992).data.buffer)
      }
      const a=plants(1), b=plants(2.7), changes={}
      for(const [name,x,y,w,h] of [
        ['crown',0,200,290,220],['window',230,222,64,35],
        ['sunflowers',730,178,90,120],['greenhouse',1020,150,108,97],
        ['reeds',1240,565,100,106],['vines',105,641,278,98],
        ['south',860,907,290,80],['east',1450,500,130,420],
        ['bed',960,580,172,78],['table',241,745,45,56]]){
        let n=0
        for(let i=y;i<y+h;i++)for(let j=x;j<x+w;j++)if(a[i*1585+j]!==b[i*1585+j])n++
        changes[name]=n
      }
      return changes
    }''')
    print(result, flush=True)
    assert min(result.values())>40
    page.evaluate("""async () => {
      const bark = new Image()
      bark.src=getComputedStyle(panel,'::after').borderImageSource.slice(5,-2)
      await bark.decode()
      if (bark.naturalWidth!==1254) throw Error('Missing frame')
    }""")
    for w,h in [(320,620),(390,844),(820,600),(1350,820)]:
        page.set_viewport_size(dict(width=w,height=h))
        overflow = page.evaluate('''() => {
          const errors=[]
          for(const chapter of [1,2,3,4,5,6]){
          s.chapter=chapter
          for(s.step=0;s.step<=activeTasks().length;s.step++){
            s.draft={};lesson()
            const r=panel.getBoundingClientRect()
            const u=Math.min(.48,innerWidth*.00072,innerHeight*.0006)
            if(r.left<105*u || r.right+144*u>innerWidth ||
               r.top<96*u || r.bottom+116*u>innerHeight)errors.push('frame '+s.step)
            if(box.scrollWidth>box.clientWidth+1)errors.push(s.step)
            if(chapter===1 && [13,26,28].includes(s.step) && box.scrollHeight>box.clientHeight+1)errors.push("height "+s.step)
          }
          }
          return errors
        }''')
        assert not overflow,(w,overflow)
        print(w,'all question widths OK')
