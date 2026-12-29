"""Start the published game from a Pages subpath, then replay offline."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as tmp, sync_playwright() as pw:
    Path(tmp, "skippys-varld").symlink_to(Path("publish/wwwroot").resolve(), target_is_directory=True)
    http = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=tmp))
    Thread(target=http.serve_forever, daemon=True).start()
    url = os.getenv("GAME_URL", "").rstrip("/") + "/" if os.getenv("GAME_URL") else f"http://127.0.0.1:{http.server_port}/skippys-varld/"
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1152, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url + "pixi/")
    page.wait_for_url(url)
    page.get_by_text("Redo för offlinespel", exact=False).wait_for(state="attached", timeout=60000)
    def check_screen(label):
        page.wait_for_function("""()=>{const r=document.querySelector('main canvas').getBoundingClientRect();
            return Math.abs(r.width-innerWidth)<1 && Math.abs(r.height-innerHeight)<1}""")
        page.wait_for_timeout(350)
        if os.getenv("GAME_URL"):
            import base64
            raw=base64.b64encode(page.screenshot(type="jpeg")).decode()
            thumb=page.evaluate("""async raw=>{const i=new Image();i.src="data:image/jpeg;base64,"+raw;await i.decode();const c=document.createElement("canvas");c.width=300;c.height=300*i.height/i.width;c.getContext("2d").drawImage(i,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.49)}""",raw)
            print("VIEW"+label+" "+thumb)
    for w,h in [(390,844),(1024,768),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.locator("#message.title #resume").wait_for()
        check_screen(str(w))
    for offline in (False, True):
        if offline:
            page.context.set_offline(True)
            page.reload()
        page.locator("#message.title #resume").click()
        page.locator("#pause").wait_for()
        if not offline: check_screen("run")
        page.keyboard.down("ArrowRight")
        page.wait_for_function("document.querySelector('#score').innerText.includes('1/')")
        page.keyboard.up("ArrowRight")
        assert not errors, errors
    browser.close()
    http.shutdown()
