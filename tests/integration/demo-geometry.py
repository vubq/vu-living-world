"""Đối chiếu thuộc tính lưới trong phiên Chrome tạm. Chạy từ gốc dự án."""
import hashlib
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

public = Path("demo-web/public")
baseline = "58d1bf92027e78b084bbae7482d001807b26b8fe034e19da9a6a2ed37f0ab4c5"
measure = """async()=>{
 const entries=[],seen=new Set();
 a.scene.traverse(o=>{
   if(!o.geometry||seen.has(o.geometry))return;
   const g=o.geometry;
   seen.add(g);
   for(const [name,attr] of Object.entries({...g.attributes,index:g.index})){
     if(!attr)continue;
     entries.push([seen.size,name,attr.array]);
   }
 });
 const results=await Promise.all(entries.map(async ([id,name,data])=>{
   const sum=await crypto.subtle.digest('SHA-256',data);
   return [id,name,data.length,Array.from(new Uint8Array(sum),x=>x.toString(16).padStart(2,'0')).join('')];
 }));
 return {count:seen.size,attrs:results};
 }"""

def capture(browser, files):
    page = browser.new_page(viewport={"width":1440, "height":900}, service_workers="block")

    def intercept(route):
        filename = route.request.url.split("?")[0].split("/")[-1] or "index.html"
        if filename not in files:
            route.continue_()
            return
        body = files[filename]
        if filename == "app.js":
            body = body.replace("drawProceduralWorld(dt);", "window.draw=drawProceduralWorld;")
        route.fulfill(body=body, content_type="text/html" if filename=="index.html" else "text/javascript")

    page.on("pageerror",lambda error: print(error))
    page.add_init_script("let _seed=831; Math.random=()=>((_seed=Math.imul(1664525,_seed)+1013904223)>>>0)/4294967296;")
    page.route("**/*", intercept)
    page.goto("http://127.0.0.1:8794/#world")
    page.wait_for_function("window.__vlw3d?.world && window.draw!==undefined",timeout=7000)
    page.evaluate("window.a=__vlw3d; for(let i=0;i<12;i++)draw(50);a.setPixelScale(1)")
    result = page.evaluate(measure)
    page.close()
    digest = hashlib.sha256(json.dumps(result).encode()).hexdigest()
    print(result["count"], len(result["attrs"]), digest)
    assert digest == baseline

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--enable-gpu","--use-angle=gl"])
    try:
        capture(browser,{"app.js":(public/"app.js").read_text()})
    finally:
        browser.close()
