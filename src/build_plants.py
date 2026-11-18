"""Phase 1: write plants.csv and data/reference/plants_excluded.csv.

China Resources Power: the 2025 annual report's plant table is the base (it gives capacity and
equity share); the Global Coal Plant Tracker (July 2026) adds units, coordinates, heat supply
and start/retire years, and is the cross-check on capacity.
Huaneng: the company publishes no plant table, so the tracker plus Global Energy Monitor's
ownership tracker (November 2026) is the base, and the 2025 annual report decides control
wherever the stake in a link of the ownership chain is 50% or less.
"""
import collections, csv, json, os, re
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEM = os.path.join(ROOT, "sources", "gem", "Global-Coal-Plant-Tracker-July-2026.xlsx")
REF = os.path.join(ROOT, "data", "reference")
CRP_AR = "https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0428/2026042801637.pdf"
HN_AR_H = "https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0417/2026041700840.pdf"
HN_AR_A = "https://www.sse.com.cn/disclosure/listedinfo/announcement/c/new/2026-03-25/600011_20260325_CS0B.pdf"
CRP, HN = "China Resources Power 华润电力", "Huaneng Power International 华能国际"
CRP_G, HN_G = "China Resources Power Holdings Co Ltd", "Huaneng Power International Inc"
SINCE = 2023          # tracker gives years only; the 36-month window starts Nov 2023
PROV = {"Anhui": "安徽", "Beijing": "北京", "Chongqing": "重庆", "Fujian": "福建", "Gansu": "甘肃", "Guangdong": "广东",
        "Guangxi": "广西", "Guizhou": "贵州", "Hainan": "海南", "Hebei": "河北", "Heilongjiang": "黑龙江", "Henan": "河南",
        "Hubei": "湖北", "Hunan": "湖南", "Inner Mongolia": "内蒙古", "Jiangsu": "江苏", "Jiangxi": "江西", "Jilin": "吉林",
        "Liaoning": "辽宁", "Shandong": "山东", "Shanghai": "上海", "Shanxi": "山西", "Tianjin": "天津", "Yunnan": "云南",
        "Zhejiang": "浙江", "Xinjiang": "新疆"}

# China Resources Power consolidated coal plants: annual report name (EN, CN), MW, equity %, tracker plant, unit filter
ALL = lambda u: True
CRP_ROWS = [
 ("Changshu", "常熟", 1950, 100, "Changshu-2 power station", ALL),
 ("Huaxin", "華鑫", 660, 72, "Xuzhou Huaxin power station", ALL),
 ("Nanjing Banqiao", "南京板橋", 660, 79, "Nanjing Huarun Thermal power station", ALL),
 ("Nanjing Chemical Industry Park", "南京化工園", 670, 90, "Nanjing Chemical Industrial Park cogen power station", ALL),
 ("Nanjing Thermal", "南熱", 1200, 100, "Jiangsu Nanre Thermal power station", ALL),
 ("Tongshan", "銅山", 2000, 59.9, "Xuzhou Pengcheng power station", lambda u: "Tongshan" in u["Owner"]),
 ("Dengfeng", "登封", 1840, 75, "Dengfeng-2 power station", ALL),
 ("Gucheng", "古城", 600, 100, "Henan Gucheng power station", ALL),
 ("Jiaozuo Longyuan", "焦作龍源", 1320, 100, "Jiaozuo Bo'ai power station", ALL),
 ("Shouyangshan", "首陽山", 1200, 85, "Luoyang Shouyangshan-3 power station", ALL),
 ("Guangzhou Thermal", "廣州熱電", 600, 100, "Guangzhou Nansha power station", ALL),
 ("Shenshan", "深汕", 4000, 100, "Shanwei Haifeng CCS power station", ALL),
 ("Yunfu", "雲浮", 1320, 80, "Guangdong Xijiang power station", ALL),
 ("Hubei (Puqi)", "湖北", 4000, 100, "Puqi Xianning power station", ALL),
 ("Xiantao", "仙桃", 1320, 100, "Xiantao power station", ALL),
 ("Yichang", "宜昌", 700, 100, "Yichang Xiaoting power station", ALL),
 ("Bohai Xinqu", "渤海新區", 700, 100, "Cangzhou Bohai power station", ALL),
 ("Cangzhou", "滄州", 660, 95, "Cangzhou power station", ALL),
 ("Caofeidian", "曹妃甸", 2600, 51, "China Resources Caofeidian power station", ALL),
 ("Tangshan Fengrun", "唐山豐潤", 700, 60, "Tangshan West power station", ALL),
 ("Yundong", "運東", 700, 90, "Cangzhou Yundong Cogen power station", ALL),
 ("Heze", "菏澤", 1200, 90, "Heze Huarun power station", ALL),
 ("Dengkou", "磴口", 600, 75, "China Resources Dengkou power station", ALL),
 ("Xilingol", "錫林郭勒", 1320, 70, "CR Wujianfang power station", ALL),
 ("Panjin", "盤錦", 700, 100, "Panjin Xinli power station", ALL),
 ("Shenyang", "沈陽", 700, 100, "Shenhai New power station", ALL),
 ("Hezhou", "賀州", 2000, 100, "Hezhou power station", ALL),
 ("Longgang (Wenzhou Phase II)", "龍港", 2000, 80, "China Resources Wenzhou power station", lambda u: (u["Start year"] or 0) >= 2020),
 ("Wenzhou (Phase I)", "溫州", 2030, 55, "China Resources Wenzhou power station", lambda u: (u["Start year"] or 9999) < 2020),
 ("Hunan (Liyujiang B)", "湖南", 1300, 100, "Liyujiang power station", lambda u: u["Capacity (MW)"] >= 500),
 ("Lianyuan", "漣源", 600, 100, "Hunan Lianyuan power station", ALL),
 ("Liyujiang (A)", "鯉魚江", 600, 60, "Liyujiang power station", lambda u: u["Capacity (MW)"] < 500),
]
CRP_GAS = [("Changzhou Gas 常州燃氣", "Jiangsu", 103, 100), ("Taizhou Gas 泰州燃氣", "Jiangsu", 80.8, 100),
           ("Zhengzhou Airport Economy Zone Gas 鄭州航空港氣電", "Henan", 82.2, 60), ("Zhuhai Gas 珠海氣電", "Guangdong", 102, 100)]

