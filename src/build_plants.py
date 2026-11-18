"""Phase 1: write plants.csv and data/reference/plants_excluded.csv.

Ownership and capacity come from each company's 2025 annual report.
Coordinates come from the WRI Global Power Plant Database v1.3 (2021), which took its
Chinese coal plants from Global Energy Monitor's tracker at that time. They are a stand-in
until the current Global Coal Plant Tracker file is available (see ASSUMPTIONS.md A12).
Blank cells mean "not found in a source I could open", never "zero".
"""
import csv, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CRP_AR = "https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0428/2026042801637.pdf"
HN_AR_H = "https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0417/2026041700840.pdf"
HN_AR_A = "http://static.cninfo.com.cn/finalpage/2026-03-25/1225029354.PDF"
WRI = os.path.join(ROOT, "data", "raw", "wri", "global_power_plant_database_v1.3.csv")
CRP, HN = "China Resources Power 华润电力", "Huaneng Power International 华能国际"

# company, plant_en, plant_cn, province, city, MW, equity %, subsidiary_cn, subsidiary_en, WRI name, units, changes, heat
C = [
 ("Changshu","常熟","Jiangsu 江苏","Suzhou (Changshu) 苏州常熟",1950,100,"華潤電力（常熟）有限公司","China Resources Power (Changshu) Co., Ltd.","Changshu-2 power station","","","unknown"),
 ("Huaxin","華鑫","Jiangsu 江苏","Xuzhou 徐州",660,72,"","","","","","unknown"),
 ("Nanjing Banqiao","南京板橋","Jiangsu 江苏","Nanjing 南京",660,79,"","","","","","unknown"),
 ("Nanjing Chemical Industry Park","南京化工園","Jiangsu 江苏","Nanjing 南京",670,90,"南京化學工業園熱電有限公司","Nanjing Chemical Industry Park Thermoelectricity Co., Ltd.","Nanjing Chemical Industrial Park Cogen power station","","","yes (company name: 熱電 = heat and power)"),
 ("Nanjing Thermal","南熱","Jiangsu 江苏","Nanjing 南京",1200,100,"江蘇南熱發電有限責任公司","Jiangsu Nanre Power Generation Co., Ltd.","","","","unknown"),
 ("Tongshan","銅山","Jiangsu 江苏","Xuzhou 徐州",2000,59.9,"銅山華潤電力有限公司","China Resources Power (Tongshan) Co., Ltd.","","","","unknown"),
 ("Dengfeng","登封","Henan 河南","Zhengzhou (Dengfeng) 郑州登封",1840,75,"華潤電力登封有限公司","China Resources Power Dengfeng Co., Ltd.","Dengfeng-2 power station","","","unknown"),
 ("Gucheng","古城","Henan 河南","Zhumadian 驻马店",600,100,"","","China Resources Gucheng power station","","","unknown"),
 ("Jiaozuo Longyuan","焦作龍源","Henan 河南","Jiaozuo 焦作",1320,100,"華潤電力（焦作）有限公司","China Resources Power (Jiaozuo) Co., Ltd.","Jiaozuo Boai power station","","","unknown"),
 ("Shouyangshan","首陽山","Henan 河南","Luoyang 洛阳",1200,85,"河南華潤電力首陽山有限公司","China Resources Power Henan Shouyangshan Co., Ltd.","Luoyang Shouyangshan-3 power station","","","unknown"),
 ("Guangzhou Thermal","廣州熱電","Guangdong 广东","Guangzhou 广州",600,100,"廣州華潤熱電有限公司","Guangzhou China Resources Thermal Co., Ltd.","Guangzhou Nansha power station","","","yes (company name: 熱電)"),
 ("Shenshan","深汕","Guangdong 广东","Shenzhen-Shanwei zone 深汕特别合作区",4000,100,"深圳市深汕特別合作區華潤電力有限公司","Shenzhen Shenshan Special Cooperation Zone China Resources Power Co., Ltd.","Shanwei Haifeng power station","4 (4 x 1,000 MW)","Phase II, 2 x 1,000 MW, started in 2025","unknown"),
 ("Yunfu","雲浮","Guangdong 广东","Yunfu 云浮",1320,80,"","","","2 (2 x 660 MW)","1 x 660 MW started in 2023 (month not stated); 1 x 660 MW started in 2025","unknown"),
 ("Hubei (Puqi)","湖北","Hubei 湖北","Xianning (Chibi) 咸宁赤壁",4000,100,"華潤電力湖北有限公司","China Resources Power Hubei Co., Ltd.","Puqi Xianning power station","","Phase III, 2 x 1,000 MW, started in 2025","unknown"),
 ("Xiantao","仙桃","Hubei 湖北","Xiantao 仙桃",1320,100,"","","","","","unknown"),
 ("Yichang","宜昌","Hubei 湖北","Yichang 宜昌",700,100,"","","Yichang Xiaoting power station","","","unknown"),
 ("Bohai Xinqu","渤海新區","Hebei 河北","Cangzhou 沧州",700,100,"華潤電力（渤海新區）有限公司","China Resources Power (Bohaixinqu) Co., Ltd.","Cangzhou Bohai power station","","","unknown"),
 ("Cangzhou","滄州","Hebei 河北","Cangzhou 沧州",660,95,"","China Resources Cangzhou Co-Generation Company Limited (English name only in report)","Cangzhou power station","","","yes (company name: Co-Generation)"),
 ("Caofeidian","曹妃甸","Hebei 河北","Tangshan 唐山",2600,51,"華潤電力（唐山曹妃甸）有限公司","China Resources Power (Tangshan Caofeidian) Co., Ltd.","China Resources Caofeidian power station","","","unknown"),
 ("Tangshan Fengrun","唐山豐潤","Hebei 河北","Tangshan 唐山",700,60,"","","","","","unknown"),
 ("Yundong","運東","Hebei 河北","Cangzhou 沧州",700,90,"","","","","","unknown"),
 ("Heze","菏澤","Shandong 山东","Heze 菏泽",1200,90,"華潤電力（荷澤）有限公司","China Resources Power (Heze) Co., Ltd.","Heze Huarun power station","","","unknown"),
 ("Dengkou","磴口","Inner Mongolia 内蒙古","Bayannur 巴彦淖尔",600,75,"","","China Resources Dengkou power station","","","unknown"),
 ("Xilingol","錫林郭勒","Inner Mongolia 内蒙古","Xilingol 锡林郭勒",1320,70,"","","","","","unknown"),
 ("Panjin","盤錦","Liaoning 辽宁","Panjin 盘锦",700,100,"華潤電力（盤錦）有限公司","China Resources Power (Panjin) Co., Ltd.","Panjin Xinli power station","","","unknown"),
 ("Shenyang","沈陽","Liaoning 辽宁","Shenyang 沈阳",700,100,"","","","2 (2 x 350 MW)","2 x 350 MW started in 2024","unknown"),
 ("Hezhou","賀州","Guangxi 广西","Hezhou 贺州",2000,100,"","","Hezhou power station","2 (2 x 1,000 MW)","No unit change; stake raised from 66% to 100% in 2024","unknown"),
 ("Longgang (Wenzhou Phase II)","龍港","Zhejiang 浙江","Wenzhou 温州",2000,80,"","","","2 (2 x 1,000 MW)","2 x 1,000 MW started in 2025","unknown"),
 ("Wenzhou (Cangnan)","溫州","Zhejiang 浙江","Wenzhou 温州",2030,55,"華潤電力（溫州）有限公司","China Resources Power (Wenzhou) Co., Ltd.","Huarun Cangnan power station","","","unknown"),
 ("Hunan (Liyujiang B)","湖南","Hunan 湖南","Chenzhou 郴州",1300,100,"華潤電力湖南有限公司","China Resources Power Hunan Co., Ltd.","Liyujiang-2B power station","","","unknown"),
 ("Lianyuan","漣源","Hunan 湖南","Loudi 娄底",600,100,"","","Hunan Lianyuan power station","","","unknown"),
 ("Liyujiang","鯉魚江","Hunan 湖南","Chenzhou 郴州",600,60,"","","Liyujiang-2A power station","","","unknown"),
]

