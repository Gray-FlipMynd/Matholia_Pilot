"""Placement is explicit, persistent and independent of how chapter 1.2 starts."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
    for w,h in [(390,844),(1280,760),(320,620),(740,360)]:
        t=browser.new_page(viewport=dict(width=w,height=h),has_touch=True,
            reduced_motion='reduce' if w==320 else 'no-preference')
        t.set_default_timeout(6000)
        errors=[]
        t.on('pageerror',lambda e: errors.append(str(e)))
        t.goto(Path('Lindenhain.html').resolve().as_uri())
        t.wait_for_function('ready')
        def tap(label):t.get_by_text(label,exact=True).tap()
        t.tap('#map');tap('Lernweg');tap('1.2 · Erweitern und Kürzen')
        t.wait_for_timeout(350)
        t.screenshot(path=f'/tmp/before{w}.png')
        tap('Plan untersuchen');tap('Plan prüfen')
        assert t.evaluate('!s.nursery&&!placing()')
        t.fill('#in0','3');tap('Plan prüfen')
        assert t.evaluate('placing()&&!s.nursery')
        if w==390:
            t.tap('#close')
            assert t.evaluate('!s.nursery&&!placing()')
            t.reload();t.wait_for_function('ready');t.tap('#quest')
            assert t.evaluate('placing()&&!s.nursery')
        t.wait_for_timeout(960)
        t.screenshot(path=f'/tmp/site{w}.png')
        print(w,t.evaluate('[box.scrollHeight-box.clientHeight,panel.getBoundingClientRect().top]'),flush=True)
        tap('Kasten hier aufstellen')
        assert t.evaluate('placing()&&s.nursery===1')
        t.wait_for_timeout(700)
        t.screenshot(path=f'/tmp/placed{w}.png')
        if w==390:
            t.reload();t.wait_for_function('ready');t.tap('#quest')
            assert not t.get_by_text('Kasten hier aufstellen').count()
        tap('Weiter zum Pflanzplan')
        assert t.evaluate('s.step===2&&s.nursery===1&&!placing()')
        assert not errors,errors
        t.close()
