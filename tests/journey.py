"""Play the full six-world campaign via synthetic gameplay input.

Serve published wwwroot on port 8123. Set SKIPPY_URL or CHROMIUM as needed.
Run python tests/journey.py [keyboard|touch|pad] [--replay]. A clean profile starts locked.
The test advances the real WASM simulation and the Pixi scene at 30 Hz without
presenting frames. This is not a GPU benchmark or a physical controller test.
"""
import argparse
import os

from playwright.sync_api import sync_playwright


def instrument(route):
    # Report state at the end of each scene update. Do not edit level, save or physics.
    source = route.fetch().text()
    assert source.count("app.render();") == 1
    assert "raf=requestAnimationFrame(tick)" in source
    source = source.replace("app.render();", """
      window.state = {x, air, ride, prep, level, mode, action, celebration, bossHits,
        catOpen: save.catOpen, open: save.open, tally, starMask, arena: plan.arena, world: plan.world,
        boss: plan.boss, obstacles: plan.obstacles.map(p=>p[0])};
    """).replace("raf=requestAnimationFrame(tick)", "window.stepScene=tick")
    route.fulfill(status=200, content_type="application/javascript", body=source)


DRIVER = """
kind => {
  const keys = {right:"ArrowRight", left:"ArrowLeft", jump:"Space"};
  const indices = {right:15, left:14, jump:0};
  const pad = {index:0, connected:true, axes:[0,0],
               buttons:Array.from({length:17},()=>({pressed:false}))};
  navigator.getGamepads = () => kind === "pad" ? [pad] : [];
  const held = new Set();
  function press(key, down){
    if(held.has(key) === down) return;
    if(down) held.add(key); else held.delete(key);
    if(kind === "pad") pad.buttons[indices[key]].pressed = down;
    else if(kind === "touch"){
      const button = document.querySelector('[data-key='+key+']');
      // Scripted pointers have no native capture slot.
      button.setPointerCapture = ()=>{};
      button.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',
        {pointerType:'touch', pointerId:indices[key]+1, bubbles:true, cancelable:true}));
    } else {
      document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',
        {code:keys[key], bubbles:true, cancelable:true}));
    }
  }
  let time = 0;
  const frame = () => stepScene(time += 1000/30);
  window.playRoute = () => {
    frame();
    let last = -100;
    for(let i=0; i<3000; ++i){
      const {x, air, prep, ride, action, boss, arena, world, obstacles,
             bossHits, celebration, mode} = state;
      if(mode !== 'play'){
        for(const key of held) press(key,false);
        frame();
        return {...state, frames:i};
      }
      const obstacle = obstacles.find(p=>p>x+81);
      const target = [552, 850, [435,760,310][bossHits], 555, [440,650,836][bossHits], [350,650,475][bossHits]][world];
      const distance = boss ? arena+target-x : Infinity;
      const ready = !air && !prep && !ride && !celebration && i-last>=16;
      const jump = ready && (action>0 || obstacle-x<148 || (Math.abs(distance)<75 && i-last>44));
      press("right", !celebration && distance>28);
      press("left", !celebration && distance < -28);
      press("jump", jump);
      if(jump) last=i;
      frame();
    }
    throw Error('Route timed out: '+JSON.stringify(state));
  };
}
"""


def journey(browser, kind, replay):
    page = browser.new_page(viewport={"width":1280, "height":800},
                            has_touch=True, reduced_motion='reduce', service_workers="block")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/scene.js", instrument)
    page.goto(os.getenv("SKIPPY_URL", "http://localhost:8123/"))
    page.locator("#message.title #resume").wait_for()
    page.evaluate(DRIVER, kind)
    for lap in range(3 if replay else 1):
        for n in [*range(12),20,21,22,23,*range(12,20)]:
            page.locator("#resume").evaluate("button => button.click()")
            if n == 0 and lap:
                page.locator("#message.final #resume").evaluate("button => button.click()")
            result = page.evaluate("playRoute()")
            print(kind, lap + 1, n, result["mode"], result["frames"], result["bossHits"],
                  result["tally"], result["starMask"], flush=True)
            assert result["level"] == n and result["mode"] == "win", result
            assert result["open"] == (19 if lap else 11 if n==11 or 20<=n<=22 else 12 if n==23 else min(n+1,19)), result
            assert result["catOpen"] == (23 if lap or 12<=n<=19 else 19 if n<11 else max(20,min(23,n+1))), result
            if 20 <= n <= 22:
                assert result["starMask"] == 7, result
            if n % 4 == 3:
                assert result["bossHits"] == 3, result
            else:
                assert result["tally"] > 0, result
            assert not errors, errors
    page.reload()
    page.locator("#message.title #resume").wait_for()
    profile = page.evaluate("JSON.parse(localStorage.getItem('skippy.v1'))")
    assert profile["round"] == (2 if replay else 1), profile["round"]
    assert all(profile["done"][str(n)] for n in range(24))
    assert all(profile["furthest"][str(n)] == 1 for n in range(24)), profile["furthest"]
    assert profile["kittens"] == 3 and profile["open"] == 19
    assert all(profile["hearts"][str(n)] > 0 for n in range(24) if n % 4 != 3)
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kind", choices=["keyboard", "touch", "pad"], default="keyboard", nargs="?")
    parser.add_argument("--replay", action="store_true", help="Also play both harder rounds")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                     args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        journey(browser, args.kind, args.replay)
        browser.close()
