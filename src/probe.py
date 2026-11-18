#!/usr/bin/env python
"""Polite single-request fetcher for the Phase 2 source check.

Every request to a monitoring platform, IPE or a dataset host goes through this script, so that:
  * only one request is in flight at a time on this machine (a lock shared by all callers);
  * there is a random 2 to 5 second pause between the end of one request and the start of the next;
  * every raw response (body and headers) is saved under data/raw/platforms/<tag>/phase2/;
  * nothing is fetched twice: an identical request is answered from the saved copy;
  * a source that has been declared stopped (CAPTCHA, sign-in wall, block page) is not contacted again.

It sends an ordinary request and reports what came back. It does not solve challenges, sign in,
change its identity or route around anything.

Examples
  python src/probe.py --tag shandong --url "http://example.gov.cn/" --note "home page"
  python src/probe.py --tag shandong --url "http://example.gov.cn/api/list" --method POST --data "page=1&name=华能"
  python src/probe.py --tag shandong --url "http://example.gov.cn/api/list" --json-body '{"page":1}'
  python src/probe.py --tag shandong --url "http://example.gov.cn/" --stop "image CAPTCHA before any data"
  python src/probe.py --tag shandong --log          # list what this tag has requested so far
"""
import argparse
import datetime
import hashlib
import json
import os
import random
import re
import shutil
import subprocess
import sys
import time
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGS = os.path.join(ROOT, "logs")
LOCK = os.path.join(LOGS, "probe.lock")
LAST = os.path.join(LOGS, "probe_last.txt")
INDEX = os.path.join(LOGS, "probe_index.jsonl")
STOPS = os.path.join(LOGS, "stops")
COOKIES = os.path.join(LOGS, "cookies")

USER_AGENT = "Mozilla/5.0 (compatible; research-script/0.1)"
PAUSE_MIN, PAUSE_MAX = 2.0, 5.0
QUEUE_WAIT_S = 520          # how long to wait for the lock before giving up (caller can call again)
STALE_LOCK_S = 90           # a lock older than this belongs to a dead process
CONNECT_TIMEOUT_S, MAX_TIME_S = 15, 60
MAX_FILESIZE = 40_000_000

# Hosts shared by many provinces are handled by one caller only, so no page is requested by two.
RESERVED = {"cnemc.cn": "national", "permit.mee.gov.cn": "national", "ipe.org.cn": "ipe"}
CAPS = {"national": 320, "ipe": 70, "datasets": 70}
DEFAULT_CAP = 80

EXT = {"html": "html", "json": "json", "javascript": "js", "css": "css", "xml": "xml",
       "plain": "txt", "pdf": "pdf", "excel": "xls", "spreadsheet": "xlsx", "csv": "csv",
       "png": "png", "jpeg": "jpg", "gif": "gif", "zip": "zip"}

HINTS = {
    "captcha_words": r"验证码|captcha|geetest|滑动验证|滑块|人机验证|点击验证",
    "login_words": r"登录|登陆|log ?in|sign ?in|手机号|短信验证|统一身份认证",
    "block_words": r"访问被拒绝|访问禁止|禁止访问|Access Denied|Forbidden|安全验证|创宇盾|安全狗|云盾|"
                   r"网站防火墙|web应用防火墙|请开启JavaScript|访问出现异常|您的请求带有不合法参数|"
                   r"您的IP|所在地区|境外",
}


def out(obj, code=0):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    print(json.dumps(obj, ensure_ascii=False, indent=1))
    sys.exit(code)


