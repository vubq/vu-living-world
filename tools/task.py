"""Local task ledger for VuLivingWorld. Standard library, Python 3.10+, Linux."""
import argparse
from datetime import datetime, timedelta, timezone
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
RECORDS = ROOT / "reports/records"
ZONE = timezone(timedelta(hours=7))
STATES = ("active", "handoff", "blocked", "done", "failed", "cancelled")
CLOSED = {"done", "failed", "cancelled"}
SKIP = {".git", ".venv", "__pycache__", ".pytest_cache", ".mypy_cache", ".ruff_cache",
        "node_modules", "target", "dist", "build", ".cache", "runtime", ".godot"}
GENERATED = {"CURRENT-WORK.md", "CHANGELOG.md"}
FIELDS = ("summary", "test", "risk", "rollback", "next")
LABELS = ("Kết quả và lý do", "Kiểm tra và bằng chứng", "Rủi ro và phần còn thiếu",
          "Cách hoàn tác", "Bước tiếp theo")


def require(ok, explanation):
    if not ok:
        raise ValueError(explanation)


def clean(text):
    text = " ".join(text.split())
    require(text, "Không để trống trường báo cáo.")
    return text


def write(path, value):
    """Replace a whole file. A committed record can always regenerate its views."""
    if path.exists() and path.read_text(encoding="utf-8") == value:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=path.parent,
                                     prefix=".vlw-", delete=False) as tmp:
        try:
            tmp.write(value)
            tmp.flush()
            os.fsync(tmp.fileno())
            os.replace(tmp.name, path)
        finally:
            Path(tmp.name).unlink(missing_ok=True)


def hidden(rel):
    parts = rel.parts
    return (bool(set(parts) & SKIP) or str(rel) in GENERATED
            or (len(parts) >= 2 and parts[0] == "reports"
                and (parts[1] == "records" or parts[1].isdigit()))
            or any(x.lower() in ("secrets", "credentials", "private", ".ssh", ".gnupg")
                   or x.lower().startswith((".env", ".vlw-")) for x in parts)
            or rel.suffix.lower() in {".pyc", ".log", ".pem", ".key", ".p12", ".pfx"})


def snapshot():
    result = {}
    for root, dirs, files in os.walk(ROOT):
        base = Path(root).relative_to(ROOT)
        dirs[:] = [d for d in dirs if not hidden(base / d)]
        for name in files:
            rel = base / name
            path = ROOT / rel
            if hidden(rel) or path.is_symlink() or not path.is_file():
                continue
            h = hashlib.sha256()
            with path.open("rb") as src:
                for chunk in iter(lambda: src.read(1024 * 1024), b""):
                    h.update(chunk)
            result[str(rel)] = h.hexdigest()
    return result


def load():
    records, seqs = {}, set()
    for path in sorted(RECORDS.glob("*.json")):
        task = json.loads(path.read_text(encoding="utf-8"))
        key = task["id"]
        require(key == path.stem and re.fullmatch(r"VLW-\d{8}-\d{6}-[a-f0-9]+", key),
                f"Mã nhiệm vụ sai tại {path}")
        for field in ("title", "scope", "accept"):
            clean(task[field])
        require(task["events"], f"{key} thiếu lịch sử.")
        previous = None
        for event in task["events"]:
            for field in (*FIELDS, "agent"):
                clean(event[field])
            timestamp = datetime.fromisoformat(event["at"])
            require(timestamp.utcoffset() == ZONE.utcoffset(None), f"{key} cần giờ UTC+7.")
            require(event["status"] in STATES, f"{key} sai trạng thái.")
            if previous is None:
                require(event["status"] == "active", f"{key} cần bắt đầu ở active.")
            else:
                require(previous["status"] not in CLOSED and event["seq"] > previous["seq"],
                        f"{key} sai thứ tự hoặc đã đóng.")
                if previous["agent"] != event["agent"]:
                    require(event.get("reason", "").strip(), f"{key} thiếu lý do bàn giao.")
            require(event["seq"] not in seqs, f"Mốc trùng {event['seq']}")
            seqs.add(event["seq"])
            for file, digest in event["changes"].items():
                require(file and not Path(file).is_absolute() and ".." not in Path(file).parts,
                        f"{key} sai đường dẫn.")
                require(digest is None or re.fullmatch("[0-9a-f]{64}", digest),
                        f"{key} sai mã băm.")
            previous = event
        records[key] = task
    require(seqs == set(range(1, len(seqs) + 1)), "Thiếu mốc lịch sử, kiểm tra reports/records.")
    return records


def history(records):
    return sorted(((e, t) for t in records.values() for e in t["events"]),
                  key=lambda pair: pair[0]["seq"])


