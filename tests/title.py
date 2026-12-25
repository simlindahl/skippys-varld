"""Check the three sewn controls on tablet, phone and wide screens."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(has_touch=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script("""window.held=-1;navigator.getGamepads=()=>[{connected:true,index:0,
        axes:[0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===held}))}]""")
    page.goto(os.getenv('SKIPPY_URL','http://localhost:8123/'))
    page.get_by_text('Redo för offlinespel',exact=False).wait_for(state='attached')
    page.context.set_offline(True)
    page.reload()
    page.locator('.toMap').wait_for()
    page.evaluate('''()=>Promise.all(["start-coast","start-brand","start-keys","start-meadow","ocean"].map(f=>{
        const i=new Image();i.src=f+'.webp';return i.decode()
    }))''')
    for w,h in [(1152,720),(740,360),(1024,768),(900,360),(650,550),(1280,720)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(250)
        assert page.evaluate('''()=>['#resume','.toHome','.toMap'].every(key=>{
            const b=document.querySelector(key),r=b.getBoundingClientRect();
            return r.width>=44 && r.height>=44 && r.x>=0 && r.y>=0 &&
              r.right<=innerWidth && r.bottom<=innerHeight &&
              [0.2,0.5,0.8].every(x=>b.contains(document.elementFromPoint(r.x+x*r.width,r.y+r.height/2)))
        })'''), (w,h)
        if os.getenv('SHOTS'):page.screenshot(path=f"{os.environ['SHOTS']}/title-{w}.jpg",quality=90)
    page.locator('.toHome').tap()
    page.locator('#message.home').wait_for()
    page.keyboard.press('Escape')
    page.locator('.toMap').tap()
    page.locator('#message.map').wait_for()
    page.keyboard.press('Escape')
    page.keyboard.press('ArrowRight')
    page.keyboard.press('Enter')
    page.locator('#message.home').wait_for()
    page.keyboard.press('Escape')
    def pad(key):
        page.evaluate('n=>window.held=n',key)
        page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))')
        page.evaluate('window.held=-1')
        page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))')
    pad(15)
    page.wait_for_function("document.activeElement.matches('.toMap')")
    pad(0)
    page.locator('#message.map').wait_for()
    pad(1)
    page.locator('#message.title').wait_for()
    pad(12)
    page.wait_for_function("document.activeElement.matches('#resume')")
    pad(0)
    page.locator('#pause').wait_for()
    assert not errors,errors
    print('Title OK')
    browser.close()
