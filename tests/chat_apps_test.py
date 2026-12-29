"""Offline tests for selecting three complete app designs and mixing six decisions."""
import json
import subprocess
import tempfile
from pathlib import Path

from playwright.sync_api import Page, expect, sync_playwright

from studio_test import STUDIO, check_width

DEMO = STUDIO.with_name("Chat-App-Studio.html")
PICKS = (0, 3, 6)
MIX = PICKS * 2


def card_ids(page: Page, count: int) -> list[str]:
    cards = page.locator("#cards [data-candidate]")
    expect(cards).to_have_count(count)
    buttons = page.locator("#cards button[data-pick]")
    expect(buttons).to_have_count(count)
    ids = buttons.evaluate_all("items => items.map(item => item.dataset.pick)")
    assert all(ids) and len(set(ids)) == count, ids
    if count == 3:
        origins = cards.evaluate_all(
            """cards => cards.map(card => card.dataset.design ??
                card.querySelector('[data-design]')?.dataset.design)"""
        )
        assert origins == [str(n) for n in PICKS], origins
    check_width(page)
    return ids


def check_mix(page: Page) -> None:
    page.locator("#combined").click()
    expect(page.locator("#pop [data-live-app]")).to_have_attribute(
        "data-mix", ",".join(map(str, MIX))
    )
    check_width(page)
    page.locator("#back").click()


def export(page: Page) -> dict:
    with page.expect_download() as event:
        page.locator("#download").click()
    download = event.value
    assert download.suggested_filename == "design-decisions.json"
    return json.loads(download.path().read_bytes())


def scenario(page: Page) -> None:
    page.goto(DEMO.resolve(strict=True).as_uri())
    initial = card_ids(page, 10)
    buttons = page.locator("#cards button[data-pick]")
    advance = page.locator("#next")
    for idx in PICKS:
        expect(advance).to_be_disabled()
        buttons.nth(idx).click()
    expect(advance).to_be_enabled()
    expect(buttons.nth(1)).to_be_disabled()
    buttons.nth(PICKS[-1]).click()
    expect(advance).to_be_disabled()
    buttons.nth(PICKS[-1]).click()
    page.reload()
    assert card_ids(page, 10) == initial
    expect(advance).to_be_enabled()
    advance.click()

    expect(page.locator('#pop textarea')).to_have_count(4)
    page.locator("#pickNote3").fill("대화방 전환")
    page.locator("#firstComment").fill("메뉴 간격")
    with page.expect_download() as event:
        page.locator("#sendSelection").click()
    assert event.value.suggested_filename == "design-selection-r1.json"
    selection = json.loads(event.value.path().read_bytes())
    assert selection["round"] == 1 and selection["comment"] == "메뉴 간격"
    assert [v["number"] for v in selection["shortlist"]] == [1, 4, 7]
    assert selection["shortlist"][1]["comment"] == "대화방 전환"
    assert "profile" not in selection and "designSources" not in selection
    page.locator("#manual").click()
    expected = []
    for step, design in enumerate(MIX):
        ids = card_ids(page, 3)
        reasons = page.locator("#cards [data-reason]")
        expect(reasons).to_have_count(3)
        notes = {}
        for col, option in enumerate(ids):
            note = f"{step + 1}번째 항목 · 시안 {PICKS[col] + 1}의 <여백> & 글자"
            reasons.nth(col).fill(note)
            notes[option] = note
        chosen = PICKS.index(design)
        buttons.nth(chosen).click()
        expect(buttons.nth(chosen)).to_have_attribute("aria-pressed", "true")
        comment = f"{step + 1}번째 항목 전체 의견"
        page.locator("#comment").fill(comment)
        expected.append((ids[chosen], comment, notes))
        if step == 2:
            page.reload()
            assert card_ids(page, 3) == ids
            expect(buttons.nth(chosen)).to_have_attribute("aria-pressed", "true")
            expect(page.locator("#comment")).to_have_value(comment)
            for col, option in enumerate(ids):
                expect(reasons.nth(col)).to_have_value(notes[option])
        advance.click()

    check_mix(page)
    page.locator("#approve").click()
    with page.expect_download() as event:
        page.locator("#download").click()
    download = event.value
    assert download.suggested_filename == "design-decisions.json"
    path = download.path()
    data = json.loads(path.read_bytes())
    assert data["schemaVersion"] == 1 and data["status"] == "approved"
    assert data["project"] and isinstance(data["profile"], dict)
    assert isinstance(data["requests"], list)
    decisions = data["decisions"]
    assert len(decisions) == len({d["id"] for d in decisions}) == len(MIX)
    for decision, (choice, comment, notes) in zip(decisions, expected):
        assert decision["label"] and decision["choice"]["id"] == choice
        assert decision["skipped"] is False and isinstance(decision["locked"], bool)
        assert decision["comment"] == comment
        assert {v["id"]: v["reason"] for v in decision["shortlist"]} == notes
    inspector = DEMO.parent / "skills/design-implement/scripts/inspect-decisions.mjs"
    handed_off = json.loads(subprocess.check_output(["node", str(inspector), str(path)]))
    assert not handed_off["deferred"]
    assert [d["choiceReason"] for d in handed_off["applicable"]] == [
        notes[choice] for choice, _, notes in expected
    ]

    page.locator("#again").click()
    page.locator("#history").click()
    page.once("dialog", lambda dialog: dialog.accept())
    page.locator("#restoreFile").set_input_files(path)
    expect(page.locator("#pop")).not_to_be_visible()
    page.reload()
    card_ids(page, 3)
    expect(page.locator("#comment")).to_have_value(expected[0][1])
    page.locator("#summary").click()
    check_mix(page)
    restored = export(page)
    assert restored["status"] == "draft"
    assert restored["reviewId"] != data["reviewId"] and not restored["includeInProfile"]
    assert restored["decisions"] == decisions


