import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(**({"executable_path":os.environ["CHROME"]} if os.getenv("CHROME") else {}))
 for w,h in [(1350,820),(390,844),(820,600)]:
  t=b.new_page(viewport=dict(width=w,height=h));t.set_default_timeout(3700);t.on('pageerror',lambda e:print(e));t.goto(Path('Lindenhain.html').resolve().as_uri());t.wait_for_function('ready');t.wait_for_timeout(500)
  def shot(n):t.screenshot(path='/tmp/g'+str(w)+str(n)+'.png')
  def click(x):t.get_by_text(x,exact=True).click()
  shot(0);t.click('#quest');click('Holz');shot(1);click('Zweite Schale dazunehmen');click('Selbst probieren')
  t.fill('#in0','5');t.reload();t.wait_for_function('ready');t.click('#quest');assert t.input_value('#in0')=='5'
  t.fill('#in1','15');click('Prüfen');assert '15 Töpfe' in t.inner_text('.success');t.reload();t.wait_for_function('ready');t.click('#quest');click('Weiter');t.fill('#in0','4');click('Prüfen');assert 'Gruppe' in t.inner_text('#feedback');assert not t.locator('.success').count();t.fill('#in0','12');click('Prüfen');assert '12 Töpfe' in t.inner_text('.success');t.wait_for_timeout(600);shot(4);click('Zum Pflanzplan')
  t.fill('#a','18');t.fill('#b','6');click('Plan prüfen');assert '18 Töpfe' in t.inner_text('.success')
  for i in [0,2,3]:t.locator('.plate button').nth(i).click()
  shot(2);click('Einpflanzen');assert 'Richtig aufgeteilt' in t.inner_text('.success');click('Zum Beet');t.wait_for_timeout(1450);shot(3);t.click('#options');click('Neustart');click('Zurücksetzen');assert t.evaluate('s.step')==0
  print(w,'ok');t.close()
