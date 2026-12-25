"""Check title and quilt in the offline PWA."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport=dict(width=1152,height=720),has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(os.getenv("SKIPPY_URL","http://localhost:8123/"))
    page.get_by_text("Redo för offlinespel",exact=False).wait_for(state="attached")
    page.context.set_offline(True)
    page.reload()
    page.locator('.toMap').wait_for()
    shots=os.getenv("SHOTS")
    if shots:
        page.wait_for_timeout(1200)
        page.screenshot(path=shots+'/title.jpg',quality=90)
    page.locator('.toMap').tap()
    page.evaluate("async()=>{const i=new Image();i.src='quilt.webp';await i.decode()}")
    assert page.locator('#options button').count()==24
    assert page.locator('#options button:enabled').count()==1
    assert page.locator('#options section h2').all_text_contents()==[
        'Fnisskogen','Godislandet','Bubbelbukten','Kattens dockskåp','Kuddhimlen','Månskensslottet']
    for w,h in [(1152,720),(740,360),(1024,768)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(420)
        assert page.evaluate("""() => [...document.querySelectorAll('#message button')].every(b=>{
           const r=b.getBoundingClientRect();
           return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })""")
        if shots: page.screenshot(path=f'{shots}/map-{w}.jpg',quality=90)
    page.keyboard.press('Escape')
    page.locator('.toMap').tap()
    page.keyboard.press('Enter')
    page.locator('#pause').wait_for()
    assert not errors,errors
    browser.close()
    print('Cover OK')
