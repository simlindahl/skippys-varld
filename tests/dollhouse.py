"""Older profiles keep access to their unlocked stops on the quilt."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                 args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page(viewport=dict(width=1024, height=640),has_touch=True,
                            reduced_motion="reduce",service_workers="block")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(os.getenv("SKIPPY_URL", "http://localhost:8123/"))
    page.locator("#message.title #resume").wait_for()
    assert page.locator("#options button").count() == 2
    page.evaluate("""localStorage.setItem('skippy.v1', JSON.stringify({
        at:0,open:2,catOpen:20,hearts:{0:7},done:{0:true,1:true},sound:false,kittens:3
    }))""")
    page.reload()
    page.locator(".toMap").tap()
    assert page.locator("#options button[data-world]").count()==6
    assert page.locator("#options button:enabled").count()==2
    page.locator('#options [data-world="5"]').tap()
    page.locator("#message.trail").wait_for()
    assert page.locator("#options button:enabled").count()==1
    assert page.locator('[data-level="21"]').is_disabled()
    page.locator('[data-level="20"]').tap()
    page.locator("#pause").wait_for()
    page.reload()
    page.locator(".toHome").tap()
    assert page.locator('.keepsakes img[src="kitten.webp"]').count() == 3
    page.locator("#resume").tap()
    page.locator('#options [data-world="5"]').tap()
    page.locator("#message.trail").wait_for()
    assert page.locator('[data-level="20"]').evaluate("b=>b===document.activeElement")
    state = page.evaluate("JSON.parse(localStorage.getItem('skippy.v1'))")
    assert (state["open"],state["at"],state["kittens"],state["hearts"]["0"]) == (2,20,3,7)
    assert not errors,errors
    browser.close()
    print("Dollhouse OK")
