#!/usr/bin/env python
"""Phase 3: collect hourly stack readings from the Gansu public platform.

Platform: 甘肃省重点排污单位监测数据管理与信息公开系统 (Gansu Key Polluter Monitoring Data Management and
Information Disclosure System), https://zwfw.sthj.gansu.gov.cn/zxjc/pollutionMonitor/

How the public page works, and so how this script works:
  1. Opening a company's "automatic monitoring data" tab returns a page carrying a per-visit token.
  2. The page then asks for one calendar month of waste-gas readings, newest first, a page at a time.
This script does the same, with 1,000 rows per page (the server accepts it), through the project's
single request queue: one request at a time, a 2 to 5 second pause after each, every raw response saved.

Nothing is fetched twice: each month-page already in the manifest is skipped. If the server ever
answers with a demand for a verification code (CAPTCHA), a sign-in or anything that is not the data,
the script records it, marks the host stopped where that applies, and exits without trying again.

  python src/collect_gansu.py --from 2026-10-25 --to 2026-10-31          # one week (test)
  python src/collect_gansu.py --from 2023-11-01 --to 2026-10-31 --max-requests 600
"""
import argparse
import datetime
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import random

import probe  # the shared queue, pause and log live there

ROOT = probe.ROOT
HOST = "zwfw.sthj.gansu.gov.cn"
BASE = f"https://{HOST}/zxjc/pollutionMonitor/"
TAG = "gansu_collect"
ROWS = 1000
OUT = os.path.join(ROOT, "data", "raw", "platforms", "gansu", "hourly")
MANIFEST = os.path.join(OUT, "manifest.jsonl")
JAR = os.path.join(probe.COOKIES, TAG + ".txt")

PLANTS = {
    "huaneng_pingliang": {
        "company": "Huaneng Power International 华能国际",
        "plant_en": "Pingliang power station",
        "plant_cn": "华能平凉电厂",
        "enterprise_cn": "华能平凉发电有限责任公司",
        "enterprise_id": "247112131330120",
    },
}

# Phase 2 responses that are exactly a month-page as this script would request it: reuse, do not refetch.
SEED = [
    ("huaneng_pingliang", 2026, 10, 1, "data/raw/platforms/gansu/phase2/013_2489398a.json", "2026-11-18T22:48:30+08:00"),
    ("huaneng_pingliang", 2025, 11, 9, "data/raw/platforms/gansu/phase2/015_519fc8f1.json", "2026-11-18T22:51:03+08:00"),
    ("huaneng_pingliang", 2024, 11, 9, "data/raw/platforms/gansu/phase2/016_bf41741f.json", "2026-11-18T22:52:09+08:00"),
    ("huaneng_pingliang", 2023, 11, 5, "data/raw/platforms/gansu/phase2/017_a2641660.json", "2026-11-18T22:52:48+08:00"),
]


def say(*a):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    print(*a, flush=True)


def stop_file():
    return os.path.join(probe.STOPS, HOST + ".txt")


def declare_stop(reason):
    os.makedirs(probe.STOPS, exist_ok=True)
    with open(stop_file(), "a", encoding="utf-8") as f:
        f.write(" | ".join([datetime.datetime.now().astimezone().isoformat(timespec="seconds"), TAG, reason]) + "\n")


