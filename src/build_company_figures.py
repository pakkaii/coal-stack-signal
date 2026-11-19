#!/usr/bin/env python
"""Phase 5: Huaneng's coal-fired electricity sold in Gansu, by quarter, TRAINING PERIODS ONLY.

Reads data/reference/releases.csv, takes Huaneng's "electricity sold" releases on hkexnews.hk that do NOT
cover a hold-out period, downloads any that are not on disk yet (one at a time, 2 to 5 second pause, saved
under sources/company_filings/huaneng/), turns each into text with pdftotext, and reads the Gansu rows.

Hard guard: a release marked covers_holdout_period = yes, or published after HOLDOUT_STARTS, is never
downloaded or opened. The hold-out releases (first half 2026, first three quarters 2026) stay untouched.

Each release gives the quarter and the year to date, with the year-on-year change, so the same quarter one
year earlier is worked back from the change (marked "derived").

  python src/build_company_figures.py     # writes data/company/huaneng_gansu_coal_quarterly.csv
"""
import csv
import os
import random
import re
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF_DIR = os.path.join(ROOT, "sources", "company_filings", "huaneng")
TXT_DIR = os.path.join(ROOT, "data", "raw", "hkex")
OUT = os.path.join(ROOT, "data", "company", "huaneng_gansu_coal_quarterly.csv")
HOLDOUT_STARTS = "2026-04-30"      # nothing published after this date is touched (Q1 2026 came out on 14 April)
UA = "Mozilla/5.0 (research; personal use)"
NUM = r"(-?[\d,]+\.\d+|–|-)"


def releases():
    out = []
    for r in csv.DictReader(open(os.path.join(ROOT, "data", "reference", "releases.csv"), encoding="utf-8-sig")):
        if "Huaneng" not in r["company"] or r["doc_type"] != "quarterly_output" or "hkexnews" not in r["url"]:
            continue
        if r["covers_holdout_period"].strip().lower() != "no" or r["published_hkt"][:10] > HOLDOUT_STARTS:
            continue                                   # the guard
        out.append(r)
    return sorted(out, key=lambda r: r["period_end"])


def ensure_text(r):
    name = r["url"].rsplit("/", 1)[-1]
    pdf, txt = os.path.join(PDF_DIR, name), os.path.join(TXT_DIR, name.replace(".pdf", ".txt"))
    fetched = False
    if not os.path.exists(pdf) or os.path.getsize(pdf) < 1000:
        subprocess.run(["curl", "-sS", "--max-time", "90", "-A", UA, r["url"], "-o", pdf], check=True)
        time.sleep(random.uniform(2, 5))
        fetched = True
    if not os.path.exists(txt):
        subprocess.run(["pdftotext", "-layout", pdf, txt], check=True)
    return txt, fetched


def val(s):
    s = s.replace(",", "").replace("%", "")
    return None if s in ("–", "-", "") else float(s)


def gansu_rows(pdf):
    """Numbers on the 'Coal-fired' line directly under 'Gansu Province', read by position on the page.
    (pdftotext scrambles these tables in several releases, so pdfplumber word positions are used.)"""
    import logging
    import pdfplumber
    logging.disable(logging.CRITICAL)
    with pdfplumber.open(pdf) as doc:
        for page in doc.pages:
            words = page.extract_words(x_tolerance=2, y_tolerance=2)
            for g in (w for w in words if w["text"].startswith("Gansu")):
                below = sorted((w for w in words if w["text"].startswith("Coal-fired") and 0 < w["top"] - g["top"] < 40),
                               key=lambda w: w["top"])
                if not below:
                    continue
                def line(top):
                    ws = sorted((w for w in words if abs(w["top"] - top) < 3), key=lambda w: w["x0"])
                    return " ".join(w["text"] for w in ws)
                l1, l2 = line(g["top"]), line(below[0]["top"])
                pick = lambda l: [val(x) for x in re.findall(r"-?[\d,]+\.\d+%?|–", l)]
                return pick(l1), pick(l2), l1, l2
    return None


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    rows, n_fetch = [], 0
    for r in releases():
        txt, fetched = ensure_text(r)
        n_fetch += fetched
        g = gansu_rows(os.path.join(PDF_DIR, r["url"].rsplit("/", 1)[-1]))
        if not g:
            print("NO GANSU ROW:", r["period"], txt)
            continue
        total, coal, l1, l2 = g
        print(r["period"], "| published", r["published_hkt"], "|", l1, "|", l2)
        if len(coal) not in (2, 4) or len(total) != len(coal):
            raise SystemExit("unexpected layout in " + r["url"])
        rows.append((r, coal))
    quarters = {}
    for r, coal in rows:
        y, q = int(r["period"][:4]), int(r["period"][-1])
        # layouts: Q1 release has (quarter, yoy); later releases have (quarter, yoy, year to date, yoy)
        qv, qy = coal[0], coal[1]
        quarters[(y, q)] = {"value": qv, "yoy_pct": qy, "basis": "reported", "published": r["published_hkt"],
                            "url": r["url"], "ytd": coal[2] if len(coal) >= 4 else qv}
        prev = (y - 1, q)
        if prev not in quarters and qv is not None and qy is not None:
            quarters[prev] = {"value": round(qv / (1 + qy / 100), 2), "yoy_pct": None,
                              "basis": f"derived from the {y} Q{q} release's year-on-year change",
                              "published": "", "url": r["url"], "ytd": None}
    with open(OUT, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["company", "province", "measure", "quarter", "electricity_sold_100m_kwh", "yoy_change_pct",
                    "year_to_date_100m_kwh", "basis", "published_hkt", "source_url"])
        for (y, q) in sorted(quarters):
            d = quarters[(y, q)]
            w.writerow(["Huaneng Power International 华能国际", "Gansu 甘肃", "coal-fired electricity sold",
                        f"{y} Q{q}", d["value"], "" if d["yoy_pct"] is None else d["yoy_pct"],
                        "" if d["ytd"] is None else d["ytd"], d["basis"], d["published"], d["url"]])
    print(f"\nwrote {os.path.relpath(OUT, ROOT)}: {len(quarters)} quarters; {n_fetch} releases downloaded this run")


if __name__ == "__main__":
    main()