# Huaneng: only entities named in its own 2025 reports. plant_en, plant_cn, province, city, MW, MW source, equity %, subsidiary_cn, WRI name, units, changes, heat
F, W = "annual report note", "WRI 2021 (old; recheck)"
H = [
 ("Shangan","上安电厂","Hebei 河北","Shijiazhuang 石家庄",2560,F,100,"华能国际电力股份有限公司上安电厂 (branch 分公司)","Huaneng Shangan power station","6 (2x350, 2x330, 2x660)","None yet. Plan: Phase I (2x350) to close in 2027; Phase II (2x330) to emergency standby","unknown"),
 ("Luohuang","珞璜电厂","Chongqing 重庆","Chongqing (Jiangjin) 重庆江津",2640,F,60,"华能重庆珞璜发电有限责任公司 (\"珞璜电厂\")","Huaneng Luohuang power station","6 (4x360, 2x600)","None yet. Plan: Phase I (2x360) to retire in 2026, Phase II in 2028","unknown"),
 ("Yueyang","岳阳电厂","Hunan 湖南","Yueyang 岳阳",2525,F,55,"华能湖南岳阳发电有限责任公司","Huaneng Yueyang power station","6 (2x362.5, 2x300, 2x600)","Phase I Unit 2 (362.5 MW) retired 30 Dec 2025","unknown"),
 ("Shantou","汕头电厂","Guangdong 广东","Shantou 汕头",1200,F,100,"华能国际电力股份有限公司汕头电厂 (branch 分公司)","Huaneng Shantou power station","3 (2x300, 1x600)","","unknown"),
 ("Qufu Thermal","曲阜热电","Shandong 山东","Jining (Qufu) 济宁曲阜",450,F,80,"华能曲阜热电有限公司 (under 山东发电, 80% held)","Huaneng Qufu power station","2 (2x225)","Both units scheduled to close April 2026 (plan stated in report; closure not confirmed)","yes (name: 热电)"),
 ("Qinbei","沁北","Henan 河南","Jiyuan 济源",4400,W,60,"华能沁北发电有限责任公司","Huaneng Qinbei power station","","","unknown"),
 ("Laiwu","莱芜","Shandong 山东","Jinan (Laiwu) 济南莱芜",2660,W,14.87,"华能莱芜发电有限公司 (14.87% equity, 92.90% of votes)","Huaneng Laiwu power station","","","unknown"),
 ("Dezhou","德州","Shandong 山东","Dezhou 德州",2650,W,61,"华能（德州）发电有限公司","Huaneng Dezhou power station","","","unknown"),
 ("Pingliang","平凉","Gansu 甘肃","Pingliang 平凉",2520,W,65,"华能平凉发电有限责任公司","Huaneng Pingliang power station","","","unknown"),
 ("Wuhan (Yangluo)","武汉(阳逻)","Hubei 湖北","Wuhan 武汉",2400,W,75,"华能武汉发电有限责任公司 (\"武汉发电\")","Huaneng Yangluo power station","","","unknown"),
 ("Nanjing Jinling","南京金陵","Jiangsu 江苏","Nanjing 南京",2060,W,60,"华能南京金陵发电有限公司","Huaneng Jinling power station","","","unknown"),
 ("Weihai","威海","Shandong 山东","Weihai 威海",1960,W,60,"华能威海发电有限责任公司","Weihai power station","","","unknown"),
 ("Anyuan","安源","Jiangxi 江西","Pingxiang 萍乡",1320,W,20.01,"华能安源发电有限责任公司 (20.01% equity, 100% of votes)","Huaneng Anyuan power station","","","unknown"),
 ("Yangliuqing Thermal","杨柳青热电","Tianjin 天津","Tianjin 天津",1300,W,55,"天津华能杨柳青热电有限责任公司","Huaneng Yangliuqing power station","","","yes (name: 热电)"),
 ("Linyi","临沂","Shandong 山东","Linyi 临沂",1260,W,60,"华能临沂发电有限公司 (\"临沂发电\")","Linyi power station","","","unknown"),
 ("Chaohu","巢湖","Anhui 安徽","Hefei (Chaohu) 合肥巢湖",1200,W,60,"华能巢湖发电有限责任公司","Huaneng Chaohu power station","","","unknown"),
 ("Hegang","鹤岗","Heilongjiang 黑龙江","Hegang 鹤岗",1200,W,64,"华能鹤岗发电有限公司","Huaneng Hegang power station","","","unknown"),
 ("Daqing Thermal","大庆热电","Heilongjiang 黑龙江","Daqing 大庆",700,W,20.01,"华能大庆热电有限公司 (20.01% equity, 100% of votes)","Huaneng Daqing power station","","","yes (name: 热电)"),
 ("Ruijin","瑞金","Jiangxi 江西","Ganzhou (Ruijin) 赣州瑞金",700,W,50,"华能秦煤瑞金发电有限责任公司 (50% equity, 100% of votes)","Huaneng Ruijin power station","","","unknown"),
 ("Yushe","榆社","Shanxi 山西","Jinzhong (Yushe) 晋中榆社",600,W,100,"华能榆社发电有限责任公司","Huaneng Yushe power station","","","unknown"),
 ("Yingcheng Thermal","应城热电","Hubei 湖北","Xiaogan (Yingcheng) 孝感应城",400,W,25.03,"华能应城热电有限责任公司 (25.03% equity, 100% of votes)","Huaneng Yingcheng power station","","","yes (name: 热电)"),
 ("Yantai Bajiao Thermal","烟台八角热电","Shandong 山东","Yantai 烟台","","",16.01,"华能烟台八角热电有限公司 (16.01% equity, 100% of votes)","","","","yes (name: 热电)"),
 ("Anyang Thermal","安阳热电","Henan 河南","Anyang (Tangyin) 安阳汤阴","","",51,"华能安阳热电有限责任公司","","","","yes (name: 热电)"),
 ("Qingdao Thermal","青岛热电","Shandong 山东","Qingdao 青岛","","",100,"华能青岛热电有限公司","","","","yes (name: 热电)"),
 ("Dalian Thermal","大连热电","Liaoning 辽宁","Dalian 大连","","",100,"华能（大连）热电有限责任公司","","","","yes (name: 热电)"),
 ("Shidongkou (company)","石洞口发电","Shanghai 上海","Shanghai 上海","","",50,"华能上海石洞口发电有限责任公司 (50% equity, 100% of votes)","","","","unknown"),
 ("Taicang","太仓","Jiangsu 江苏","Suzhou (Taicang) 苏州太仓","","",75,"华能太仓发电有限责任公司","","","","unknown"),
 ("Shantou Haimen","汕头海门","Guangdong 广东","Shantou 汕头","","",80,"华能汕头海门发电有限责任公司","","","","unknown"),
]
NOTE_H = {"Shidongkou (company)": "WRI lists one 3,820 MW Shidongkou site covering this company and a separate Huaneng branch plant; split not known.",
          "Taicang": "WRI lists one 1,900 MW Taicang site; this company may own only part of it.",
          "Shantou Haimen": "WRI lists one 4,144 MW Haimen site; this company may own only part of it."}