def load_manifest():
    rows = {}
    if os.path.exists(MANIFEST):
        with open(MANIFEST, encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    r = json.loads(line)
                    rows[(r["plant"], r["year"], r["month"], r["page"])] = r
    return rows


def add_manifest(rec):
    os.makedirs(OUT, exist_ok=True)
    with open(MANIFEST, "a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")


def describe(path):
    """Read a saved month-page and summarise it."""
    j = json.load(open(os.path.join(ROOT, path), encoding="utf-8"))
    rows = j.get("rows") or []
    ts = sorted(r.get("JCRQ", "") for r in rows)
    return {"result": j.get("result"), "msg": j.get("msg"), "total": j.get("total"), "n_rows": len(rows),
            "first_ts": ts[0] if ts else None, "last_ts": ts[-1] if ts else None}


def send(url, body=None, headers=(), save_stem=None, note=""):
    """One request through the shared queue. Returns (record, raw bytes)."""
    if os.path.exists(stop_file()):
        raise SystemExit("host is marked stopped: " + open(stop_file(), encoding="utf-8").read().strip())
    if not probe.acquire_lock():
        raise SystemExit("request queue busy for too long; nothing sent")
    try:
        try:
            last_end = float(open(probe.LAST).read().strip())
        except (OSError, ValueError):
            last_end = 0.0
        wait = last_end + random.uniform(probe.PAUSE_MIN, probe.PAUSE_MAX) - time.time()
        if wait > 0:
            time.sleep(wait)
        if os.path.exists(stop_file()):   # declared stopped while this request waited its turn
            raise SystemExit("host is marked stopped: " + open(stop_file(), encoding="utf-8").read().strip())
        os.utime(probe.LOCK, None)
        os.makedirs(os.path.dirname(save_stem), exist_ok=True)
        os.makedirs(probe.COOKIES, exist_ok=True)
        body_path, hdr_path, tmp = save_stem + ".body.part", save_stem + ".headers.txt", None
        cmd = [shutil.which("curl") or "curl", "-sS", "--compressed", "--max-redirs", "0",
               "--connect-timeout", str(probe.CONNECT_TIMEOUT_S), "--max-time", "120",
               "--max-filesize", str(probe.MAX_FILESIZE), "-A", probe.USER_AGENT,
               "-D", hdr_path, "-o", body_path, "-b", JAR, "-c", JAR, "-w", "%{json}"]
        for h in headers:
            cmd += ["-H", h]
        if body is not None:
            tmp = save_stem + ".request_body.txt"
            with open(tmp, "wb") as f:
                f.write(body.encode("utf-8"))
            cmd += ["--data-binary", "@" + tmp]
        cmd.append(url)
        started = datetime.datetime.now().astimezone()
        t0 = time.time()
        p = subprocess.run(cmd, capture_output=True)
        elapsed = round(time.time() - t0, 2)
        with open(probe.LAST, "w") as f:
            f.write(str(time.time()))
        info = {}
        try:
            info = json.loads(p.stdout.decode("utf-8", "replace"))
        except ValueError:
            pass
        data = open(body_path, "rb").read() if os.path.exists(body_path) else b""
        ext = "json" if data[:1] in (b"{", b"[") else "html"
        saved = None
        if os.path.exists(body_path):
            final = f"{save_stem}.{ext}"
            os.replace(body_path, final)
            saved = os.path.relpath(final, ROOT).replace("\\", "/")
        rec = {"tag": TAG, "time": started.isoformat(timespec="seconds"), "method": "POST" if body is not None else "GET",
               "url": re.sub(r"csrfToken=[0-9a-f]+", "csrfToken=<per-visit token>", url), "request_body": body,
               "status": info.get("http_code") or 0, "bytes": len(data), "seconds": elapsed,
               "remote_ip": info.get("remote_ip") or None,
               "error": (f"curl exit {p.returncode}: {p.stderr.decode('utf-8', 'replace').strip()}" if p.returncode else None),
               "saved_as": saved, "note": note}
        with open(probe.INDEX, "a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        return rec, data
    finally:
        probe.release_lock()


def open_session(ent_id):
    """Load the company's automatic-monitoring tab, as a visitor does, and read the per-visit token."""
    stamp = datetime.datetime.now().strftime("%Y%m%dT%H%M%S")
    page = f"{BASE}publishEnterpriseInfo.action?back=list&ID={ent_id}&type=30"
    rec, data = send(page, headers=[f"Referer: {BASE}publishEnterpriseInfo.action?back=list&ID={ent_id}"],
                     save_stem=os.path.join(OUT, "sessions", f"{stamp}_{ent_id}"),
                     note="open the automatic-monitoring tab (issues the per-visit token); no data")
    text = data.decode("utf-8", "replace")
    m = re.search(r'var\s+csrfToken\s*=\s*"([0-9a-f]+)"', text)
    if rec["status"] != 200 or not m:
        if rec["status"] in (403, 412) or re.search(r"验证码|captcha", text, re.I) and not m:
            declare_stop(f"company page did not load normally (HTTP {rec['status']}); saved {rec['saved_as']}")
        raise SystemExit(f"could not open the company page: HTTP {rec['status']} {rec['error'] or ''} saved {rec['saved_as']}")
    return m.group(1), page


def months_between(d0, d1):
    y, m = d0.year, d0.month
    out = []
    while (y, m) <= (d1.year, d1.month):
        out.append((y, m))
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--plant", default="huaneng_pingliang", choices=sorted(PLANTS))
    ap.add_argument("--from", dest="d0", required=True, help="first day wanted, YYYY-MM-DD (China time)")
    ap.add_argument("--to", dest="d1", required=True, help="last day wanted, YYYY-MM-DD (China time)")
    ap.add_argument("--max-requests", type=int, default=12, help="stop after this many requests in this run")
    a = ap.parse_args()
    d0 = datetime.date.fromisoformat(a.d0)
    d1 = datetime.date.fromisoformat(a.d1)
    plant = PLANTS[a.plant]
    ent = plant["enterprise_id"]

    man = load_manifest()
    for key, y, m, pg, path, when in SEED:
        if (key, y, m, pg) not in man and os.path.exists(os.path.join(ROOT, path)):
            rec = {"plant": key, "enterprise_id": PLANTS[key]["enterprise_id"], "year": y, "month": m, "page": pg,
                   "rows_per_page": ROWS, "time": when, "status": 200, "saved_as": path,
                   "origin": "Phase 2 source check (reused, not fetched again)", **describe(path)}
            add_manifest(rec)
            man[(key, y, m, pg)] = rec

    sent = 0
    token = page = None
    t_start = time.time()
    for (y, m) in reversed(months_between(d0, d1)):  # newest month first
        month_first = datetime.date(y, m, 1)
        want_from = max(d0, month_first).isoformat() + " 00:00:00"
        want_to = d1.isoformat() + " 23:59:59"
        total = None
        pg = 1
        while True:
            key = (a.plant, y, m, pg)
            if key in man:
                rec = man[key]
                origin = "already saved"
            else:
                if sent >= a.max_requests:
                    say(f"request limit for this run reached ({a.max_requests}); stopping cleanly. Run again to continue.")
                    return finish(sent, t_start)
                if token is None:
                    token, page = open_session(ent)
                    sent += 1
                stem = os.path.join(OUT, ent, f"{y}-{m:02d}", f"page_{pg:03d}")
                body = f"DWMC=&XMMC=&lX=FQ&year={y}&month={m}&SFCB=&page={pg}&rows={ROWS}"
                r, data = send(f"{BASE}publishZXJGlist.action?ID={ent}&csrfToken={token}", body=body,
                               headers=["X-Requested-With: XMLHttpRequest", f"Referer: {page}"], save_stem=stem,
                               note=f"{plant['plant_en']} waste gas, {y}-{m:02d}, page {pg} of {ROWS} rows")
                sent += 1
                if r["status"] == 0 and r["error"]:
                    # the connection failed before any answer (for example a timeout): one more try, then give up
                    say(f"  network error on {y}-{m:02d} page {pg} ({r['error'][:80]}); trying once more")
                    r, data = send(f"{BASE}publishZXJGlist.action?ID={ent}&csrfToken={token}", body=body,
                                   headers=["X-Requested-With: XMLHttpRequest", f"Referer: {page}"], save_stem=stem,
                                   note=f"{plant['plant_en']} waste gas, {y}-{m:02d}, page {pg} (second try after a network error)")
                    sent += 1
                info = {}
                try:
                    info = describe(r["saved_as"]) if r["saved_as"] else {}
                except ValueError:
                    info = {"result": None, "msg": "response is not JSON"}
                rec = {"plant": a.plant, "enterprise_id": ent, "year": y, "month": m, "page": pg, "rows_per_page": ROWS,
                       "time": r["time"], "status": r["status"], "seconds": r["seconds"], "bytes": r["bytes"],
                       "saved_as": r["saved_as"], "error": r["error"], "origin": "collected", **info}
                if r["status"] != 200 or info.get("result") is not True:
                    msg = str(info.get("msg") or "")
                    text = data.decode("utf-8", "replace")[:2000]
                    wall = r["status"] in (403, 412) or re.search(r"验证码|captcha|登录|登陆", msg + text, re.I)
                    if wall:
                        declare_stop(f"data query answered HTTP {r['status']} msg '{msg}'; saved {r['saved_as']}")
                    say(f"STOPPED: {y}-{m:02d} page {pg}: HTTP {r['status']} {r['error'] or ''} msg '{msg}' saved {r['saved_as']}"
                        + (" -> host marked stopped (wall)" if wall else " -> not a wall; no retry made"))
                    return finish(sent, t_start, code=10)
                add_manifest(rec)
                man[key] = rec
                origin = f"fetched in {r['seconds']} s"
            if total is None:
                total = rec["total"]
            elif rec["total"] != total:
                say(f"WARNING: {y}-{m:02d} total changed between pages ({total} -> {rec['total']}); the month was still "
                    f"being published. Pages may overlap or skip; stopping this month.")
                break
            say(f"{y}-{m:02d} page {pg}/{max(1, math.ceil((total or 0) / ROWS))}: {rec['n_rows']} rows, "
                f"{rec['first_ts']} .. {rec['last_ts']}  (total {total}; {origin})")
            last_page = pg >= math.ceil((total or 0) / ROWS)
            # strictly earlier: the first wanted hour can be split across two pages
            reached = rec["first_ts"] is not None and rec["first_ts"] < want_from
            if last_page or reached or rec["n_rows"] == 0:
                break
            if rec["last_ts"] and rec["last_ts"] < want_from:
                break
            pg += 1
        _ = want_to
    finish(sent, t_start)


def finish(sent, t_start, code=0):
    say(f"requests sent this run: {sent}; elapsed {time.time() - t_start:.0f} s")
    sys.exit(code)


if __name__ == "__main__":
    main()
