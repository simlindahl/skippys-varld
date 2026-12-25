"""Check the title, both map tiers and all six chapter backgrounds offline."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


ORDER = [0, 1, 2, 5, 3, 4]
SHOTS = os.getenv("SHOTS")
SIZES = [(1152, 720), (740, 360), (1024, 768)]


def capture(page, name):
    if SHOTS:
        page.screenshot(path=str(Path(SHOTS) / f"{name}.jpg"), quality=90)


def check_targets(page, name):
    # A fully painted button is only useful if a tap reaches it, even when
    # ribbons, the lock, Skippy and the sewing animation overlap the artwork.
    page.wait_for_function("""() => [...document.querySelectorAll(
        '#message #options button, #message #resume'
    )].every(b => {
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.left >= -1 && r.top >= -1
          && r.right <= innerWidth+1 && r.bottom <= innerHeight+1
          && b.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2))
    })""")
    capture(page, name)


def ids(page, attribute):
    return page.locator(f'#options button[data-{attribute}]').evaluate_all(
        "(buttons, key) => buttons.map(b => Number(b.dataset[key]))", attribute)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                 args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page(viewport=dict(width=1152, height=720), has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(os.getenv("SKIPPY_URL", "http://localhost:8123/"))
    page.get_by_text("Redo för offlinespel", exact=False).wait_for(state="attached")
    page.context.set_offline(True)
    page.reload()
    page.locator(".toMap").wait_for()
    if SHOTS:
        page.wait_for_timeout(1200)
        capture(page, "title")
    page.locator(".toMap").tap()
    page.locator("#message.map").wait_for()
    assert ids(page, "world") == ORDER
    assert page.locator("#options button:enabled").count() == 1
    for w, h in SIZES:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_timeout(1000)
        check_targets(page, f"map-{w}")
        page.locator('#options [data-world="0"]').tap()
        page.locator("#message.trail").wait_for()
        assert ids(page, "level") == list(range(4))
        assert page.locator("#options button:enabled").count() == 1
        page.wait_for_timeout(1000)
        check_targets(page, f"forest-{w}")
        page.locator("#resume").tap()
        page.locator("#message.map").wait_for()
    page.keyboard.press("Escape")
    page.locator(".toMap").tap()
    page.keyboard.press("Enter")
    page.locator("#message.trail").wait_for()
    page.keyboard.press("Enter")
    page.locator("#pause").wait_for()

    # Real gameplay on a fresh save. Check the first unfinished run survives
    # leaving the scene. The remaining chapters must still be locked.
    page.keyboard.down("ArrowRight")
    page.wait_for_function("document.querySelector('#score').innerText.includes('1/')")
    page.keyboard.up("ArrowRight")
    page.keyboard.press("Escape")
    page.locator("#message.pause").wait_for()
    page.reload()
    page.locator(".toMap").tap()
    assert page.locator("#options button:enabled").count() == 1
    profile = page.evaluate("JSON.parse(localStorage.getItem('skippy.v1'))")
    assert 0 < profile["furthest"]["0"] < 1 and not profile["done"].get("0"), profile

    # Synthetic completed save for offline availability and hit testing only.
    # journey.py independently reaches each of these stops by playing.
    page.emulate_media(reduced_motion="reduce")
    page.set_viewport_size(dict(width=1152, height=720))
    page.evaluate("""() => {
        const completed = value => Object.fromEntries(Array.from({length:24}, (_,i)=>[i,value]));
        localStorage.setItem('skippy.v1', JSON.stringify({
            at:2, open:19, catOpen:23, sound:false, done:completed(true),
            furthest:completed(1), hearts:completed(7), stars:completed(3)
        }))
    }""")
    page.reload()
    page.locator(".toMap").tap()
    page.locator("#message.map").wait_for()
    check_targets(page, "map-complete")
    for w in ORDER:
        page.locator(f'#options [data-world="{w}"]').tap()
        page.locator("#message.trail").wait_for()
        assert ids(page, "level") == list(range(4*w, 4*w+4))
        assert page.locator("#options button:enabled").count() == 4
        page.evaluate("async id => {const i=new Image();i.src='trail'+id+'.webp';await i.decode()}", w)
        check_targets(page, f"trail{w}")
        page.keyboard.press("Escape")
        page.locator("#message.map").wait_for()
    assert not errors, errors
    browser.close()
    print("Cover OK")
