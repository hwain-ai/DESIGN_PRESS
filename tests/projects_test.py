"""Check that the same comparison UI hosts unrelated projects and isolates their data."""
from pathlib import Path
import tempfile
import json
from playwright.sync_api import expect, sync_playwright
from studio_test import STUDIO, check_width
from preference_test import export

BOOKS = STUDIO.with_name("Reading-List-Studio.html")


def upload(page, obj, accept=True):
    if accept:
        page.once("dialog", lambda dialog: dialog.accept())
    page.locator("#restoreFile").set_input_files({
        "name": "from-another-review.json", "mimeType": "application/json",
        "buffer": json.dumps(obj,ensure_ascii=False).encode()
    })


def projects(page):
    page.goto(BOOKS.as_uri())
    expect(page.locator("[data-step]")).to_have_count(2)
    expect(page.locator("#swap")).to_be_hidden()
    page.locator("[data-preview]").first.click()
    page.locator(".live [data-book='0']").click()
    expect(page.locator(".live .book-note")).to_be_visible()
    page.locator("[data-book-back]").click()
    page.locator("#pick").click()
    page.locator("#scoreChoice").uncheck()
    page.locator("#next").click()
    page.locator("[data-choice]").nth(1).click()
    page.locator("#comment").fill("Keep the cover illustration")
    page.locator("#next").click()
    page.locator("#combined").click()
    expect(page.locator(".live .book-layout-0")).to_be_visible()
    page.locator("#back").click()
    page.locator("#approve").click()
    result=export(page)
    assert result["projectId"]=="reading-list"
    assert [x["id"] for x in result["profile"]["tally"]]==["ink-1"]
    assert result["decisions"][0]["choice"]["id"]=="shelf-0"
    check_width(page)
    page.keyboard.press("Escape")
    page.locator("#history").click()
    backup=export(page,"#backup")
    page.goto(STUDIO.as_uri())
    expect(page.locator("[data-step]")).to_have_count(6)
    page.locator("#history").click()
    for wrong in (result,backup):
        upload(page,wrong,False)
        expect(page.locator("#fileNote")).to_contain_text("불러올 수 없습니다")
        page.keyboard.press("Escape")
        page.locator("#history").click()
    expect(page.locator("details")).to_have_count(0)
    page.goto(BOOKS.as_uri())
    page.locator("#history").click()
    upload(page,result)
    expect(page.locator("[data-choice='shelf-0']")).to_have_attribute("aria-pressed","true")
    expect(page.locator("#scoreChoice")).not_to_be_checked()
    page.locator("#next").click()
    expect(page.locator("#comment")).to_have_value("Keep the cover illustration")
    page.locator("#summary").click()
    restored=export(page)
    assert restored["status"]=="draft" and not restored["includeInProfile"]
    assert restored["reviewId"]!=result["reviewId"]
    page.keyboard.press("Escape")
    page.locator("#history").click()
    expect(page.locator("details")).to_have_count(1)


def legacy(page):
    page.goto(STUDIO.as_uri())
    page.locator("[data-step='4']").click()
    page.locator("[data-choice='input-0']").click()
    page.locator("#summary").click()
    data=export(page)
    assert "composer" in data["decisions"][4]["choice"]["source"]
    del data["projectId"]
    page.keyboard.press("Escape")
    page.locator("#history").click()
    backup=export(page,"#backup")
    del backup["projectId"]
    upload(page,backup)
    expect(page.locator("#fileNote")).not_to_contain_text("불러올 수 없습니다")
    upload(page,data)
    expect(page.locator("#pop")).not_to_be_visible()
    page.locator("[data-step='4']").click()
    expect(page.locator("[data-choice='input-0']")).to_have_attribute("aria-pressed","true")


if __name__=="__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        for case,width in [(projects,1440),(projects,390),(legacy,1280)]:
            ctx=browser.new_context(offline=True,locale="ko-KR",viewport={"width":width,"height":850})
            ctx.tracing.start(screenshots=True,snapshots=True)
            try:
                page=ctx.new_page()
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.set_default_timeout(4500)
                case(page)
                assert not errors,errors
            except Exception:
                trace=Path(tempfile.mkdtemp(prefix="projects-"))/"trace.zip"
                ctx.tracing.stop(path=trace)
                print("실패 기록",trace)
                raise
            else:
                ctx.tracing.stop()
                print("통과",case.__name__,width)
            finally:
                ctx.close()
        browser.close()
