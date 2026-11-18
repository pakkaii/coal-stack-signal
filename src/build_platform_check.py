#!/usr/bin/env python
"""Phase 2: write data/reference/platform_check.csv and charts/phase2_platform_check.png.

One row per province that holds target plants, plus the national platform, IPE and research datasets.
The findings are transcribed from the saved test records and notes under data/raw/platforms/<tag>/phase2/
(every request was made from the owner's machine in Singapore on 18 Nov 2026 through src/probe.py).
Capacity per province is read from plants.csv.

  python src/build_platform_check.py
"""
import csv
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# outcome groups, in the order they are drawn
USABLE = "1 usable now"
DECIDE = "2 loads, hourly; owner decision needed"
SHORT = "3 loads, but no usable history"
WALL = "4 stopped at a CAPTCHA, block page or signed-request wall"
DEAD = "5 no response from Singapore"

NK = "unknown (nothing loaded)"
NW = "unknown (stopped at the wall)"
NAT = ("national platform 全国污染源监测数据管理与共享系统 (National Pollution Source Monitoring Data Management and "
       "Sharing System), wryjc.cnemc.cn: public page loads, data calls refused without a script-computed signature; "
       "CAPTCHA can be triggered")

# tag, province, platform (Chinese / English), URL, loads, registration, barrier,
# flow, oxygen, so2, nox, pm, limits, resolution, history, how requested, outcome, second check, remark
ROWS = [
    ("gansu", "Gansu 甘肃",
     "甘肃省重点排污单位监测数据管理与信息公开系统 / Gansu Key Polluter Monitoring Data Management and Information Disclosure System",
     "https://zwfw.sthj.gansu.gov.cn/zxjc/pollutionMonitor/publishmap.action",
     "yes", "none", "none met (the page can ask for an image CAPTCHA; it did not in 9 data queries)",
     "yes", "yes", "yes", "yes", "yes", "yes",
     "hourly; one row per stack, hour and pollutant, each with flow, oxygen, temperature, moisture, raw and oxygen-corrected concentration",
     "January 2019 confirmed (earliest year the page offers); data for a month appear in batches, 4 to 14 days after the readings",
     "form POST per company and calendar month, paged; 1,000 rows per page accepted, about 13 requests per plant-month",
     USABLE, "by me, against the saved responses",
     "Huaneng Pingliang 华能平凉 found, 6 stacks. The agency home page itself answered with an anti-bot challenge and was left alone."),
    ("hunan", "Hunan 湖南",
     "湖南省重点污染源监测数据公开平台 / Hunan Key Pollution Source Monitoring Data Disclosure Platform",
     "https://hunan.jointsky.com:9029/emphasis/index.html",
     "yes", "none", "none met, but every response is encrypted and unlocked by a key in the page's own script; a CAPTCHA page exists in the script; data newer than 48 hours refused",
     "no (hourly mass emitted is given, so flow can be worked out as mass / concentration)", "no", "yes", "yes", "yes", "yes",
     "hourly, published 48 hours late",
     "1 January 2023 is the first day the page offers (31 December 2022 also answered); confirmed for one Huaneng stack",
     "GET per stack and day; about 30 requests per stack-month (longer spans not tested)",
     DECIDE, "yes",
     "All 4 target sites found (Huaneng Yueyang 6 boilers; China Resources Liyujiang A and B, Lianyuan, 2 each). "
     "Reading the data means decoding it with the site's own key: the owner decides whether that is acceptable."),
    ("shanghai", "Shanghai 上海",
     "上海企事业单位环境信息公开平台 在线监测记录 / Shanghai Enterprise Environmental Information Disclosure Platform, online monitoring records",
     "https://e2.sthj.sh.gov.cn/jsp/view/hjxxgk/index.jsp",
     "yes", "none", "none met (an image CAPTCHA dialog exists in the page but is switched off)",
     "yes", "yes", "yes", "yes", "yes", "unknown",
     "hourly, but one hour per request and each hour carries only some of the items; also load rate 负荷率 and gas velocity",
     "18 October 2026 has data, 18 August 2026 and earlier do not: between 1 and 3 months kept",
     "form POST per plant and hour: about 720 requests per plant-month",
     SHORT, "by me, against the saved responses",
     "Huaneng Shidongkou No.1 and No.2 found; a third legal entity (华能上海石洞口发电有限责任公司) at the same site is not in plants.csv."),
    ("hubei", "Hubei 湖北",
     "湖北省污染源自动监控综合管理系统 / Hubei Pollution Source Automatic Monitoring Integrated Management System (public map page)",
     "http://219.140.164.18:8045/pointModule/",
     "yes", "none", "none on the public map page",
     "yes (daily mean)", "yes (daily mean)", "yes (daily mean)", "yes (daily mean)", "yes (daily mean)", "yes",
     "daily mean only; no hourly data on the public page",
     "yesterday only; the public page has no way to ask for another date",
     "JSON POST per stack: one request returns one day",
     SHORT, "yes",
     "5 of 6 target plants listed (China Resources Xiantao not found). The self-monitoring platform (223.76.234.172:9001) timed out."),
    ("jiangsu", "Jiangsu 江苏",
     "江苏企业“环保脸谱”信息公开 自行监测信息发布 / Jiangsu enterprise 'environmental face' disclosure, self-monitoring publication",
     "https://hblp.jsshbt.cn/spsarchive-webapp/web/viewRunner.html",
     "partly (company list only)", "none for the list", "image CAPTCHA before any company's monitoring data",
     NW, NW, NW, NW, NW, NW, NW, NW,
     "company list: form POST, open; data: behind the CAPTCHA, not requested",
     WALL, "by me, against the saved page script",
     "All 10 target companies are on the public list. The old platform address (218.94.78.61:8080) timed out."),
    ("inner_mongolia", "Inner Mongolia 内蒙古",
     "内蒙古自治区企业自行监测信息发布平台 / Inner Mongolia enterprise self-monitoring publication platform",
     "https://sthjt.nmg.gov.cn/qyzxjc/PollutionMonitor/publish.action",
     "partly (company pages only)", "none for company pages", "image CAPTCHA demanded by the first automatic-monitoring data query",
     NW, NW, NW, NW, NW, NW, NW, NW,
     "same software as Gansu; the data query answered 'verification code must not be empty'",
     WALL, "by me, against the saved response",
     "Both China Resources plants (Xilingol, Dengkou) are listed."),
    ("zhejiang", "Zhejiang 浙江",
     "浙江省污染源自动监控信息管理平台 / Zhejiang Pollution Source Automatic Monitoring Information Management Platform",
     "https://zxjk.sthjt.zj.gov.cn/zxjk3/login.jsp",
     "no", "unknown", "firewall block page (HTTP 403, 'your request has been blocked'); older self-monitoring address no longer resolves",
     NW, NW, NW, NW, NW, NW, NW, NW, "not reached", WALL, "yes",
     "Self-monitoring disclosure otherwise goes through the national platform."),
    ("guangdong", "Guangdong 广东",
     "广东省排污单位自行监测信息公开平台 / Guangdong polluter self-monitoring disclosure platform (a page of the national platform)",
     "https://wryjc.cnemc.cn/gkpt/mainZxjc/440000",
     "partly (empty page shell)", "unknown", NAT,
     NW, NW, NW, NW, NW, NW, NW, NW, "not reached", WALL, "by me, against the notes and saved pages",
     "The agency's own site loads; its statutory disclosure system puts an arithmetic CAPTCHA before reports (no hourly data there anyway). "
     "The Huaneng plants are registered under 华能（广东）能源开发有限公司 (Huaneng (Guangdong) Energy Development), not the names in plants.csv."),
    ("jilin", "Jilin 吉林",
     "吉林省排污单位自行监测信息公开平台 / Jilin polluter self-monitoring disclosure platform (link removed; now the national platform)",
     "https://wryjc.cnemc.cn/gkpt/mainZxjc/220000",
     "partly (empty page shell)", "unknown", NAT + "; the agency has removed its own platform pages (HTTP 404)",
     NW, NW, NW, NW, NW, NW, NW, NW, "not reached", WALL, "by me, against the notes and saved pages", ""),
    ("guangxi", "Guangxi 广西",
     "全国环境监测数据公开平台 广西页面 / national disclosure platform, Guangxi page",
     "https://wryjc.cnemc.cn/gkpt/mainZxjc/450000",
     "partly (empty page shell)", "unknown", NAT + "; the agency website timed out",
     NW, NW, NW, NW, NW, NW, NW, NW, "not reached", WALL, "yes", ""),
    ("shandong", "Shandong 山东",
     "山东省污染源自动监测数据公开 / Shandong pollution source automatic monitoring data disclosure",
     "http://fb.sdem.org.cn:8801/wryfb/MapMainT.html",
     "no", "unknown", "connection timed out on every attempt (5); the provincial agency site and open-data portal also timed out",
     NK, NK, NK, NK, NK, NK, NK, "third-party note only: about 1 year kept", "not reached", DEAD,
     "by me, against the notes and request log",
     "Address confirmed as current by three city bureau pages that did load (Jinan, Weihai, Yantai)."),
    ("henan", "Henan 河南",
     "河南省排污单位自行监测信息公开 / Henan polluter self-monitoring disclosure",
     "http://222.143.24.250:8215/",
     "no", "unknown", "connection timed out; the agency website returned a block page (HTTP 403)",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("hebei", "Hebei 河北",
     "重点污染源在线监控 / Hebei key pollution source online monitoring (also three older addresses)",
     "http://111.62.218.180:9051/index/",
     "no", "unknown", "connection timed out on all four provincial addresses; Tangshan bureau returned a firewall page",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", "Self-monitoring disclosure goes through the national platform."),
    ("liaoning", "Liaoning 辽宁",
     "辽宁省重点排污单位自行监测信息发布平台 / Liaoning key polluters' self-monitoring release platform",
     "https://zxjc.ywzh.lnsthj.cn:18188/zxjc-main-pub/",
     "no", "unknown", "connection timed out (also the automatic monitoring system at www.lnsthj.cn)",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("jiangxi", "Jiangxi 江西",
     "江西省生态环境厅 业务系统 / Jiangxi agency systems page (no separate public data platform found; uses the national platform)",
     "https://sthjt.jiangxi.gov.cn/",
     "no", "unknown", "connection timed out; Pingxiang bureau returned an anti-bot script page",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("yunnan", "Yunnan 云南",
     "云南省排污单位污染源自动监控信息公开平台 / Yunnan polluter automatic monitoring disclosure platform",
     "http://183.224.17.39:19268",
     "no", "unknown", "connection timed out",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("fujian", "Fujian 福建",
     "福建省污染源监测信息综合发布平台 / Fujian Pollution Source Monitoring Information Publication Platform",
     "https://wryfb.fjemc.org.cn/",
     "no", "unknown", "connection timed out (three addresses)",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("heilongjiang", "Heilongjiang 黑龙江",
     "黑龙江省生态环境厅 / Heilongjiang agency website (no separate public data platform found; uses the national platform)",
     "http://sthj.hlj.gov.cn/",
     "no", "unknown", "connection timed out",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("chongqing", "Chongqing 重庆",
     "重庆市污染源监测数据发布平台 (name not confirmed) / Chongqing pollution source monitoring data release platform",
     "http://119.84.149.34:20003/publish2/dataSearchPub/entList.aspx",
     "no", "unknown", "connection timed out (also the bureau website)",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("hainan", "Hainan 海南",
     "海南省企业自行监测信息发布平台 (name not confirmed) / Hainan enterprise self-monitoring publication platform",
     "http://218.77.183.189:8989/PollutionMonitor/publish.action",
     "no", "unknown", "connection timed out (also the agency website)",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("shanxi", "Shanxi 山西",
     "山西省生态环境厅 / Shanxi agency website (no public data platform address could be found)",
     "https://sthjt.shanxi.gov.cn/",
     "no", "unknown", "connection timed out",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("anhui", "Anhui 安徽",
     "安徽省自行监测平台 (name not confirmed) / Anhui self-monitoring site listed by the ministry",
     "http://39.145.0.253:8081/index",
     "no", "unknown", "connection timed out; the agency website returned a firewall block page (HTTP 403)",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
    ("tianjin", "Tianjin 天津",
     "天津市企业自行监测数据平台 (name not confirmed) / Tianjin enterprise self-monitoring data platform",
     "https://zxjc.sthj.tj.gov.cn:8888/PollutionMonitor-tj/publish.do",
     "no", "unknown", "connection timed out; the bureau website returned HTTP 403",
     NK, NK, NK, NK, NK, NK, NK, NK, "not reached", DEAD, "yes", ""),
]

OTHER = [
    ("national", "(all provinces) national platform",
     "全国污染源监测数据管理与共享系统 / National Pollution Source Monitoring Data Management and Sharing System",
     "https://wryjc.cnemc.cn/gkpt/mainZxjc/<province code>",
     "partly (empty page shell)", "home page: sign-in with image CAPTCHA and SMS code",
     "data calls answer 'missing signature' unless the page's script signs them; a CAPTCHA can be triggered. Stopped.",
     NW, NW, NW, NW, NW, NW, NW, NW, "not reached", WALL, "no (interrupted)",
     "The permit platform 全国排污许可证管理信息平台 (permit.mee.gov.cn) does load without sign-in: stack lists, limits and which "
     "pollutants are on CEMS for each plant, but no hourly data."),
    ("ipe", "(fallback 1) IPE Blue Map",
     "公众环境研究中心 蔚蓝地图 / Institute of Public and Environmental Affairs, Blue Map database",
     "https://www.ipe.org.cn/",
     "partly (ordinary pages)", "sign-in needed for the company search", "sign-in wall on the first data query. Stopped.",
     NW, NW, NW, NW, NW, NW, NW, NW, "not reached", WALL, "yes",
     "The user agreement forbids machine collection without IPE's permission. Asking IPE for access is possible; terms and cost unknown."),
    ("datasets", "(fallback 2) research datasets",
     "CEAP, CIED, MEIC, Carbon Monitor Power, Li et al. 2026 (figshare), CREA, 青悦数据 Qingyue Data",
     "see data/raw/platforms/datasets/phase2/NOTES.md",
     "yes (landing pages)", "none for the open ones; Qingyue needs an account and an API key",
     "none",
     "no", "no", "varies", "varies", "varies", "no",
     "monthly or annual (CEAP, CIED), daily national totals shared out by capacity (Li et al. 2026)",
     "CEAP and CIED end in 2018; MEIC daily 2017-2020; none of the free ones gives plant-specific readings for 2023-2026",
     "open download (free ones); Qingyue: paid per call",
     SHORT, "no (interrupted)",
     "Qingyue Data (data.epmap.org) says it archives the provincial platforms' hourly data and sells access; coverage of the target "
     "plants, whether flow is included, and the price were not established. Costs money, so nothing was done."),
]

HEADER = ["province", "china_resources_mw", "huaneng_mw", "platform_cn_en", "url", "loads_from_singapore",
          "registration", "barrier", "flue_gas_flow", "oxygen", "so2", "nox", "pm", "emission_limits",
          "time_resolution", "history", "how_requested", "outcome", "second_check", "remark", "evidence_folder"]


def capacity():
    cap = {}
    with open(os.path.join(ROOT, "plants.csv"), encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            c = cap.setdefault(r["province"], [0.0, 0.0])
            c[0 if "Resources" in r["company"] else 1] += float(r["coal_capacity_mw"])
    return cap


def main():
    cap = capacity()
    missing = set(cap) - {r[1] for r in ROWS}
    assert not missing, missing
    out = os.path.join(ROOT, "data", "reference", "platform_check.csv")
    rows = []
    for r in sorted(ROWS, key=lambda r: (r[16], -sum(cap[r[1]]))) + OTHER:
        crp, hnp = cap.get(r[1], ("", ""))
        rows.append([r[1], round(crp) if crp != "" else "", round(hnp) if hnp != "" else "", *r[2:],
                     f"data/raw/platforms/{r[0]}/phase2/"])
    with open(out, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(HEADER)
        w.writerows(rows)
    print("wrote", os.path.relpath(out, ROOT), len(rows), "rows")

    # totals by outcome and company
    groups = [USABLE, DECIDE, SHORT, WALL, DEAD]
    tot = {g: [0.0, 0.0] for g in groups}
    names = {g: [] for g in groups}
    for r in ROWS:
        tot[r[16]][0] += cap[r[1]][0]
        tot[r[16]][1] += cap[r[1]][1]
        names[r[16]].append(r[1].split()[0] if not r[1].startswith("Inner") else "Inner Mongolia")
    all_crp = sum(v[0] for v in tot.values())
    all_hnp = sum(v[1] for v in tot.values())
    sys.stdout.reconfigure(encoding="utf-8")
    for g in groups:
        print(f"{g[2:]:58} CRP {tot[g][0]:7.0f} MW {tot[g][0] / all_crp:6.1%} | Huaneng {tot[g][1]:7.0f} MW "
              f"{tot[g][1] / all_hnp:6.1%} | {', '.join(names[g])}")

    chart(groups, tot, names, all_crp, all_hnp)


def chart(groups, tot, names, all_crp, all_hnp):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    surface, ink, ink2, grid = "#fcfcfb", "#0b0b0b", "#52514e", "#e4e3df"
    colors = {groups[0]: "#2a78d6", groups[1]: "#eb6834", groups[2]: "#1baf7a", groups[3]: "#eda100", groups[4]: "#b9b8b2"}
    labels = {groups[0]: "Usable now: hourly, with flow and oxygen, back to 2019",
              groups[1]: "Loads, hourly since 2023; needs your decision (encrypted responses)",
              groups[2]: "Loads, but no usable history (kept 1-3 months, or daily only)",
              groups[3]: "Stopped at a CAPTCHA, block page or signed-request wall",
              groups[4]: "No response from Singapore (connection timed out)"}
    fig, ax = plt.subplots(figsize=(11, 4.4), dpi=160)
    fig.patch.set_facecolor(surface)
    ax.set_facecolor(surface)
    companies = [("China Resources Power 华润电力", 0, all_crp), ("Huaneng Power International 华能国际", 1, all_hnp)]
    try:
        plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "DejaVu Sans"]
        plt.rcParams["font.family"] = "sans-serif"
    except Exception:
        pass
    for y, (name, i, total) in enumerate(companies):
        left = 0.0
        for g in groups:
            share = tot[g][i] / total * 100
            if share <= 0:
                continue
            ax.barh(y, share - 0.25, left=left, height=0.5, color=colors[g], edgecolor=surface, linewidth=0)
            if share >= 4:
                ax.text(left + share / 2, y, f"{share:.0f}%", ha="center", va="center", fontsize=10,
                        color=ink if g != groups[0] else "white", fontweight="bold")
            else:
                ax.text(left + share / 2, y + 0.29, f"{share:.1f}%", ha="center", va="top", fontsize=8.5, color=ink2)
            left += share
        ax.text(0, y - 0.36, f"{name}: {total:,.0f} MW of coal capacity", ha="left", va="bottom", fontsize=10.5, color=ink)
    ax.set_xlim(0, 100)
    ax.set_ylim(1.55, -0.7)
    ax.set_yticks([])
    ax.set_xticks([0, 25, 50, 75, 100])
    ax.set_xticklabels(["0%", "25%", "50%", "75%", "100%"], color=ink2, fontsize=9)
    ax.tick_params(axis="x", length=0)
    for s in ax.spines.values():
        s.set_visible(False)
    ax.xaxis.grid(True, color=grid, linewidth=0.8)
    ax.set_axisbelow(True)
    handles = [plt.Rectangle((0, 0), 1, 1, color=colors[g]) for g in groups]
    texts = [f"{labels[g]}  ({', '.join(names[g])})" if len(names[g]) <= 6 else f"{labels[g]}  ({len(names[g])} provinces)"
             for g in groups]
    leg = fig.legend(handles, texts, loc="lower left", bbox_to_anchor=(0.045, 0.0), frameon=False, fontsize=9, ncol=1,
                     handlelength=1.2, handleheight=1.0, labelcolor=ink2)
    fig.suptitle("Share of each company's coal capacity by what its province's monitoring platform did from Singapore, 18 Nov 2026",
                 x=0.045, ha="left", fontsize=11.5, color=ink, fontweight="bold")
    fig.subplots_adjust(left=0.045, right=0.97, top=0.9, bottom=0.40)
    out = os.path.join(ROOT, "charts", "phase2_platform_check.png")
    fig.savefig(out, facecolor=surface)
    print("wrote", os.path.relpath(out, ROOT))


if __name__ == "__main__":
    main()
