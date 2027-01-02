from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    # 首次加载直接使用待测手机尺寸，避免清理弹窗关闭时同时从桌面重排为手机布局。
    page=browser.new_page(viewport={"width":320,"height":820})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').resolve().as_uri())
    page.set_default_timeout(2500)
    assert not errors,errors
    # 仅操作这个测试新建的临时浏览器。两个收藏共用配图，另一张图和其他表不能误删。
    page.evaluate("""async () => {
      const records={...state, trivia:[{imageId:'shared'},{imageId:'shared'}], customTrivia:[{id:'t',name:'示例'}]};
      localStorage.setItem('qingyu-v1',JSON.stringify(records));
      await new Promise((resolve,reject)=>{
        const req=indexedDB.open('qingyu',1);
        req.onupgradeneeded=()=>{
          const images=req.result.createObjectStore('images');
          images.put('a','shared');images.put('b','unrelated');
          req.result.createObjectStore('notes').put('ok','shared');
        };
        req.onsuccess=()=>{req.result.close();resolve()};
        req.onerror=()=>reject(req.error);
      })
    }""")
    page.once('dialog',lambda d:d.dismiss())
    page.reload()
    assert page.evaluate("JSON.parse(localStorage.getItem('qingyu-v1')).trivia.length===2")
    page.once('dialog',lambda d:d.accept())
    page.reload()
    page.wait_for_function("! /[Tt]rivia/.test(localStorage.getItem('qingyu-v1'))")
    assert page.evaluate("""async () => {
      const db=await new Promise(resolve=>{
        const req=indexedDB.open('qingyu');req.onsuccess=()=>resolve(req.result)
      })
      const tx=db.transaction(['images','notes']);
      const get=(table,key)=>new Promise(resolve=>{
        const req=tx.objectStore(table).get(key);req.onsuccess=()=>resolve(req.result)
      });
      const result=await Promise.all([get('images','shared'),get('images','unrelated'),get('notes','shared')]);
      db.close();return result;
    }""")==[None,'b','ok']
    print('旧收藏清理可取消，确认后仅删除关联配图')
    for width in [320,390,768,860,1280]:
        page.set_viewport_size({'width':width,'height':820})
        for tab in ['quest','cooler','alarm','weather']:
            page.click('.tab[data-tab='+tab+']', timeout=8000 if width==320 and tab=='quest' else 2500)
            assert page.locator('.view.active h1').inner_text().strip()
            assert 'undefined' not in page.inner_text('.view.active'), (width,tab)
            assert page.locator('.tab').count() == 4
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,tab)
    # 使用独立页面上下文，避免给后面的空白日记场景留下测试数据。
    photo=browser.new_page(offline=True,reduced_motion="reduce",viewport={"width":390,"height":844})
    photo.set_default_timeout(6000)
    photo.on("pageerror",lambda e:errors.append(str(e)))
    photo.goto(page.url)
    photo.click("#picture-toggle")
    photo.locator("[data-choice]").first.click()
    choice=photo.locator("#picture-preview [data-picture]").get_attribute("data-picture")
    photo.reload()
    assert photo.locator("#picture-preview [data-picture]").get_attribute("data-picture")==choice
    photo.click('[data-mood="sunny"]')
    photo.click("#details-toggle")
    photo.select_option("#mood-cause","生活")
    photo.fill("#mood-text","一只小鸟")
    photo.click("#picture-toggle")
    photo.click('[data-choice="helix"]')
    photo.click("#mood-submit")
    photo.reload()
    assert photo.locator('#history-results [data-picture="helix"]').is_visible()
    assert photo.evaluate("state.moods[0].cause")=="生活"
    backup=photo.evaluate("exportBundle()")
    assert '"helix"' in backup and "data:image" not in backup
    photo.click("#remove-picture")
    photo.click("#mood-submit")
    photo.reload()
    assert not photo.locator("[data-picture]").count()
    assert photo.input_value("#mood-text")=="一只小鸟"
    assert photo.evaluate("state.moods[0].tag")=="sunny"
    photo.context.close()
    print("配图草稿、换图、保存、重开、导出及移除通过")
    print('4 tabs x 5 widths OK')
    page.click('#display-btn')
    page.check('input[value=iris]')
    page.check('input[value=large]')
    page.click('#display-close')
    page.reload()
    assert page.locator('html').get_attribute('data-palette') == 'iris'
    assert page.locator('html').get_attribute('data-reading') == 'large'
    for width in [320,390,768,860,1280]:
        page.set_viewport_size({'width':width,'height':820})
        initial=page.inner_text('#journal-prompt > span')
        page.click('#pin-prompt')
        assert page.inner_text('#cue-question') == initial
        assert page.locator('#mood-text:focus').count() == 1
        page.fill('#mood-text','今天听见了雨声')
        page.locator('#mood-text').evaluate('e=>e.setSelectionRange(2,4)')
        page.click('#cue-switch')
        assert page.inner_text('#cue-question') != initial
        assert page.locator('#mood-text:focus').evaluate('e=>[e.selectionStart,e.selectionEnd]') == [2,4]
        assert page.input_value('#mood-text') == '今天听见了雨声'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        page.fill('#mood-text','')
        page.click('[aria-label="收起问题"]')
        assert page.locator('#journal-prompt').is_visible()
    print('Writing prompts and text selection at 5 widths OK')
    page.fill('#mood-text','\n窗外的雨')
    page.click('.mood-common .chip:first-child')
    assert page.input_value('#mood-text')=='\n窗外的雨', '选心情后丢失了正文开头的换行'
    page.fill('#mood-text','')
    page.click('.mood-common .chip:first-child')
    page.click('.tab[data-tab=alarm]')
    page.click('#sleep-reminders summary')
    page.click('#pattern-draft-weekdays')
    page.fill('#new-reminder','工作日收尾')
    page.click('#sleep-reminders form button[type=submit]')
    assert page.evaluate('state.alarm.reminders[2].weekdays.join()')=='1,2,3,4,5'
    page.locator('[id^=remove-reminder-]').last.click()
    assert page.evaluate('state.alarm.reminders.length')==3
    page.locator('[id^=remove-reminder-]').last.click()
    assert page.evaluate('state.alarm.reminders.length')==2
    page.click('.tab[data-tab=quest]')
    page.locator('.quest-time button').nth(1).click()
    page.click('#draw-quest')
    assert page.evaluate('state.questLogs[0].minutes<=5')
    page.evaluate("""() => {
        const past={...state.questLogs[0],date:addDays(todayKey(),-1),status:"done",id:"past"};
        state.questLogs.push(past);
        commit();
    }""")
    page.click('.log-actions button')
    page.reload()
    page.click('.tab[data-tab=quest]')
    page.click('.log-actions .primary')
    assert page.evaluate('state.questLogs.find(q=>q.id==="past").status==="done"')
    page.click('.tab[data-tab=weather]')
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
    page.click('#details-toggle')
    page.select_option('#mood-cause','工作')
    page.select_option('#mood-intensity','7')
    page.click('#mood-submit')
    page.reload()
    assert page.input_value('#mood-text')=='测试日记'
    assert page.evaluate('ui.weather.cause==="工作" && ui.weather.intensity===7')
    page.click('#cover-btn')
    assert page.locator('#cover-modal').is_visible()
    assert not page.locator('#mood-text').is_visible()
    page.click('#cover-close')
    page.wait_for_selector('#mood-text')
    assert page.input_value('#mood-text')=='测试日记'
    page.click('#stat-last30')
    assert page.locator('.trend-bars span').count()==30
    page.locator('.cause-links button').first.click()
    assert count()==1 and page.input_value('#cause-filter')=='工作'
    page.click('#history-range')
    assert not page.locator('#history-range').is_visible()
    page.click('#reset-history')
    page.locator('#history-results .favorite').first.click()
    page.click('#favorites-only')
    assert count()==1
    page.select_option('#cause-filter','学习')
    assert count()==0
    page.click('#reset-history')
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
    # 避免 evaluate 把赋值表达式返回的函数当场执行，等用户点保存时再模拟写入失败。
    page.evaluate("() => { Storage.prototype.setItem=()=>{throw Error('full')} }")
    page.click('#mood-submit')
    assert '写入失败' in page.inner_text('#toast') and page.evaluate('state.moods.length')==28
    assert not errors,errors
    print('Journal search, filtering, persistence, deletion, draft, delayed AI and write errors OK')
    browser.close()
