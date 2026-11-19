#!/usr/bin/env python
"""Collect stack readings from three more public platforms: Hunan 湖南, Hubei 湖北 and Shanghai 上海.

All requests go through the project's single queue (src/probe.py's lock): one request at a time, a random
2 to 5 second pause after each, every raw response saved, nothing fetched twice. Each request is one the
public page itself makes. If a site answers with a CAPTCHA demand, a sign-in, a block page or anything that
is not the data, the script saves the answer, marks the host stopped where that applies, and exits. It does
not retry and does not try anything else.

hunan     湖南省重点污染源监测数据公开平台 (Hunan Key Pollution Source Monitoring Data Disclosure Platform).
          Hourly rows, one boiler and one day per request, history from 31 Dec 2022, published 2 days late.
          Responses are saved exactly as sent (encoded); src/build_readings_others.py decodes them offline with
          the key the site's own public script carries. The owner accepted this on 19 Nov 2026 (A91).
          Response code 1220 means the site wants a click-CAPTCHA: stop.
hubei     湖北省污染源自动监控综合管理系统 (Hubei Pollution Source Automatic Monitoring system), public map page.
          One request per stack returns yesterday's daily mean only. No history: run once a day.
shanghai  上海企事业单位环境信息公开平台 (Shanghai Enterprise Environmental Information Disclosure Platform).
          One request per plant and hour. The site keeps one to three months.

  python src/collect_others.py hunan --from 2026-10-25 --to 2026-10-31
  python src/collect_others.py hubei
  python src/collect_others.py shanghai --from 2026-11-17 --to 2026-11-17
  add --max-requests N to cap a run (default 400)
"""
import argparse
import datetime
import json
import os
import random
import re
import shutil
import subprocess
import sys
import time
import urllib.parse

import probe  # the shared queue, pause and log live there

ROOT = probe.ROOT
PLAT = os.path.join(ROOT, "data", "raw", "platforms")

HUNAN_HOST = "hunan.jointsky.com"
HUNAN_BASE = "https://hunan.jointsky.com:9029/emphasis/"
HUNAN = [  # (plant key, company, plant English, platform company Chinese, boiler no, mp_id)
    ("huaneng_yueyang", "Huaneng Power International 华能国际", "Yueyang power station", "华能湖南岳阳发电有限责任公司", n, mp)
    for n, mp in (("1", "43000000002225"), ("2", "4300000000222015"), ("3", "4300000000222025"),
                  ("4", "4300000000222035"), ("5", "4300000000222385"), ("6", "4300000000222395"))
] + [
    ("crp_liyujiang_a", "China Resources Power 华润电力", "Liyujiang A power station", "湖南华润电力鲤鱼江有限公司", "1", "43000000002825"),
    ("crp_liyujiang_a", "China Resources Power 华润电力", "Liyujiang A power station", "湖南华润电力鲤鱼江有限公司", "2", "4300000000282015"),
    ("crp_liyujiang_b", "China Resources Power 华润电力", "Liyujiang B power station", "华润电力湖南有限公司", "1", "43000000003115"),
    ("crp_liyujiang_b", "China Resources Power 华润电力", "Liyujiang B power station", "华润电力湖南有限公司", "2", "43000000003125"),
    ("crp_lianyuan", "China Resources Power 华润电力", "Lianyuan power station", "华润电力（涟源）有限公司", "1", "430000000049115"),
    ("crp_lianyuan", "China Resources Power 华润电力", "Lianyuan power station", "华润电力（涟源）有限公司", "2", "430000000049125"),
]

HUBEI_HOST = "219.140.164.18"
HUBEI_URL = "http://219.140.164.18:8045/lua/SVR00024/pollution/hubeiMap/getDataList"
HUBEI_REF = "http://219.140.164.18:8045/pointModule/"
HUBEI_ORGS = {  # platform company id -> (plant key, company, plant English)
    "6478472944065044349": ("huaneng_yangluo", "Huaneng Power International 华能国际", "Yangluo power station (Wuhan)"),
    "6478472942135664614": ("huaneng_jingmen", "Huaneng Power International 华能国际", "Jingmen thermal power station"),
    "6478472943951798169": ("huaneng_yingcheng", "Huaneng Power International 华能国际", "Yingcheng thermal power station"),
    "6478472942408294385": ("crp_puqi", "China Resources Power 华润电力", "Puqi power station (Chibi)"),
    "6478472942320214016": ("crp_yichang", "China Resources Power 华润电力", "Yichang power station"),
}
HUBEI_CITY_FILES = ["008_05753ae7.txt", "011_4cb72154.txt", "013_1fd86b8b.txt", "014_15153db0.txt", "015_698a12e3.txt"]