EXCL = [
 (CRP,"Guoneng Taicang 國能太倉","Jiangsu",1200,40,"Associate (not consolidated)"),
 (CRP,"Xuzhou 徐州","Jiangsu",1280,42.65,"Associate (not consolidated)"),
 (CRP,"Yangzhou No. 2 揚州第二","Jiangsu",1260,45,"Associate (not consolidated)"),
 (CRP,"Zhenjiang 鎮江","Jiangsu",1540,42.5,"Associate (not consolidated)"),
 (CRP,"Jingneng Xilingol 京能錫林郭勒","Inner Mongolia",1320,30,"Associate (not consolidated)"),
 (CRP,"Guizhou (Funeng Guizhou / Liuzhi) 貴州","Guizhou",1320,49,"Associate (not consolidated)"),
 (CRP,"Fuyang 阜陽","Anhui",2600,40,"Associate (not consolidated)"),
 (CRP,"Changle 常樂","Gansu",2000,34,"Associate (not consolidated)"),
 (CRP,"Chongqing Energy Hami 重能哈密","Xinjiang",2000,38.25,"Held through associate Chongqing Energy (not consolidated)"),
 (CRP,"Chongqing Energy 重慶能源 (7 coal plants plus hydro, wind, PV; one line in report)","Chongqing",3772.3,38.25,"Associate (not consolidated); coal share of the 3,772 MW not stated"),
 (CRP,"Jinzhou 錦州","Liaoning",1320,50,"Joint venture (not consolidated)"),
 (CRP,"Ningwu 寧武","Shanxi",700,50,"Joint venture (not consolidated)"),
 (CRP,"Changzhou Gas 常州燃氣","Jiangsu",103,100,"Gas-fired, not coal (counted in the company's 'thermal' total)"),
 (CRP,"Taizhou Gas 泰州燃氣","Jiangsu",80.8,100,"Gas-fired, not coal"),
 (CRP,"Zhengzhou Airport Economy Zone Gas 鄭州航空港氣電","Henan",82.2,60,"Gas-fired, not coal"),
 (CRP,"Zhuhai Gas 珠海氣電","Guangdong",102,100,"Gas-fired, not coal"),
 (HN,"Beijing Thermal 北京热电","Beijing","",41,"Consolidated, but Huaneng reported no coal-fired electricity sold in Beijing in Q1 2026; treated as gas"),
 (HN,"Suzhou Thermal 苏州热电","Jiangsu","",53,"Consolidated; fuel and capacity not confirmed from a source I could open"),
 (HN,"Feicheng 华能（肥城）发电","Shandong","",80,"Consolidated; fuel not confirmed (new company, may not be coal)"),
 (HN,"Chun'an 华能（淳安）发电","Zhejiang","",75,"Consolidated; fuel not confirmed (probably not coal)"),
 (HN,"Yuwang Phase II 华能雨汪二期（云南）能源","Yunnan","",51,"Consolidated; under construction, not operating"),
 (HN,"Zhangzhou Thermal 华能（漳州）热电","Fujian","",100,"Consolidated; newly set up, operating status not confirmed"),
 (HN,"Plants held inside provincial holding companies (Shandong 山东发电, Jilin 吉林发电, Hainan 海南发电, Jiangsu, Zhejiang, Fujian and Guangdong energy development companies) and branch plants of the listed company","several","","","Consolidated but not itemised in any report I could open; needs the Global Coal Plant Tracker file"),
]


