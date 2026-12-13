"""Start mobile.py on port 8123 before running."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width,lang in [(390,'sk-SK'),(1280,'en-US')]:
        page=browser.new_page(locale=lang,viewport={'width':width,'height':800})
        page.set_default_timeout(2000)
        page.goto('http://localhost:8123/')
        def edit(key,value):
            page.locator('[name='+key+']').fill(str(value))
        assert page.locator('[name=margin]').bounding_box()['y']<400
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        edit('margin',0)
        base=page.evaluate('calculate(data).cost')
        edit('reserve',10)
        edit('margin',20)
        a=page.evaluate('calculate(data)')
        print(width,page.inner_text('#preview'),a)
        assert abs(a['cost']-base-round(base*.1,2))<.001
        assert abs(a['profit']-a['net']*.2)<.01
        page.reload()
        assert page.input_value('[name=reserve]')=='10'
        assert page.input_value('[name=margin]')=='20'
        edit('margin',100)
        assert page.is_disabled('#pdf')
        edit('margin',25)
        assert page.is_enabled('#pdf')
