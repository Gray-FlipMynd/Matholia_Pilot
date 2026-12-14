"""Check click access, roof occlusion and exit from the pergola."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
    for w,h in [(1220,730),(390,844)]:
        page=browser.new_page(viewport=dict(width=w,height=h),has_touch=True)
        page.goto(Path('Lindenhain.html').resolve().as_uri())
        page.wait_for_function('ready')
        page.evaluate('route(300,630)')
        page.wait_for_function('!path.length && Math.abs(cx-s.x-Math.min(96,width/scale*.16))<2')
        point=page.evaluate('[(220-left)*scale,(720-viewY)*scale]')
        page.touchscreen.tap(*point)
        page.wait_for_function('!path.length && !panel.open && Math.hypot(s.x-220,s.y-720)<9',timeout=5000)
        # Compare against a background-only frame underneath and above the roof.
        result=page.evaluate("""()=>{
          const raf=requestAnimationFrame, original=sprite;
          requestAnimationFrame=()=>{};
          try {
            cx=s.x+Math.min(96,width/scale*.16);cy=s.y-60;
            function samples(){
              draw(1000);
              return [620,686].map(y=>ctx.getImageData((211-left)*scale,(y-viewY)*scale,16*scale,16*scale).data)
            }
            const a=samples();
            sprite=(...args)=>{if(args[0]>=12)original(...args)};
            const b=samples();
            return a.map((data,i)=>data.reduce((n,v,j)=>n+(Math.abs(v-b[i][j])>10),0));
          } finally {requestAnimationFrame=raf;sprite=original}
        }""")
        assert result[0]>25 and result[1]==0,result
        assert page.evaluate('!free(266,825)&&!free(120,800)&&free(280,780)')
        for x,y in [(255,880),(365,640),(1410,465)]:
            page.evaluate(f'route({x},{y})')
            page.wait_for_function(f'!path.length && Math.hypot(s.x-{x},s.y-{y})<10',timeout=18000)
        print(w,'pergola OK')
        page.close()
