import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(**({"executable_path":os.environ["CHROME"]} if os.getenv("CHROME") else {}))
 t=b.new_page(viewport=dict(width=390,height=844),has_touch=True);t.goto(Path('Lindenhain.html').resolve().as_uri());t.wait_for_function('ready')
 errors=t.evaluate("""()=>{let a=[];for(let i=0;i<7;i++)for(let j=0;j<7;j++){
 let [,,,,,X,Y]=zones[i];s.x=X;s.y=Y;let target=zones[j];let ok=false;route(target[5],target[6],()=>ok=true)
 for(let n=0;n<800&&path.length;n++)update(.035)
 if(!ok||Math.hypot(s.x-target[5],s.y-target[6])>12)a.push([i,j,s.x,s.y])
 }return a}""");assert not errors,errors;print('49 routes OK')
 t.tap('#map');t.get_by_text('Mila',exact=True).tap();t.wait_for_selector('#panel[open]',timeout=10000);t.tap('#close');t.tap('#quest');t.get_by_text('Naturstein',exact=True).tap();t.tap('#close');t.wait_for_timeout(500);t.screenshot(path='/tmp/stone.png')
