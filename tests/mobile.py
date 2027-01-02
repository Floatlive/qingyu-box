"""个人版手机主线。使用全新临时浏览器，页面及记录均不联网。"""
from pathlib import Path
import os
import shutil
import sys

from playwright.sync_api import sync_playwright


url = Path(sys.argv[1] if len(sys.argv) > 1 else "index.html").resolve().as_uri()
sizes = [(320, 740), (360, 800), (390, 844)]
errors = []


def check_visible(page, selector):
    assert page.locator(selector).evaluate("""el => {
        const rect = el.getBoundingClientRect();
        const x = rect.x + rect.width / 2;
        return rect.height >= 44 && [rect.top + 2, rect.bottom - 2].every(
            y => el.contains(document.elementFromPoint(x, y)));
    }"""), (page.viewport_size, selector)


def check_fit(page):
    assert page.evaluate("""() => document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll('#journal-editor button, #draft-status, #mood-length')]
        .filter(el=>el.getClientRects().length).every(el => el.scrollWidth <= el.clientWidth + 1)"""), page.viewport_size


def screenshot(page, name):
    if os.getenv("QINGYU_PREVIEW"):
        page.screenshot(path=f"output/home-{name}-{page.viewport_size['width']}.png")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or shutil.which("chromium"))
    for width, height in sizes:
        page = browser.new_page(offline=True, has_touch=True, is_mobile=True, color_scheme="light",
                                viewport={"width": width, "height": height},
                                reduced_motion="reduce" if width == 320 else "no-preference")
        page.set_default_timeout(10000)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script("""window.ticks=0;
            document.addEventListener('animationstart', e => {
                if (e.animationName === 'journal-saved') window.ticks++;
            });""")
        page.goto(url)
        assert page.evaluate("!DEMO && !state.moods.length")
        page.locator("#view-weather").evaluate("el=>Promise.all(el.getAnimations().map(a=>a.finished))")
        if width == 360:
            page.tap(".view.active .scene-toggle")
        check_fit(page)
        screenshot(page, "empty")
        assert page.is_disabled("#mood-submit")
        page.tap('[data-mood="rain"]')
        assert "草稿已存本机" in page.inner_text("#draft-status")
        assert page.is_enabled("#mood-submit")
        check_visible(page, "#mood-submit")
        page.fill("#mood-text", "风从湖面吹过来，带来一点松木的味道。")
        check_fit(page)
        check_visible(page, "#mood-submit")
        screenshot(page, "draft")
        before = page.locator("#mood-submit").bounding_box()
        page.tap("#mood-submit")
        if width == 390:
            page.wait_for_function("ticks === 1")
        else:
            assert page.locator("#draft-status").evaluate(
                "el=>getComputedStyle(el,'::before').animationName === 'none'")
            assert page.evaluate("ticks === 0")
        assert page.is_disabled("#mood-submit")
        assert "日记已保存" in page.inner_text("#draft-status")
        after = page.locator("#mood-submit").bounding_box()
        assert abs(before["y"] - after["y"]) < 2, (before, after)
        assert page.evaluate("scrollY === 0 && !document.querySelector('#toast.show')")
        assert page.evaluate("state.moods.length === 1 && !drafts.size")
        screenshot(page, "done")
        page.fill("#mood-text", "风停了。")
        assert page.is_enabled("#mood-submit")
        page.reload()
        assert page.input_value("#mood-text") == "风停了。"
        assert "草稿已存本机" in page.inner_text("#draft-status")
        page.tap("#discard-draft")
        check_fit(page)
        page.tap("#cancel-discard")
        page.tap("#mood-submit")
        assert page.evaluate("state.moods.length === 1 && state.moods[0].text === '风停了。'")
        page.tap("#theme-btn")
        page.tap("#display-btn")
        page.check('input[value="large"]')
        page.tap("#display-close")
        page.tap("#picture-toggle")
        check_fit(page)
        page.tap('[data-choice="helix"]')
        page.locator("#mood-submit").scroll_into_view_if_needed()
        check_visible(page, "#mood-submit")
        check_fit(page)
        page.tap("#mood-submit")
        assert page.evaluate("state.moods[0].picture === 'helix'")
        page.evaluate("scrollTo(0, 0)")
        screenshot(page, "night")
        assert not errors, errors
        print(width, "首屏、输入、保存位置、动效、草稿恢复、夜间大字和滚动配图通过")
        page.close()
    browser.close()
