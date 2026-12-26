from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').resolve().as_uri())
    page.set_default_timeout(2500)
    assert not errors,errors
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':820})
        for tab in ['quest','cooler','trivia','alarm','weather']:
            page.click('.tab[data-tab='+tab+']')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,tab)
    print('5 tabs x 4 widths OK')
    page.evaluate("""() => {
      state.moods=Array.from({length:28},(_,i)=>({id:'m'+i,date:'2024-02-'+String(28-i).padStart(2,'0'),weather:i?'sunny':'rain',text:i===27?'周末散步':'天气',tag:i?'sunny':'rain',comment:'test'}));
      commit()
    }""")
    count=lambda:page.locator('#history-results article').count()
    assert count()==21
    page.click('#history-more')
    assert count()==28
    page.fill('#history-query','散步')
    assert count()==1
    page.select_option('#history-filter','rain')
    assert count()==0
    page.fill('#history-query','委屈')
    assert count()==1
    page.fill('#history-query','')
    page.select_option('#history-filter','')
    page.fill('#mood-text','测试日记')
    page.click('#mood-submit')
    page.reload()
    assert page.input_value('#mood-text')=='测试日记'
    def delete():
        for _ in range(2):page.locator('#history-results .delete-entry').first.click()
    delete()
    assert page.input_value('#mood-text')==''
    page.fill('#mood-text','原文')
    page.click('#mood-submit')
    page.fill('#mood-text','未保存的改动')
    delete()
    assert page.input_value('#mood-text')=='未保存的改动'
    page.evaluate("""() => {
      saveAiConfig({model:'mock',baseUrl:'https://example.invalid',apiKey:'test'});
      window.fetch=()=>new Promise(resolve=>window.finish=()=>resolve({ok:true,json:async()=>({choices:[{message:{content:'{"tag":"rain"}'}}]})}))
    }""")
    page.click('#weather-ai')
    page.click('.mood-common .chip:first-child')
    page.evaluate('finish()')
    page.wait_for_function('!ui.weather.aiBusy')
    assert page.evaluate('ui.weather.tag')=='sunny'
    page.evaluate("Storage.prototype.setItem=()=>{throw Error('full')}")
    page.click('#mood-submit')
    assert '写入失败' in page.inner_text('#toast') and page.evaluate('state.moods.length')==28
    assert not errors,errors
    print('Journal search, filtering, persistence, deletion, draft, delayed AI and write errors OK')
    browser.close()