SH_HOST = "e2.sthj.sh.gov.cn"
SH_URL = "https://e2.sthj.sh.gov.cn/qygkzxjc/jsp/view/wasteAuto/list.do"
SH_REF = "https://e2.sthj.sh.gov.cn/qygkzxjc/jsp/view/jcsj/wasteAutoInfo.jsp?baseId="
SHANGHAI = [  # (plant key, plant English, platform name Chinese, pscode, baseId)
    ("huaneng_shidongkou_2", "Shidongkou Second power station", "华能国际电力股份有限公司上海石洞口第二电厂", "X07283576002", "51"),
    ("huaneng_shidongkou_1", "Shidongkou No.1 power station", "华能国际电力股份有限公司上海石洞口第一电厂", "660722180001", "54"),
    ("huaneng_shidongkou_gen", "Shanghai Shidongkou Power Generation Co", "华能上海石洞口发电有限责任公司", "677861750001", "52"),
]


def say(*a):
    print(*a, flush=True)


def stop_file(host):
    return os.path.join(probe.STOPS, host + ".txt")


def declare_stop(host, tag, reason):
    os.makedirs(probe.STOPS, exist_ok=True)
    with open(stop_file(host), "a", encoding="utf-8") as f:
        f.write(" | ".join([datetime.datetime.now().astimezone().isoformat(timespec="seconds"), tag, reason]) + "\n")


