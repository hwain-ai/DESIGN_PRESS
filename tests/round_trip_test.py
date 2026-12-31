"""Check the two file paths, including refusal without a shortlist, offline."""
import json
from pathlib import Path
import subprocess
import tempfile

from playwright.sync_api import expect, sync_playwright

from chat_apps_test import DEMO
from studio_test import check_width

BUILD = DEMO.parent / 'scripts' / 'next-round.mjs'


def download(page, button, expected):
    with page.expect_download() as event:
        page.locator(button).click()
    assert event.value.suggested_filename == expected
    return event.value.path()


def inspect_selection(source):
    raw = subprocess.check_output(['node', str(BUILD), str(source)])
    return json.loads(raw)


def generate(folder, source, round_number):
    plan = inspect_selection(source)
    assert plan["round"] == round_number
    proposals = [{"title": "테스트 " + str(i), "why": "대화와 자료", "mix": mix}
                 for i, mix in enumerate(plan['suggestions'][:3])]
    config = folder / "proposals.json"
    config.write_text(json.dumps(proposals), encoding='utf-8')
    output = folder / f"test-{round_number}.html"
    subprocess.run(['node', str(BUILD), str(source), str(config), str(output)], check=True, capture_output=True)
    assert '테스트 전용 의견' not in output.read_text(encoding='utf-8')
    return output, [row["mix"] for row in proposals]


def part_previews(page, component):
    """Require the actual product UI in each of the three visible choices."""
    previews = page.locator('#parts .part-preview:visible')
    expect(previews).to_have_count(3)
    for i in range(3):
        expect(previews.nth(i).locator(component).first).to_be_visible()
    check_width(page)
    return previews


def test_rejection(page, number):
    button = '#rejectAll' if number == 1 else '#reject'
    page.locator(button).click()
    page.locator('#saveFeedback').click()
    expect(page.locator('#tasteStatus')).to_contain_text('한 가지 이상')
    page.locator('[data-answer="layout"]').first.click()
    page.locator('#tasteComment').fill('테스트 전용 의견')
    feedback = download(page, '#saveFeedback', f'design-feedback-r{number}.json')
    info = inspect_selection(feedback)
    assert info['taste']['comment'] == '테스트 전용 의견'
    assert len(info['taste']['layout']) == 1
    assert info['count'] == (10 if number == 1 else 3)
    assert len(info['rejected']) == info['count']
    if number == 2:
        assert info['fixed'][0]['id'] == 'palette'
    page.reload()
    page.locator(button).click()
    expect(page.locator('#tasteComment')).to_have_value('테스트 전용 의견')
    expect(page.locator('[data-answer="layout"]').first).to_have_attribute('aria-pressed', 'true')
    page.locator('#cancelFeedback').click()


def review(page, folder):
    page.goto(DEMO.resolve().as_uri())
    expect(page.locator('[data-candidate]')).to_have_count(10)
    expect(page.locator('#proof')).to_have_count(0)
    expect(page.locator('#next')).to_be_disabled()
    check_width(page)
    test_rejection(page, 1)
    for i in [1, 4, 8]:
        page.locator('#cards [data-pick]').nth(i).click()
    page.locator('#next').click()
    page.locator('#firstComment').fill('테스트 전용 의견')
    first = download(page, '#sendSelection', 'design-selection-r1.json')
    second, mixes = generate(folder, first, 2)
    page.goto(second.as_uri())
    expect(page.locator('[data-pick]')).to_have_count(3)
    check_width(page)
    page.locator('[data-pick="1"]').click()
    expect(page.locator('#parts')).to_be_visible()
    expect(page.locator('#overview')).to_be_hidden()
    expect(page.locator('#parts button[data-step]')).to_have_count(6)
    layouts = part_previews(page, '.l-scene .lumi')
    for i, mix in enumerate(mixes):
        expect(layouts.nth(i).locator(f'.layout-{mix[0]}')).to_be_visible()
    page.locator('#partNext').click()
    expect(page.locator('[data-axis="1"]:visible')).to_have_count(3)
    page.locator('#partPrev').click()
    expect(page.locator('[data-axis="0"]:visible')).to_have_count(3)

    page.locator('button[data-step="2"]').click()
    part_previews(page, '.l-swatch')
    page.locator('[data-axis="2"][data-use="2"]').click()
    page.locator('[data-lock="2"]').check()
    page.locator('[data-feedback="2"]').fill('테스트 전용 의견')
    page.reload()
    expect(page.locator('[data-feedback="2"]')).to_be_visible()
    expect(page.locator('[data-feedback="2"]')).to_have_value('테스트 전용 의견')
    expect(page.locator('[data-lock="2"]')).to_be_checked()
    expect(page.locator('[data-axis="2"][data-use="2"]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('[data-axis="2"][data-use="0"]')).to_be_disabled()

    # Try A's composer on B's layout with C's locked palette before choosing it.
    page.locator('button[data-step="5"]').click()
    part_previews(page, '.l-write')
    combined = mixes[1].copy()
    combined[2], combined[5] = mixes[2][2], mixes[0][5]
    expected = ','.join(map(str, combined))
    live = page.locator('#pop [data-live-app]')
    page.locator('[data-part-zoom="0"]').click()
    expect(live).to_have_attribute('data-mix', expected)
    page.keyboard.press("Escape")
    expect(page.locator('[data-axis="5"][data-use="1"]')).to_have_attribute('aria-pressed', 'true')
    page.locator('[data-axis="5"][data-use="0"]').click()
    expect(page.locator('#partNext')).to_be_disabled()
    page.locator('#previewMix').click()
    expect(live).to_be_visible()
    expect(live).to_have_attribute('data-mix', expected)
    page.keyboard.press("Escape")
    reply = download(page, '#export', 'design-selection-r2.json')
    data = json.loads(reply.read_bytes())
    assert data['choice'] == 1 and data['decisions'][2]['choice'] == 2
    assert data['decisions'][2]['locked'] and data['decisions'][2]['comment'] == '테스트 전용 의견'
    assert data['decisions'][5]['choice'] == 0 and data['decisions'][5]['comment'] == ''
    test_rejection(page, 2)
    third, _ = generate(folder, reply, 3)
    page.goto(third.as_uri())
    expect(page.locator('[data-lock="2"]')).to_be_checked()
    page.locator('[data-pick="1"]').click()
    reply = download(page, '#export', 'design-selection-r3.json')
    assert inspect_selection(reply)['round'] == 4
    check_width(page)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (1440, 390):
            ctx = browser.new_context(offline=True, locale='ko-KR',
                viewport={'width': width, 'height': 900}, is_mobile=width == 390)
            ctx.tracing.start(screenshots=True, snapshots=True, sources=True)
            try:
                page = ctx.new_page()
                page.set_default_timeout(6000)
                errors = []
                page.on('pageerror', lambda err: errors.append(str(err)))
                page.on('request', lambda req: errors.append(req.url) if req.url.startswith('http') else None)
                with tempfile.TemporaryDirectory() as root:
                    review(page, Path(root))
                assert not errors, errors
            except Exception:
                trace = Path(tempfile.mkdtemp(prefix="dp-round-")) / "trace.zip"
                ctx.tracing.stop(path=trace)
                print("실패 기록", trace)
                raise
            else:
                ctx.tracing.stop()
                print("통과 · 1~3차 파일 왕복과 전체 거절", width)
            finally:
                ctx.close()
        browser.close()
