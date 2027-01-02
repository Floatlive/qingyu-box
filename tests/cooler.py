"""离线验证冷静稿。只用新建的浏览器上下文、虚构对话和内存剪贴板。"""
import json
import os
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright


source = Path(sys.argv[1] if len(sys.argv) > 1 else "index.html").resolve().as_uri()
original = "你怎么又迟到了？我在这里等了半个小时！"
final = "我到车站了，有点着急。\n你大概几点能到？我在 <东门> 等你。"
unsaved = "\n我去旁边的书店等你。"
errors, external = [], []


def open_app(browser, width=390, height=844):
    page = browser.new_page(offline=True, reduced_motion="no-preference", color_scheme="light",
                            viewport={"width": width, "height": height})
    page.set_default_timeout(10000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda r: external.append(r.url) if r.url.startswith(("http:", "https:")) else None)
    page.add_init_script("""Object.defineProperty(navigator, 'clipboard', {
        value: {writeText: async str => { window.copiedText = str; }}
    });
    window.arrivals = 0;
    document.addEventListener('animationstart', event => {
        if (event.animationName === 'cooler-arrive') window.arrivals++;
    });""")
    page.goto(source)
    assert page.evaluate("!DEMO && !state.coolerLogs.length")
    return page


def tab(page, name="cooler"):
    page.click(f'.tab[data-tab="{name}"]')
    view = page.locator("#view-" + name)
    view.wait_for()
    # 切页时有短暂的位移。等视图就位，避免自动化点击将移动中的按钮滚到屏幕中央。
    view.evaluate("el => Promise.all(el.getAnimations().map(animation => animation.finished))")


def history(page):
    return page.locator("#cooler-log-items article").first


def check_saved(page, first):
    row = history(page)
    assert row.locator(".cooler-log-text").text_content() == final
    assert row.locator(".cooler-log-meta span").first.text_content() == "定稿"
    assert not row.locator(".cooler-log-original").is_visible()
    row.locator("summary").click()
    assert row.locator(".cooler-log-original").text_content() == original
    assert row.locator(".cooler-log-first").text_content() == first


def import_backup(page, contents):
    page.click("#data-btn")
    page.set_input_files("#import-file", {"name": "虚构对话.json", "mimeType": "application/json",
                                          "buffer": contents})
    page.click("#import-confirm")
    page.locator("#data-modal").wait_for(state="hidden")


