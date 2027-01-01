"""Run with python tests/portfolio.py after installing Playwright and Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, url):
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    captures = []
    page.on("request", lambda request: captures.append(request.url) if "/captures/" in request.url else None)
    page.goto(url)
    page.evaluate("document.fonts.ready")
    rows = page.locator(".projects article")
    assert rows.count() == 8
    offsets = {}
    for width in (320, 375, 390, 540, 541, 740, 741, 768, 850, 851, 1024, 1366, 1440, 1920):
        page.set_viewport_size({"width": width, "height": 768})
        offsets[width] = rows.first.bounding_box()["y"]
        assert offsets[width] < 700, (width, offsets[width])
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
        assert page.locator("header a, .links a, button:visible").evaluate_all(
            "links => links.every(a => a.getBoundingClientRect().height >= 44)"
        ), width
    assert abs(offsets[851] - offsets[850]) < 60, offsets
    print("First project offsets:", offsets)
    for width in (390, 1366):
        page.set_viewport_size({"width": width, "height": 768})
        for link in page.locator('a[href^="#"]').all():
            link.focus()
            page.keyboard.press("Enter")
            href = link.get_attribute("href")
            assert page.url.endswith(href)
            box = page.locator(href).bounding_box()
            assert box["y"] < 768 and box["y"] + box["height"] > 0
        for category, count in [("ia", 2), ("fullstack", 7), ("data", 5), ("all", 8)]:
            page.locator(f'[data-filter="{category}"]').click()
            assert page.locator(".projects article:visible").count() == count
            assert page.locator('[aria-pressed="true"]').get_attribute("data-filter") == category
        assert not any(name in page.locator(".hero").inner_text() for name in ("Kilasinaka", "Tsenanaka"))
        previews = page.locator(".preview")
        assert previews.count() == 2
        for preview in previews.all():
            preview.focus()
            page.keyboard.press("Enter")
            dialog = page.locator("dialog")
            assert dialog.is_visible()
            assert dialog.locator("img").get_attribute("src").endswith(preview.get_attribute("href"))
            assert dialog.locator("img").evaluate("img => img.decode().then(() => img.naturalWidth === 1280)")
            page.keyboard.press("Escape")
            assert not dialog.is_visible()
            assert preview.evaluate("el => el === document.activeElement")
        assert page.locator("#experiences img, #experiences dialog").count() == 0
        assert rows.evaluate_all("""cards => cards.every(card => {
            const children = [...card.children];
            if (children[0]?.matches('.preview')) children.shift();
            return children.map(el => el.tagName).join() === 'SMALL,H3,P,SMALL';
        })""")
        heights = [card.bounding_box()["height"] for card in rows.all()]
        assert max(heights) - min(heights) < 1
    assert not captures, captures
    assert not errors, errors
    print("Navigation, filters and keyboard OK")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            chromium = pw.chromium.launch(executable_path=which("chromium"))
            check(chromium, f"http://127.0.0.1:{server.server_port}/")
            chromium.close()
