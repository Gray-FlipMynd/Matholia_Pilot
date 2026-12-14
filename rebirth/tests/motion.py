"""Verify movement, grounded feet and reduced motion in the offline game."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'))
    page = browser.new_page()
    page.goto(Path('Lindenhain.html').resolve().as_uri())
    page.wait_for_function('ready')
    for mode in ('no-preference', 'reduce'):
        page.emulate_media(reduced_motion=mode)
        counts = page.evaluate('''() => {
          const a=document.createElement('canvas')
          a.width=a.height=156
          const c=a.getContext('2d')
          const frames=[.1,.5,1.4,2.5,4.7].map(t=>{
            c.clearRect(0,0,156,156)
            guest(c,0,78,152,145,t)
            return [a.toDataURL(),c.getImageData(0,131,156,25).data.join()]
          })
          return [0,1].map(i=>new Set(frames.map(f=>f[i])).size)
        }''')
        assert counts[1] == 1, (mode, 'feet moved')
        assert (counts[0] == 1) == (mode == 'reduce'), (mode, counts)
        print(mode, counts)
    # Reproduce a phone requesting reduced motion, then opt in for actors only.
    page.set_viewport_size(dict(width=390,height=844))
    page.click('#options')
    assert page.inner_text('#motionState') == 'System · Aus'
    page.select_option('#actorMotion','on')
    page.wait_for_function("actorsOn() && !windOn() && $('motionState').textContent==='Aktiv'")
    page.reload()
    page.wait_for_function('ready && actorsOn() && !windOn()')
    page.wait_for_timeout(600)
    x,y=page.evaluate('[(842-left)*scale,(580-viewY)*scale]')
    page.mouse.click(x,y)
    page.wait_for_selector('#panel[open] canvas.portrait',timeout=5000)
    def frame():
        return page.locator('canvas.portrait').evaluate('el=>el.toDataURL()')
    initial=frame()
    page.wait_for_timeout(350)
    assert initial!=frame()
    page.click('#close')
    page.click('#options')
    assert page.input_value('#actorMotion')=='on'
    page.select_option('#actorMotion','off')
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_function("!actorsOn() && $('motionState').textContent==='Aus'")
    initial=frame()
    page.wait_for_timeout(350)
    assert initial==frame()
    page.select_option('#actorMotion','auto')
    page.wait_for_function("actorsOn() && $('motionState').textContent==='System · Aktiv'")
    print('Settings, persistence, portrait and Mila tap OK')
    browser.close()