def check_layout(page):
    assert page.evaluate("""async () => {
        const root = document.querySelector('#view-cooler');
        // 恢复系统动效会重新触发视图入场。等位移结束，再检查 44 像素的实际触控高度。
        await Promise.all(root.getAnimations().map(animation => animation.finished));
        const controls = [...root.querySelectorAll('.cooler-sheet, .cooler-actions button, .text-action, summary')];
        return document.documentElement.scrollWidth <= innerWidth && controls.every(el => {
            const r = el.getBoundingClientRect();
            if (!r.width) return true;
            return r.left >= 0 && r.right <= innerWidth + .5 && r.height >= 44 &&
                el.scrollWidth <= el.clientWidth + 1;
        });
    }""")
    assert "repeating-linear-gradient" in page.locator(".cooler-sheet textarea").evaluate(
        "el => getComputedStyle(el).backgroundImage")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or shutil.which("chromium"))
    page = open_app(browser)
    tab(page)
    check_layout(page)
    assert page.evaluate("document.querySelector('#pause-link').getBoundingClientRect().bottom <= "
                         "document.querySelector('#tabbar').getBoundingClientRect().top")
    assert page.is_disabled("#cooler-submit")
    page.fill("#cooler-text", original)
    assert page.evaluate("scrollY === 0")
    page.click("#cooler-submit")
    first = page.input_value("#cooler-edit")
    assert first and page.is_disabled("#cooler-save") and "初稿已保存" in page.inner_text("#cooler-status")
    assert page.evaluate("scrollY === 0")
    assert page.evaluate("document.querySelector('#cooler-save').getBoundingClientRect().bottom <= "
                         "document.querySelector('#tabbar').getBoundingClientRect().top")
    check_layout(page)
    assert page.evaluate("arrivals === 0")
    page.fill("#cooler-edit", "  ")
    assert page.is_disabled("#cooler-copy") and page.is_disabled("#cooler-save")
    page.click("#cooler-discard")
    assert page.input_value("#cooler-edit") == first
    page.fill("#cooler-edit", final)
    page.click("#cooler-copy")
    assert page.evaluate("copiedText") == final
    assert "未保存" in page.inner_text("#cooler-status") and page.is_enabled("#cooler-save")
    assert history(page).locator(".cooler-log-text").text_content() == first
    page.once("dialog", lambda d: d.dismiss())
    page.click("#cooler-return")
    assert page.input_value("#cooler-edit") == final
    page.click("#cooler-save")
    page.wait_for_function("arrivals === 1")
    assert "修改已保存" in page.inner_text("#cooler-status") and page.is_disabled("#cooler-save")
    assert page.locator("#cooler-log-items article").count() == 1
    check_saved(page, first)
    page.fill("#cooler-edit", unsaved)
    tab(page, "weather")
    tab(page)
    assert page.input_value("#cooler-edit") == unsaved
    page.click("#cooler-discard")
    assert page.input_value("#cooler-edit") == final
    page.fill("#cooler-edit", unsaved)
    page.click("#cooler-copy")
    assert page.evaluate("copiedText") == unsaved
    page.click("#data-btn")
    with page.expect_download() as download:
        page.click("#export-btn")
    backup = download.value.path().read_bytes()
    logs = json.loads(backup)["data"]["coolerLogs"]
    assert len(logs) == 1 and logs[0]["finalText"] == final
    assert logs[0]["rewritten"] == first and logs[0]["original"] == original
    page.click("#modal-close")
    page.once("dialog", lambda d: d.accept())
    page.click("#cooler-return")
    assert page.input_value("#cooler-text") == original
    page.reload()
    tab(page)
    check_saved(page, first)
    print("首屏、复制、放弃与取消、保存动效、下载备份和刷新回看通过")
    page.close()

    restored = open_app(browser, 1440, 960)
    import_backup(restored, backup)
    tab(restored)
    check_saved(restored, first)
    legacy = {"coolerLogs": [{"id": logs[0]["id"], "rewritten": "同名旧记录"},
                             {"rewritten": "晚点聊好吗？", "original": "别催我"},
                             {"rewritten": "只有旧初稿"}]}
    import_backup(restored, json.dumps(legacy).encode())
    restored.reload()
    tab(restored)
    assert restored.locator(".cooler-log-text").all_text_contents() == [final, "晚点聊好吗？", "只有旧初稿"]
    assert "undefined" not in restored.inner_text("#view-cooler")
    check_layout(restored)
    restored.close()
    print("新环境导入、旧版兼容和同名保护通过")

    small = open_app(browser, 320, 680)
    tab(small)
    small.click("#theme-btn")
    small.click("#display-btn")
    small.check('input[value="large"]')
    small.click("#display-close")
    check_layout(small)
    small.click("#view-cooler .scene-toggle")
    long_text = "后来我想了想。\n" + "再商量一下吧。" * 50
    small.fill("#cooler-text", long_text)
    small.click("#cooler-submit")
    assert not small.locator(".cooler-quote p").is_visible()
    small.locator(".cooler-quote summary").click()
    assert small.locator(".cooler-quote p").text_content() == long_text
    small.locator(".cooler-quote summary").click()
    small.fill("#cooler-edit", "今天先休息")
    check_layout(small)
    small.click("#cooler-save")
    assert small.locator(".boat-hull").evaluate("el => getComputedStyle(el).animationName") == "none"
    small.click("#view-cooler .scene-toggle")
    assert small.locator(".boat-hull").evaluate("el => getComputedStyle(el).animationName") == "none"
    small.emulate_media(reduced_motion="reduce")
    small.fill("#cooler-edit", "明天一起商量")
    small.click("#cooler-save")
    assert small.locator(".boat-hull").evaluate("el => getComputedStyle(el).animationName") == "none"
    small.emulate_media(reduced_motion="no-preference")
    assert small.locator(".boat-hull").evaluate("el => getComputedStyle(el).animationName") == "none"
    assert small.evaluate("arrivals === 0")
    assert history(small).locator(".cooler-log-text").text_content() == "明天一起商量"
    check_layout(small)
    print("320 像素夜间大字、长原话折叠、静止与减少动效通过")
    # 模拟本机空间不足，错误必须留在信纸旁，不得误报已保存。
    small.evaluate("""() => {
        window.normalWrite = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
    }""")
    small.fill("#cooler-edit", "改到明天下午")
    small.click("#cooler-save")
    assert small.input_value("#cooler-edit") == "改到明天下午"
    assert small.inner_text("#cooler-save") == "重试保存"
    assert "未保存" in small.inner_text("#cooler-status")
    assert history(small).locator(".cooler-log-text").text_content() == "明天一起商量"
    assert small.evaluate("arrivals === 0")
    small.evaluate("() => { Storage.prototype.setItem = window.normalWrite; }")
    small.click("#cooler-save")
    assert history(small).locator(".cooler-log-text").text_content() == "改到明天下午"
    assert small.locator("#cooler-log-items article").count() == 1
    print("写入失败保留文字、重试成功且无重复记录")
    assert not errors and not external, (errors, external)
    browser.close()
