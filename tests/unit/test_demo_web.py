"""Kiểm thử API, bảo mật đường dẫn, nén Brotli/Gzip, Lossless WebP, /thumb và cache bất biến của web demo asset (Rust)."""
import gzip
import http.client
import json
from pathlib import Path
import shutil
import socket
import subprocess
import time
import unittest


ROOT = Path(__file__).resolve().parents[2]
RUST_BIN = ROOT / "asset-workspace/demo-web/rust-server/target/release/vlw-asset-demo"
SERVER_JS = ROOT / "asset-workspace/demo-web/server.mjs"
NODE_BIN = shutil.which("node") or "/home/quangvu/.nvm/versions/node/v26.13.0/bin/node"


def free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class AssetDemoWebTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.port = free_port()
        cmd = [str(RUST_BIN)] if RUST_BIN.is_file() else [NODE_BIN, str(SERVER_JS)]
        cls.is_rust = RUST_BIN.is_file()
        cls.proc = subprocess.Popen(
            cmd,
            cwd=ROOT,
            env={"HOST": "127.0.0.1", "PORT": str(cls.port), "PATH": "/usr/bin:/bin"},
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

    def test_health_and_catalog_gzip_and_etag(self):
        st, _, body = self.request("/api/health")
        self.assertEqual(st, 200)
        health = json.loads(body)
        self.assertTrue(health["ok"])
        self.assertEqual(health["assetsCount"], 8)
        if self.is_rust:
            self.assertEqual(health.get("engine"), "rust")

        st, hdrs, body = self.request("/api/catalog", {"Accept-Encoding": "gzip"})
        self.assertEqual(st, 200)
        self.assertEqual(hdrs.get("content-encoding"), "gzip")
        etag = hdrs.get("etag")
        self.assertTrue(etag)
        catalog = json.loads(gzip.decompress(body))
        keys = [a["key"] for a in catalog["assets"]]
        self.assertEqual(
            keys,
            [
                "chr001_v1",
                "chr002_v1",
                "crt003_v1",
                "crt004_v1",
                "til001_v1",
                "til002_v1",
                "til003_v1",
                "til001_v2",
            ],
        )
        for a in catalog["assets"]:
            self.assertTrue(a["masterClean"]["url"].startswith("./files/"))
            self.assertIn("?v=", a["masterClean"]["url"])
            self.assertGreater(len(a["layout"]["actions"]), 0)
            if a["category"] in ("character", "creature"):
                expected_dirs = a.get("directionsCount") or 8
                for act in a["layout"]["actions"]:
                    self.assertEqual(
                        len(act["dirRows"]),
                        expected_dirs,
                        f"{a['key']}:{act['name']} thiếu đủ {expected_dirs} hướng",
                    )
                if a.get("version") == "v1":
                    self.assertGreater(len(a["gifs"]), 0)
        til001 = next(a for a in catalog["assets"] if a["key"] == "til001_v1")
        self.assertEqual(til001["category"], "tile")
        self.assertEqual(til001["groupVi"], "Địa hình")
        self.assertEqual(til001["layout"]["cellW"], 16)
        self.assertEqual(til001["layout"]["cellH"], 16)
        self.assertEqual(til001["layout"]["frameCount"], 120)
        self.assertEqual(
            [v["key"] for v in til001["variants"]],
            ["default", "autumn", "spring", "winter"],
        )
        til001_v2 = next(a for a in catalog["assets"] if a["key"] == "til001_v2")
        self.assertEqual(til001_v2["category"], "tile")
        self.assertEqual(til001_v2["groupVi"], "Địa hình")
        self.assertEqual(til001_v2["layout"]["cellW"], 64)
        self.assertEqual(til001_v2["layout"]["cellH"], 48)
        self.assertEqual(til001_v2["layout"]["frameCount"], 96)
        self.assertEqual(
            [v["key"] for v in til001_v2["variants"]],
            ["default", "autumn", "spring", "winter"],
        )
        til002 = next(a for a in catalog["assets"] if a["code"] == "til002")
        self.assertEqual(til002["category"], "tile")
        self.assertEqual(til002["groupVi"], "Địa hình")
        self.assertEqual(til002["layout"]["cellW"], 16)
        self.assertEqual(til002["layout"]["cellH"], 16)
        self.assertEqual(til002["layout"]["frameCount"], 256)
        self.assertEqual(
            [v["key"] for v in til002["variants"]],
            ["default", "autumn", "spring", "winter"],
        )
        til003 = next(a for a in catalog["assets"] if a["code"] == "til003")
        self.assertEqual(til003["category"], "tile")
        self.assertEqual(til003["groupVi"], "Địa hình")
        self.assertEqual(til003["layout"]["cellW"], 16)
        self.assertEqual(til003["layout"]["cellH"], 16)
        self.assertEqual(til003["layout"]["frameCount"], 96)
        self.assertEqual(
            [v["key"] for v in til003["variants"]],
            ["default", "autumn", "spring", "winter"],
        )
        crt003 = next(a for a in catalog["assets"] if a["code"] == "crt003")
        self.assertEqual(
            [x["name"] for x in crt003["layout"]["actions"]],
            ["idle", "walk", "fly", "roar_flare", "fire_breath"],
        )
        self.assertEqual(len([g for g in crt003["gifs"] if g["action"] == "idle"]), 8)

        crt004 = next(a for a in catalog["assets"] if a["code"] == "crt004")
        self.assertEqual(
            [x["name"] for x in crt004["layout"]["actions"]],
            ["idle", "walk", "fly", "roar_flare", "fire_breath"],
        )
        self.assertEqual(len([g for g in crt004["gifs"] if g["action"] == "fly"]), 8)

        # Conditional ETag -> 304
        st304, _, body304 = self.request("/api/catalog", {"If-None-Match": etag})
        self.assertEqual(st304, 304)
        self.assertEqual(body304, b"")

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
            "/api/doc?path=creatures/crt003_eastern_dragon_v1/USAGE.md"
        )
        self.assertEqual(st_doc, 200)
        self.assertIn("crt003", doc_bytes.decode("utf-8"))

    def test_assets_subpath_redirect_and_routing(self):
        st301, hdrs, _ = self.request("/assets")
        self.assertEqual(st301, 301)
        self.assertEqual(hdrs.get("location"), "/assets/")

        st_html, _, html_bytes = self.request("/assets/")
        self.assertEqual(st_html, 200)
        self.assertIn(b"VuLivingWorld", html_bytes)

        st_cat, _, cat_bytes = self.request("/assets/api/catalog")
        self.assertEqual(st_cat, 200)
        self.assertEqual(len(json.loads(cat_bytes)["assets"]), 8)
