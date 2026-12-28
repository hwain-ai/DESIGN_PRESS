"""Verify the portable HTML and the implementation skill using real browser exports."""
import json
import subprocess
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from studio_test import STUDIO, choice_ids, check_width


def inspect(page):
    with page.expect_download() as result:
        page.locator("#download").click()
    path = result.value.path()
    process = subprocess.run(
        ["node", str(STUDIO.parent / "skills/design-implement/scripts/inspect-decisions.mjs"), str(path)],
        check=True, capture_output=True, encoding="utf-8",
    )
    return json.loads(process.stdout)


def run(page):
    page.goto(STUDIO.as_uri())
    for step in range(6):
        page.locator(f'[data-step="{step}"]').click()
        group = choice_ids(page)
        page.locator("#swap").click()
        assert len(set(group+choice_ids(page))) == 6
        page.locator("#swap").click()
    page.locator('[data-step="4"]').click()
    page.locator('[data-preview="input-0"]').click()
    page.locator("#phone").click()
    field = page.locator("[data-chat]")
    composer = page.locator(".live .composer")
    field.fill("한 줄")
    assert "multi" not in composer.get_attribute("class")
    field.fill("첫 줄\n두 번째 줄")
    assert "multi" in composer.get_attribute("class")
    field.fill("한 줄")
    assert "multi" not in composer.get_attribute("class")
    field.dispatch_event('keydown', {'key':'Enter', 'isComposing':True})
    expect(page.locator("[data-chat-answer]")).to_have_count(0)
    field.press('Enter')
    expect(page.locator("[data-chat-answer]")).to_have_count(1)
    page.locator("#pick").click()
    page.locator("#lock").click()
    note = "배치를 유지하고 첨부 아이콘만 작게"
    page.locator("#comment").fill(note)
    page.locator("#summary").click()
    assert not inspect(page)["applicable"]
    page.locator("#combined").click()
    check_width(page)
    expect(page.locator(".live.i0")).to_be_visible()
    page.locator("#back").click()
    page.locator("#approve").click()
    report = inspect(page)
    assert len(report["deferred"]) == 5 and len(report["applicable"])==1
    item = report["applicable"][0]
    assert item["locked"] and item["choice"]["id"]=="input-0" and item["comment"]==note


with sync_playwright() as pw:
    browser=pw.chromium.launch()
    context=browser.new_context(locale='ko-KR',offline=True,viewport={'width':1280,'height':720})
    context.tracing.start(screenshots=True,snapshots=True,sources=True)
    page=context.new_page()
    page.set_default_timeout(4000)
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    try:
        run(page)
        assert not errors,errors
    except Exception:
        trace=Path(tempfile.mkdtemp(prefix="forma-output-"))/"trace.zip"
        context.tracing.stop(path=trace)
        print("실패 기록",trace)
        raise
    else:
        context.tracing.stop()
        print("36 options, wrapping, composition event, preview and approved/draft import passed")
    finally:
        context.close()
        browser.close()
