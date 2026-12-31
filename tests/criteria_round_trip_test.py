"""Exercise the installed skill with two unrelated projects in isolated offline Chromium."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

from playwright.sync_api import expect, sync_playwright

from round_trip_test import download, part_previews
from studio_test import check_width

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = "테스트 메모는 브라우저에서만 저장"
LEDGER = ROOT / "examples" / "ledger"
STORE = ROOT / "tests" / "fixtures" / "store"


def check_ledger(page, artifacts, width):
    # The sticky action button must not conceal the only difference between the previews.
    for index, selector in enumerate((".lg-item", "summary .lg-date", ".lg-dates")):
        preview = page.locator(".lg-preview.mini").nth(index)
        assert preview.locator(selector).first.evaluate("""e =>
            e.getBoundingClientRect().bottom <= e.closest('.lg-shell')
                .querySelector('.lg-bottom').getBoundingClientRect().top + 1""")
    for i in range(3):
        page.locator("[data-zoom]").nth(i).click()
        live = page.locator(".lg-preview.live")
        balance = live.locator("[data-amount]")
        expect(balance).to_have_text("648,000원")
        assert balance.evaluate("e => parseFloat(getComputedStyle(e).fontSize)") > live.locator(
            ".lg-item b").first.evaluate("e => parseFloat(getComputedStyle(e).fontSize)")
        page.evaluate("document.documentElement.style.fontSize='125%'")
        assert live.locator(".lg-shell").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
        assert balance.evaluate("e => e.scrollWidth <= e.clientWidth + 1")
        page.evaluate("document.documentElement.style.fontSize=''")
        friday = live.locator('[data-date="12"]')
        if i == 1:
            expect(friday.locator("[data-sum]")).to_have_text("14,900원")
            expect(friday.locator(".lg-item").first).to_be_hidden()
            friday.locator("summary").click()
        if i == 2:
            live.locator('[data-day="12"]').click()
        expect(friday.locator("[data-sum]")).to_have_text("14,900원")
        expect(friday.locator(".lg-item b")).to_have_text(["−13,400원", "−1,500원"])
        assert friday.evaluate("""e => {
          const [a,b]=e.querySelectorAll('.lg-date > *')
          return Math.abs(a.getBoundingClientRect().y-b.getBoundingClientRect().y)<2
        }""")
        if artifacts and i == 1:
            page.screenshot(path=artifacts / f"ledger-open-{width}.png")
        if i == 1:
            friday.locator("summary").click()
            expect(friday.locator(".lg-item").first).to_be_hidden()
            expect(friday.locator("[data-sum]")).to_be_visible()
        if i == 2:
            live.locator('[data-day="14"]').click()
            expect(friday).to_have_count(0)
        live.locator(".lg-shell").evaluate("e => e.scrollTop=e.scrollHeight")
        assert live.evaluate("""e => e.querySelector('.lg-rows').getBoundingClientRect().bottom
            <= e.querySelector('[data-add]').getBoundingClientRect().top+1""")
        add = live.locator("[data-add]")
        add.click()
        live.locator("[data-cancel]").click()
        expect(add).to_be_focused()
        add.click()
        live.locator("input").fill("1000")
        live.locator("button[type=submit]").click()
        expect(balance).to_have_text("647,000원")
        page.keyboard.press("Escape")


def check_store(page, artifacts, width):
    page.locator("[data-zoom]").first.click()
    live = page.locator(".store.live")
    item = live.locator("article").nth(1)
    assert item.evaluate("""e => {
      const prices=[e.querySelector('strong'),e.querySelector('s')]
      return parseFloat(getComputedStyle(prices[0]).fontSize)>parseFloat(getComputedStyle(prices[1]).fontSize)
        && e.scrollWidth <= e.clientWidth+1
    }""")
    item.locator("[data-buy]").click()
    expect(live.locator("output")).to_have_text("잉크 펜 1개")
    if artifacts:
        page.screenshot(path=artifacts / f"store-cart-{width}.png")
    page.keyboard.press("Escape")


def exercise(page, root, source, width, artifacts):
    project = shutil.copytree(source, root / "외부 제품")
    cli = root.parent / ".claude/skills/design-studio/scripts/next-round.mjs"

    def run(*args):
        # The four-screen store predates the new first round. Resume it with the installed skill.
        command = ROOT / "scripts/next-round.mjs" if source == STORE and "--start" in args else cli
        return json.loads(subprocess.check_output(["node", command, "--project", project, *args], cwd=root))

    def open_round(number, *args):
        path = root / f"{source.name}-{number}.html"
        data = run(*args, path)
        html = path.read_text(encoding="utf8")
        report = data["evaluation"]
        assert data["round"] == number
        assert PRIVATE not in html and PRIVATE not in json.dumps(data, ensure_ascii=False)
        assert report["goal"] not in html and all(c["verify"] not in html for c in report["criteria"])
        assert "chat-apps" not in html and "reply-width" not in html
        page.goto(path.as_uri())
        expect(page.locator("[data-pick]")).to_have_count(len(report["results"]))
        check_width(page)
        if artifacts:
            page.screenshot(path=artifacts / f"{path.stem}-{width}.png", full_page=True)
            if width == 1440:
                shutil.copyfile(path, artifacts / path.name)
                (artifacts / f"{path.stem}.json").write_text(
                    json.dumps(report, ensure_ascii=False, indent=2), encoding="utf8")
        return report["results"]

    is_ledger = source == LEDGER
    brief = run("--brief")
    assert brief["projectId"] == ("ledger" if is_ledger else "stationery")
    initial = open_round(1, "--start")
    assert len(initial) == (10 if is_ledger else 4)
    picks = [0, 2, 6] if is_ledger else [1, 2, 0]
    for i in picks:
        page.locator(f'[data-pick="{i}"]').click()
        page.locator(f'[data-note="{i}"]').fill(PRIVATE)
    selection = download(page, "#next", "design-selection-r1.json")
    plan = run(selection)
    best = plan["evaluation"]["results"][0]
    if is_ledger:
        assert best["mix"] == [0, 2, 6, 2] and best["points"] == 11
        assert len(plan["suggestions"]) == 18
        variants = [
            {"title": title, "why": why, "mix": [0, 2, 6, n]}
            for n, title, why in [
                (0, "전체 내역", "날짜별 합계와 모든 거래를 위에서부터 읽습니다."),
                (2, "날짜별 합계", "원하는 날짜를 펼쳐서 거래를 확인합니다."),
                (6, "달력", "요일을 골라 해당 날짜의 거래만 봅니다."),
            ]
        ]
    else:
        assert best["mix"] == [0, 2, 1] and best["points"] == 8
        assert len(plan["suggestions"]) == 6
        variants = [
            {"title": title, "why": why, "mix": mix}
            for title, why, mix in [
                ("카드 안에서 담기", "판매가 아래의 버튼으로 빠르게 담습니다.", [0, 2, 1]),
                ("목록에서 주문", "목록에서 가격을 비교하고 바로 담습니다.", [1, 0, 2]),
                ("사양부터 확인", "상세 정보를 열어 사양을 읽은 뒤 담습니다.", [2, 1, 0]),
            ]
        ]
    proposal = root / "agent.json"
    proposal.write_text(json.dumps(variants, ensure_ascii=False), encoding="utf8")
    results = open_round(2, selection, proposal)
    assert [r["mix"] for r in results] == [v["mix"] for v in variants]
    if is_ledger:
        assert [r["points"] for r in results] == [9, 11, 9]
        check_ledger(page, artifacts, width)
    else:
        check_store(page, artifacts, width)

    # Deliberately lock a lower-scoring option and keep it in the next round.
    axis = 3 if is_ledger else 2
    locked = variants[2]["mix"][axis]
    page.locator('[data-pick="2"]').click()
    expect(page.locator('#parts button[data-step]')).to_have_count(len(plan["order"]))
    if is_ledger:
        # The first three fields are identical. Start on the one that actually differs.
        expect(page.locator(f'[data-step="{axis}"]')).to_have_attribute('aria-current', 'step')
    page.locator(f'button[data-step="{axis}"]').click()
    previews = part_previews(page, ".lg-preview.mini" if is_ledger else ".store.live")
    if is_ledger:
        expect(previews.nth(0).locator(".lg-item").first).to_be_visible()
        expect(previews.nth(1).locator("summary .lg-date").first).to_be_visible()
        expect(previews.nth(2).locator(".lg-dates")).to_be_visible()
    else:
        expect(previews.nth(0).locator("[data-buy]").first).to_be_visible()
        expect(previews.nth(2).locator("details [data-buy]")).to_have_count(2)
    check_width(page)
    page.locator(f'[data-lock="{axis}"]').check()
    page.locator(f'[data-feedback="{axis}"]').fill(PRIVATE)
    reply = download(page, "#export", "design-selection-r2.json")
    result = run(reply)
    assert all(mix[axis] == locked for mix in result["suggestions"])
    if is_ledger:
        for v, n, title in zip(variants, picks, ("월 잔액", "하루 지출", "기준일과 잔액")):
            v.update(mix=[n, 2, 6, locked], title=title, why="달력은 유지하고 상단 요약을 변경합니다.")
    else:
        for v, mix, title in zip(variants, [[0, 2, 0], [1, 2, 0], [2, 2, 0]], ("진열대", "목록", "비교")):
            v.update(mix=mix, title=title, why="구매 순서와 가격 표시는 유지하고 상품 배치를 바꿉니다.")
    proposal.write_text(json.dumps(variants, ensure_ascii=False), encoding="utf8")
    third = open_round(3, reply, proposal)
    assert all(r["mix"][axis] == locked for r in third)
    expect(page.locator(f'[data-lock="{axis}"]')).to_be_checked()
    if not is_ledger:
        page.locator("[data-zoom]").first.click()
        item = page.locator(".store.live article").nth(1)
        expect(item.locator("[data-buy]")).to_be_hidden()
        item.locator("summary").click()
        expect(item.locator("[data-buy]")).to_be_visible()
        item.locator("summary").click()
        expect(item.locator("[data-buy]")).to_be_hidden()
        page.keyboard.press("Escape")
    page.locator("#reject").click()
    page.locator("#tasteComment").fill(PRIVATE)
    rejected = run(download(page, "#saveFeedback", "design-feedback-r3.json"))
    assert rejected["next"] == "new-variants" and "suggestions" not in rejected
    assert rejected["fixed"] == [{"id": plan["order"][axis], "source": locked}]


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--artifacts", type=Path)
    artifacts = parser.parse_args().artifacts
    if artifacts:
        artifacts.mkdir(parents=True)
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        install = Path(folder)
        subprocess.run(["node", ROOT / "scripts/install-skills.mjs", "--target", install / ".claude/skills", "--apply"],
                       check=True, capture_output=True)
        browser = pw.chromium.launch()
        for source in (LEDGER, STORE):
            for width in (1440, 390):
                ctx = browser.new_context(offline=True, locale="ko-KR", is_mobile=width == 390,
                                          viewport={"width": width, "height": 900})
                ctx.tracing.start(screenshots=True, snapshots=True, sources=True)
                try:
                    page = ctx.new_page()
                    page.set_default_timeout(5000)
                    errors = []
                    page.on("pageerror", lambda err: errors.append(str(err)))
                    page.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") else None)
                    root = install / f"{source.name}-{width}"
                    root.mkdir()
                    exercise(page, root, source, width, artifacts)
                    assert not errors, errors
                except Exception:
                    trace = Path(tempfile.mkdtemp(prefix="dp-criteria-")) / "trace.zip"
                    ctx.tracing.stop(path=trace)
                    print("Trace", trace)
                    raise
                else:
                    ctx.tracing.stop()
                    print("PASS", source.name, width, "criteria / live UI / locked r3 / rejection")
                finally:
                    ctx.close()
        browser.close()
