"""Run against mobile.py with Chromium and Playwright installed."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in (390,1280):
        p=browser.new_page(locale='sk-SK',viewport={'width':width,'height':844},color_scheme='dark' if width==1280 else 'light')
        p.set_default_timeout(3000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(e))
        p.on('dialog',lambda dialog:dialog.accept())
        p.goto('http://localhost:8123/')
        def tab(i):
            p.click(f'[data-tab="{i}"]')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),i
        tab(2)
        p.fill('#printerName','P1S')
        p.click('#newPrinter')
        tab(0)
        p.select_option('[name=printer]','0')
        p.fill('[name=name]','Test A')
        p.fill('[name=mins]','30')
        p.click('[data-color]')
        p.fill('#price','20')
        p.click('#applyPrice')
        p.fill('[data-part] [name=grams]','30')
        p.fill('[data-part] [name=purge]','10')
        assert p.evaluate('data.models[0].hours')==4.5
        assert p.evaluate('data.models[0].printer.machine')==.4
        assert abs(p.evaluate('calculate(data).sums[0]')-3.612)<1e-6
        p.click('#editor > details summary')
        p.fill('[name=discount]','10')
        assert p.evaluate('calculate(data).discount')==0
        p.fill('[name=qty]','2')
        assert p.evaluate('calculate(data).discount')>0
        p.click('#save')
        p.fill('[name=name]','Test B')
        tab(3)
        p.click('#copy0')
        assert p.input_value('[name=name]')=='Test A'
        tab(1)
        p.click('#inventory button')
        tab(4)
        with p.expect_download() as download:
            p.click('#export')
        p.set_input_files('#import',download.value.path())
        p.wait_for_timeout(600)
        assert p.input_value('[name=name]')=='Test A'
        p.evaluate('window.print=()=>{}')
        p.click('#pdf')
        p.emulate_media(media='print')
        text=p.inner_text('body')
        assert 'Test A' in text and 'Zisk' not in text and 'Náklady' not in text,text
        assert not errors,errors
        print(width,'passed')
