"""Run against the published game at SKIPPY_URL, including its service worker."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv("SKIPPY_URL", "http://localhost:8123/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                 args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page(viewport=dict(width=1152,height=720),has_touch=True)
    page.set_default_timeout(60000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    cover = page.locator("#message.title.illustrated")
    start = page.locator("#message.title #resume")
    cover.wait_for()
    page.get_by_text("Redo för offlinespel",exact=False).wait_for(state="attached")
    page.context.set_offline(True)
    page.reload()
    cover.wait_for()
    for width,height in [(1152,720),(740,360),(1024,768)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_function("""() => {
          const c = document.querySelector('#storybook');
          return c && Math.abs(c.width/c.height - innerWidth/innerHeight) < .01;
        }""")
        assert start.is_visible()
        if os.getenv("SHOTS"):
            page.screenshot(path=f"{os.environ['SHOTS']}/cover-{width}.jpg",quality=92)
    page.locator(".toMap").tap()
    page.locator("#storybook").wait_for(state="detached")
    page.locator("#resume").tap()
    cover.wait_for()
    start.tap()
    page.locator("#pause").wait_for()
    page.locator("#storybook").wait_for(state="detached")
    page.keyboard.down("ArrowRight")
    page.wait_for_function("document.querySelector('#score').innerText.includes('1/')")
    page.keyboard.up("ArrowRight")
    page.emulate_media(reduced_motion="reduce")
    page.reload()
    start.wait_for()
    assert not page.locator("#storybook").count()
    page.keyboard.press("Enter")
    page.locator("#pause").wait_for()
    assert not errors, errors
    page.context.close()
    # A missing 3D module must not block input or drop the regular button.
    page = browser.new_page(service_workers="block",viewport=dict(width=900,height=560))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/three.module.js", lambda route: route.abort())
    with page.expect_event("requestfailed", predicate=lambda r: r.url.endswith("/three.module.js")):
        page.goto(url)
    page.locator("#message.title #resume").click()
    page.locator("#pause").wait_for()
    assert not errors, errors
    browser.close()
    print("Cover OK")
