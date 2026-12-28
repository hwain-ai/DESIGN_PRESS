"""Offline UI checks for preference ranking, explicit refusals and backup recovery."""

import json
import tempfile
from pathlib import Path

from playwright.sync_api import Page, expect, sync_playwright

from studio_test import REASON, STUDIO, choice_ids


def export(page: Page, button="#download") -> dict:
    with page.expect_download() as pending:
        page.locator(button).click()
    return json.loads(pending.value.path().read_text(encoding="utf-8-sig"))


def refuse(page: Page, reason=REASON) -> None:
    page.locator("#reject").click()
    page.locator("#reason").fill(reason)
    page.locator("#rejectConfirm").click()
    expect(page.locator("#reason")).to_be_hidden()


def approve(page: Page) -> dict:
    page.locator("#summary").click()
    page.locator("#approve").click()
    expect(page.locator("#again")).to_be_visible()
    result = export(page)
    assert result["status"] == "approved"
    return result


def repeat_and_rank(page: Page) -> dict:
    initial = choice_ids(page)
    for n in (1, 2):
        assert choice_ids(page) == initial, "첫 기록만으로 추천 순서가 달라짐"
        refuse(page)
        alternatives = choice_ids(page)
        assert set(initial).isdisjoint(alternatives)
        page.locator("[data-choice]").last.click()
        result = approve(page)
        profile = result["profile"]
        assert profile["sessions"] == n
        scores = {entry["id"]: entry["score"] for entry in profile["tally"]}
        expected = {item: -n for item in initial}
        expected[alternatives[-1]] = n
        assert scores == expected, (scores, expected)
        assert len(profile["suggestions"]) == n - 1
        assert len(profile["avoid"]) == 3 * (n - 1)
        page.keyboard.press("Escape")
        page.locator("#comment").fill(f"같은 비교에서 의견만 수정 {n}")
        revised = approve(page)
        assert revised["reviewId"] == result["reviewId"]
        assert revised["profile"] == profile, "같은 기록 중복 집계"
        page.locator("#again").click()

    assert choice_ids(page) == [alternatives[-1], *alternatives[:-1]]
    page.locator("#swap").click()
    assert choice_ids(page) == initial, "반복 거절된 디자인이 후순위로 이동하지 않음"
    page.locator("[data-choice]").first.click()
    page.locator("#summary").click()
    page.locator("#learn").uncheck()
    page.locator("#approve").click()
    private = export(page)
    assert not private["includeInProfile"] and not private["profile"]
    page.locator("#again").click()
    assert choice_ids(page)[0] == alternatives[-1]
    page.locator("#comment").fill("저장된 초안 <테스트> & 의견")
    page.locator("#summary").click()
    assert export(page)["profile"] == profile
    page.keyboard.press("Escape")
    page.locator("#history").click()
    backup = export(page, "#backup")
    assert len(backup["state"]["history"]) == 3
    return backup


def restore(page: Page, backup: dict) -> None:
    page.locator("#history").click()
    expect(page.locator("details")).to_have_count(0)
    page.locator("#restoreFile").set_input_files(
        {"name": "bad.json", "mimeType": "application/json", "buffer": b"{}"}
    )
    expect(page.locator("#fileNote")).to_contain_text("불러올 수 없습니다")
    page.once("dialog", lambda dialog: dialog.accept())
    page.locator("#restoreFile").set_input_files({
        "name": "forma-backup.json",
        "mimeType": "application/json",
        "buffer": json.dumps(backup, ensure_ascii=False).encode("utf-8"),
    })
    expect(page.locator("details")).to_have_count(3)
    assert backup == export(page, "#backup")
    page.reload()
    expect(page.locator("#comment")).to_have_value("저장된 초안 <테스트> & 의견")
    assert choice_ids(page) == backup["state"]["round"]["order"][0][:3]


def locked_and_exhausted(page: Page) -> None:
    first = choice_ids(page)
    page.locator("[data-choice]").first.click()
    page.locator("#lock").click()
    expect(page.locator("#reject")).to_be_disabled()
    expect(page.locator("#skip")).to_be_disabled()
    page.locator("[data-choice]").last.click()
    expect(page.locator("[data-choice]").first).to_have_attribute("aria-pressed", "true")
    page.locator("#lock").click()
    refuse(page)
    page.locator("#summary").click()
    kept = export(page)
    assert kept["decisions"][0]["choice"]["id"] == first[0]
    assert kept["requests"][0]["ids"] == first[1:]
    page.keyboard.press("Escape")
    page.locator("#undo").click()
    assert choice_ids(page) == first
    page.locator("#remove").click()
    refuse(page)
    second = choice_ids(page)
    refuse(page, "새 대안 요청")
    expect(page.locator("#info")).to_contain_text("모두 거절")
    page.locator("#summary").click()
    draft = export(page)
    assert draft["status"] == "draft"
    assert len(draft["decisions"][0]["rejected"]) == 6
    assert [request["reason"] for request in draft["requests"]] == [REASON, "새 대안 요청"]
    page.keyboard.press("Escape")
    page.locator("#undo").click()
    assert choice_ids(page) == second
    page.locator("#skip").click()
    report = approve(page)
    assert report["decisions"][0]["skipped"]
    assert len(report["requests"]) == 1
    assert {e["id"] for e in report["profile"]["tally"]} == set(first)


def main() -> None:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for test in (repeat_and_rank, restore, locked_and_exhausted):
            context = browser.new_context(offline=True, locale="ko-KR", viewport={"width": 1440, "height": 900})
            context.tracing.start(screenshots=True, snapshots=True, sources=True)
            errors = []
            try:
                page = context.new_page()
                page.set_default_timeout(6000)
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(STUDIO.resolve(strict=True).as_uri())
                if test is repeat_and_rank:
                    backup = test(page)
                elif test is restore:
                    test(page, backup)
                else:
                    test(page)
                assert not errors, errors
            except Exception:
                trace = Path(tempfile.mkdtemp(prefix="forma-prefs-")) / "trace.zip"
                context.tracing.stop(path=trace)
                print(f"실패 기록 {trace}")
                raise
            else:
                context.tracing.stop()
                print(f"통과 {test.__name__}")
            finally:
                context.close()
        browser.close()


if __name__ == "__main__":
    main()
