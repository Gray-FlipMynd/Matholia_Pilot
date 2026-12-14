"""Check linden occlusion in the actual canvas, then walk back to the bench."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
    for w,h in [(1220,730),(390,844)]:
        page = browser.new_page(viewport=dict(width=w,height=h),has_touch=True)
        page.goto(Path('Lindenhain.html').resolve().as_uri())
        page.wait_for_function('ready')
        page.evaluate('route(300,545)')
        page.wait_for_function('!path.length')
        assert page.evaluate('Math.hypot(s.x-300,s.y-545)<8')
        # Render the same frame with and without the player. Compare only
        # inside the canopy and on the open grass below it.
        hidden, visible = page.evaluate('''() => {
          const saved=requestAnimationFrame, original=sprite;
          requestAnimationFrame=()=>{};
          try {
            cx=390;cy=480;
            function sample(){
              draw(1000);
              return [[287,430,23,20],[287,505,24,28]].map(([x,y,w,h])=>
                ctx.getImageData((x-left)*scale,(y-viewY)*scale,w*scale,h*scale).data);
            }
            const a=sample();
            sprite=(...args)=>{if(args[0]>=12)original(...args)};
            const b=sample();
            return a.map((data,i)=>data.reduce((n,v,j)=>n+(Math.abs(v-b[i][j])>10),0));
          } finally {requestAnimationFrame=saved;sprite=original}
        }''')
        assert hidden==0 and visible>30,(hidden,visible)
        page.evaluate('route(250,490)')
        page.wait_for_function('!path.length')
        assert page.evaluate('s.x<=255 && s.y<=495')
        page.keyboard.down('ArrowRight')
        page.wait_for_function('s.x>=355')
        page.keyboard.up('ArrowRight')
        page.tap('#map')
        page.get_by_text('Bank',exact=True).tap()
        page.get_by_text('Unter der Linde',exact=True).wait_for(timeout=5000)
        page.tap('#close')
        page.evaluate('route(190,634)')
        page.wait_for_function('!path.length')
        assert page.evaluate('s.x<200 && s.y>625 && !free(220,575)')
        print(w,'OK')
        page.close()
