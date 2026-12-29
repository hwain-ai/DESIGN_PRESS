"""Open and exercise each complete chat preview in an isolated offline browser."""
import tempfile
from pathlib import Path

from playwright.sync_api import Page, expect, sync_playwright

from studio_test import STUDIO, check_width

DEMO = STUDIO.with_name("Chat-App-Studio.html")


def check_preview_width(page: Page, idx: int) -> None:
    check_width(page)
    overflow = page.locator(
        "#pop, #pop .pane, #pop [data-live-app], #pop .lumi, #pop .l-room, "
        "#pop .l-main, #pop .l-stream, #pop .l-write, #pop .l-top"
    ).evaluate_all("""nodes => nodes.filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
        .map(el => [el.className, el.scrollWidth, el.clientWidth])""")
    assert not overflow, (idx, overflow)


def exercise(page: Page, idx: int) -> None:
    page.locator("#cards button[data-preview]").nth(idx).click()
    app = page.locator("#pop [data-live-app]")
    expect(app).to_be_visible()
    expect(app).to_have_attribute("data-mix", ",".join([str(idx)] * 6))
    check_preview_width(page, idx)
    scope = app.frame_locator("iframe.l-coss") if idx == 3 else app
    field = scope.get_by_role("textbox", name="메시지 입력", exact=True)
    expect(field).to_be_visible()
    text = f"시안 {idx + 1}에서 제주 여행 준비물 알려 줘"
    field.fill("첫 번째 줄")
    field.press("Shift+Enter")
    expect(field).to_have_value("첫 번째 줄\n")
    field.fill(text)
    scope.get_by_role("button", name="메시지 보내기", exact=True).click()
    expect(field).to_have_value("")
    expect(scope.get_by_text(text, exact=True)).to_be_visible()
    check_preview_width(page, idx)
    if idx == 3:
        width = scope.locator("html").evaluate("el => el.scrollWidth - el.clientWidth")
        assert width <= 1, ("coss", width)

    menu = app.locator(".l-side")
    expanded = menu.is_visible()
    toggle = app.locator('.l-top [data-do="toggle"]')
    toggle.click()
    if expanded:
        expect(menu).to_be_hidden()
        toggle.click()
    expect(menu).to_be_visible()
    menu.locator('[data-do="new"]').click()
    expect(app.locator(".l-topic")).to_have_text("새 대화")
    expect(app.locator("textarea")).to_have_value("")
    check_preview_width(page, idx)
    page.keyboard.press("Escape")
    expect(app).not_to_be_visible()


def run(page: Page) -> None:
    page.goto(DEMO.resolve(strict=True).as_uri())
    expect(page.locator("#cards button[data-preview]")).to_have_count(10)
    for idx in range(10):
        exercise(page, idx)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (1440, 390):
            ctx = browser.new_context(
                offline=True, locale="ko-KR", viewport={"width": width, "height": 900},
                has_touch=width == 390, is_mobile=width == 390,
            )
            ctx.tracing.start(screenshots=True, snapshots=True, sources=True)
            try:
                page = ctx.new_page()
                page.set_default_timeout(4500)
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
                run(page)
                assert not errors, errors
            except Exception:
                trace = Path(tempfile.mkdtemp(prefix="dp-chat-previews-")) / "trace.zip"
                ctx.tracing.stop(path=trace)
                print("실패 기록", width, trace)
                raise
            else:
                ctx.tracing.stop()
                print("통과 · 10개 전체 시안 확대, 입력, 메뉴와 가로 폭", width)
            finally:
                ctx.close()
        browser.close()