def read_index():
    rows = []
    if os.path.exists(INDEX):
        with open(INDEX, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line:
                    try:
                        rows.append(json.loads(line))
                    except ValueError:
                        pass
    return rows


def acquire_lock():
    os.makedirs(LOGS, exist_ok=True)
    start = time.time()
    while True:
        try:
            os.mkdir(LOCK)
            return True
        except FileExistsError:
            try:
                if time.time() - os.path.getmtime(LOCK) > STALE_LOCK_S:
                    os.rmdir(LOCK)
                    continue
            except OSError:
                pass
            if time.time() - start > QUEUE_WAIT_S:
                return False
            time.sleep(random.uniform(0.4, 1.2))


def release_lock():
    try:
        os.rmdir(LOCK)
    except OSError:
        pass


def safe_url(url):
    """Percent-encode any non-ASCII characters so the request line is plain ASCII."""
    parts = urllib.parse.urlsplit(url.strip())
    path = urllib.parse.quote(parts.path, safe="/%:@!$&'()*+,;=~-._")
    query = urllib.parse.quote(parts.query, safe="=&%:@!$'()*+,;/?~-._[]")
    host = parts.netloc.encode("idna").decode("ascii") if any(ord(c) > 127 for c in parts.netloc) else parts.netloc
    return urllib.parse.urlunsplit((parts.scheme, host, path, query, ""))


def decode(body):
    for enc in ("utf-8", "gb18030"):
        try:
            return body.decode(enc), enc
        except UnicodeDecodeError:
            continue
    return body.decode("utf-8", errors="replace"), "utf-8 (with errors)"


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")   # so -h prints on a Windows console
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--tag", required=True, help="source being tested, e.g. shandong, national, ipe, datasets")
    ap.add_argument("--url")
    ap.add_argument("--method", default=None)
    ap.add_argument("--data", help="request body (form-encoded unless a Content-Type header says otherwise)")
    ap.add_argument("--data-file", help="read the request body from this UTF-8 file")
    ap.add_argument("--json-body", help="request body sent as application/json")
    ap.add_argument("--header", action="append", default=[], help="extra header 'Name: value' (repeatable)")
    ap.add_argument("--referer")
    ap.add_argument("--insecure", action="store_true",
                    help="accept an invalid TLS certificate (only after a certificate error was recorded)")
    ap.add_argument("--retry-failed", action="store_true",
                    help="repeat a request once if the saved attempt failed at network level or with 5xx")
    ap.add_argument("--note", default="")
    ap.add_argument("--stop", help="with --url: declare that host stopped (CAPTCHA, sign-in wall, block page), "
                                    "giving the reason; no caller will contact that host again")
    ap.add_argument("--log", action="store_true", help="list the requests made for this tag")
    ap.add_argument("--preview", type=int, default=1500, help="characters of the response to print")
    a = ap.parse_args()

    tag = re.sub(r"[^a-z0-9_]", "_", a.tag.lower())
    tag_dir = os.path.join(ROOT, "data", "raw", "platforms", tag, "phase2")

    def stop_path(h):
        return os.path.join(STOPS, re.sub(r"[^A-Za-z0-9._-]", "_", h) + ".txt")

    if a.stop:
        if not a.url:
            out({"error": "--stop needs --url so the host is known"}, 2)
        h = urllib.parse.urlsplit(safe_url(a.url)).netloc
        os.makedirs(STOPS, exist_ok=True)
        with open(stop_path(h), "a", encoding="utf-8") as f:
            stamp = datetime.datetime.now().astimezone().isoformat(timespec="seconds")
            f.write(" | ".join([stamp, tag, a.stop]) + "\n")
        out({"stopped_host": h, "reason": a.stop})

    if a.log:
        rows = [r for r in read_index() if r.get("tag") == tag]
        out({"tag": tag, "requests": len(rows),
             "rows": [{k: r.get(k) for k in ("seq", "method", "url", "status", "bytes", "error", "saved_as", "note")}
                      for r in rows]})

    if not a.url:
        out({"error": "give --url, --stop or --log"}, 2)

    url = safe_url(a.url)
    host = urllib.parse.urlsplit(url).hostname or ""
    sp = stop_path(urllib.parse.urlsplit(url).netloc)
    if os.path.exists(sp):
        out({"refused": "this host was declared stopped; make no further requests to it",
             "reason": open(sp, encoding="utf-8").read().strip()}, 5)
    if urllib.parse.urlsplit(url).scheme not in ("http", "https"):
        out({"error": "only http and https URLs"}, 2)
    for dom, owner in RESERVED.items():
        if (host == dom or host.endswith("." + dom)) and tag != owner:
            out({"refused": f"{host} is tested once for all provinces under the tag '{owner}'. "
                            f"Do not request it. Record in your result that this province uses it."}, 6)

    body = None
    headers = list(a.header)
    if a.json_body is not None:
        body = a.json_body.encode("utf-8")
        if not any(h.lower().startswith("content-type:") for h in headers):
            headers.append("Content-Type: application/json;charset=UTF-8")
    elif a.data_file:
        body = open(a.data_file, "rb").read()
    elif a.data is not None:
        body = a.data.encode("utf-8")
    method = (a.method or ("POST" if body is not None else "GET")).upper()
    if a.referer:
        headers.append("Referer: " + safe_url(a.referer))

    key = hashlib.sha1(json.dumps([method, url, (body or b"").decode("utf-8", "replace"),
                                   sorted(headers)], ensure_ascii=False).encode("utf-8")).hexdigest()

    def cached(rows):
        hits = [r for r in rows if r.get("key") == key]
        if not hits:
            return None
        last = hits[-1]
        failed = bool(last.get("error")) or (isinstance(last.get("status"), int) and last["status"] >= 500)
        if a.retry_failed and failed and len(hits) < 2:
            return None
        return last

    def answer_from_cache(rec):
        rec = dict(rec)
        rec["cached"] = True
        path = os.path.join(ROOT, rec["saved_as"]) if rec.get("saved_as") else None
        if path and os.path.exists(path):
            text, _ = decode(open(path, "rb").read())
            rec["preview"] = re.sub(r"\s+", " ", text)[: a.preview]
        out(rec)

    hit = cached(read_index())
    if hit:
        answer_from_cache(hit)

    if not acquire_lock():
        out({"error": "queue is busy; nothing was sent. Call the same command again."}, 3)
    try:
        rows = read_index()
        hit = cached(rows)
        if hit:
            release_lock()
            answer_from_cache(hit)
        used = sum(1 for r in rows if r.get("tag") == tag)
        cap = CAPS.get(tag, DEFAULT_CAP)
        if used >= cap:
            out({"refused": f"request budget for '{tag}' is used up ({used}/{cap}). "
                            f"Finish with what is saved and report what is still unknown."}, 4)

        # pause since the end of the previous request, whoever made it
        try:
            last_end = float(open(LAST).read().strip())
        except (OSError, ValueError):
            last_end = 0.0
        wait = last_end + random.uniform(PAUSE_MIN, PAUSE_MAX) - time.time()
        if wait > 0:
            time.sleep(wait)
        if os.path.exists(sp):   # the host was declared stopped while this request waited its turn
            out({"refused": "this host was declared stopped; make no further requests to it",
                 "reason": open(sp, encoding="utf-8").read().strip()}, 5)
        os.utime(LOCK, None)  # refresh the lock so a slow request is not taken for a dead one

        os.makedirs(tag_dir, exist_ok=True)
        os.makedirs(COOKIES, exist_ok=True)
        seq = used + 1
        stem = os.path.join(tag_dir, f"{seq:03d}_{key[:8]}")
        tmp_body, hdr_file, jar = stem + ".part", stem + ".headers.txt", os.path.join(COOKIES, tag + ".txt")
        cmd = [shutil.which("curl") or "curl", "-sS", "--compressed", "-L", "--max-redirs", "5",
               "--connect-timeout", str(CONNECT_TIMEOUT_S), "--max-time", str(MAX_TIME_S),
               "--max-filesize", str(MAX_FILESIZE), "-A", USER_AGENT,
               "-D", hdr_file, "-o", tmp_body, "-b", jar, "-c", jar, "-w", "%{json}"]
        if a.insecure:
            cmd.append("-k")
        for h in headers:
            cmd += ["-H", h]
        body_file = None
        if body is not None:
            body_file = stem + ".request_body.txt"
            with open(body_file, "wb") as f:
                f.write(body)
            cmd += ["--data-binary", "@" + body_file]
        if method not in ("GET", "POST") or (method == "POST" and body is None):
            cmd += ["-X", method]
        cmd.append(url)

        started = datetime.datetime.now().astimezone()
        t0 = time.time()
        p = subprocess.run(cmd, capture_output=True)
        elapsed = round(time.time() - t0, 2)
        with open(LAST, "w") as f:
            f.write(str(time.time()))

        info = {}
        try:
            info = json.loads(p.stdout.decode("utf-8", "replace"))
        except ValueError:
            pass
        err = p.stderr.decode("utf-8", "replace").strip()
        data = b""
        if os.path.exists(tmp_body):
            data = open(tmp_body, "rb").read()
        ctype = (info.get("content_type") or "")
        ext = "bin"
        for k, v in EXT.items():
            if k in ctype.lower():
                ext = v
                break
        else:
            head = data[:300].lstrip().lower()
            if head.startswith((b"<!doctype", b"<html", b"<head", b"<?xml", b"<")):
                ext = "html"
            elif head.startswith((b"{", b"[")):
                ext = "json"
        saved = None
        if os.path.exists(tmp_body):
            final = f"{stem}.{ext}"
            os.replace(tmp_body, final)
            saved = os.path.relpath(final, ROOT).replace("\\", "/")
        text, enc = decode(data)
        title = re.search(r"<title[^>]*>(.*?)</title>", text, re.I | re.S)
        status = info.get("http_code") or 0
        hints = {k: sorted(set(m.lower() for m in re.findall(rx, text, re.I)))[:8] for k, rx in HINTS.items()}
        hints = {k: v for k, v in hints.items() if v}
        rec = {
            "tag": tag, "seq": seq, "key": key, "time": started.isoformat(timespec="seconds"),
            "method": method, "url": url, "request_body": (body or b"").decode("utf-8", "replace")[:2000] or None,
            "extra_headers": headers or None, "insecure_tls": bool(a.insecure) or None,
            "status": status, "final_url": info.get("url_effective"), "redirects": info.get("num_redirects"),
            "content_type": ctype or None, "remote_ip": info.get("remote_ip") or None,
            "bytes": len(data), "seconds": elapsed, "encoding": enc if data else None,
            "error": (f"curl exit {p.returncode}: {err}" if p.returncode else None),
            "title": re.sub(r"\s+", " ", title.group(1)).strip()[:200] if title else None,
            "hints": hints or None,
            "saved_as": saved,
            "headers_saved_as": os.path.relpath(hdr_file, ROOT).replace("\\", "/") if os.path.exists(hdr_file) else None,
            "note": a.note or None,
        }
        line = json.dumps(rec, ensure_ascii=False)
        with open(INDEX, "a", encoding="utf-8") as f:
            f.write(line + "\n")
        with open(os.path.join(tag_dir, "requests.jsonl"), "a", encoding="utf-8") as f:
            f.write(line + "\n")
    finally:
        release_lock()

    rec["cached"] = False
    rec["requests_used"] = f"{seq}/{cap}"
    rec["preview"] = re.sub(r"\s+", " ", text)[: a.preview]
    out(rec)


if __name__ == "__main__":
    main()
