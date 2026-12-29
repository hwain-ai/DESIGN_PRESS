"""Real coss components inside offline sandboxed comparison panels."""
import json
from pathlib import Path
import subprocess
import tempfile
from playwright.sync_api import expect, sync_playwright
from studio_test import check_width, STUDIO

DEMO=STUDIO.with_name('Source-Chat-Studio.html')
IDS=['p-composer-'+str(n) for n in (8,4,10)]


def pick(page,index):
    page.locator('[data-pick="'+IDS[index]+'"]').click()


def composer(page,index):
    return page.frame_locator('#cards iframe[data-composer="'+IDS[index]+'"]')


def scenario(page, narrow):
    page.goto(DEMO.as_uri())
    expect(page.locator('[data-candidate]')).to_have_count(10)
    expect(page.locator('#cards a.origin-link')).to_have_count(10)
    for iframe in page.locator('#cards iframe').all():
        expect(iframe.content_frame.locator('[data-slot=composer]')).to_have_count(1)
    check_width(page)
    page.locator('#proof').click()
    expect(page.locator('#pop')).to_contain_text('원본 부품')
    page.keyboard.press('Escape')
    pick(page,0)
    pick(page,1)
    pick(page,2)
    expect(page.locator('[data-pick=p-composer-11]')).to_be_disabled()
    page.reload()
    page.locator('#next').click()
    expect(page.locator('[data-candidate]')).to_have_count(3)
    check_width(page)
    text=composer(page,0).locator('textarea')
    form=composer(page,0).locator('[data-slot=composer]')
    text.fill('한 줄')
    before=form.bounding_box()['height']
    text.fill('한 줄\n두 줄')
    expect(form).to_have_attribute('data-multiline','')
    assert form.bounding_box()['height']>before
    text.fill('다시 한 줄')
    expect(form).not_to_have_attribute('data-multiline','')
    assert form.bounding_box()['height']==before
    composer(page,2).locator('[aria-label="Mention someone"]').click()
    expect(composer(page,2).get_by_text('Alex Morgan')).to_be_visible()
    page.locator('[data-reason=p-composer-8]').fill('이 줄바꿈을 유지해 주세요.')
    page.locator('[data-reason=p-composer-4]').fill('다른 안의 코멘트')
    pick(page,0)
    expect(text).to_have_value('다시 한 줄')
    page.locator('#comment').fill('테스트용 디자인 의견')
    page.locator('#next').click()
    page.locator('#approve').click()
    with page.expect_download() as result:
        page.locator('#download').click()
    path=result.value.path()
    data=json.loads(path.read_bytes())
    item=data['decisions'][0]
    assert item['choice']['registry']=='@coss/p-composer-8' and item['choice']['source'].endswith('/p-composer-8.tsx')
    assert len(item['shortlist'])==3 and len(data['profile']['tally'])==1
    assert item['rejected']==[] and data['designSources']['mode']=='reference'
    cmd=['node',str(DEMO.parent/'skills/design-implement/scripts/inspect-decisions.mjs'),str(path)]
    decision=json.loads(subprocess.check_output(cmd))
    assert decision['applicable'][0]['choiceReason']=='이 줄바꿈을 유지해 주세요.'
    assert '다른 안의 코멘트' not in str(decision)
    page.locator('#again').click()
    page.locator('#history').click()
    page.once('dialog',lambda dlg:dlg.accept())
    page.locator('#restoreFile').set_input_files(path)
    expect(page.locator('[data-reason=p-composer-4]')).to_have_value('다른 안의 코멘트')
    expect(page.locator('[data-pick=p-composer-8]')).to_have_attribute('aria-pressed','true')
    check_width(page)
    page.locator('#reject').click()
    page.locator('#reason').fill('다른 배치가 필요합니다')
    page.locator('#rejectConfirm').click()
    expect(page.locator('[data-candidate]')).to_have_count(10)
    expect(page.locator('#info')).to_contain_text('2개 거절됨')
    page.locator('#undo').click()
    expect(page.locator('[data-candidate]')).to_have_count(3)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        for width in (1440,390):
            context=browser.new_context(offline=True,viewport={'width':width,'height':900},locale='ko-KR')
            context.tracing.start(screenshots=True,snapshots=True)
            page=context.new_page()
            page.set_default_timeout(6500)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('request',lambda req:errors.append(req.url) if req.url.startswith('http') else None)
            try:
                scenario(page,width<500)
                assert not errors,errors
            except Exception:
                trace=Path(tempfile.mkdtemp(prefix='dp-coss-'))/'trace.zip'
                context.tracing.stop(path=trace)
                print('실패 기록',trace)
                raise
            else:
                context.tracing.stop()
                print('통과 · coss 원본 10개와 선택·복원',width)
            finally:
                context.close()
        browser.close()
