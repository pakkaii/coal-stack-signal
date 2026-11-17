"""Phase 0: download the filing indexes for both companies.

Sources (all free, no login):
  - hkexnews.hk title search  -> China Resources Power (836) and Huaneng (902)
  - query.sse.com.cn          -> Huaneng A shares (600011)

Every response is saved under data/raw/ and reused on the next run, so running
this twice sends no new requests. One request at a time, 2-5 s pause.
"""
import json, os, random, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
UA = "Mozilla/5.0 (research; personal use)"
FROM, TO = "20231101", "20261118"          # 36 months to the run date
HKEX_IDS = {"836": 6732, "902": 2131}       # hkexnews internal stock IDs (prefix.do lookup)


def fetch(url, path, referer=None):
    if os.path.exists(path) and os.path.getsize(path) > 100:
        return False
    os.makedirs(os.path.dirname(path), exist_ok=True)
    cmd = ["curl", "-sS", "--max-time", "60", "-A", UA, url, "-o", path]
    if referer:
        cmd[1:1] = ["-e", referer]
    subprocess.run(cmd, check=True)
    time.sleep(random.uniform(2, 5))
    return True


def main():
    n = 0
    for code, sid in HKEX_IDS.items():
        url = ("https://www1.hkexnews.hk/search/titleSearchServlet.do?sortDir=0&sortByOptions=DateTime"
               f"&category=0&market=SEHK&stockId={sid}&documentType=-1&fromDate={FROM}&toDate={TO}"
               "&title=&searchType=0&t1code=-2&t2Gcode=-2&t2code=-2&rowRange=2000&lang=E")
        n += fetch(url, os.path.join(RAW, "hkex", f"titles_{code}.json"))
    page = 1
    while True:
        path = os.path.join(RAW, "sse", f"sse_new_p{page}.txt")
        url = ("https://query.sse.com.cn/security/stock/queryCompanyBulletinNew.do?jsonCallBack=cb"
               f"&isPagination=true&pageHelp.pageSize=100&pageHelp.pageNo={page}&pageHelp.beginPage={page}"
               "&pageHelp.cacheSize=1&START_DATE=2023-11-01&END_DATE=2026-11-18&SECURITY_CODE=600011"
               "&TITLE=&BULLETIN_TYPE=")
        n += fetch(url, path, referer="https://www.sse.com.cn/")
        t = open(path, encoding="utf-8").read()
        d = json.loads(t[t.index("(") + 1:t.rindex(")")])
        if page >= int(d["pageHelp"].get("pageCount") or 1):
            break
        page += 1
    print(f"new requests sent: {n}")


if __name__ == "__main__":
    sys.exit(main())
