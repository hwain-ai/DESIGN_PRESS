"""Exercise file handoffs for an external, two-part project in offline Chromium."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

from playwright.sync_api import expect, sync_playwright

from round_trip_test import BUILD, download, part_previews
from studio_test import check_width

BOOKS = BUILD.parents[1] / "examples" / "reading-list"
AXES = ["shelf", "ink"]
PRIVATE = "내 서재에만 남길 테스트 의견"


def cli(project, *args):
    return subprocess.check_output(
        ["node", BUILD, "--project", project, *args], cwd=project.parent
    )


def inspect(project, selection, number):
    assert json.loads(selection.read_bytes())["projectId"] == "reading-list"
    plan = json.loads(cli(project, selection))
    assert plan["round"] == number and plan["order"] == AXES, plan
    mixes = plan["suggestions"]
    assert len({tuple(mix) for mix in mixes}) >= 3
    assert all(len(mix) == 2 and all(i in (0, 1, 2) for i in mix) for mix in mixes)
    return mixes


def generate(project, selection, mixes, number):
    variants = [
        {"title": f"서재 {i + 1}", "why": "책장 배치와 표지 색감 비교", "mix": mix}
        for i, mix in enumerate(mixes[:3])
    ]
    config = project.parent / f"variants-{number}.json"
    config.write_text(json.dumps(variants, ensure_ascii=False), encoding="utf-8")
    output = project.parent / f"review-{number}.html"
    cli(project, selection, config, output)
    assert PRIVATE not in output.read_text(encoding="utf-8")
    return output.as_uri()


def reject(page, project, number, fixed):
    button = page.locator("#rejectAll" if number == 1 else "#reject")
    button.click()
    page.locator("#saveFeedback").click()
    expect(page.locator("#tasteStatus")).to_contain_text("한 가지 이상")
    mood = page.locator('[data-answer="mood"]').first
    mood.click()
    page.locator("#tasteComment").fill(PRIVATE)
    file = download(page, "#saveFeedback", f"design-feedback-r{number}.json")
    data = json.loads(file.read_bytes())
    assert data["projectId"] == "reading-list" and data["decision"] == "reject-all"
    info = json.loads(cli(project, file))
    assert info["taste"]["mood"] == [mood.inner_text()]
    assert info["taste"]["comment"] == PRIVATE
    assert len(info["rejected"]) == info["count"] == 3
    assert info["fixed"] == fixed
    page.reload()
    button.click()
    expect(mood).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#tasteComment")).to_have_value(PRIVATE)
    page.locator("#cancelFeedback").click()


def review(page, folder):
    project = shutil.copytree(BOOKS, folder / "외부 서재")
    first = folder / "review-1.html"
    cli(project, "--start", first)
    page.goto(first.as_uri())
    picks = page.locator("[data-pick]")
    expect(picks).to_have_count(3)
    check_width(page)
    reject(page, project, 1, [])
    notes = [f"{PRIVATE} {i}" for i in range(3)]
    for i in range(3):
        expect(page.locator("#next")).to_be_disabled()
        picks.nth(i).click()
    expect(page.locator("[data-note]")).to_have_count(3)
    for i, note in enumerate(notes):
        page.locator("[data-note]").nth(i).fill(note)
    page.locator("#comment").fill(PRIVATE)
    first_file = download(page, "#next", "design-selection-r1.json")
    data = json.loads(first_file.read_bytes())
    assert data["comment"] == PRIVATE
    assert [row["comment"] for row in data["shortlist"]] == notes

    mixes = inspect(project, first_file, 2)
    page.goto(generate(project, first_file, mixes, 2))
    expect(picks).to_have_count(3)
    check_width(page)
    page.locator("[data-zoom]").first.click()
    live = page.locator(".books.live")
    expect(live.locator(f".book-layout-{mixes[0][0]}")).to_be_visible()
    book = live.locator('[data-book="0"]')
    book.click()
    expect(live.locator(".book-note")).to_contain_text("등대 일지")
    live.locator("[data-book-back]").click()
    expect(book).to_be_visible()
    page.keyboard.press("Escape")

    picks.nth(1).click()
    expect(page.locator('#parts button[data-step]')).to_have_count(len(AXES))
    part_previews(page, '.books.mini')
    page.locator('button[data-step="1"]').click()
    # Two axes only. Keep B's shelf fixed while comparing real book covers.
    previews = part_previews(page, f'.books.mini .book-layout-{mixes[1][0]}')
    colors = previews.locator('.books.mini').evaluate_all(
        "nodes => nodes.map(node => node.style.getPropertyValue('--paper0'))")
    assert all(colors) and len(set(colors)) == len({m[1] for m in mixes[:3]})
    page.locator('[data-axis="1"][data-use="2"]').click()
    lock = page.locator('[data-lock="1"]')
    lock.check()
    page.locator('[data-feedback="1"]').fill(PRIVATE)
    page.reload()
    expect(lock).to_be_checked()
    expect(page.locator('[data-feedback="1"]')).to_have_value(PRIVATE)
    page.locator("#previewMix").click()
    expect(live.locator(f".book-layout-{mixes[1][0]}")).to_be_visible()
    assert live.evaluate("node => node.style.getPropertyValue('--paper0')") == colors[2]
    page.keyboard.press("Escape")
    second_file = download(page, "#export", "design-selection-r2.json")
    reply = json.loads(second_file.read_bytes())
    assert reply["choice"] == 1 and [row["id"] for row in reply["decisions"]] == AXES
    ink = reply["decisions"][1]
    assert ink["choice"] == 2 and ink["locked"] and ink["comment"] == PRIVATE
    color = mixes[2][1]
    reject(page, project, 2, [{"id": "ink", "source": color}])

    locked_mixes = inspect(project, second_file, 3)
    assert all(mix[1] == color for mix in locked_mixes)
    page.goto(generate(project, second_file, locked_mixes, 3))
    expect(lock).to_be_checked()
    picks.first.click()
    third_file = download(page, "#export", "design-selection-r3.json")
    assert all(mix[1] == color for mix in inspect(project, third_file, 4))
    check_width(page)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (1440, 390):
            ctx = browser.new_context(
                offline=True, locale="ko-KR", is_mobile=width == 390,
                viewport={"width": width, "height": 900},
            )
            ctx.tracing.start(screenshots=True, snapshots=True, sources=True)
            try:
                page = ctx.new_page()
                page.set_default_timeout(6000)
                errors = []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") else None)
                with tempfile.TemporaryDirectory() as folder:
                    review(page, Path(folder))
                assert not errors, errors
            except Exception:
                trace = Path(tempfile.mkdtemp(prefix="dp-project-round-")) / "trace.zip"
                ctx.tracing.stop(path=trace)
                print("실패 기록", trace)
                raise
            else:
                ctx.tracing.stop()
                print("통과 · 외부 서재 1~3차 파일 왕복과 전체 거절", width)
            finally:
                ctx.close()
        browser.close()
