"""Lấy nhịp requestAnimationFrame của bản demo thật. Không ép gl.readPixels."""
import json
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--enable-gpu","--use-angle=gl"])
    page = browser.new_page(viewport={"width":1440, "height":900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto("http://127.0.0.1:8794/#world")
    page.wait_for_function("window.__vlw3d?.world")
    for i, count in [(1,1000), (2,100000)]:
        page.locator("#worldPopulationPills button").nth(i).click()
        page.locator("#worldCanvas").scroll_into_view_if_needed()
        page.wait_for_function("n=>__vlw3d.world.entities.length===n+8",arg=count)
        for mode in ["still","pan","near"]:
            result = page.evaluate("""async mode=>{
              const a=window.__vlw3d, gl=a.renderer.getContext(), times=[], drawn=[], candidates=[];
              a.camZoom=mode==="near"?4.7:1.24;
              let start, previous, simTime;
              const frames=300;
              for(let i=-30;i<=frames;i++){
                a.camTarget.x=19.5+(mode==="pan"?8*Math.sin(i*Math.PI*2/frames):0);
                await new Promise(requestAnimationFrame);
                const now=performance.now();
                if (i===0){start=now;simTime=a.elapsedSec;}
                if (i>0){
                  times.push(now-previous);
                  drawn.push(a.crowd.count);
                  candidates.push(a.crowd.candidates);
                }
                previous=now;
              }
              const sorted=xs=>xs.sort((x,y)=>x-y);
              sorted(times);
              return {mode,frames,simSec:a.elapsedSec-simTime,fps:frames*1000/(previous-start),
                median:times[149],p95:times[284],max:times[299],drawn:sorted(drawn)[149],
                candidates:sorted(candidates)[149],width:a.rtW,height:a.rtH,
                renderer:gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)};
            }""",mode)
            assert result["simSec"]>0 and not errors, errors[:2]
            print(json.dumps(dict(browser=browser.version,n=count,**result)),flush=True)
    browser.close()
