"""Use an isolated save to check earned decor, touch, menu focus and persistence."""
import os
from playwright.sync_api import sync_playwright


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                 args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page(viewport=dict(width=1152, height=720), has_touch=True, reduced_motion="reduce", service_workers="block")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(os.getenv("SKIPPY_URL", "http://localhost:8123/"))
    page.locator(".toHome").tap()
    assert page.locator(".friend:enabled").count() == 0
    assert page.locator(".keepsakes img").count() == 0
    page.evaluate("""localStorage.setItem("skippy.v1",JSON.stringify({
      at:9,open:19,sound:false,hearts:{0:14},hat:2,kittens:3,style:1,
      done:Object.fromEntries(Array.from({length:20},(_,i)=>[i,true]))
    }))""")
    page.reload()
    page.locator(".toHome").tap()
    page.locator(".friend").nth(3).tap()
    for action in ["feed", "hug", "sleep"]:
        page.locator(".care."+action).tap()
        assert page.locator("#room."+action).count() == 1
    assert page.locator("#greeting .lids").is_visible()
    page.set_viewport_size(dict(width=740, height=360))
    page.locator(".care.sleep").tap()
    assert not page.locator("#greeting").is_visible()
    assert page.locator("#message>div").evaluate("e => e.scrollHeight <= e.clientHeight")
    page.reload()
    page.locator(".toHome").tap()
    assert page.locator(".friend.picked img").get_attribute("src") == "pal3.webp"
    assert page.locator(".keepsakes img").count() == 5
    assert page.locator(".keepsakes .bench").count() == 1
    page.keyboard.press("Enter")
    page.locator("#message.map").wait_for()
    page.locator('#options [data-world="2"]').tap()
    page.locator("#message.trail").wait_for()
    assert page.locator('[data-level="9"]').evaluate("b=>b===document.activeElement")
    page.locator('[data-level="9"]').tap()
    page.locator("#pause").wait_for()
    assert "Manetdansen" in page.locator("#banner").inner_text()
    assert not errors, errors
    browser.close()
    print("Home OK")
