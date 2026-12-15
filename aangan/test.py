import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
 t=b.new_page(reduced_motion='reduce')
 errors=[]
 t.on('pageerror',lambda err:errors.append(str(err)))
 from pathlib import Path
 t.goto(Path('aangan/index.html').resolve().as_uri())
 t.evaluate('document.fonts.ready')
 for w,h in [(1360,800),(320,568),(390,844)]:
  t.set_viewport_size(dict(width=w,height=h))
  t.screenshot(path=f'/tmp/a{w}.jpg')
  assert t.evaluate('document.body.scrollWidth<=innerWidth')
 t.click('#info');t.click('form button')
 t.click('#start');t.screenshot(path='/tmp/pair.jpg')
 t.click('.next');t.screenshot(path='/tmp/unlit.jpg')
 t.click('[data-w="1"]');t.click('#light')
 t.wait_for_timeout(300);t.screenshot(path='/tmp/lit.jpg')
 with t.expect_download() as item:t.click('#save')
 item.value.save_as('/tmp/diya.jpg')
 t.reload();assert t.is_visible('#save')
 t.click('#lang');t.screenshot(path='/tmp/hindi.jpg')
 t.click('#change');t.click('#light')
 t.emulate_media(reduced_motion='no-preference')
 t.click('footer a');t.wait_for_timeout(1300);t.click('#again');t.wait_for_timeout(1300)
 assert t.evaluate('Math.abs(scrollY-document.querySelector("#wishes").offsetTop)<5')
 t.screenshot(path="/tmp/normal.jpg")
 assert not errors,errors
 print('passed')