def send(host, tag, url, save_stem, body=None, headers=(), note=""):
    """One request through the shared queue. Returns (record, raw bytes)."""
    if os.path.exists(stop_file(host)):
        raise SystemExit("host is marked stopped: " + open(stop_file(host), encoding="utf-8").read().strip())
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
        os.utime(probe.LOCK, None)
        os.makedirs(os.path.dirname(save_stem), exist_ok=True)
        body_path, hdr_path = save_stem + ".body.part", save_stem + ".headers.txt"
        cmd = [shutil.which("curl") or "curl", "-sS", "--compressed", "--max-redirs", "0",
               "--connect-timeout", str(probe.CONNECT_TIMEOUT_S), "--max-time", "90",
               "--max-filesize", str(probe.MAX_FILESIZE), "-A", probe.USER_AGENT, "-D", hdr_path, "-o", body_path, "-w", "%{json}"]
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
        ext = "json" if data.lstrip()[:1] in (b"{", b"[") else "html"
        saved = None
        if os.path.exists(body_path):
            final = f"{save_stem}.{ext}"
            os.replace(body_path, final)
            saved = os.path.relpath(final, ROOT).replace("\\", "/")
        rec = {"tag": tag, "time": started.isoformat(timespec="seconds"), "method": "POST" if body is not None else "GET",
               "url": url, "request_body": body, "status": info.get("http_code") or 0, "bytes": len(data), "seconds": elapsed,
               "remote_ip": info.get("remote_ip") or None,
               "error": (f"curl exit {p.returncode}: {p.stderr.decode('utf-8', 'replace').strip()}" if p.returncode else None),
               "saved_as": saved, "note": note}
        with open(probe.INDEX, "a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        return rec, data
    finally:
        probe.release_lock()


def manifest_keys(path):
    keys = set()
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            if line.strip():
                keys.add(json.loads(line)["key"])
    return keys


def manifest_add(path, rec):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")


def looks_like_wall(rec, data):
    text = data[:4000].decode("utf-8", "replace")
    if rec["status"] in (403, 412, 429):
        return f"HTTP {rec['status']}"
    if re.search(r"验证码|captcha|请登录|安全验证", text, re.I) and not text.lstrip().startswith(("{", "[")):
        return "page asks for a verification code or sign-in"
    return None


def days(d0, d1):
    d = d0
    while d <= d1:
        yield d
        d += datetime.timedelta(days=1)


def run_hunan(args):
    out = os.path.join(PLAT, "hunan", "hourly")
    man = os.path.join(out, "manifest.jsonl")
    have, sent = manifest_keys(man), 0
    latest = datetime.date.today() - datetime.timedelta(days=3)          # the page offers up to today minus 3 days
    todo = [(p, d) for d in days(args.d0, min(args.d1, latest)) for p in HUNAN if f"{p[5]}|{d}" not in have]
    say(f"hunan: {len(todo)} boiler-days to fetch ({args.d0} to {min(args.d1, latest)}), {len(have)} already saved")
    for (plant, company, plant_en, ent_cn, boiler, mp), d in todo:
        if sent >= args.max_requests:
            say("stopped at --max-requests")
            break
        q = urllib.parse.urlencode({"dataType": "0", "endTime": f"{d} 23:59:59", "mpId": mp, "mpType": "2", "pageNo": "1",
                                    "pageSize": "30", "startTime": f"{d} 00:00:00", "industryType": "04",
                                    "_t": str(int(time.time() * 1000))}, quote_via=urllib.parse.quote)
        rec, data = send(HUNAN_HOST, "hunan_collect", HUNAN_BASE + "onlineMonitor/info/findThreeMpMonitorData?" + q,
                         os.path.join(out, plant, f"{mp}_{d}"), headers=[f"Referer: {HUNAN_BASE}index.html"],
                         note=f"{plant_en} boiler {boiler}, {d}, hourly")
        sent += 1
        try:
            j = json.loads(data.decode("utf-8"))
        except ValueError:
            j = None
        wall = looks_like_wall(rec, data)
        if j is not None and j.get("code") == 1220:
            wall = "response code 1220: the site asks for a click-CAPTCHA"
        if wall:
            declare_stop(HUNAN_HOST, "hunan_collect", f"{wall}; saved {rec['saved_as']}")
            raise SystemExit(f"STOP: {wall}. Saved {rec['saved_as']}. {sent} requests sent this run.")
        if rec["status"] != 200 or j is None or j.get("code") != 200:
            raise SystemExit(f"unexpected answer (HTTP {rec['status']}, code {j.get('code') if j else None}, "
                             f"msg {j.get('msg') if j else rec['error']}); saved {rec['saved_as']}; {sent} requests sent. Not retried.")
        manifest_add(man, {"key": f"{mp}|{d}", "plant": plant, "company": company, "plant_en": plant_en, "enterprise_cn": ent_cn,
                           "boiler": boiler, "mp_id": mp, "date": str(d), "file": rec["saved_as"], "fetched": rec["time"],
                           "bytes": rec["bytes"]})
        if sent % 12 == 0:
            say(f"  {sent} sent; last {plant} boiler {boiler} {d} ({rec['bytes']:,} bytes, {rec['seconds']} s)")
    say(f"hunan: {sent} requests sent")


def hubei_stations():
    """Air monitoring points of the five target companies, read from the city lists saved in Phase 2."""
    found = {}

    def walk(o):
        if isinstance(o, dict):
            if str(o.get("orgId", "")) in HUBEI_ORGS and isinstance(o.get("stationIds"), list):
                for s in o["stationIds"]:
                    if s.get("st") == "31" and not s.get("mn", "").startswith("TEST"):
                        found[s["stationId"]] = s
                return
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    for name in HUBEI_CITY_FILES:
        walk(json.load(open(os.path.join(PLAT, "hubei", "phase2", name), encoding="utf-8")))
    return found


def run_hubei(args):
    out = os.path.join(PLAT, "hubei", "daily")
    man = os.path.join(out, "manifest.jsonl")
    have, sent = manifest_keys(man), 0
    today = datetime.date.today()
    stations = hubei_stations()
    say(f"hubei: {len(stations)} air monitoring points at {len(HUBEI_ORGS)} plants")
    for sid, s in sorted(stations.items(), key=lambda kv: (kv[1]["orgId"], kv[1]["mnName"])):
        plant, company, plant_en = HUBEI_ORGS[s["orgId"]]
        if f"{sid}|fetched {today}" in have:
            continue
        if sent >= args.max_requests:
            break
        rec, data = send(HUBEI_HOST, "hubei_collect", HUBEI_URL, os.path.join(out, plant, f"{sid}_fetched_{today}"),
                         body=json.dumps({"stationId": sid}),
                         headers=["Content-Type: application/json;charset=UTF-8", f"Referer: {HUBEI_REF}"],
                         note=f"{plant_en}, {s['mnName']}, latest daily mean")
        sent += 1
        wall = looks_like_wall(rec, data)
        if wall:
            declare_stop(HUBEI_HOST, "hubei_collect", f"{wall}; saved {rec['saved_as']}")
            raise SystemExit(f"STOP: {wall}. Saved {rec['saved_as']}.")
        try:
            j = json.loads(data.decode("utf-8"))
        except ValueError:
            j = None
        if rec["status"] != 200 or j is None or j.get("code") != 200:
            raise SystemExit(f"unexpected answer (HTTP {rec['status']}, {rec['error']}); saved {rec['saved_as']}; not retried")
        d = j.get("data") or {}
        manifest_add(man, {"key": f"{sid}|fetched {today}", "plant": plant, "company": company, "plant_en": plant_en,
                           "enterprise_cn": s["orgName"], "station_id": sid, "point_cn": s["mnName"], "online_flag": s.get("bonline", ""),
                           "data_date": d.get("dataTime") if isinstance(d, dict) else None,
                           "n_params": len(d.get("list") or []) if isinstance(d, dict) else 0,
                           "file": rec["saved_as"], "fetched": rec["time"]})
    say(f"hubei: {sent} requests sent")


def run_shanghai(args):
    out = os.path.join(PLAT, "shanghai", "hourly")
    man = os.path.join(out, "manifest.jsonl")
    have, sent = manifest_keys(man), 0
    now = datetime.datetime.now()
    todo = [(p, d, h) for d in days(args.d0, args.d1) for h in range(24) for p in SHANGHAI
            if f"{p[3]}|{d} {h:02d}" not in have and datetime.datetime.combine(d, datetime.time(h)) < now - datetime.timedelta(hours=6)]
    say(f"shanghai: {len(todo)} plant-hours to fetch, {len(have)} already saved")
    for (plant, plant_en, name_cn, pscode, base), d, h in todo:
        if sent >= args.max_requests:
            say("stopped at --max-requests")
            break
        body = urllib.parse.urlencode({"order": "asc", "pscode": pscode, "pageSize": "100", "beginTime": f"{d} {h:02d}:00:00",
                                       "currentPage": "1"})
        rec, data = send(SH_HOST, "shanghai_collect", SH_URL, os.path.join(out, plant, f"{pscode}_{d}_{h:02d}"), body=body,
                         headers=["X-Requested-With: XMLHttpRequest", f"Referer: {SH_REF}{base}"],
                         note=f"{plant_en}, {d} {h:02d}:00, all outlets")
        sent += 1
        try:
            j = json.loads(data.decode("utf-8"))
        except ValueError:
            j = None
        wall = looks_like_wall(rec, data)
        if isinstance(j, dict) and str(j.get("ERR", "")) == "1":
            wall = "response ERR=1: the page would open its image-CAPTCHA dialog"
        if wall:
            declare_stop(SH_HOST, "shanghai_collect", f"{wall}; saved {rec['saved_as']}")
            raise SystemExit(f"STOP: {wall}. Saved {rec['saved_as']}. {sent} requests sent this run.")
        if rec["status"] != 200 or not isinstance(j, dict) or "rows" not in j:
            raise SystemExit(f"unexpected answer (HTTP {rec['status']}, {rec['error']}); saved {rec['saved_as']}; not retried")
        manifest_add(man, {"key": f"{pscode}|{d} {h:02d}", "plant": plant, "company": "Huaneng Power International 华能国际",
                           "plant_en": plant_en, "enterprise_cn": name_cn, "pscode": pscode, "date": str(d), "hour": h,
                           "n_rows": len(j["rows"]), "file": rec["saved_as"], "fetched": rec["time"]})
        if sent % 12 == 0:
            say(f"  {sent} sent; last {plant} {d} {h:02d}:00 ({len(j['rows'])} rows)")
    say(f"shanghai: {sent} requests sent")


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("source", choices=["hunan", "hubei", "shanghai"])
    ap.add_argument("--from", dest="d0", type=datetime.date.fromisoformat)
    ap.add_argument("--to", dest="d1", type=datetime.date.fromisoformat)
    ap.add_argument("--max-requests", type=int, default=400)
    args = ap.parse_args()
    if args.source != "hubei" and not (args.d0 and args.d1):
        ap.error("--from and --to are needed")
    t0 = time.time()
    {"hunan": run_hunan, "hubei": run_hubei, "shanghai": run_shanghai}[args.source](args)
    say(f"done in {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
