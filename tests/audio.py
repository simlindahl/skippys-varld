"""Run against the Blazor app with real assets in a fresh Chromium profile."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv("SKIPPY_URL", "http://localhost:8123/")
tracks = {0:"meadow", 3:"hiccup", 4:"candy", 7:"pudding", 8:"bubble",
          11:"octopus", 12:"pillow", 15:"snore", 16:"moon", 19:"muffel", 20:"kittens", 23:"yarn"}

def inspect_scene(route):
    # Expose existing controls only in this test page. Leave playback and physics intact.
    response = route.fetch()
    code = response.text()
    hook = "select(level);change('title');"
    assert hook in code
    code = code.replace(hook, hook + """
    window.audioTest={
      play(n){ select(n);change('play') },
      pause(){ change('pause') },
      resume(){ change('play') },
      ready(){ return Object.keys(clips).length===5 },
      quiet(){ return !playing && music.paused && !brook && voices.size===0 },
      track(){ return music.paused || !music.currentTime ? null : music.getAttribute('src') }
    };
    """)
    route.fulfill(response=response, body=code)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
        args=["--enable-unsafe-swiftshader", "--mute-audio"])
    page = browser.new_page(viewport={"width":1152,"height":720},reduced_motion="reduce",service_workers="block")
    errors = []
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.route("**/scene.js", inspect_scene)
    page.goto(url)
    page.locator("#message.title #resume").click()
    page.wait_for_function("audioTest.ready()")
    for n, theme in tracks.items():
        page.evaluate("n=>audioTest.play(n)",n)
        page.wait_for_function("name=>audioTest.track()===name",arg=theme+".mp3")
        page.evaluate("audioTest.pause()")
        assert page.evaluate("audioTest.quiet()"),theme
        page.evaluate("audioTest.resume()")
        page.wait_for_function("name=>audioTest.track()===name",arg=theme+".mp3")
        print(theme,"OK",flush=True)
    page.locator("#sound").evaluate("b=>b.click()")
    assert page.evaluate("audioTest.quiet()")
    page.reload()
    page.locator("#message.title #resume").click()
    assert page.evaluate("audioTest.quiet()")
    page.locator("#sound").evaluate("b=>b.click()")
    page.wait_for_function("audioTest.track()!==null")
    assert not errors,errors
    browser.close()
    print("Audio OK")
