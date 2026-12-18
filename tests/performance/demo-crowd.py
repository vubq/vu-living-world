"""Đo demo WebGL bằng Chromium riêng, không thay đổi dịch vụ hay bản đồ trên đĩa."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("counts", nargs="+", type=int)
parser.add_argument("--chrome")
parser.add_argument("--gpu", action="store_true")
parser.add_argument("--public", type=Path, default=Path("asset-workspace/demo-web/public"))
parser.add_argument("--frames", type=int, default=40)
args = parser.parse_args()

# Đo bước thật của demo và khung hoàn chỉnh, cả minimap và đọc đồng bộ GPU.
SCENARIO = """async ([n, frames]) => {
  const a = window.__vlw3d, w = a.world, gl = a.renderer.getContext();
  const sample = w.entities.filter(e => e.kind === 'chr001');
  const cells = [];
  for (let z = 1; z < w.mh-1; z++) for (let x = 1; x < w.mw-1; x++) {
    if (w.blockedCells.has(z*w.mw+x)) continue;
    if (['G','F','A','S'].includes(w.baseGrid[z][x])) cells.push({x,y:z});
  }
  w.entities = Array.from({length:n}, (_,i) => {
    const home = cells[Math.floor(Math.random()*cells.length)];
    const x = 16*home.x+2+12*Math.random(), y = 16*home.y+2+12*Math.random();
    return {...sample[i%sample.length], id:i+1, x, y, home, tx:x, ty:y,
      action:'idle', stateTimer:Math.random()*2.5, animAcc:Math.random()*1000};
  });
  let rng=202617; window.simRandom=()=>((rng=Math.imul(1664525,rng)+1013904223)>>>0)/4294967296;
  const initial = w.entities.map(e=>e.x);
  const px = new Uint8Array(4);
  a.renderer.info.autoReset=false;
  function stats(values){
    const arr=values.sort((a,b)=>a-b);
    return [0.5,0.95,1].map(q=>+arr[Math.ceil(q*arr.length)-1].toFixed(2));
  }
  const results = [];
  for (const pan of [false,true]) {
    const total=[], step=[], interval=[], draws=[], triangles=[], visible=[], candidates=[];
    let last=performance.now();
    for (let i=-8; i<frames; i++) {
      if (pan) a.camTarget.x=19.5+8*Math.sin(2*Math.PI*i/frames);
      const t=performance.now();
      if(i>=0) interval.push(t-last);
      last=t;
      a.renderer.info.reset();
      window.draw(50);
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
      if (i>=0){
        total.push(performance.now()-t);
        step.push(window.stepMS);
        draws.push(a.renderer.info.render.calls);
        triangles.push(a.renderer.info.render.triangles);
        visible.push(a.crowd?.count ?? a.entity3dVisuals.size);
        candidates.push(a.crowd?.candidates ?? n);
      }
      await new Promise(requestAnimationFrame);
    }
    results.push({pan, frames,interval:stats(interval),total:stats(total),step:stats(step),draws:stats(draws),triangles:stats(triangles),
      candidates:stats(candidates),visible:stats(visible),rigs:a.entity3dVisuals.size,
      geometries:a.renderer.info.memory.geometries,heapMB:Math.round(performance.memory.usedJSHeapSize/1048576),
      moved:w.entities.filter((e,i)=>e.x!==initial[i]).length,
      checksum:Math.round(w.entities.reduce((acc,e)=>acc+e.x+e.y+e.stateTimer,0)*1000)});
  }
  return {n, results,renderer:gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)};
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chrome,
                                 args=["--enable-precise-memory-info"] + (["--enable-gpu","--use-angle=gl"] if args.gpu else ["--enable-unsafe-swiftshader"]))
    for count in args.counts:
        page = browser.new_page(viewport={"width":1440, "height":900}, service_workers="block")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

        def serve(route):
            name = route.request.url.split("?")[0].split("/")[-1] or "index.html"
            if name not in {"world-gen.js","world3d.js","entities3d.js","crowd.js","forms.js","app.js","index.html"}:
                return route.continue_()
            source = (args.public / name).read_text()
            if name == "app.js":
                source = source.replace("drawProceduralWorld(dt);","window.draw=drawProceduralWorld;")
                step = "updateWorldEntities(w, dt, worldState.speed);"
                assert step in source
                source = source.replace(step,"const rand=Math.random;Math.random=window.simRandom;const start=performance.now();"+step+"Math.random=rand;window.stepMS=performance.now()-start;")
            route.fulfill(body=source, content_type="text/html" if name=="index.html" else "text/javascript")

        page.route("**/*",serve)
        page.goto("http://127.0.0.1:8794/#world")
        page.wait_for_function("window.draw && window.__vlw3d?.world")
        page.evaluate("()=>{let seed=202617; Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296}")
        result=page.evaluate(SCENARIO, [count,args.frames])
        assert not errors, errors[:2]
        print(json.dumps(dict(browser=browser.version, **result)),flush=True)
        page.close()
    browser.close()