def changes(records):
    baseline = {}
    for event, _ in history(records):
        baseline.update(event["changes"])
    current = snapshot()
    return {name: current.get(name) for name in sorted(set(baseline) | set(current))
            if current.get(name) != baseline.get(name)}


def select(delta, paths):
    selected = {}
    for name in paths:
        path = Path(name)
        require(not path.is_absolute() and ".." not in path.parts and path.parts,
                "Dùng đường dẫn tương đối cụ thể, không chọn toàn dự án.")
        found = {k: v for k, v in delta.items() if path == Path(k) or path in Path(k).parents}
        require(found, f"{name} không có thay đổi đang theo dõi. Kiểm tra status.")
        selected.update(found)
    return selected


def report_path(task):
    return f"reports/{task['id'][4:8]}/{task['id']}.md"


def render(records):
    views = {}
    note = "<!-- Tạo từ reports/records bằng tools/task.py. Không sửa trực tiếp. -->\n"
    current = [note, "# VuLivingWorld · Bàn giao hiện tại", "",
               "[Quy tắc](AGENTS.md) · [Hiện trạng](project/STATUS.md) · "
               "[Việc kế tiếp](project/BACKLOG.md) · [Lịch sử](CHANGELOG.md)", "",
               "Trước khi làm, chạy `python3 tools/task.py status` để kiểm tra các tệp chưa báo cáo.",
               "", "## Đang làm, chờ tiếp quản hoặc bị chặn", ""]
    log = [note, "# VuLivingWorld · Nhật ký nhiệm vụ", "",
           "Mới nhất ở trên · Giờ UTC+7 · [Bàn giao](CURRENT-WORK.md) · "
           "[Lịch sử thiết kế trước sổ này](project/STATUS.md)", ""]
    tasks = sorted(records.values(), key=lambda t: -t["events"][-1]["seq"])
    recent = []
    for task in tasks:
        key, events = task["id"], task["events"]
        last = events[-1]
        link = report_path(task)
        title = f"[{key}]({link}) · {task['title']}"
        meta = f"{last['status']} · rev {len(events)} · {last['agent']} · {last['at']}"
        if last["status"] in CLOSED:
            recent.append(f"- {title} · {meta}\n  - {last['summary']}\n  - Tiếp theo — {last['next']}")
        else:
            current += [f"### {title}", "", meta, "", f"- Phạm vi — {task['scope']}",
                        f"- Mốc gần nhất — {last['summary']}", f"- Kiểm tra — {last['test']}",
                        f"- Vướng mắc — {last['risk']}", f"- **Tiếp theo** — {last['next']}", ""]
        lines = [note, f"# {task['title']}", "", f"{key} · {meta}", "",
                 f"- Bắt đầu — {events[0]['at']}", f"- Phạm vi — {task['scope']}",
                 f"- Nghiệm thu — {task['accept']}", ""]
        if last["status"] in CLOSED:
            elapsed = datetime.fromisoformat(last["at"]) - datetime.fromisoformat(events[0]["at"])
            lines += [f"Khoảng thời gian từ mở đến đóng, gồm cả thời gian chờ — {elapsed}", ""]
        for i, event in enumerate(events, 1):
            lines += [f"## Mốc {i} · {event['at']} · {event['status']} · {event['agent']}", ""]
            if event.get("reason"):
                lines.append(f"- Bàn giao — {event['reason']}")
            lines += [f"- **{label}** — {event[field]}" for label, field in zip(LABELS, FIELDS)]
            files = event["changes"]
            lines += ["", f"Tệp ghi nhận ở mốc này ({len(files)})", ""]
            for name, digest in files.items():
                lines.append(f"- `{name}`" + (" · đã xóa" if digest is None else ""))
            if not files:
                lines.append("Không ghi nhận thay đổi tệp trong phạm vi theo dõi.")
            lines.append("")
        views[link] = "\n".join(lines)
    if len(recent) == len(tasks):
        current += ["Không có nhiệm vụ mở. Xem công việc đề xuất trong bảng việc kế tiếp.", ""]
    current += ["## Đã đóng gần đây", "", *(recent[:5] or ["Chưa có nhiệm vụ đã đóng."]), ""]
    for event, task in reversed(history(records)):
        log += [f"- {event['at']} · **{event['status']}** · {event['agent']} · "
                f"[{task['id']}]({report_path(task)}) · {task['title']}",
                f"  - {event['summary']}"]
    views["CURRENT-WORK.md"] = "\n".join(current)
    views["CHANGELOG.md"] = "\n".join(log) + "\n"
    return views


