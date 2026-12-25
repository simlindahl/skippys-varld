"""Sample the two rigs at fixed times without running the game clock."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(service_workers="block", reduced_motion="no-preference")
    page.route("**/pose.html", lambda route: route.fulfill(
        content_type="text/html", body="<div id='title'></div><div id='home'></div>"))
    page.goto(os.getenv("SKIPPY_URL", "http://localhost:8123/").rstrip("/") + "/pose.html")
    page.evaluate("""async () => {
      const {companion} = await import('./companion.js');
      let now=0;
      performance.now=()=>now;
      window.queue=[];
      window.requestAnimationFrame=f=>{queue.push(f);return f};
      window.cancelAnimationFrame=f=>{window.queue=queue.filter(cb=>cb!==f)};
      const reactions=['','feed','hug','sleep'].map((name,i)=>{
        const host=document.createElement('div');
        host.id='pose'+i;document.body.append(host);
        const react=companion(host,'home');
        return ()=>react(name);
      });
      companion(document.querySelector('#title'),'title');
      window.step=(time,action)=>{
        now=time;
        if(action)reactions.forEach(f=>f());
        queue.splice(0).forEach(f=>f(now));
      };
    }""")
    page.wait_for_function("queue.length===5", polling=50)
    page.evaluate("""()=>{
      const sample=id=>document.querySelector('#'+id+' canvas').toDataURL();
      const initial=sample('title');
      step(750);
      if(sample('title')===initial)throw Error('still title');
      // Identical clock and breathing phase for each gesture.
      step(1000,true);
      step(1800);
      window.poses = [0,1,2,3].map(i=>sample('pose'+i));
    }""")
    assert page.evaluate("new Set(poses).size") == 4
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function("queue.length===0", polling=50)
    page.emulate_media(reduced_motion="no-preference")
    page.wait_for_function("queue.length===5", polling=50)
    page.evaluate("document.body.replaceChildren();step(5000)")
    assert page.evaluate("queue.length") == 0
    browser.close()
    print("Companion poses, reduced motion and teardown passed")
