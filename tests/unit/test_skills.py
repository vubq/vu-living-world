"""Kiểm tra kho skill thống nhất skills/, liên kết tương thích và prepare.py zero-copy."""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[2]


class SharedSkillsTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.cli = self.root / "tools/skills.py"
        self.cli.parent.mkdir()
        shutil.copyfile(ROOT / "tools/skills.py", self.cli)

    def invoke(self, *args):
        return subprocess.run([sys.executable, "-I", "-S", self.cli, *args],
                              cwd=self.cli.parent, env={"HOME": str(self.root)},
                              capture_output=True, timeout=10)

    def test_read_every_skill_without_root_symlinks(self):
        source = ROOT / "skills"
        expected = {}
        for path in sorted(source.glob("*/SKILL.md")):
            rel = path.relative_to(ROOT)
            expected[path.parent.name] = rel.as_posix()
            (self.root / rel).parent.mkdir(parents=True)
            shutil.copyfile(path, self.root / rel)
        self.assertEqual(len(expected), 25)
        self.assertIn("vlw-regression", expected)
        self.assertIn("pixelforge", expected)
        self.assertIn("spritecast", expected)
        index = (ROOT / "SKILLS.md").read_text(encoding="utf-8")
        self.assertEqual(dict(re.findall(r"\[([^\]]+)\]\(([^)]+/SKILL.md)\)", index)), expected)
        self.assertEqual(json.loads(self.invoke("--json").stdout), expected)
        self.assertEqual(dict(line.split("\t") for line in
                              self.invoke().stdout.decode().splitlines()), expected)
        for name, path in expected.items():
            with self.subTest(name=name):
                result = self.invoke(name)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertEqual(result.stdout, (ROOT / path).read_bytes())
        self.assertNotEqual(self.invoke("../other").returncode, 0)

    def test_missing_catalog(self):
        self.assertNotEqual(self.invoke("--json").returncode, 0)

    def test_no_pyc_or_pycache_in_skills(self):
        junk = [
            p.relative_to(ROOT).as_posix()
            for p in (ROOT / "skills").rglob("*")
            if p.name == "__pycache__" or p.suffix == ".pyc" or p.name.endswith(".egg-info")
        ]
        self.assertEqual(junk, [])

    def test_case_lookup(self):
        script = ROOT / "skills/vlw-regression/scripts/cases.py"
        def lookup(*ids):
            return subprocess.run([sys.executable, "-I", "-S", script, *ids],
                                  cwd=self.root, capture_output=True, text=True, timeout=10)

        rows = lookup().stdout.splitlines()
        self.assertEqual([line.split("|")[1].strip() for line in rows],
                         [f"T{i:02}" for i in range(1, 30)])
        self.assertEqual(lookup("t29", "T01").stdout.splitlines(), [rows[-1], rows[0]])
        bad = lookup("T01", "unknown")
        self.assertNotEqual(bad.returncode, 0)
        self.assertFalse(bad.stdout)

    def test_root_and_workspace_symlinks_match_catalog(self):
        expected = json.loads(subprocess.check_output(
            [sys.executable, "-I", "-S", ROOT / "tools/skills.py", "--json"],
            cwd=ROOT, text=True, timeout=10,
        ))
        link_dir = ROOT / ".agents/skills"
        self.assertTrue(link_dir.is_dir())
        actual = {}
        for entry in sorted(link_dir.iterdir()):
            self.assertTrue(entry.is_symlink(), f"{entry.name} phải là liên kết tượng trưng")
            self.assertFalse(os.path.isabs(os.readlink(entry)), f"{entry.name} phải dùng đường dẫn tương đối")
            skill_md = entry.resolve() / "SKILL.md"
            self.assertTrue(skill_md.is_file(), f"Thiếu SKILL.md tại {skill_md}")
            actual[entry.name] = skill_md.relative_to(ROOT).as_posix()
        self.assertEqual(actual, expected)
        self.assertFalse((ROOT / "asset-workspace/.agents").exists())
        self.assertFalse((ROOT / "asset-workspace/.agents").is_symlink())

    def test_prepare_zero_copy_and_clean(self):
        prep = ROOT / "asset-workspace/prepare.py"
        name = "ut-zero-copy-tmp"
        work_dir = ROOT / "asset-workspace/work" / name
        self.addCleanup(lambda: shutil.rmtree(work_dir, ignore_errors=True))

        # Zero-copy mode: all existing assets are symlinks (no real duplicate files)
        r1 = subprocess.run([sys.executable, "-I", prep, name], cwd=ROOT, capture_output=True, text=True, timeout=10)
        self.assertEqual(r1.returncode, 0, r1.stderr)
        self.assertTrue((work_dir / "assets/creatures/crt003_eastern_dragon_v1").is_symlink())
        self.assertTrue((work_dir / "assets/characters/chr001_human_male_v1").is_symlink())
        self.assertFalse((work_dir / ".agents").exists())
        real_files = [p for p in work_dir.rglob("*") if p.is_file() and not p.is_symlink()]
        self.assertEqual(real_files, [])

        # Clean mode removes workspace cleanly
        r2 = subprocess.run([sys.executable, "-I", prep, "--clean", name], cwd=ROOT, capture_output=True, text=True, timeout=10)
        self.assertEqual(r2.returncode, 0, r2.stderr)
        self.assertFalse(work_dir.exists())

        # Targeted --copy mode copies ONLY the requested asset
        r3 = subprocess.run([sys.executable, "-I", prep, name, "--copy", "characters/chr001_human_male_v1"],
                            cwd=ROOT, capture_output=True, text=True, timeout=10)
        self.assertEqual(r3.returncode, 0, r3.stderr)
        self.assertFalse((work_dir / "assets/characters/chr001_human_male_v1").is_symlink())
        self.assertTrue((work_dir / "assets/characters/chr001_human_male_v1/chr001_human_male_sheet.png").is_file())
        self.assertTrue((work_dir / "assets/creatures/crt003_eastern_dragon_v1").is_symlink())
        r4 = subprocess.run([sys.executable, "-I", prep, "--clean", name], cwd=ROOT, capture_output=True, text=True, timeout=10)
        self.assertEqual(r4.returncode, 0, r4.stderr)
        self.assertFalse(work_dir.exists())

    def test_asset_manifest_codes_and_usage_docs(self):
        assets_root = ROOT / "asset-workspace/assets"
        manifest = json.loads((assets_root / "asset-manifest.json").read_text(encoding="utf-8"))
        self.assertTrue((ROOT / "asset-workspace" / manifest["naming_spec"]).is_file())

        # Zero .pyc / __pycache__ inside asset-workspace/assets
        junk = [
            p.relative_to(ROOT).as_posix()
            for p in assets_root.rglob("*")
            if p.name == "__pycache__" or p.suffix == ".pyc"
        ]
        self.assertEqual(junk, [], f"Còn tệp rác Python trong assets/: {junk}")

        cat_to_prefix = {
            "characters": "chr", "creatures": "crt", "buildings": "bld", "props": "prp",
            "items": "itm", "vfx": "vfx", "tiles": "til", "ui": "ui",
        }
        banned_slugs = {
            "test", "temp", "tmp", "new", "asset", "item", "misc",
            "default", "sample", "demo", "copy", "final", "draft", "untitled",
        }
        code_re = re.compile(r"^(chr|crt|bld|prp|itm|vfx|til|ui)\d{3}$")
        slug_re = re.compile(r"^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$")
        ver_re = re.compile(r"^v[1-9]\d*$")

        seen_code_versions = set()
        seen_ids = set()
        declared_folders = set()

        for item in manifest["assets"]:
            code = item.get("code", "")
            slug = item.get("slug", "")
            version = item.get("version", "")
            folder = item.get("folder", "")
            prefix = item.get("prefix", "")

            self.assertRegex(code, code_re, f"Mã asset không hợp lệ: {item}")
            self.assertNotIn((code, version), seen_code_versions, f"Trùng mã+phiên bản asset: {code}_{version}")
            seen_code_versions.add((code, version))
            self.assertNotIn(item["id"], seen_ids, f"Trùng id asset: {item['id']}")
            seen_ids.add(item["id"])

            # Meaningful descriptive slug alongside code
            self.assertRegex(slug, slug_re, f"Slug không hợp lệ cho {code}: {slug}")
            self.assertGreaterEqual(len(slug), 4, f"Slug quá ngắn/không rõ nghĩa cho {code}: {slug}")
            self.assertNotIn(slug, banned_slugs, f"Slug vô nghĩa bị cấm cho {code}: {slug}")
            self.assertRegex(version, ver_re, f"Version không hợp lệ cho {code}: {version}")
            self.assertIn(
                prefix,
                {f"{code}_{slug}", f"{code}_{slug}_{version}"},
                f"Prefix không khớp code+slug(+version) cho {code}: {prefix}",
            )

            cat_dir, folder_name = folder.split("/", 1)
            self.assertIn(cat_dir, cat_to_prefix)
            self.assertTrue(code.startswith(cat_to_prefix[cat_dir]), f"Tiền tố mã {code} lệch nhóm {cat_dir}")
            self.assertEqual(folder_name, f"{code}_{slug}_{version}", f"Tên thư mục lệch chuẩn: {folder}")
            asset_dir = assets_root / folder
            self.assertTrue(asset_dir.is_dir(), f"Thiếu thư mục asset: {asset_dir}")
            declared_folders.add(folder)

            # Every top-level exported file must carry <prefix>
            for f in sorted(asset_dir.iterdir()):
                if f.is_file() and f.suffix in {".png", ".json", ".aseprite", ".tres"}:
                    self.assertTrue(
                        f.name.startswith(f"{prefix}_") or f.name in {f"{prefix}.aseprite", f"{prefix}.tres"},
                        f"Tệp {f.relative_to(assets_root)} thiếu tiền tố chuẩn {prefix}",
                    )
                if f.is_file() and f.suffix == ".tres":
                    self.assertIn(f"res://{prefix}_sheet.png", f.read_text(encoding="utf-8"))

            # Every *_sheet.json (root & variants) must match its PNG basename
            for jp in sorted(asset_dir.rglob("*_sheet.json")):
                jdata = json.loads(jp.read_text(encoding="utf-8"))
                self.assertEqual(jdata.get("meta", {}).get("image"), jp.with_suffix(".png").name)

            # Every variant sheet must follow <prefix>_var_<variant>_sheet.*
            var_dir = asset_dir / "variants"
            if var_dir.is_dir():
                for vf in sorted(var_dir.iterdir()):
                    if vf.is_file():
                        self.assertTrue(
                            vf.name.startswith(f"{prefix}_var_")
                            and (vf.name.endswith("_sheet.png") or vf.name.endswith("_sheet.json")),
                            f"Tệp biến thể sai chuẩn: {vf.relative_to(assets_root)}",
                        )

            files = item["files"]
            self.assertIn("usage_doc", files, f"Thiếu files.usage_doc cho {code}")
            self.assertIn("art_brief", files, f"Thiếu files.art_brief cho {code}")
            for key, rel in files.items():
                self.assertTrue(rel.startswith(f"{folder}/"), f"Đường dẫn {key} nằm ngoài {folder}: {rel}")
                target = assets_root / rel
                self.assertTrue(target.exists(), f"Thiếu {key} ({rel}) cho {code}")

            usage_text = (assets_root / files["usage_doc"]).read_text(encoding="utf-8")
            self.assertIn(code, usage_text)
            self.assertIn(f"{prefix}_sheet.png", usage_text)

            if "layers_manifest" in files:
                lm = json.loads((assets_root / files["layers_manifest"]).read_text(encoding="utf-8"))
                for layer in lm.get("layers", []):
                    for lk in ("sheet", "metadata"):
                        val = layer.get(lk, "")
                        self.assertNotIn("\\", val)
                        self.assertNotIn(":", val)
                        self.assertNotIn("/", val)

        # Every physical asset folder in assets/<cat>/* must be registered
        physical_folders = {
            f"{cat.name}/{sub.name}"
            for cat in assets_root.iterdir()
            if cat.is_dir()
            for sub in cat.iterdir()
            if sub.is_dir()
        }
        self.assertEqual(physical_folders, declared_folders)
