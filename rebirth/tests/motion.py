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
    browser.close()
