import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-gpu'])
 t=b.new_page(reduced_motion='reduce')
 errors=[]
 t.on('pageerror', lambda e:errors.append(str(e)))
 t.goto(Path('index.html').resolve().as_uri())
 t.evaluate('document.fonts.ready')
 for w,h in [(320,568),(390,844),(768,1024),(1440,900),(844,390)]:
  t.set_viewport_size(dict(width=w,height=h))
  assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.set_viewport_size(dict(width=1200,height=630))
 t.reload()
 t.set_viewport_size(dict(width=390,height=844))
 t.click('#enter');assert t.is_hidden('#gate')
 t.click('#music');assert t.get_attribute('#music','aria-pressed')=='false'
 t.reload();assert t.is_visible('#gate');t.click('#skip')
 t.click('#language');assert t.locator('html').get_attribute('lang')=='hi'
 t.click('#language');t.click('#replay');t.click('#skip')
 t.evaluate("""wedding.events.slice(0,2).forEach((e,i)=>{e.confirmed=true;e.start='2030-01-0'+(3-i)+'T12:00:00+05:30';e.maps='https://maps.app.goo.gl/test'});wedding.start=wedding.events[0].start;render()""")
 assert t.inner_text('article:first-child h3')=='Mehendi'
 assert '063000Z' in t.get_attribute('article a[download]','href')
 assert t.locator('article a[target]').count()==2
 assert t.inner_text('#count')
 t.reload();t.emulate_media(media='screen',reduced_motion='no-preference')
 t.focus('#enter');t.keyboard.press('Enter')
 t.wait_for_selector('#gate',state='hidden',timeout=3500)
 t.locator('#family').evaluate('el=>el.scrollIntoView()');t.wait_for_timeout(250)
 assert float(t.locator('.sunset').evaluate('el=>getComputedStyle(el).opacity'))>.95
 t.evaluate('window.scrollTo(0,document.body.scrollHeight)');t.wait_for_timeout(250)
 assert float(t.locator('.dusk').evaluate('el=>getComputedStyle(el).opacity'))>.95
 t.emulate_media(media='print');assert t.is_hidden('nav');assert len(t.pdf(format='A4'))>10000
 assert not errors,errors
 print('passed')