# Huaneng: owner companies where one ownership link is 50% or less. Decision from the 2025 A-share annual report.
HN_CONTROLLED = {  # listed there as subsidiaries with majority of votes
 "Huaneng Ruijin Power Generation Co Ltd": "50% equity, 100% of votes (subsidiary table)",
 "Huaneng Wanhua Yantai Bajiao Thermal Power Co Ltd": "16.01% equity, 100% of votes (subsidiary table)",
 "Huaneng (Fujian Zhangzhou) Energy Co Ltd": "50% equity, 100% of votes (subsidiary table)"}
HN_AR_NOTES = {  # from the 2025 H-share annual report (impairment notes); not yet in the tracker
 "Huaneng Yueyang power station": "Annual report: Phase I Unit 2 (362.5 MW) retired 30 Dec 2025, still shown as operating in tracker",
 "Luohuang power station": "Annual report: Phase I (2x360 MW) to retire in 2026, Phase II in 2028 (plan)",
 "Shang'an power station": "Annual report: Phase I (2x350 MW) to close in 2027; Phase II (2x330 MW) to emergency standby (plan)"}
HN_NOT = {
 "Jiangsu Nantong Power Generation Co Ltd": "Joint venture (合营企业) per annual report",
 "Jining Huayuan Thermal Power Co Ltd": "Joint venture (合营企业) per annual report",
 "Hebei Hanfeng POWER Generation Co Ltd": "Associate (联营公司), 40%, per annual report",
 "Huaneng Qufu Thermal Power Co Ltd": "One ownership link is 50%; control not confirmed (annual report treats it as a group plant and tested it for impairment)",
 "Huaneng Jiaxiang Power Generation Co Ltd": "One ownership link is 50%; control not confirmed in the annual report",
 "Huaneng Tianjin Igcc Co Ltd": "Minority stake (11.82%)"}


def load_units():
    it = openpyxl.load_workbook(GEM, read_only=True)["Units"].iter_rows(values_only=True)
    hdr = [str(h) for h in next(it)]
    return [d for d in (dict(zip(hdr, r)) for r in it) if d["Country/Area"] == "China"]


