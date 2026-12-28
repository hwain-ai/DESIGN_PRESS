"""Run the offline design studio in isolated desktop and mobile contexts."""

import argparse
import json
import tempfile
from pathlib import Path

from playwright.sync_api import Page, expect, sync_playwright


STUDIO = Path(__file__).resolve().parents[1] / "AI-Chat-Studio.html"
REASON = "메뉴가 본문보다 눈에 띄어요. 더 간결하게 보여 주세요."


def check_width(page: Page) -> None:
    width, viewport = page.evaluate(
        "() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]"
    )
    assert width <= viewport + 1, f"페이지 가로 넘침: {width}px > {viewport}px"


def choice_ids(page: Page) -> list[str]:
    cards = page.locator("[data-choice]")
    expect(cards).to_have_count(3)
    ids = cards.evaluate_all("cards => cards.map(card => card.dataset.choice)")
    assert all(ids) and len(set(ids)) == 3, ids
    check_width(page)
    return ids


def try_chat(page: Page) -> None:
    previews = page.locator("[data-preview]")
    expect(previews).to_have_count(3)
    previews.first.click()
    field = page.locator("[data-chat]:visible")
    expect(field).to_be_editable()
    check_width(page)
    answers = page.locator("[data-chat-answer]:visible")
    count = answers.count()
    field.fill("오늘 할 일을 정리해 줘")
    field.press("Enter")
    expect(answers).to_have_count(count + 1)
    expect(answers.last).not_to_have_text("")
    page.keyboard.press("Escape")
    expect(field).to_be_hidden()


def desktop(page: Page) -> None:
    try_chat(page)
    chosen = []
    comments = []
    for step in range(6):
        ids = choice_ids(page)
        if step == 1:
            page.locator("#reject").click()
            page.locator("#reason").fill(REASON)
            page.locator("#rejectConfirm").click()
            expect(page.locator("#reason")).to_be_hidden()
            others = choice_ids(page)
            assert not set(ids).intersection(others), (ids, others)
            ids = others
        index = step % 3
        chosen.append(ids[index])
        page.locator("[data-choice]").nth(index).click()
        note = f"{step + 1}번 선택 · 여백은 유지하고 <강조> & 아이콘만 조정"
        comments.append(note)
        page.locator("#comment").fill(note)
        if step < 5:
            page.locator("#next").click()
        if step == 0:
            page.locator("#prev").click()
            expect(page.locator("#comment")).to_have_value(note)
            page.reload()
            expect(page.locator("#comment")).to_have_value(note)
            page.locator("#next").click()

    page.locator("#summary").click()
    check_width(page)
    page.locator("#approve").click()
    with page.expect_download() as pending:
        page.locator("#download").click()
    download = pending.value
    assert download.suggested_filename == "design-decisions.json"
    result = json.loads(download.path().read_text(encoding="utf-8-sig"))
    assert result["schemaVersion"] == 1 and result["status"] == "approved"
    assert result["project"] and isinstance(result["profile"], dict)
    decisions = result["decisions"]
    assert len(decisions) == len({row["id"] for row in decisions}) == 6
    for row, expected_id, note in zip(decisions, chosen, comments):
        assert row["label"] and row["comment"] == note, row
        assert isinstance(row["locked"], bool) and row["skipped"] is False, row
        assert row["choice"]["id"] == expected_id, row
        assert row["choice"]["title"] and row["choice"]["description"], row
    assert REASON in json.dumps(result, ensure_ascii=False), "거절 사유 누락"
    assert isinstance(result["requests"], list)
    page.keyboard.press("Escape")
    page.locator("#history").click()
    check_width(page)


def mobile(page: Page) -> None:
    initial = choice_ids(page)
    expect(page.locator("#comment")).to_have_value("")
    try_chat(page)
    page.locator("[data-choice]").last.click()
    page.locator("#next").click()
    second = choice_ids(page)
    assert second != initial
    page.locator("#skip").click()
    assert choice_ids(page) != second
    page.locator("#prev").click()
    assert choice_ids(page) == second
    page.locator("#reject").click()
    expect(page.locator("#reason")).to_be_visible()
    check_width(page)
    page.keyboard.press("Escape")
    expect(page.locator("#reason")).to_be_hidden()
    assert choice_ids(page) == second


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", choices=("chromium", "webkit", "firefox"), default="chromium")
    parser.add_argument("--html", type=Path, default=STUDIO)
    args = parser.parse_args()
    url = args.html.resolve(strict=True).as_uri()
    with sync_playwright() as pw:
        browser = getattr(pw, args.browser).launch()
        for test, width, height in ((desktop, 1440, 900), (mobile, 390, 844)):
            context = browser.new_context(
                viewport={"width": width, "height": height},
                is_mobile=test is mobile and args.browser != "firefox",
                has_touch=test is mobile,
                offline=True,
                locale="ko-KR",
            )
            context.tracing.start(screenshots=True, snapshots=True, sources=True)
            errors = []
            try:
                page = context.new_page()
                page.set_default_timeout(6000)
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(url)
                test(page)
                assert not errors, errors
            except Exception:
                trace = Path(tempfile.mkdtemp(prefix="design-studio-")) / "trace.zip"
                context.tracing.stop(path=trace)
                print(f"실패 기록 {trace}")
                raise
            else:
                context.tracing.stop()
                print(f"통과 {args.browser} {test.__name__} {width}×{height}")
            finally:
                context.close()
        browser.close()


if __name__ == "__main__":
    main()
