"""在断网的 Chromium 中验证打包后的晴雨匣试玩版。"""
from pathlib import Path
import os
import shutil
import sys

from playwright.sync_api import sync_playwright


source = Path(sys.argv[1] if len(sys.argv) > 1 else "demo/QingyuBox-Demo.html")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or shutil.which("chromium"))
    page = browser.new_page(offline=True, reduced_motion="reduce", color_scheme="light")
    errors, requests = [], []
    page.set_default_timeout(5000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda r: requests.append(r.url.split(":")[0]))
    page.goto(source.resolve().as_uri())
    assert page.evaluate("DEMO && state.moods.length===13")
    assert page.locator("#data-btn").is_hidden()
    assert page.locator('meta[http-equiv="Content-Security-Policy"]').count() == 1

    assert page.locator("#tabbar button").count() == 4
    assert page.locator("#view-trivia,[data-tab=trivia]").count() == 0
    def tab(name):
        page.click(f'.tab[data-tab="{name}"]')
        assert page.locator(f"#view-{name}").is_visible()
        assert page.locator(".view.active h1").inner_text().strip()
        assert not any(t in page.inner_text(".view.active") for t in ("undefined", "[object Object]", "NaN", "null")), name
        assert page.locator(".view.active .coast > path").count() == 0

    # 直接对比画布帧，覆盖系统减少动效、手动静止、隐私遮挡、切页和恢复。
    def moving(selector):
        canvas = page.locator(selector + " canvas")
        canvas.scroll_into_view_if_needed()
        page.wait_for_timeout(180)
        before = canvas.evaluate("el=>el.toDataURL()")
        page.wait_for_timeout(340)
        return before != canvas.evaluate("el=>el.toDataURL()")

    sky = ".view.active .sky-motion"
    assert page.evaluate("""document.querySelector('#brand-icon img').naturalWidth>0 &&
        document.querySelector('#brand-icon img').src===document.querySelector('link[rel=icon]').href""")
    assert not moving(sky)
    page.emulate_media(reduced_motion="no-preference")
    assert moving(sky)
    colors, prompts = set(), set()
    for key in ["sunset", "stars", "rain"]:
        page.click(f'[data-lake="{key}"]')
        assert page.locator("html").get_attribute("data-tone") == key
        prompts.add(page.inner_text("#journal-prompt > span"))
        page.wait_for_timeout(240)
        colors.add(page.locator("#demo-first-letter").evaluate("el=>getComputedStyle(el).backgroundColor"))
    assert len(colors) == len(prompts) == 3
    page.click("#pin-prompt")
    pinned = page.inner_text("#cue-question")
    page.click('[data-lake="stars"]')
    assert page.inner_text("#cue-question") == pinned
    page.click('[data-lake="rain"]')
    page.fill("#mood-text", "窗外的风")
    assert page.locator("#lake-panel,#lake-open").count() == 0
    assert page.locator('[data-lake="rain"]').get_attribute("aria-pressed") == "true"
    for key in ["sunset","stars","rain"]:
        page.click(f'[data-lake="{key}"]')
        assert page.locator(".journal-intro").get_attribute("data-scene") == key
        assert not page.locator("dialog[open]").count()
    page.click(".journal-intro .scene-toggle")
    assert not moving(sky)
    page.click(".journal-intro .scene-toggle")
    page.keyboard.press("Control+k")
    assert page.locator("#history-query:focus").count() == 1
    page.click("#find-journal")
    assert page.locator("#history-query:focus").count() == 1
    assert page.locator("html").get_attribute("data-scenery") == "pixel"
    assert page.input_value("#mood-text") == "窗外的风" and moving(sky)
    page.click("#cover-btn")
    page.wait_for_timeout(150)
    frame = page.locator(sky+" canvas").evaluate("el=>el.toDataURL()")
    page.wait_for_timeout(300)
    assert frame == page.locator(sky+" canvas").evaluate("el=>el.toDataURL()")
    page.click("#cover-close")
    assert moving(sky)
    for name in ["quest", "cooler", "alarm"]:
        tab(name)
        assert moving(".view.active .postcard"), name
    tab("weather")
    page.click("#display-btn")
    page.check('input[value="still"]')
    page.click("#display-close")
    assert not moving(sky)
    page.click('[data-lake="sunset"]')
    assert not moving(sky)
    assert page.locator(".journal-intro").get_attribute("data-scene") == "sunset"
    page.click("#display-btn")
    page.check('input[value="watercolor"]')
    page.click("#display-close")
    assert page.locator(".lake-actions").is_hidden()
    page.emulate_media(reduced_motion="reduce")
    page.reload()
    assert page.locator("html").get_attribute("data-scenery") == "pixel"
    print("灯塔书页图标、场景配色、固定问题、三张工具明信片、遮挡和停止动效通过")

    sizes = [(320, 740), (375, 768), (390, 844), (768, 1024), (860, 820),
             (1024, 768), (1280, 800), (1440, 900), (1920, 1080)]
    for width, height in sizes:
        page.set_viewport_size({"width": width, "height": height})
        if 860 <= width <= 1100:
            assert page.locator(".shelf button").evaluate_all(
                "els=>els.every(el=>el.scrollWidth<=el.clientWidth && el.offsetHeight<60)")
        for selector in ["#demo-first-letter", "#demo-quest"]:
            # 同时检查按钮上下边界及中心点击位置，防止手机固定导航挡住入口。
            assert page.locator(selector).evaluate("""el => {
                const r=el.getBoundingClientRect(), x=r.x+r.width/2;
                return [r.top+2,r.top+r.height/2,r.bottom-2].every(
                    y=>el.contains(document.elementFromPoint(x,y)));
            }"""), (width, height, selector)
        for name in ["quest", "cooler", "alarm", "weather"]:
            tab(name)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, name)
    print("四个页面和首屏试玩入口通过", sizes)

    for width in [320, 1280]:
        page.set_viewport_size({"width": width, "height": 820})
        page.click("#picture-toggle")
        assert page.locator("#picture-options").is_visible()
        assert "今日精选" in page.inner_text("#picture-options")
        scenes=set()
        for _ in range(5):
            scenes.add(page.locator("[data-choice]").first.get_attribute("data-choice"))
            page.click("#next-picture")
        assert scenes == {"robin","lake","sail","balloon","cabin"}
        page.keyboard.press("Escape")
        assert page.locator("#picture-toggle:focus").count() == 1
        page.click("#picture-toggle")
        page.click('[data-choice="helix"]')
        assert page.locator("#demo-first-letter").is_hidden()
        assert page.locator("#mood-submit").is_disabled()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.click("#remove-picture")
        assert page.locator("#demo-first-letter").is_visible()
        page.click("#demo-quest")
        assert page.locator(".live-quest").count() == 1
        page.click(".live-quest .primary")
        tab("weather")
        page.click("#demo-quest")
        assert page.locator(".live-quest").count() == 0
        assert page.evaluate("state.questLogs.length === 4")
        tab("weather")
        page.click("#demo-first-letter")
        assert page.locator(".letter-body").is_visible()
        page.click("#letter-step")
        page.click('[onclick="keepLetterStep()"]')
        page.click("#letter-view-quest")
        assert page.locator(".pool-item").count() == 1
        tab("weather")
        page.click("#letter-listen")
        page.click('[onclick="continueJournal()"]')
        page.fill("#mood-text", "散步时湖上刮起了风")
        page.click("#cue-switch")
        assert page.input_value("#mood-text") == "散步时湖上刮起了风"
        page.click("#picture-toggle")
        page.click('[data-choice="helix"]')
        assert page.input_value("#mood-text") == "散步时湖上刮起了风"
        page.click("#mood-submit")
        assert page.evaluate("state.moods.length === 14")
        for selector in ["#history-results", "#trend-note", ".selected-day"]:
            assert page.locator(selector+' [data-picture="helix"]').is_visible(),selector
        page.click('[data-lake="rain"]')
        assert page.input_value("#mood-text") == "散步时湖上刮起了风"
        tab("cooler")
        page.click("#cooler-submit")
        assert page.input_value("#cooler-edit")
        page.fill("#cooler-edit", "我在车站旁的书店等你，到了告诉我。")
        page.click("#cooler-save")
        assert "刷新后清除" in page.inner_text("#cooler-status")
        assert page.locator(".cooler-log-text").first.text_content() == page.input_value("#cooler-edit")
        page.click("#pause-link")
        assert page.locator("#view-alarm").is_visible()
        assert page.locator("#breathing button").first.evaluate("el => document.activeElement === el")
        page.click("#breathing button")
        assert page.locator("#breath-orb").is_visible()
        page.click("#breathing button")
        page.click("#theme-btn")
        page.click("#display-btn")
        page.check('input[value="large"]')
        page.click("#display-close")
        for name in ["quest", "cooler", "alarm", "weather"]:
            tab(name)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, name, "夜间大字")
        page.click("#picture-toggle")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.locator("[data-choice]").first.click()
        assert page.locator("#picture-preview [data-picture]").is_visible()
        page.once("dialog", lambda d: d.accept())
        with page.expect_navigation():
            page.click("#demo-reset")
        assert page.input_value("#mood-text") == ""
        assert page.evaluate("state.moods.length===13 && !state.customQuests.length && state.questLogs.length===3")
        assert page.evaluate("!state.coolerLogs.some(log => log.finalText)")
        assert page.evaluate("localStorage.length===0")
    assert not errors, errors
    assert set(requests) <= {"file", "data", "blob"}, requests
    assert requests.count("file") == 4, "除首次加载、刷新与两次重置外，不应读取任何外部文件"
    print("离线试玩、冒险、回信、日记、湖景、改写、呼吸、夜间大字和重置通过")
    browser.close()