def main():
    wri = {r["name"]: r for r in csv.DictReader(open(WRI, encoding="utf-8")) if r["country"] == "CHN"}
    cols = ["company", "operating_subsidiary_cn", "operating_subsidiary_en", "plant_name_cn", "plant_name_en", "province",
            "city", "latitude", "longitude", "coordinates_source", "coal_capacity_mw", "capacity_source",
            "company_equity_pct", "number_of_units", "unit_changes_last_36_months", "supplies_heat",
            "ownership_source_url", "open_items"]
    out = []
    for en, cn, prov, city, mw, pct, scn, sen, w, units, chg, heat in C:
        g = wri.get(w)
        miss = [k for k, v in (("subsidiary legal name", scn or sen), ("coordinates", g), ("unit count", units)) if not v]
        if heat == "unknown": miss.append("heat supply")
        out.append([CRP, scn, sen, cn, en, prov, city, g["latitude"] if g else "", g["longitude"] if g else "",
                    f"WRI 2021: {w}" if g else "", mw, "2025 annual report plant table", pct, units, chg, heat, CRP_AR,
                    "; ".join(miss)])
    for en, cn, prov, city, mw, src, pct, scn, w, units, chg, heat in H:
        g = wri.get(w)
        miss = [k for k, v in (("capacity", mw), ("coordinates", g), ("unit count", units)) if not v]
        if src == W: miss.append("capacity is from 2021 data")
        if heat == "unknown": miss.append("heat supply")
        if en in NOTE_H: miss.append(NOTE_H[en])
        out.append([HN, scn, "", cn, en, prov, city, g["latitude"] if g else "", g["longitude"] if g else "",
                    f"WRI 2021: {w}" if g else "", mw, src, pct, units, chg, heat,
                    HN_AR_H if src == F else HN_AR_A, "; ".join(miss)])
    with open(os.path.join(ROOT, "plants.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w_ = csv.writer(f); w_.writerow(cols); w_.writerows(out)
    with open(os.path.join(ROOT, "data", "reference", "plants_excluded.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w_ = csv.writer(f); w_.writerow(["company", "plant", "province", "capacity_mw", "company_equity_pct", "reason_excluded"])
        w_.writerows(EXCL)
    for co in (CRP, HN):
        rs = [r for r in out if r[0] == co]
        mw = sum(float(r[10]) for r in rs if r[10] != "")
        print(co, "| rows", len(rs), "| MW with a capacity", round(mw), "| rows with coordinates", sum(1 for r in rs if r[7]),
              "| rows with subsidiary", sum(1 for r in rs if r[1] or r[2]), "| rows with unit count", sum(1 for r in rs if r[13]))
    print("excluded rows", len(EXCL))


if __name__ == "__main__":
    main()
