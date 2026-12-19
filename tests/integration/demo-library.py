"""Chạy với Python của assets khi web demo đang mở tại 8794."""
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8794/"


def assert_pixels(page, selected, effective=None):
    """Đo kích thước WebGL thật, kể cả lúc mẫu tạm dừng."""
    assert page.locator('#modelPixelPills [aria-pressed=true]').get_attribute('value') == str(selected)
    page.wait_for_function("""scale=>{
      const c=document.querySelector('#model');
      const gl=c.getContext('webgl2');
      return c.clientWidth>0 && gl.drawingBufferWidth===Math.floor(c.clientWidth/scale)
        && gl.drawingBufferHeight===Math.floor(c.clientHeight/scale);
    }""", arg=effective or selected)


def check(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.set_default_timeout(7000)
    page.goto(URL)
    page.wait_for_selector(".card")
    manifest = page.request.get(URL + "files/asset-manifest.json").json()
    assets = manifest["assets"]
    assert page.locator(".card").count() == len(assets)
    assert page.evaluate("!window.__vlw3d")
    pixels = page.locator("#modelPixelPills button")
    assert_pixels(page, 1)
    page.click("#play")
    for scale in (4, 3, 2, 1):
        pixels.nth(scale).click()
        assert_pixels(page, scale)
    pixels.first.click()
    assert_pixels(page, 0, 2)
    for _ in range(3):
        page.click("#plus")
    assert_pixels(page, 0, 1)
    page.click("#reset")
    assert_pixels(page, 0, 2)
    page.click("#play")
    pixels.nth(3).click()
    for a in assets:
        card = page.locator(f'[data-code="{a["code"]}"].card')
        card.scroll_into_view_if_needed()
        # Mọi thẻ phải có ít nhất một điểm ảnh hiện ra.
        page.wait_for_function("""code=>{
          const c = document.querySelector('canvas[data-code="'+code+'"]');
          return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3 && v>0)
        }""", arg=a["code"])
        card.click()
        assert page.locator("h1").inner_text() == a["title"]
        assert_pixels(page, 3)
        if a["code"]=="chr004":
            for level in ("near","far","full"):
                page.select_option("#level",level)
                page.wait_for_timeout(100)
        if a["code"]=="bld001":
            page.select_option("#part",label="Mái ngói")
            page.select_option("#light",label="Hoàng hôn")
            page.click("#mapAngle")
            assert page.locator("#part option:checked").inner_text() == "Mái ngói"
            assert page.locator("#light option:checked").inner_text() == "Hoàng hôn"
            page.select_option("#part",label="Toàn bộ")
            page.select_option("#light",label="Mặc định")
        for selector in ("#variants", "#actions"):
            for b in page.locator(selector + " button").all():
                b.click()
                assert b.get_attribute("aria-pressed") == "true"
        assert page.evaluate("document.querySelector('#model').getContext('webgl2').getError()") == 0

    page.fill("#search", "rong lua")
    assert page.locator(".card").count() == 1
    page.fill("#search", "xyz-000")
    page.click("#clear")
    page.locator("#groups button").filter(has_text="Nhân vật").click()
    page.select_option("#subgroup", label="Chiến binh")
    page.locator(".card").click()
    page.locator("#variants button").last.click()
    page.locator("#actions button").last.click()
    page.click("#expand")
    assert_pixels(page, 3)
    pixels.nth(4).click()
    assert_pixels(page, 4)
    page.click("#spin")
    page.click("#spin")
    page.click("#background")
    page.click("#plus")
    page.keyboard.press("Escape")
    assert_pixels(page, 4)
    assert page.locator("#edit, #requests, #dialog, #note").count() == 0
    assert page.get_by_role("button", name="Có yêu cầu").count() == 0
    # Hồ sơ thử độc lập: dữ liệu ghi chú cũ không bị di chuyển hoặc xóa.
    page.evaluate("localStorage.setItem('vlw.review.v1', 'legacy-fixture')")
    page.reload()
    page.wait_for_selector(".card")
    assert page.evaluate("localStorage.getItem('vlw.review.v1')") == "legacy-fixture"
    assert_pixels(page, 4)
    page.click("#mapLink")
    page.wait_for_function("window.__vlw3d?.world")
    assert page.evaluate("__vlw3d.autoDetail")
    page.locator("#worldPixelPills button").nth(2).click()
    page.fill("#worldSeedInput", "424242")
    page.click("#worldApplySeedBtn")
    page.wait_for_function("window.__vlw3d.world.seed===424242")
    page.evaluate("window.previousWorld=__vlw3d.world")
    page.click("#worldBackBtn")
    assert page.locator("h1").inner_text() == "Long Tộc"
    assert_pixels(page, 4)
    page.click("#mapLink")
    page.wait_for_function("__vlw3d.world===previousWorld && !document.querySelector('#worldView').hidden")
    assert page.evaluate("!__vlw3d.autoDetail && __vlw3d.pixelScale===2")
    page.click("#libraryLink")
    page.locator("#groups button").first.click()
    page.click('.card[data-code="prp010"]')
    assert page.locator("h1").inner_text() == "Xe chở hàng"
    assert page.locator("#approve, #receipt, #locate").count() == 0
    page.click("#mapLink")
    page.wait_for_function("__vlw3d.world===previousWorld && !document.querySelector('#worldView').hidden")
    for w in (1440, 390, 320):
        page.set_viewport_size({"width": w, "height": 844})
        for link in ("#libraryLink", "#mapLink"):
            page.click(link)
            page.wait_for_function("id=>document.querySelector(id).ariaCurrent==='page'", arg=link)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            if link == "#libraryLink":
                assert_pixels(page, 4)
                assert page.evaluate("""document.querySelector(".pixel-picker").getBoundingClientRect().right
                    <= document.querySelector(".utilities").getBoundingClientRect().left""")
    page.goto(URL + "assets/#asset/prp010")
    page.wait_for_function("document.querySelector('h1')?.textContent==='Xe chở hàng'")
    assert not errors, errors[:4]
    print(f"Đạt {len(assets)} mẫu, lọc, bộ phận, ánh sáng, đám đông, không có chức năng góp ý hoặc duyệt mẫu, giữ bản đồ, /assets/.")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path="/usr/bin/google-chrome",
                                     args=["--enable-gpu", "--use-angle=gl-egl"])
        try:
            check(browser.new_page(viewport={"width": 1440, "height": 900}))
        finally:
            browser.close()
