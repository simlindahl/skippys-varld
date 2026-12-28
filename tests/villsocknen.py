"""Verify the standalone Kvarnbäcken spread with touch on Pages."""
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width":844,"height":390}, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(sys.argv[1].rstrip("/") + "/villsocknen/")
    page.tap("#open")
    page.wait_for_selector("[data-mode=play]")
    page.tap("#pause")
    page.tap("#resume")
    bounds = page.locator("canvas").bounding_box()
    for x,y,label in [(450,345,"Skicka"),(625,690,"Lämna"),(1050,424,"Posten")]:
        page.touchscreen.tap(bounds["x"]+x*bounds["width"]/1600, bounds["y"]+y*bounds["height"]/900)
        page.wait_for_function("word => document.querySelector('output').textContent.startsWith(word)", arg=label)
    page.wait_for_selector("[data-mode=done]")
    page.tap("#resume")
    page.wait_for_selector("[data-mode=play]")
    assert not errors, errors
    print("Kvarnbäcken OK",page.url)
    browser.close()