def run(args):
    records = load()
    views = render(records)
    orphans = [p for p in (ROOT / "reports").glob("[0-9][0-9][0-9][0-9]/VLW-*.md")
               if str(p.relative_to(ROOT)) not in views]
    require(not orphans, "Có báo cáo mất dữ liệu gốc, hãy phục hồi JSON trước: " + str(orphans))
    mismatches = [name for name, value in views.items()
                  if not (ROOT/name).exists() or (ROOT/name).read_text(encoding="utf-8") != value]
    if not records and any((ROOT/name).exists() for name in mismatches):
        raise ValueError("Thiếu dữ liệu gốc. Không ghi đè nhật ký hiện hữu.")
    if args.cmd == "sync":
        for name in mismatches:
            write(ROOT/name, views[name])
        print(f"Đồng bộ {len(mismatches)} tệp Markdown.")
        return 0
    if args.cmd in ("status", "check"):
        delta = changes(records)
        opened = [t for t in records.values() if t["events"][-1]["status"] not in CLOSED]
        if args.cmd == "status":
            print(views["CURRENT-WORK.md"])
        print(f"{len(records)} nhiệm vụ, {len(opened)} mở, {len(delta)} tệp chưa báo cáo.")
        for path, digest in delta.items():
            print("  " + ("+" if digest else "-") + " " + path)
        for path in mismatches:
            print("Bản hiển thị lệch dữ liệu gốc:", path)
        if args.cmd == "check":
            return int(bool(mismatches or delta or (args.strict and opened)))
        return 0
    require(not mismatches or not records, "Bản Markdown chưa đồng bộ. Kiểm tra status trước khi sync.")
    at = datetime.now(ZONE)
    seq = sum(len(t["events"]) for t in records.values()) + 1
    if args.cmd == "start":
        key = "VLW-" + at.strftime("%Y%m%d-%H%M%S-") + secrets.token_hex(3)
        require(key not in records, "Trùng mã, thử lại.")
        task = dict(id=key, title=args.title, scope=args.scope, accept=args.accept, events=[])
        event = dict(summary="Mở nhiệm vụ. " + args.title, status="active", test="Chưa kiểm tra.",
                     risk="Cần đối chiếu hiện trạng trước khi thay đổi.", rollback="Chưa sửa.",
                     next=args.next, reason="", changes={})
    else:
        key = args.id
        require(key in records, "Không tìm thấy nhiệm vụ.")
        task = records[key]
        events = task["events"]
        require(args.rev == len(events), f"Mốc cũ. Đọc lại {report_path(task)} trước khi ghi.")
        require(events[-1]["status"] not in CLOSED, "Đã đóng. Mở nhiệm vụ mới có dẫn mã cũ.")
        if events[-1]["agent"] != args.agent:
            require(args.reason, "Đổi AI cần --reason ghi rõ lý do tiếp quản.")
        event = dict(status=args.status, changes=select(changes(records), args.paths)
                     if args.paths else {}, reason=args.reason or "",
                     **{field: vars(args)[field] for field in FIELDS})
    event.update(seq=seq, at=at.isoformat(timespec="seconds"), agent=args.agent)
    task["events"].append(event)
    write(RECORDS / (key + ".json"), json.dumps(task, ensure_ascii=False, indent=2) + "\n")
    for name, value in render(load()).items():
        write(ROOT / name, value)
    print(f"{key} · rev {len(task['events'])} · {event['status']} · {report_path(task)}")
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    cmds = parser.add_subparsers(dest="cmd", required=True)
    cmds.add_parser("status", help="Xem việc đang làm và thay đổi chưa báo cáo")
    cmds.add_parser("sync", help="Tạo lại Markdown từ dữ liệu gốc, ghi đè bản hiển thị")
    check = cmds.add_parser("check", help="Đối chiếu tệp và các bản báo cáo")
    check.add_argument("--strict", action="store_true", help="Cũng báo lỗi nếu còn nhiệm vụ mở")
    start = cmds.add_parser("start", help="Mở nhiệm vụ")
    for field in ("title", "scope", "accept", "agent", "next"):
        start.add_argument("--" + field, type=clean, required=True)
    log = cmds.add_parser("log", help="Ghi mốc, bàn giao, báo vướng hoặc kết thúc")
    log.add_argument("id")
    log.add_argument("--rev", type=int, required=True)
    log.add_argument("--status", choices=STATES, default="active")
    log.add_argument("--reason", type=clean, help="Lý do đổi người thực hiện")
    for field in ("agent", *FIELDS):
        log.add_argument("--" + field, type=clean, required=True)
    group = log.add_mutually_exclusive_group(required=True)
    group.add_argument("--paths", nargs="+", help="Tệp hoặc thư mục tương đối của nhiệm vụ")
    group.add_argument("--no-files", action="store_true", help="Mốc không thay đổi tệp theo dõi")
    args = parser.parse_args()
    os.chdir(ROOT)
    fd = os.open(ROOT, os.O_RDONLY)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX)
        return run(args)
    finally:
        os.close(fd)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, KeyError, ValueError, TypeError) as error:
        sys.exit(f"Lỗi sổ nhiệm vụ: {error}")
