from playwright.sync_api import sync_playwright
import sys, os
prefix=sys.argv[1] if len(sys.argv)>1 else "forest"
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
    for w,h in [(1152,720),(1280,576)]:
        page=browser.new_page(viewport=dict(width=w,height=h),has_touch=True,service_workers='block')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda msg:print(msg.text[:240],flush=True) if msg.type=='error' else None)
        page.add_init_script('''const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = cb=>cb.name==='tick'&&String(cb).includes("portrait.matches") ? (window.stepScene=cb,999999) : raf(cb);
        window.frame=0;window.frames=n=>{for(let i=0;i<n;++i) stepScene(frame+=50)}''')
        page.goto(os.getenv("SKIPPY_URL","http://localhost:8123/"))
        try:
            page.locator('#message.title #resume').click(timeout=15000)
            page.wait_for_function('window.stepScene!==undefined',timeout=2000)
            def capture(name,n):
                for i in range(0,n,3):
                    page.evaluate('n=>frames(n)',min(3,n-i))
                    page.wait_for_timeout(70)
                page.wait_for_timeout(350)
                basename=f'./{prefix}-{w}-{name}'
                page.screenshot(path=basename+'.png')
                print(basename+'.png',flush=True)
            capture('start',4)
            page.keyboard.down('ArrowRight')
            capture('move',26)
            page.keyboard.down('Space')
            capture('jump',8)
            page.keyboard.up('Space')
            capture('land',21)
            page.keyboard.up('ArrowRight')
            capture('stop',8)
            page.keyboard.down('ArrowLeft')
            capture('reverse',14)
            if errors: raise RuntimeError(errors)
        except Exception:
            print(errors)
            raise
        page.close()
    browser.close()
