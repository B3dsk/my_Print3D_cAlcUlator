"""Run with python mobile.py serving localhost:8123, Playwright and system Chromium."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(locale='sk-SK',viewport={'width':390,'height':800})
 errors=[];p.on('pageerror',lambda e: errors.append(e))
 p.set_default_timeout(6000)
 p.goto('http://localhost:8123/')
 for price,g in [(18,750),(10,250),(12,250)]:
  p.click('.material button:last-child')
  p.fill('#custom','Test')
  p.fill('#spool',str(price))
  p.fill('#weight','0')
  p.click('#applyPrice')
  assert p.is_visible('dialog')
  p.fill('#weight',str(g))
  p.click('#applyPrice')
  p.reload()
  print(p.inner_text('.material'))
  assert float(p.input_value('[name=kg]'))==price*1000/g
  p.click('.material button:first-of-type')
  assert float(p.input_value('#spool'))==price and float(p.input_value('#weight'))==g
  p.click('#closePicker')
 p.click('.material button:first-of-type')
 p.select_option('#type','*')
 print(p.inner_text('#choices'))
 assert p.locator('#choices button').count()==2
 p.click('#choices button')
 assert p.input_value('#spool')=='18'
 p.click('#applyPrice')
 assert p.evaluate('calculate(data).sums[0]')==3.024
 p.goto('http://localhost:8123/tests.html')
 assert p.inner_text('#log').count('PASS')==16
 assert not errors,errors
 print('passed')