def describe(units):
    """Fields shared by both companies, from tracker unit rows (all statuses) of one plant."""
    op = [u for u in units if u["Status"] == "operating"]
    base = op or units
    c = collections.Counter(int(u["Capacity (MW)"]) if float(u["Capacity (MW)"]).is_integer() else u["Capacity (MW)"] for u in op)
    chg = [f'{u["Unit name"]} ({u["Capacity (MW)"]:g} MW) started {int(u["Start year"])}' for u in op if (u["Start year"] or 0) >= SINCE]
    chg += [f'{u["Unit name"]} ({u["Capacity (MW)"]:g} MW) retired {int(u["Retired year"])}' for u in units
            if u["Status"] == "retired" and (u["Retired year"] or 0) >= SINCE]
    chg += [f'{u["Unit name"]} ({u["Capacity (MW)"]:g} MW) mothballed' for u in units if u["Status"] == "mothballed"]
    chp = sum(1 for u in op if u["CHP"] == "yes")
    b = base[0]
    return dict(local=(b["Plant name (local)"] or "").split(",")[0].strip(), prov=b["Subnational unit (province, state)"],
                city=b["Major area (prefecture, district)"] or "", lat=round(float(b["Latitude"]), 4), lon=round(float(b["Longitude"]), 4),
                acc=b["Location accuracy"], mw=sum(u["Capacity (MW)"] for u in op), n=len(op),
                mix=", ".join(f"{n}x{k}" for k, n in sorted(c.items(), key=lambda x: -float(x[0]))),
                chg="; ".join(chg), heat="yes" if chp == len(op) and op else f"partly ({chp} of {len(op)} units)" if chp else "no (not marked in tracker)",
                wiki=b["Wiki URL"], ids=" ".join(u["GEM unit/phase ID"] for u in op))


