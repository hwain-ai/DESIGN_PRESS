"""Offline folder and file transfer tests. Never open a real directory picker."""

import json
import tempfile
from pathlib import Path

from playwright.sync_api import Page, expect, sync_playwright

from preference_test import export
from studio_test import STUDIO


# Isolated HTTPS origin for Chromium's private file system. Fulfilled locally while offline.
URL = "https://design-press.test/AI-Chat-Studio.html"
PRIVATE = "이 의견과 파일 이름은 폴더에 기록하지 않기"
PICKER = """
    window.showDirectoryPicker = async options => {
        if (options.mode !== 'readwrite') throw Error('잘못된 폴더 권한')
        return navigator.storage.getDirectory()
    }
"""


def approve_one(page: Page) -> str:
    candidate = page.locator("[data-choice]").first
    chosen = candidate.get_attribute("data-choice")
    assert chosen
    candidate.click()
    page.locator("#comment").fill(PRIVATE)
    page.locator("#summary").click()
    page.locator("#approve").click()
    expect(page.locator("#again")).to_be_visible()
    page.keyboard.press("Escape")
    page.locator("#storage").click()
    return chosen


def folder_files(page: Page) -> dict:
    return page.evaluate("""async () => {
        const root = await navigator.storage.getDirectory()
        const files = {}
        for await (const [name, handle] of root.entries()) {
            if (name !== 'design-press-taste') throw Error('예상하지 않은 경로')
            for await (const [key, file] of handle.entries()) {
                files[key] = JSON.parse(await (await file.getFile()).text())
            }
        }
        return files
    }""")


def folder_sync(page: Page) -> dict:
    choice = approve_one(page)
    sync = page.locator("#syncFolder")
    note = page.locator("#syncNote")
    expect(sync).to_be_enabled()
    assert folder_files(page) == {}
    page.once("dialog", lambda dialog: dialog.dismiss())
    sync.click()
    expect(sync).to_be_enabled()
    assert folder_files(page) == {}, "취소하면 파일을 생성하지 않아야 함"
    page.once("dialog", lambda dialog: dialog.accept())
    sync.click()
    expect(note).to_contain_text("1건을 저장")
    files = folder_files(page)
    assert len(files) == 1
    name, record = next(iter(files.items()))
    assert name == f"taste-ai-chat-{record['reviewId']}.json"
    assert set(record) == {"schemaVersion", "projectId", "reviewId", "updatedAt", "votes"}
    assert record["projectId"] == "ai-chat" and record["schemaVersion"] == 1
    assert len(record["votes"]) == 1
    vote = record["votes"][0]
    assert set(vote) == {"step", "id", "trait", "value"}
    assert vote["id"] == choice and vote["value"] == 1
    assert PRIVATE not in json.dumps(files, ensure_ascii=False)
    page.once("dialog", lambda dialog: dialog.accept())
    sync.click()
    expect(note).to_contain_text("0건을 저장")
    assert folder_files(page) == files
    packed = export(page, "#tasteDownload")
    assert packed == {"format": "design-press-taste-v1", "records": [record]}
    return packed


def file_transfer(page: Page, packed: dict) -> None:
    choice = approve_one(page)
    expect(page.locator("#syncFolder")).to_be_disabled()
    expect(page.locator("#pop")).to_contain_text("폴더 선택을 지원하지 않습니다")
    expect(page.locator("#tasteImport")).to_be_enabled()
    local = export(page, "#tasteDownload")["records"]
    assert len(local) == 1 and local[0]["reviewId"] != packed["records"][0]["reviewId"]
    file = {
        "name": "design-press-taste.json", "mimeType": "application/json",
        "buffer": json.dumps(packed, ensure_ascii=False).encode("utf-8"),
    }
    for _ in range(2):
        page.locator("#tasteFile").set_input_files(file)
        expect(page.locator("#syncNote")).to_contain_text("추천 반영 2회")
        combined = export(page, "#tasteDownload")
        assert len(combined["records"]) == 2
        assert all(record in combined["records"] for record in local + packed["records"])
    page.reload()
    expect(page.locator(f'[data-choice="{choice}"]')).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#comment")).to_have_value(PRIVATE)
    page.locator("#history").click()
    expect(page.locator("#pop")).to_contain_text("선택 2")
    expect(page.locator("#pop")).to_contain_text("우선 추천")


def main() -> None:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for case in (folder_sync, file_transfer):
            context = browser.new_context(offline=True, locale="ko-KR", accept_downloads=True)
            context.route(URL, lambda route: route.fulfill(path=STUDIO, content_type="text/html; charset=utf-8"))
            context.add_init_script(PICKER if case is folder_sync else "window.showDirectoryPicker = undefined")
            context.tracing.start(screenshots=True, snapshots=True, sources=True)
            try:
                page = context.new_page()
                page.set_default_timeout(6000)
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(URL)
                if case is folder_sync:
                    packed = folder_sync(page)
                else:
                    file_transfer(page, packed)
                assert not errors, errors
            except Exception:
                trace = Path(tempfile.mkdtemp(prefix="design-press-storage-")) / "trace.zip"
                context.tracing.stop(path=trace)
                print("실패 기록", trace)
                raise
            else:
                context.tracing.stop()
                print("통과", case.__name__)
            finally:
                context.close()
        browser.close()


if __name__ == "__main__":
    main()
