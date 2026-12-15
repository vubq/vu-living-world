"""Exercise the CLI with isolated ledgers. Never write to the actual project."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[2]


class TaskLedgerTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        (self.root / "tools").mkdir()
        shutil.copy(ROOT / "tools/task.py", self.root / "tools")
        # Register the copied CLI as a pre-existing, reported file.
        self.log(self.start("setup"), 1, "--paths", "tools/task.py", agent="setup", state="done")

    def cli(self, *args, ok=True):
        p = subprocess.run([sys.executable, "tools/task.py", *args], cwd=self.root,
                           text=True, capture_output=True, timeout=15)
        self.assertEqual(p.returncode == 0, ok, p.stdout + p.stderr)
        return p.stdout + p.stderr

    def start(self, agent="AI-A"):
        msg = self.cli("start", "--agent", agent, "--title", "Thử bàn giao",
                       "--scope", "Thư mục thử", "--accept", "Kiểm tra lịch sử",
                       "--next", "Đọc hồ sơ")
        return msg.split()[0]

    def log(self, key, rev, *args, agent="AI-A", state="active", ok=True):
        return self.cli("log", key, "--rev", str(rev), "--agent", agent,
                        "--status", state, "--summary", "Đã đối chiếu",
                        "--test", "Lệnh thử", "--risk", "Chưa triển khai",
                        "--rollback", "Dùng bản gốc", "--next", "Đo tiếp",
                        *args, ok=ok)

    def test_handoff_without_chat_and_stale_writer(self):
        key = self.start()
        (self.root / "a.md").write_text("đã sửa")
        self.log(key, 1, "--paths", "a.md", state="handoff")
        self.cli("check", "--strict", ok=False)
        current = self.cli("status")
        self.assertIn("Đo tiếp", current)
        self.assertIn("rev 2", current)
        self.log(key, 2, "--no-files", agent="AI-B", ok=False)
        self.log(key, 2, "--reason", "Đã nhận bàn giao", "--no-files", agent="AI-B")
        self.log(key, 2, "--no-files", ok=False)
        self.log(key, 3, "--no-files", agent="AI-B", state="done")
        self.log(key, 4, "--no-files", agent="AI-B", ok=False)
        self.cli("check", "--strict")
        task = json.loads((self.root / "reports/records" / (key + ".json")).read_text())
        self.assertEqual([e["agent"] for e in task["events"]], ["AI-A", "AI-A", "AI-B", "AI-B"])
        self.assertTrue(all(e["at"].endswith("+07:00") for e in task["events"]))

    def test_two_tasks_own_different_files_and_deletion_is_visible(self):
        a, b = self.start(), self.start("AI-B")
        for name in ("x", "y"):
            (self.root / name).write_text("nội dung")
        self.log(a, 1, "--paths", "x")
        self.assertIn("+ y", self.cli("check", ok=False))
        self.log(b, 1, "--paths", "y", agent="AI-B", state="done")
        self.cli("check")
        (self.root / "x").write_text("khác")
        self.assertIn("+ x", self.cli("check", ok=False))
        self.log(a, 2, "--paths", "x")
        (self.root / "x").unlink()
        self.assertIn("- x", self.cli("check", ok=False))
        self.log(a, 3, "--paths", "x", state="done")
        self.cli("check", "--strict")

    def test_readonly_failure_and_resume_after_block(self):
        a = self.start()
        self.log(a, 1, "--no-files", state="blocked")
        self.log(a, 2, "--no-files", state="active")
        self.log(a, 3, "--no-files", state="failed")
        self.log(self.start(), 1, "--no-files", state="cancelled")
        self.cli("check", "--strict")
        history = (self.root / "CHANGELOG.md").read_text()
        for status in ["failed", "cancelled", "blocked"]:
            self.assertIn(status, history)

    def test_rebuild_views_but_refuse_to_overwrite_when_records_missing(self):
        key = self.start()
        current = self.root / "CURRENT-WORK.md"
        previous = current.read_bytes()
        current.unlink()
        self.cli("check", ok=False)
        self.cli("sync")
        self.assertEqual(previous, current.read_bytes())
        (self.root / "reports/records" / (key + ".json")).unlink()
        self.cli("sync", ok=False)
        self.assertEqual(previous, current.read_bytes())

    def test_do_not_hash_secrets_or_accept_unknown_paths(self):
        key = self.start()
        for name in (".env", ".env.local", "test.pem", "private/local", "runtime/world"):
            p = self.root / name
            p.parent.mkdir(exist_ok=True)
            p.write_text("dummy")
        self.cli("check")
        for name in (".", "..", "/etc", ".env", "unknown", "private"):
            self.log(key, 1, "--paths", name, ok=False)
        self.log(key, 1, "--no-files", state="done")
        self.cli("check", "--strict")

    def test_parallel_start(self):
        cmd = [sys.executable, "tools/task.py", "start", "--agent", "A", "--scope", "x",
               "--title", "y", "--accept", "z", "--next", "n"]
        jobs = [subprocess.Popen(cmd, cwd=self.root, stdout=subprocess.PIPE,
                                 stderr=subprocess.PIPE, text=True) for _ in range(3)]
        for job in jobs:
            out, err = job.communicate(timeout=15)
            self.assertEqual(job.returncode, 0, out + err)
        self.assertIn("3 mở", self.cli("check"))


if __name__ == "__main__":
    unittest.main()
