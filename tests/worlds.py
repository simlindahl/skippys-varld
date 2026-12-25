"""Capture all chapters in one browser session. Serve published wwwroot first."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright


def expose(route):
    source = route.fetch().text()
    marker = "select(level);change('title');"
    assert marker in source
    source = source.replace(marker, marker + """
      window.visit=n=>{select(n);change('play');tick(0);tick(50)};
    """).replace('raf=requestAnimationFrame(tick)', 'raf=0')
    route.fulfill(status=200, content_type='application/javascript', body=source)


out = Path(os.getenv('SHOTS', 'worlds'))
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
                                 args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport=dict(width=1152, height=720), has_touch=True, reduced_motion='reduce', service_workers='block')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/scene.js*', expose)
    page.goto(os.getenv('SKIPPY_URL', 'http://localhost:8123/'))
    page.locator('#message.title #resume').wait_for(timeout=60000)
    for n in [*range(24), 0]:
        page.evaluate('n=>visit(n)', n)
        page.wait_for_timeout(200)
        page.screenshot(path=out / f'{n:02}.jpg', quality=89)
        assert not errors, errors
        print(n, flush=True)
    browser.close()
