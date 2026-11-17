"""Phase 0: turn the saved filing indexes into data/reference/releases.csv.

Only titles and dates are read here. No company output figure is loaded.
"""
import calendar, csv, datetime as dt, html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
OUT = os.path.join(ROOT, "data", "reference", "releases.csv")
WINDOW_START = dt.date(2023, 11, 18)
MONTHS = {m: i for i, m in enumerate(calendar.month_name) if m}

# Hold-out (proposed, see ASSUMPTIONS.md): CR Power May-Oct 2026, Huaneng Q2 and Q3 2026.
CRP_HOLD = {(2026, m) for m in range(5, 11)}
HN_HOLD = {(2026, 2), (2026, 3)}


def month_end(y, m):
    return dt.date(y, m, calendar.monthrange(y, m)[1])


def q_end(y, q):
    return month_end(y, q * 3)


def crp(title, cat):
    t = " ".join(title.split())
    m = re.match(r"(\w+) (\d{4}) Update on Power Plant Net Generation Figures", t)
    if m:
        y, mo = int(m.group(2)), MONTHS[m.group(1)]
        return ("monthly_output", f"{y}-{mo:02d}", month_end(y, mo), (y, mo) in CRP_HOLD,
                "Net generation (MWh) for the month and year-to-date, this year vs last, by type: "
                "thermal, wind, hydro, photovoltaic, subsidiaries total. No plant or province detail. "
                "Thermal = coal + gas.")
    m = re.match(r"ANNOUNCEMENT OF ANNUAL RESULTS FOR THE YEAR ENDED 31 DECEMBER (\d{4})", t)
    if m:
        y = int(m.group(1))
        return ("annual_results", f"FY{y}", dt.date(y, 12, 31), False,
                "Full-year revenue split into thermal electricity, renewable electricity and heat; "
                "average coal-fired tariff ex-tax; fuel cost; utilisation hours.")
    m = re.match(r"ANNOUNCEMENT OF INTERIM RESULTS FOR (\d{4})", t)
    if m:
        y = int(m.group(1))
        return ("interim_results", f"H1 {y}", dt.date(y, 6, 30), y == 2026,
                "Half-year revenue split into thermal electricity, renewable electricity and heat; "
                "average coal-fired tariff ex-tax.")
    m = re.match(r"Annual Report (\d{4})", t)
    if m:
        y = int(m.group(1))
        return ("annual_report", f"FY{y}", dt.date(y, 12, 31), False,
                "Full annual report: plant list with capacity and ownership share (used for Phase 1).")
    m = re.match(r"Interim Report (\d{4})", t)
    if m:
        y = int(m.group(1))
        return ("interim_report", f"H1 {y}", dt.date(y, 6, 30), y == 2026, "Printed half-year report.")
    if "CHINA RESOURCES POWER INVESTMENT" in t.upper():
        m = re.search(r"YEAR (\d{4})", t.upper())
        return ("subsidiary_statements", f"FY{m.group(1)}" if m else "9M (Q3)", None, "2026" in t and not m,
                "Financial statements of the onshore holding subsidiary (bond-market filing). "
                "Not the listed group; not used.")
    return None


def huaneng_hk(title, cat):
    t = " ".join(title.split()).upper()
    if "ELECTRICITY SOLD" in t or "ELECTRICITY SALES" in t:
        y = int(re.search(r"(\d{4})", t).group(1))
        q = 1 if "FIRST QUARTER" in t else 2 if "FIRST HALF" in t else 3 if "THREE QUARTERS" in t else 4
        return ("quarterly_output", f"{y} Q{q}", q_end(y, q), (y, q) in HN_HOLD,
                "Electricity sold (100 million kWh) for the quarter and year-to-date, by province and by "
                "type (coal-fired, combined cycle gas, wind, PV, hydro, biomass), with year-on-year change; "
                "one company-wide average settlement tariff (RMB/MWh).")
    m = re.match(r"ANNOUNCEMENT OF ANNUAL RESULTS FOR (\d{4})", t)
    if m:
        y = int(m.group(1))
        return ("annual_results", f"FY{y}", dt.date(y, 12, 31), False,
                "Full-year revenue (total and by segment: China power, overseas power, other); company-wide "
                "tariff; electricity sold by province and type. No revenue by fuel type.")
    m = re.match(r"(\d{4}) INTERIM RESULTS ANNOUNCEMENT", t)
    if m:
        y = int(m.group(1))
        return ("interim_results", f"H1 {y}", dt.date(y, 6, 30), y == 2026,
                "Half-year revenue (total and by segment); company-wide tariff.")
    m = re.match(r"(FIRST|THIRD) QUARTERLY REPORT OF (\d{4})", t)
    if m:
        y, q = int(m.group(2)), 1 if m.group(1) == "FIRST" else 3
        return ("quarterly_report", f"{y} Q{q}", q_end(y, q), (y, q) in HN_HOLD,
                "Quarterly total revenue and profit; profit before tax by fuel type. No revenue by fuel type.")
    m = re.match(r"ANNUAL REPORT (\d{4})", t)
    if m:
        y = int(m.group(1))
        return ("annual_report", f"FY{y}", dt.date(y, 12, 31), False,
                "H-share annual report: plant list with capacity and ownership share (used for Phase 1).")
    m = re.match(r"(\d{4}) INTERIM REPORT", t)
    if m:
        y = int(m.group(1))
        return ("interim_report", f"H1 {y}", dt.date(y, 6, 30), y == 2026, "Printed half-year report.")
    return None