def main():
    U = load_units()
    by_plant = collections.defaultdict(list)
    for u in U:
        by_plant[u["Plant name"]].append(u)
    uid = {u["GEM unit/phase ID"]: u for u in U}
    own = list(csv.DictReader(open(os.path.join(REF, "gem", "ownership_coal_units_two_companies.csv"), encoding="utf-8-sig")))
    oe = json.load(open(os.path.join(REF, "gem", "owner_entities.json")))
    ent, uid2eid = oe["ent"], oe["uid2eid"]
    ek = [c for c in own[0] if c.startswith("Immediate Project Owner GEM")][0]
    linked = {o["GEM unit ID"] for o in own if o["Parent"].strip() == CRP_G}
    cols = ["company", "operating_subsidiary_cn", "operating_subsidiary_en", "plant_name_cn", "plant_name_en", "province", "city",
            "latitude", "longitude", "location_accuracy", "coal_capacity_mw", "capacity_source", "company_equity_pct",
            "number_of_units", "unit_sizes_mw", "unit_changes_since_2023", "supplies_heat", "ownership_source_url",
            "tracker_page", "tracker_unit_ids", "cross_check"]
    out, excl = [], []

    # ---- China Resources Power
    for en, cn, mw, pct, plant, flt in CRP_ROWS:
        units = [u for u in by_plant[plant] if flt(u)]
        d = describe(units)
        o = [u for u in units if u["Status"] == "operating"][0]
        oname = re.sub(r"\s*\[.*", "", o["Owner"])
        e = ent.get(uid2eid.get(o["GEM unit/phase ID"]), {})
        notes = []
        if abs(d["mw"] - mw) > 0.05 * mw: notes.append(f"capacity differs: annual report {mw:g} MW, tracker {d['mw']:g} MW")
        else: notes.append(f"capacity agrees with tracker ({d['mw']:g} MW)")
        gs = [float(x["Share"]) for x in own if x["GEM unit ID"] == o["GEM unit/phase ID"] and x["Parent"].strip() == CRP_G]
        if not gs: notes.append("ownership tracker does not link this plant to the listed company; ownership rests on the annual report")
        elif abs(sum(gs) - pct) > 1: notes.append(f"stake differs: annual report {pct:g}%, ownership tracker {sum(gs):g}%")
        out.append([CRP, e.get("local") or "", oname, f"{cn} ({d['local']})", f"{en} / tracker: {plant}", f"{d['prov']} {PROV[d['prov']]}",
                    d["city"], d["lat"], d["lon"], d["acc"], mw, "2025 annual report plant table", pct, d["n"], d["mix"], d["chg"],
                    d["heat"], CRP_AR, d["wiki"], d["ids"], "; ".join(notes)])
    used = {i for r in out for i in r[19].split()}
    g = collections.defaultdict(list)
    for o in own:
        u = uid.get(o["GEM unit ID"])
        if u and o["Parent"].strip() == CRP_G and u["Status"] == "operating" and o["GEM unit ID"] not in used:
            g[(u["Plant name"], o["Immediate Project Owner"], o["Share"])].append(u)
    for (plant, owner, share), us in sorted(g.items()):
        excl.append([CRP, f"{plant} ({(us[0]['Plant name (local)'] or '').split(',')[0]})", us[0]["Subnational unit (province, state)"],
                     sum(u["Capacity (MW)"] for u in us), share, f"Not consolidated: held through {owner}, an associate or joint venture (stake of 50% or less in the chain)"])
    for n, p, mw, pct in CRP_GAS:
        excl.append([CRP, n, p, mw, pct, "Gas-fired, not coal (counted in the company's 'thermal' total)"])

    # ---- Huaneng
    g = collections.defaultdict(list)
    for o in own:
        u = uid.get(o["GEM unit ID"])
        if not u or o["Parent"].strip() != HN_G: continue
        links = [float(x) for x in re.findall(r"\[([\d.]+)%\]", o["Ownership Path"])][:-1]
        ok = (min(links) > 50 if links else True) or o["Immediate Project Owner"] in HN_CONTROLLED
        g[(ok, u["Plant name"], o["Immediate Project Owner"], o[ek], o["Share"])].append(u)
    for (ok, plant, owner, eid, share), us in sorted(g.items(), key=lambda x: (x[0][1], x[0][2])):
        op = [u for u in us if u["Status"] == "operating"]
        if not op and not any(u["Status"] == "retired" and (u["Retired year"] or 0) >= SINCE for u in us): continue
        d = describe(us)
        if not ok:
            why = "Not consolidated: " + HN_NOT.get(owner, f"held through an associate (stake of 50% or less in the chain to {owner})")
            excl.append([HN, f"{plant} ({d['local']})", d["prov"], d["mw"], share, why + ("" if op else "; no operating unit left: " + d["chg"])])
            continue
        if not op:
            excl.append([HN, f"{plant} ({d['local']})", d["prov"], 0, share, "No operating coal unit left: " + d["chg"]]); continue
        note = "control confirmed in 2025 annual report: " + HN_CONTROLLED[owner] if owner in HN_CONTROLLED else "every ownership link above 50% (ownership tracker)"
        if plant in HN_AR_NOTES and not ("Yueyang" in plant and "362.5" not in d["mix"]): d["chg"] = "; ".join(x for x in (d["chg"], HN_AR_NOTES[plant]) if x)
        out.append([HN, ent.get(eid, {}).get("local") or "", owner, d["local"], plant, f"{d['prov']} {PROV[d['prov']]}", d["city"],
                    d["lat"], d["lon"], d["acc"], d["mw"], "Global Coal Plant Tracker July 2026", share, d["n"], d["mix"], d["chg"], d["heat"],
                    d["wiki"], d["wiki"], d["ids"], note])
    excl.append([HN, "Beijing Thermal 北京热电 and other gas plants", "several", "", "", "Gas-fired, not coal"])

    with open(os.path.join(ROOT, "plants.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f); w.writerow(cols); w.writerows(out)
    with open(os.path.join(REF, "plants_excluded.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f); w.writerow(["company", "plant", "province", "operating_coal_mw", "company_equity_pct", "reason_excluded"]); w.writerows(excl)
    for co in (CRP, HN):
        rs = [r for r in out if r[0] == co]
        print(co, "| plants", len(rs), "| MW", round(sum(float(r[10]) for r in rs)), "| units", sum(r[13] for r in rs),
              "| heat yes/partly", sum(1 for r in rs if not r[16].startswith("no")), "| with unit changes", sum(1 for r in rs if r[15]),
              "| missing subsidiary cn", sum(1 for r in rs if not r[1]), "| approx location", sum(1 for r in rs if r[9] != "exact"))
    print("excluded", len(excl))
    for r in out:
        if r[0] == CRP and not r[20].startswith("capacity agrees with tracker") or "differs" in r[20] or "does not link" in r[20]:
            print("  CHECK", r[4][:45], "|", r[20])


if __name__ == "__main__":
    main()