def check_backup_and_changes(page: Page) -> None:
    # Starting with the restored round in scenario(), protect the layout,
    # replace another candidate, and keep the category comments intact.
    page.keyboard.press("Escape")
    page.locator("#lock").click()
    page.locator("#swap").click()
    picks = page.locator("#cards button[data-pick]")
    picks.nth(0).click()
    expect(picks.nth(0)).to_have_attribute("aria-pressed", "true")
    page.once("dialog", lambda dialog: dialog.accept())
    picks.nth(3).click()
    picks.nth(9).click()
    page.locator("#next").click()
    page.locator("#manual").click()
    expect(picks.nth(0)).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#lock")).to_have_attribute("aria-pressed", "true")
    page.locator("#next").click()
    expect(page.locator('#cards [data-pick][aria-pressed="true"]')).to_have_count(0)
    page.locator("#reject").click()
    page.locator("#reason").fill("목록을 두 줄로")
    page.locator("#rejectConfirm").click()
    expect(page.locator("#info")).to_contain_text("3개 거절됨")
    page.locator("#history").click()
    with page.expect_download() as event:
        page.locator("#backup").click()
    assert event.value.suggested_filename == "forma-backup.json"
    backup = event.value.path()
    page.once("dialog", lambda dialog: dialog.accept())
    page.locator("#newReview").click()
    card_ids(page, 10)
    page.locator("#history").click()
    page.once("dialog", lambda dialog: dialog.accept())
    page.locator("#restoreFile").set_input_files(backup)
    expect(page.locator("#info")).to_contain_text("3개 거절됨")
    page.keyboard.press("Escape")
    page.reload()
    expect(page.locator("#comment")).to_have_value("2번째 항목 전체 의견")
    expect(page.locator("#cards [data-reason]").first).to_have_value("2번째 항목 · 시안 1의 <여백> & 글자")
    expect(page.locator("#cards [data-reason]").last).to_have_value("")
    page.locator("#summary").click()
    restored = export(page)
    assert restored["decisions"][0]["locked"]
    assert restored["decisions"][1]["skipped"] and not restored["decisions"][1]["choice"]
    assert restored["requests"][0]["reason"] == "목록을 두 줄로"
    assert len(restored["requests"][0]["ids"]) == 3
    assert [item["id"] for item in restored["decisions"][1]["shortlist"]] == [
        "navigation-atlas", "navigation-sources", "navigation-context"
    ]
    page.keyboard.press("Escape")
    page.locator("#storage").click()
    with page.expect_download() as event:
        page.locator("#tasteDownload").click()
    assert event.value.suggested_filename == "design-press-taste.json"
    scores = event.value.path().read_text(encoding="utf-8")
    assert "chat-apps" in scores and "항목 전체 의견" not in scores and "여백" not in scores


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
                page.set_default_timeout(7000)
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
                scenario(page)
                check_backup_and_changes(page)
                assert not errors, errors
            except Exception:
                trace = Path(tempfile.mkdtemp(prefix="dp-chat-apps-")) / "trace.zip"
                ctx.tracing.stop(path=trace)
                print("실패 기록", trace)
                raise
            else:
                ctx.tracing.stop()
                print("통과 · 전체 화면 10개 → 3개 → 6항목 조합과 의견 복원", width)
            finally:
                ctx.close()
        browser.close()