SSE_EN = [
    (r"(\d{4})年第一季度上网电量完成情况公告", "quarterly_output", 1, "{y} Q1 electricity sold announcement"),
    (r"(\d{4})年上半年上网电量完成情况公告", "quarterly_output", 2, "{y} first-half electricity sold announcement"),
    (r"(\d{4})年前三季度上网电量完成情况公告", "quarterly_output", 3, "{y} first-three-quarters electricity sold announcement"),
    (r"(\d{4})年全年上网电量完成情况公告", "quarterly_output", 4, "{y} full-year electricity sold announcement"),
    (r"(\d{4})年年度报告(全文)?$", "annual_report", 4, "{y} annual report (A-share)"),
    (r"(\d{4})年半年度报告(全文)?$", "interim_report", 2, "{y} half-year report (A-share)"),
    (r"(\d{4})年第一季度报告$", "quarterly_report", 1, "{y} first-quarter report"),
    (r"(\d{4})年第三季度报告$", "quarterly_report", 3, "{y} third-quarter report"),
]
SSE_CONTENTS = {
    "quarterly_output": "Chinese original of the Hong Kong electricity-sold release; same tables.",
    "annual_report": "Only place with revenue (RMB) and on-grid tariff (RMB/MWh) by fuel type and by "
                     "province, coal-fired (煤机) shown separately. Annual only.",
    "interim_report": "Half-year report; company-wide tariff only (checked 2025 edition).",
    "quarterly_report": "Chinese original of the quarterly report.",
}


def main():
    rows = []
    for code, name, fn in (("836", "China Resources Power 华润电力", crp),
                           ("902", "Huaneng Power International 华能国际", huaneng_hk)):
        data = json.loads(json.load(open(os.path.join(RAW, "hkex", f"titles_{code}.json")))["result"])
        for r in data:
            title = " ".join(html.unescape(r["TITLE"]).split())
            got = fn(title, html.unescape(r["LONG_TEXT"]))
            if not got:
                continue
            pub = dt.datetime.strptime(r["DATE_TIME"], "%d/%m/%Y %H:%M")
            if pub.date() < WINDOW_START:
                continue
            typ, period, pend, hold, contents = got
            rows.append(dict(company=name, ticker=f"{code}.HK", exchange="HKEX", doc_type=typ, period=period,
                             period_end=pend.isoformat() if pend else "",
                             published_hkt=pub.strftime("%Y-%m-%d %H:%M"),
                             days_after_period_end=(pub.date() - pend).days if pend else "",
                             title_original=title, title_english=title,
                             url="https://www1.hkexnews.hk" + r["FILE_LINK"],
                             contents=contents, covers_holdout_period="yes" if hold else "no"))
    sse = json.load(open(os.path.join(RAW, "sse", "sse_600011_all.json"), encoding="utf-8"))
    for r in sse:
        t = r["TITLE"].replace("华能国际", "")
        for pat, typ, q, en in SSE_EN:
            m = re.match(pat, t)
            if not m:
                continue
            y = int(m.group(1))
            pend = q_end(y, q)
            pub = dt.date.fromisoformat(r["SSEDATE"])
            if pub < WINDOW_START:
                break
            rows.append(dict(company="Huaneng Power International 华能国际", ticker="600011.SS", exchange="SSE",
                             doc_type=typ, period=f"FY{y}" if typ == "annual_report" else
                             f"H1 {y}" if typ == "interim_report" else f"{y} Q{q}",
                             period_end=pend.isoformat(), published_hkt=pub.isoformat(),
                             days_after_period_end=(pub - pend).days,
                             title_original=r["TITLE"], title_english="Huaneng Power International " + en.format(y=y),
                             url="https://www.sse.com.cn" + r["URL"], contents=SSE_CONTENTS[typ],
                             covers_holdout_period="yes" if (y, q) in HN_HOLD else "no"))
            break
    rows.sort(key=lambda r: (r["ticker"], r["published_hkt"]), reverse=True)
    with open(OUT, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    print("rows", len(rows))


if __name__ == "__main__":
    main()
