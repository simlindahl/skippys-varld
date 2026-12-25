"""Tap the illustrated character in the real menus with touch."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu','--use-angle=swiftshader'])
    page=browser.new_page(viewport=dict(width=960,height=540),has_touch=True,service_workers='block')
    page.add_init_script("""window.giggles=0;
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        if(this.src.endsWith('giggle.mp3'))window.giggles++;
        return play.call(this);
      }""")
    page.goto(os.getenv('SKIPPY_URL','http://localhost:8123/'))
    def tap(selector,x,y,w,h):
        box=page.locator(selector).bounding_box()
        page.touchscreen.tap(box['x']+box['width']*x/w,box['y']+box['height']*y/h)
    page.locator('.brand canvas').wait_for()
    page.wait_for_timeout(900)
    tap('.brand',800,55,876,448.5)
    assert page.evaluate('giggles')==0
    page.wait_for_timeout(350)
    tap('.brand',660,330,876,448.5)
    assert page.evaluate('giggles')==1
    page.locator('.toHome').tap()
    page.locator('#room canvas').wait_for()
    tap('#room',758,115,836,470.5)
    assert page.evaluate('giggles')==1
    page.wait_for_timeout(350)
    tap('#room',599,268,836,470.5)
    assert page.evaluate('giggles')==2
    page.locator('.care.sleep').tap()
    tap('#room',599,268,836,470.5)
    assert page.evaluate('giggles')==2 and page.locator('#room.sleep').count()==1
    browser.close()
    print('Tickle OK')
