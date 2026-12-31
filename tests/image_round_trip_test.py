"""Offline installed-skill test. All selections and product examples here are synthetic."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

from playwright.sync_api import expect, sync_playwright

from round_trip_test import download
from studio_test import check_width

ROOT = Path(__file__).resolve().parents[1]
STORE = ROOT / "tests/fixtures/store"
NOTE = "테스트의 개인 의견"


def save(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False), encoding="utf8")


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


def run(cli, project, *args):
    raw = subprocess.check_output(["node", cli, "--project", project, *args], cwd=project.parent)
    return json.loads(raw) if raw.startswith(b"{") else raw


def gallery(page, cli, project, width, artifacts):
    output = project.parent / (project.name + ".html")
    run(cli, project, "--start", output)
    page.goto(output.as_uri())
    picks = page.locator("main [data-pick]")
    expect(picks).to_have_count(5)
    expect(picks.first).to_be_enabled()
    expect(page.locator("#next")).to_be_disabled()
    assert page.locator(".frame img").evaluate_all("imgs => imgs.every(i => i.complete && i.naturalWidth > 0)")
    check_width(page)
    if width >= 1280:
        assert page.locator(".image-grid").evaluate("e => e.getBoundingClientRect().bottom <= innerHeight")
    if project.name != "image-chat":
        expect(page.locator(".image-grid.portrait")).to_have_count(1)
        if width >= 1280:
            assert page.locator(".direction").evaluate_all("cards => new Set(cards.map(c => c.offsetTop)).size === 1")
    if artifacts:
        kind = "images" if project.name == "image-chat" else "portrait"
        page.screenshot(path=artifacts / f"{kind}-{width}.png", full_page=True)
    page.locator("[data-zoom]").first.click()
    page.keyboard.press("ArrowLeft")
    expect(page.locator("#dialogTitle")).to_contain_text("05")
    page.locator("#actual").click()
    expect(page.locator("#actual")).to_have_attribute("aria-pressed", "true")
    page.locator("#pop [data-pick]").click()
    page.keyboard.press("Escape")
    picks.nth(0).click()
    expect(page.locator("#next")).to_be_disabled()
    picks.nth(2).click()
    expect(picks.nth(1)).to_be_disabled()
    page.locator("#pickCount").click()
    page.locator('[data-note="4"]').fill(NOTE)
    page.locator("#comment").fill(NOTE + " 공통")
    page.reload()
    expect(page.locator("#next")).to_be_enabled()
    expect(page.locator('[data-note="4"]')).to_have_value(NOTE)
    picks.nth(4).click()
    expect(page.locator("#next")).to_be_disabled()
    picks.nth(4).click()
    selection = download(page, "#next", "design-selection-r1.json")
    data = read(selection)
    assert [i["number"] for i in data["shortlist"]] == [1, 3, 5]
    assert data["comment"] == NOTE + " 공통" and data["shortlist"][2]["comment"] == NOTE
    assert "order" not in data and ".png" not in str(data) and "base64" not in str(data)
    brief = run(cli, project, "--brief", selection)
    assert data["imageSet"] == brief["imageSet"] and NOTE not in str(brief)
    assert [row["number"] for row in brief["selectedImages"]] == [1, 3, 5]
    assert all((project / item["file"]).is_file() for item in brief["selectedImages"])
    assert "suggestions" not in brief
    if project.name == "image-chat":
        page.locator("#rejectAll").click()
        page.locator("#saveFeedback").click()
        expect(page.locator("#tasteStatus")).to_contain_text("한 가지 이상")
        page.locator('[data-answer="layout"]').first.click()
        page.locator("#rememberAnswers").check()
        page.locator("#tasteComment").fill(NOTE)
        feedback = download(page, "#saveFeedback", "design-feedback-r1.json")
        rejection = run(cli, project, feedback)
        assert rejection["next"] == "new-directions" and rejection["count"] == 5
        assert rejection["taste"]["comment"] == NOTE and "suggestions" not in rejection
        assert rejection["preferences"]["prefer"]==[{"id":"focus","label":"주요 작업에 집중","score":1}]
        assert not rejection["preferences"]["avoid"]
        stored=run(cli,ROOT/"examples/ledger","--check-sources")["preferences"]
        assert stored==rejection["preferences"] and NOTE not in str(stored)
        subprocess.run(["node",cli,"--forget-preferences"],check=True,capture_output=True)
        assert "preferences" not in run(cli,project,"--check-sources")
        page.keyboard.press("Escape")
        expect(page.locator("#next")).to_be_disabled()
        page.reload()
        page.locator("#rejectAll").click()
        expect(page.locator("#tasteComment")).to_have_value(NOTE)
        page.keyboard.press("Escape")
    return selection, brief


def store_test(page, cli, folder, width, artifacts):
    # Build deterministic fixture images from a separate product for this offline test only.
    # Check observations before making images. Scripts, axes and scores only follow selection.
    project = folder / "문구점"
    images = project / "images"
    project.mkdir()
    refs = read(STORE / "design-sources.json")
    save(project / "design-sources.json", refs)
    assert len(run(cli, project, "--check-sources")["sources"]) >= 1
    images.mkdir()
    fixture = folder / "fixture.html"
    run(ROOT / "scripts/next-round.mjs", STORE, "--start", fixture)
    page.goto(fixture.as_uri())
    config = read(STORE / "design-project.json")
    axes = config.pop("axes")
    config["imageFirst"] = True
    config["catalog"].append({"id": "open", "title": "사양 펼치기"})
    for i, option in enumerate(config["catalog"]):
        option["image"] = option["id"] + ".png"
        page.locator("[data-zoom]").nth(i % 4).click()
        page.locator(".store.live").evaluate("e => {e.style.width='300px'; e.style.minHeight='540px'}")
        if i >= 3:
            page.locator(".store.live summary").nth(i % 2).click()
        page.locator(".store.live").screenshot(path=images / option["image"])
        page.keyboard.press("Escape")
    save(project / "design-project.json", config)
    reply, brief = gallery(page, cli, project, width, artifacts)
    config["axes"] = axes
    save(project / "design-project.json", config)
    for name in ("design-criteria.json", "example.js", "example.css"):
        shutil.copyfile(STORE / name, project / name)
    refs = read(project / "design-sources.json")
    refs["imageSet"] = brief["imageSet"]
    refs["imageLinks"] = {
        option["id"]: {axis["id"]: {"take": option["title"] + "의 " + axis["title"],
                                   "traits": (["grid"] if option["id"]=="grid" else ["list"]) if axis["id"]=="display" else [],
                                   "source": refs["sources"][int(axis["id"] == "amount")]["name"]}
                       for axis in axes} for option in brief["selectedImages"]
    }
    save(project / "design-sources.json", refs)
    for number in (2, 3):
        plan = run(cli, project, reply)
        assert plan["round"] == number and NOTE not in str(plan)
        assert all(set(mix) <= {0, 2, 4} for mix in plan["suggestions"])
        if number == 2:
            assert len(plan["suggestions"]) == 6
            assert all(set(mix) == {0, 2, 4} for mix in plan["suggestions"])
            assert "preferences" not in plan
        else:
            assert all(mix[1] == locked for mix in plan["suggestions"])
        variants = [{"title": f"상품 보기 {i+1}", "why": "목록과 가격 표시를 비교합니다.", "mix": mix}
                    for i, mix in enumerate(plan["suggestions"][:3])]
        proposal = folder / f"proposal-{number}.json"
        save(proposal, variants)
        result = folder / f"round-{number}.html"
        report = run(cli, project, reply, proposal, result)
        assert report["assembly"] == plan["assembly"][:3]
        assert len(report["evaluation"]["results"]) == 3
        html = result.read_text(encoding="utf8")
        assert NOTE not in html and "imageLinks" not in html and "data:image/png" not in html
        page.goto(result.as_uri())
        check_width(page)
        expect(page.locator("[data-pick]")).to_have_count(3)
        page.locator("[data-zoom]").first.click()
        product = page.locator(".store.live article").nth(1)
        if not product.locator("[data-buy]").is_visible():
            product.locator("summary").click()
        product.locator("[data-buy]").click()
        expect(page.locator(".store.live output")).to_have_text("잉크 펜 1개")
        page.keyboard.press("Escape")
        expect(page.locator("#parts")).to_be_hidden()
        page.locator("[data-pick]").first.click()
        page.locator('[data-step="0"]').click()
        expect(page.locator("#partHeading")).to_contain_text("목록 형태")
        expect(page.locator(".part-card .store.mini")).to_have_count(3)
        check_width(page)
        page.locator("#partNext").click()
        expect(page.locator("#partHeading")).to_contain_text("판매가")
        expect(page.locator(".part-card .store.mini")).to_have_count(3)
        if number == 2:
            expect(page.locator("#rememberTaste")).not_to_be_checked()
            page.locator("#rememberTaste").check()
            expect(page.locator("#rememberPart")).to_be_checked()
            page.locator('[data-part-zoom="2"]').click()
            expect(page.locator("#pop .store.live")).to_be_visible()
            page.locator("#pop .use-part").click()
            expect(page.locator('[data-axis="1"][data-use="2"]')).to_have_attribute("aria-pressed", "true")
            avoided = next(i for i,v in enumerate(variants) if v["mix"][1]!=variants[2]["mix"][1])
            reject = page.locator(f'[data-avoid="{avoided}"]')
            reject.click()
            expect(reject).to_have_attribute("aria-pressed", "true")
            page.locator('[data-lock="1"]').check()
            locked = variants[2]["mix"][1]
            page.locator('[data-feedback="1"]').fill(NOTE)
            page.locator("#partNext").click()
            expect(page.locator("#partHeading")).to_contain_text("구매 동작")
            if page.locator("#rememberPart").is_visible():
                page.locator("#rememberPart").uncheck()
            expect(page.locator(".part-sample .store.live")).to_have_count(3)
            page.locator('[data-sample="1"]').click()
            expect(page.locator(".part-sample details[open]")).to_have_count(6)
            page.locator('.part-sample [data-buy="1"]').first.click()
            expect(page.locator(".part-sample output").first).to_have_text("잉크 펜 1개")
            expect(page.locator(".part-sample output").last).to_have_text("장바구니가 비었습니다.")
            page.locator('[data-sample="0"]').click()
            expect(page.locator(".part-sample details[open]")).to_have_count(0)
            expect(page.locator(".part-sample output").first).to_have_text("장바구니가 비었습니다.")
            check_width(page)
            page.locator("#partPrev").click()
            page.reload()
            expect(page.locator("#rememberTaste")).to_be_checked()
            expect(reject).to_have_attribute("aria-pressed", "true")
            expect(page.locator('[data-lock="1"]')).to_be_checked()
            expect(page.locator('[data-feedback="1"]')).to_have_value(NOTE)
            expect(page.locator('[data-axis="1"][data-use="0"]')).to_be_disabled()
            check_width(page)
            reply = download(page, "#export", "design-selection-r2.json")
            assert read(reply)["imageSet"] == brief["imageSet"]
            assert read(reply)["decisions"][1] == {"id":"amount","choice":2,"locked":True,"comment":NOTE}
            assert read(reply)["learning"]["axes"][1] == {"id":"amount","include":True,"avoid":[avoided]}
            assert not read(reply)["learning"]["axes"][2]["include"]
            summary=run(cli,project,reply)["preferences"]
            assert summary["rounds"]==1 and summary["projects"]==1
            assert summary["prefer"] and summary["prefer"][0]["id"] in ("grid","list")
            assert run(cli,ROOT/"examples/ledger","--brief")["preferences"]==summary
            assert run(cli,project,reply)["preferences"]==summary
            assert run(cli,project,"--preferences")["preferences"]==summary
            assert "preferences" not in run(cli,project,"--no-taste",reply)
            all_locked=read(reply)
            for d in all_locked["decisions"]:
                d["locked"]=True
            final=folder/"all-locked.json"
            save(final,all_locked)
            assert run(cli,project,"--record-preferences",final)=={"preferences":summary}
            history=(Path(os.environ["DESIGN_PRESS_HOME"])/"preferences.json").read_text(encoding="utf8")
            assert NOTE not in history and "상품 보기" not in history
        else:
            expect(page.locator("#rememberTaste")).to_be_checked()
            expect(page.locator("#rememberPart")).to_be_hidden()
            expect(page.locator('[data-lock="1"]')).to_be_checked()
            page.locator("#reject").click()
            page.locator("#unsure").click()
            reject = run(cli, project, download(page, "#saveFeedback", "design-feedback-r3.json"))
            assert reject["next"] == "new-variants" and reject["fixed"] == [{"id": "amount", "source": locked}]


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--artifacts", type=Path)
    artifacts = parser.parse_args().artifacts
    if artifacts:
        artifacts.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        root = Path(temp)
        installed = root / ".agents" / "skills"
        subprocess.run(["node", ROOT / "scripts/install-skills.mjs", "--target", installed, "--apply"],
                       check=True, capture_output=True)
        cli = installed / "design-studio/scripts/next-round.mjs"
        browser = pw.chromium.launch()
        for width, height in [(1440, 900), (1280, 720), (390, 844)]:
            ctx = browser.new_context(offline=True, locale="ko-KR", is_mobile=width < 600,
                                      viewport={"width": width, "height": height})
            ctx.tracing.start(screenshots=True, snapshots=True, sources=True)
            try:
                folder = root / str(width)
                folder.mkdir()
                page = ctx.new_page()
                page.set_default_timeout(6000)
                errors = []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
                os.environ["DESIGN_PRESS_HOME"]=str(folder/"personal")
                chat = shutil.copytree(ROOT / "examples/image-chat", folder / "image-chat")
                gallery(page, cli, chat, width, artifacts)
                if width != 1280:
                    store_test(page, cli, folder, width, artifacts)
                assert not errors, errors
                print("PASS", width, "image gallery, selection, rejection" + (", interactive store, locked r3" if width != 1280 else ""))
            except Exception:
                trace = Path(tempfile.mkdtemp(prefix="dp-images-")) / "trace.zip"
                ctx.tracing.stop(path=trace)
                print("Trace", trace)
                raise
            else:
                ctx.tracing.stop()
            finally:
                ctx.close()
        browser.close()
