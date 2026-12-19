"""Kiểm thử API, bảo mật đường dẫn, nén Brotli/Gzip, Lossless WebP, /thumb và cache bất biến của web demo asset (Rust)."""
import gzip
import http.client
import json
from pathlib import Path
import shutil
import socket
import subprocess
import time
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[2]
RUST_BIN = ROOT / "demo-web/rust-server/target/release/vlw-asset-demo"
SERVER_JS = ROOT / "demo-web/server.mjs"
NODE_BIN = shutil.which("node") or "/home/quangvu/.nvm/versions/node/v26.13.0/bin/node"


def free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


MANIFEST = ROOT / "assets/source/asset-manifest.json"


class DemoServer(unittest.TestCase):
    server_env = {}
    @classmethod
    def setUpClass(cls):
        cls.port = free_port()
        cmd = [str(RUST_BIN)] if RUST_BIN.is_file() else [NODE_BIN, str(SERVER_JS)]
        cls.is_rust = RUST_BIN.is_file()
        cls.proc = subprocess.Popen(
            cmd,
            cwd=ROOT,
            env={"HOST": "127.0.0.1", "PORT": str(cls.port), "PATH": "/usr/bin:/bin", **cls.server_env},
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        deadline = time.time() + 8.0
        while time.time() < deadline:
            try:
                conn = http.client.HTTPConnection("127.0.0.1", cls.port, timeout=1)
                conn.request("GET", "/api/health")
                resp = conn.getresponse()
                if resp.status == 200:
                    resp.read()
                    conn.close()
                    return
                conn.close()
            except OSError:
                time.sleep(0.1)
        cls.proc.kill()
        raise RuntimeError("Không khởi động được server demo web trong 8 giây")

    @classmethod
    def tearDownClass(cls):
        cls.proc.terminate()
        try:
            cls.proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            cls.proc.kill()

    def request(self, path: str, headers: dict | None = None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        conn.request("GET", path, headers=headers or {})
        resp = conn.getresponse()
        body = resp.read()
        hdrs = {k.lower(): v for k, v in resp.getheaders()}
        conn.close()
        return resp.status, hdrs, body



class AssetDemoWebTests(DemoServer):
    def test_health_and_catalog_gzip_and_etag(self):
        expected = json.loads(MANIFEST.read_text())["assets"]
        st, _, body = self.request("/api/health")
        self.assertEqual(st, 200)
        health = json.loads(body)
        self.assertTrue(health["ok"])
        self.assertEqual(health["assetsCount"], len(expected))
        if self.is_rust:
            self.assertEqual(health.get("engine"), "rust")

        st, hdrs, body = self.request("/api/catalog", {"Accept-Encoding": "gzip"})
        self.assertEqual(st, 200)
        self.assertEqual(hdrs.get("content-encoding"), "gzip")
        etag = hdrs.get("etag")
        self.assertTrue(etag)
        catalog = json.loads(gzip.decompress(body))
        keys = [a["key"] for a in catalog["assets"]]
        self.assertEqual(keys, [a["code"] + "_" + a["version"] for a in expected])
        self.assertEqual(catalog["styleAnchor"], "3d-pixel-v27")
        self.assertTrue(all(a["masterClean"] is None for a in catalog["assets"]))
        self.assertTrue(all(a["layout"] is None for a in catalog["assets"]))
        st, _, raw = self.request("/files/asset-manifest.json")
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(raw)["assets"], expected)
        self.assertGreaterEqual(len({a["group"] for a in expected}), 8)
        self.assertGreaterEqual(sum(a["prototype"] for a in expected), 6)
        self.assertFalse(any(MANIFEST.parent.rglob("*.png")))

        # Conditional ETag -> 304
        st304, _, body304 = self.request("/api/catalog", {"If-None-Match": etag})
        self.assertEqual(st304, 304)
        self.assertEqual(body304, b"")

    def test_path_security_and_doc_endpoint(self):
        for bad in [
            "/files/../README.md",
            "/files/../../AGENTS.md",
            "/files/characters/chr001_human_male_v1/source/build_chr001_human_male.py",
            "/api/doc?path=../README.md",
            "/api/doc?path=characters/chr001_human_male_v1/source/build_chr001_human_male.py",
        ]:
            st, _, _ = self.request(bad)
            self.assertIn(st, (400, 403, 404), f"Đường dẫn không an toàn không bị chặn: {bad} -> {st}")

        st_doc, _, doc_bytes = self.request(
            "/api/doc?path=creatures/crt006_jade_dragon_v1/USAGE.md"
        )
        self.assertEqual(st_doc, 200)
        self.assertIn("crt006", doc_bytes.decode("utf-8"))

    def test_assets_subpath_redirect_and_routing(self):
        st301, hdrs, _ = self.request("/assets")
        self.assertEqual(st301, 301)
        self.assertEqual(hdrs.get("location"), "/assets/")

        st_html, _, html_bytes = self.request("/assets/")
        self.assertEqual(st_html, 200)
        self.assertIn(b"VuLivingWorld", html_bytes)

        st_cat, _, cat_bytes = self.request("/assets/api/catalog")
        self.assertEqual(st_cat, 200)
        self.assertEqual(len(json.loads(cat_bytes)["assets"]), len(json.loads(MANIFEST.read_text())["assets"]))
        for path in ("app.js","library.js","studio.js","projections.js","files/shared/prototypes.js","files/asset-manifest.json","files/props/prp001_old_oak_v1/model.js"):
            self.assertEqual(self.request("/assets/" + path)[0], 200, path)
        self.assertEqual(self.request("/api/doc?path=creatures/crt003_eastern_dragon_v1/USAGE.md")[0], 404)

class ImageTransportTests(DemoServer):
    """Giữ phép thử nén độc lập với kho 3D. Dùng tệp bảng màu có sẵn trong skill."""
    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(temp.cleanup)
        root = Path(temp.name)
        (root / "fixture").mkdir()
        shutil.copyfile(ROOT / "skills/spritecast/palettes/preview.png", root / "fixture/palette.png")
        (root / "fixture/meta.json").write_text(json.dumps({
            "meta": {"size": {"w": 760, "h": 530}},
            "frames": [{"frame": {"w": 20, "h": 10}}],
        }))
        (root / "asset-manifest.json").write_text(json.dumps({"assets": [{
            "code": "ui900", "version": "v1", "slug": "palette", "folder": "fixture",
            "category": "ui", "files": {"master_sheet_clean": "fixture/palette.png", "master_json": "fixture/meta.json"},
        }]}))
        cls.server_env = {"ASSETS_DIR": str(root), "CACHE_DIR": str(root / "cache")}
        super().setUpClass()

    def test_brotli_compression_and_immutable_asset_cache(self):
        st, hdrs, _ = self.request("/", {"Accept-Encoding": "br, gzip"})
        self.assertEqual(st, 200)
        self.assertEqual(hdrs.get("content-encoding"), "br")

        _, _, cat_raw = self.request("/api/catalog")
        cat = json.loads(cat_raw)
        url_rel = cat["assets"][-1]["masterClean"]["url"].lstrip(".")
        st_img, hdrs_img, img_bytes = self.request(url_rel)
        self.assertEqual(st_img, 200)
        self.assertEqual(hdrs_img.get("content-type"), "image/png")
        self.assertIn("immutable", hdrs_img.get("cache-control", ""))
        self.assertTrue(img_bytes.startswith(b"\x89PNG"))

        if self.is_rust:
            # Negotiated Lossless WebP must be valid RIFF/WEBP and strictly smaller than raw PNG
            st_w, hdrs_w, webp_bytes = self.request(url_rel, {"Accept": "image/webp,*/*"})
            self.assertEqual(st_w, 200)
            self.assertEqual(hdrs_w.get("content-type"), "image/webp")
            self.assertEqual(hdrs_w.get("x-image-opt"), "webp-lossless")
            self.assertTrue(webp_bytes.startswith(b"RIFF") and webp_bytes[8:12] == b"WEBP")
            self.assertLess(len(webp_bytes), len(img_bytes))

            # ?raw=1 bypass must always return exact original PNG even with Accept: image/webp
            sep = "&" if "?" in url_rel else "?"
            st_raw, hdrs_raw, raw_bytes = self.request(
                f"{url_rel}{sep}raw=1", {"Accept": "image/webp,*/*"}
            )
            self.assertEqual(st_raw, 200)
            self.assertEqual(hdrs_raw.get("content-type"), "image/png")
            self.assertEqual(raw_bytes, img_bytes)

            # Tiny 1-frame sidebar thumbnail (/thumb/<key>)
            thumb_rel = cat["assets"][-1]["thumbUrl"].lstrip(".")
            st_th, hdrs_th, th_bytes = self.request(thumb_rel, {"Accept": "image/webp,*/*"})
            self.assertEqual(st_th, 200)
            self.assertEqual(hdrs_th.get("content-type"), "image/webp")
            self.assertTrue(th_bytes.startswith(b"RIFF") and th_bytes[8:12] == b"WEBP")
            self.assertLess(len(th_bytes), 4096)

            # Service Worker script served with no-cache
            st_sw, hdrs_sw, sw_bytes = self.request("/sw.js")
            self.assertEqual(st_sw, 200)
            self.assertIn("no-cache", hdrs_sw.get("cache-control", ""))
            self.assertIn(b"CACHE_NAME", sw_bytes)
