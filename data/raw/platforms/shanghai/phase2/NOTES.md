# Shanghai 上海 - Phase 2 source check notes (tag: shanghai)

Date of test: 2026-11-18, from the project machine in Singapore. All requests via src/probe.py.

## Target plants (plants.csv, province "Shanghai 上海")
- Huaneng Power International 华能国际: 华能国际电力股份有限公司上海石洞口第二电厂 (Huaneng Shanghai Shidongkou Second Power Plant), 2,520 MW, 4 units (2x660, 2x600)
- Huaneng Power International 华能国际: 华能国际电力股份有限公司上海石洞口第一电厂 (Huaneng Shanghai Shidongkou No.1 Power Plant), 1,950 MW, 4 units (2x650, 2x325; two 325 MW units retired 2023, one 650 MW unit started 2023)
- No China Resources Power 华润电力 plants in Shanghai in plants.csv.

## Leads from web search (not results)
- 2017 notice 沪环保办〔2017〕338号 names "上海企事业单位环境信息公开平台" (Shanghai enterprise & institution environmental information disclosure platform) at http://xxgk.eic.sh.cn
- Agency website: https://sthj.sh.gov.cn (上海市生态环境局, Shanghai Municipal Bureau of Ecology and Environment)

## Requests log (in order)
- seq 1-2: GET http://xxgk.eic.sh.cn/ -> DNS failure both times ("Could not resolve host"), headers files 001_bc1d2a1a.headers.txt, 002_bc1d2a1a.headers.txt. The 2017 address no longer resolves from this connection.
- seq 3: GET https://sthj.sh.gov.cn/ -> HTTP 200, 65,933 bytes, saved 003_1b1b9348.html. Agency home page loads. It links to
  "污染环境监管信息公开" (pollution/environment regulatory information disclosure) at https://e2.sthj.sh.gov.cn:8081/jsp/view/hjxxgk/index.jsp  <- candidate platform
  and to "环境监测管理" (environmental monitoring management) section /hbzhywpt5151/hbzhywpt5070/index.html
- seq 4: GET https://e2.sthj.sh.gov.cn:8081/jsp/view/hjxxgk/index.jsp -> HTTP 200, 3,476 bytes, saved 004_f1efa826.html. Title "上海企事业单位环保服务平台" (Shanghai enterprise & institution environmental service platform). A portal page with 5 tiles:
  环境"e小二" (enterprise service desk) https://e2.sthj.sh.gov.cn/fwpt/jsp/view/fwpt/index.jsp ;
  环境信息依法披露 (statutory environmental information disclosure) https://e2.sthj.sh.gov.cn/jsp/view/hjpl/index.jsp ;
  建设项目环评信息公开 (EIA disclosure) ; 生态环境监测技术服务机构 (monitoring service institutions, shemss.cn) ; 绿色金融 (green finance).
- seq 5: GET https://e2.sthj.sh.gov.cn/jsp/view/hjpl/index.jsp -> HTTP 200, 6,250 bytes, saved 005_13b26170.html. Title "企业环境信息依法披露系统（上海）" (System on Corporate Environmental Information Disclosed in accordance with the Law, Shanghai). Menu: 首页 home (home_page.jsp), 企业填报 enterprise filing (goes to zwdt.sh.gov.cn, sign-in for companies), 披露名单 disclosure list (company_list.jsp), 使用帮助 help.
  NOTE: the page HTML contains a slider-CAPTCHA widget ("请完成安全验证" = please complete the security check) but it is hidden (display:none) and its init call is commented out in the page's script; the page's own query() submits the form directly. Not treated as a wall unless a response actually demands it. The commented-out code mentions /qygkzxjc/jsp/view/sliderCaptcha/isVerify.do ("qygkzxjc" probably = enterprise disclosure online monitoring).
- seq 6: GET .../jsp/view/hjpl/home_page.jsp -> 200, saved 006_0dca51c2.html. Search box (company name or unified social credit code) + district list. Search posts to company_search_list.jsp.
- seq 7: POST .../jsp/view/hjpl/company_search_list.jsp  body "yzhurl=company_search_list.jsp&searchName=石洞口&district=" -> 200, 11,346 bytes, saved 007_3c6b6e8d.html. No sign-in, no CAPTCHA demanded. 3 pages of results (10 per page; paging by form field currentPage). Page 1 lists, per disclosure year:
    enterId 20260009 / 20250010 / 20240011 = 华能国际电力股份有限公司上海石洞口第二电厂 (Huaneng Shanghai Shidongkou Second Power Plant), credit code 91310000X07283576F
    enterId 20260010 / 20250011 / 20240012 = 华能国际电力股份有限公司上海石洞口第一电厂 (Huaneng Shanghai Shidongkou No.1 Power Plant), credit code 91310000660722180A
    enterId 20260011 / 20250012 = 华能上海石洞口发电有限责任公司 (Huaneng Shanghai Shidongkou Power Generation Co Ltd), credit code 913101136778617501  <- a THIRD legal entity at the same address as the Second Plant (盛石路350号); plants.csv has only two rows. Flag for the plant list (probably the 2x660 MW units).
- seq 8: POST .../jsp/view/hjpl/company_info.jsp body "enterId=20260009" -> 200, saved 008_387534b9.html. Company page = ANNUAL report only (年度报告 annual report, 临时披露 ad-hoc disclosure (0)). Tabs: cover, glossary, key environmental information summary, basic info, environmental management, pollutant generation/treatment/discharge (qywrw.jsp), carbon emissions (tpf.jsp), cleaner production audit, emergency, violations, ad-hoc reports, financing. For year 2026 the page's script says "2026年年报数据尚未发布" (2026 annual report data not yet published). NO hourly/online monitoring data here. This system is an annual-disclosure system, not a CEMS data source.
- WebSearch budget for the whole run ran out after 4 searches (shared limit), so later discovery relies on links found on the official pages themselves.
- seq 9: GET https://e2.sthj.sh.gov.cn/fwpt/jsp/view/fwpt/index.jsp -> 200, saved 009_956eabce.html. "环境e小二" service desk: green services / green finance / training. Shows a platform disclaimer pop-up with an "I agree" checkbox (平台声明). Not a data source; I did not accept anything and went no further there.
- seq 10: GET https://sthj.sh.gov.cn/hbzhywpt5151/hbzhywpt5070/index.html -> 200, saved 010_96392dba.html. Agency section "环境监测管理" (environmental monitoring management): only news/notices about monitoring service firms; no link to a monitoring-data disclosure platform.

## Continued (second agent session, same day; picks up after seq 12; budget 80, 12 used so far)
- seq 11: GET https://e2.sthj.sh.gov.cn/jsp/view/index.jsp -> 200, saved 011_bbc4df9f.html. Title "上海企事业单位环境信息公开平台" (Shanghai enterprise & institution environmental information disclosure platform) = the OLD platform that used to live at xxgk.eic.sh.cn, now on the agency's e2 host. Page script immediately redirects to /jsp/view/hjxxgk/index.jsp. Tiles: 环境信息依法披露 (statutory disclosure) -> hjxxgk/zdpwdw_index.jsp ; 建设项目环评 (EIA) ; 清洁生产 (cleaner production) ; 垃圾焚烧厂自动监测 (waste-incineration plant automatic monitoring, external national site ljgk.envsc.cn - incinerators only, not coal plants) ; 通知公告 (notices). A "请登录" (please sign in) link exists for company users (/xhyf/login.jsp) - not needed for the public pages.
- seq 12: GET https://e2.sthj.sh.gov.cn/jsp/view/hjxxgk/zdpwdw_index.jsp -> 200, 25,777 bytes, saved 012_da13c4f0.html. Tab "原环境信息公开平台历史数据查询" (historical data query of the former environmental information disclosure platform). Years offered: 2017-2022 only. 1,552 entities for 2022 (1,512 重点排污单位 key polluting units). Search form posts to the same URL with fields currentPage, qylx (type), nd (year), districts, zdpwTab, districtAll, searchName. Company pages open as /jsp/view/info.jsp?id=<id>. 8 per page, 194 pages.
- seq 13: POST zdpwdw_index.jsp body "currentPage=1&qylx=&nd=2022&districts=&zdpwTab=0&districtAll=&searchName=石洞口" -> 200, saved 013_4d7c3bb3.html. 5 hits: id 51 = 华能国际电力股份有限公司上海石洞口第二电厂 (Huaneng Shidongkou Second Plant); id 54 = 华能国际电力股份有限公司上海石洞口第一电厂 (Huaneng Shidongkou No.1 Plant); id 52 = 华能上海石洞口发电有限责任公司 (Huaneng Shanghai Shidongkou Power Generation Co Ltd); plus a sewage plant (72) and a gas works (201902050).
- seq 14: GET /jsp/view/info.jsp?id=51 -> 200, saved 014_d65099fc.html. Company detail page, 9 tabs: 基本信息 basic info, 排污信息 discharge info, 防治污染设施 pollution-control facilities, 行政许可 permits, 应急预案 emergency plan, 其他信息 other, 监测数据 MONITORING DATA, 手工监测 manual monitoring, 临时报告 ad-hoc reports. 污染源编码 (pollution source code) = X07283576002. Says plant is 2x600 MW (Second Plant Phase I). An image CAPTCHA exists ONLY to reveal the contact phone number (I did not touch it).
- seq 15: GET /jsp/view/javascript/tab.js -> saved 015_408b69bd.js. Tab 7 loads /jsp/view/jcsj/jcsj_tab.jsp?baseId=<id>.
- seq 16-17: jcsj_tab.jsp -> waterInfo.jsp (016, 017): frames for manual water / waste gas / noise data, and the automatic one: /qygkzxjc/jsp/view/jcsj/waterAutoInfo.jsp?baseId=51
- seq 18: GET /qygkzxjc/jsp/view/jcsj/waterAutoInfo.jsp?baseId=51 -> 200, saved 018_e4d7e144.html. "在线监测记录（在线监测数据实时发布，未经审核。）" = online monitoring records (published in real time, not audited). Type selector 废水 waste water / 废气 waste gas. Data call: POST /qygkzxjc/jsp/view/waterAuto/list.do (pscode, pageSize, beginTime, currentPage). An image-CAPTCHA dialog exists in the HTML but the code that would open it (if data.ERR==1) and the token parameter are commented out.
- seq 19: GET /qygkzxjc/jsp/view/jcsj/wasteAutoInfo.jsp?baseId=51 -> 200, saved 019_68fda536.html. Waste-gas version. Data call: POST /qygkzxjc/jsp/view/wasteAuto/list.do with pscode=X07283576002, pageSize=10, beginTime='2026-11-18 18:00:00' (server-filled, about 4 h before the request), currentPage=1. "更多>>" (more) link -> wasteAutoInfoMore.jsp?baseId=51
- seq 20: POST /qygkzxjc/jsp/view/wasteAuto/list.do body "order=asc&pscode=X07283576002&pageSize=10&beginTime=2026-11-18+18%3A00%3A00&currentPage=1" (+ X-Requested-With, Referer) -> 200 JSON, saved 020_cd7de3bc.json. NO sign-in, NO CAPTCHA. {"total":5,"rows":[...]}: rows for hour 2026-11-18 18:00 (TSTAMP 1794996000000 ms):
    outlet "320 石洞口二电厂1#脱硝进口B（新）" (Shidongkou No.2 plant unit 1 denitrification INLET B) NOx ZsAvg 306.9 mg/m3
    outlet "447 石洞口二电厂1#脱硫出口（新）" (unit 1 desulfurisation OUTLET = the stack side): 标态风量 (standard-state flow) Cou 1372996.128 (UNIT "m3/s" but VALUETYPE Cou/UNIT_COU m3 -> looks like m3 for the hour), NOx ZsAvg 29.272, NOx Avg 27.065, 烟尘 (dust/PM) Avg 0.651 mg/m3. FLAG 正常 (normal).
  Fields: OUTPUTNAME outlet name, TSTAMP time (epoch ms), FACTORNAME item, POLLUTANTVALUE value, UNIT, VALUETYPE (Avg = measured average 实测, ZsAvg = oxygen-corrected 折算, Cou = cumulative amount), POLLUTANTCODE (a21002 NOx, a34013 dust, a00000 flow), UNIT_COU, FLAG status, BZ remark, ID.
- seq 21: GET /qygkzxjc/jsp/view/jcsj/wasteAutoInfoMore.jsp?baseId=51 -> 200, saved 021_195f02d7.html. "More" page: outlet selector 排放口 with 4 outlets for the Second Plant:
    fd579e65-67e2-4de5-bf1b-a9240e232cd3 = 320 石洞口二电厂1#脱硝进口B（新） (unit 1 denitrification inlet B, new)
    F6DF6497-2AD4-4936-A74B-6F25B7050DAB = 447 石洞口二电厂1#脱硫出口（新） (unit 1 desulfurisation outlet, new)  <- cleaned gas, the one that matters
    3C45EF39-F769-4371-99FD-C99D5021736F = 471 石洞口二电厂1#脱硫进口（新） (unit 1 desulfurisation inlet)
    4BB88F61-A6F7-4B63-84DF-921F716B59E7 = 472 石洞口二电厂2#脱硫进口（新） (unit 2 desulfurisation inlet)
  (no unit 2 desulfurisation OUTLET in the list.) Date picker + hour selector: ONE HOUR PER QUERY. Query = POST wasteAuto/list.do with pscode, pageSize=100, beginTime="YYYY-MM-DD:HH:00:00", portid, currentPage=1. No end-time field.
- seq 22: list.do, portid 447 outlet, beginTime=2026-11-10:00:00:00 -> 200 JSON total 6, saved 022_2fae2695.json: 热态风量 (actual-state flow) Avg 544.321 m3/s; SO2 Avg 6.462 mg/m3; 一氧化氮 (NO) ZsAvg 12.969; 烟尘 (dust) ZsAvg 0.748; 烟道截面积 (duct cross-section) 33.170 m2 (flag 设定值 = set value); NOx ZsAvg 19.885.
- seq 23: same outlet, beginTime=2026-11-10:12:00:00 -> total 6, saved 023_c702f7d1.json: 标态风量 (standard-state flow) Cou 1200649.982; 热态风量 Avg 466.563 m3/s; 氧气含量 (oxygen) Avg 9.094 %; NO ZsAvg 14.571; 烟气流速 (gas velocity) Avg 14.066 m/s; 负荷率 (LOAD RATE) Avg 42.65 %.
- seq 24: same as 23 with pageSize=10 -> identical 6 rows (024_e538ade1.json). So the set of items for a given hour is stable, but DIFFERENT hours carry different, incomplete sets of items (5-6 rows per hour instead of a full record). Each response only ever contains rows for exactly the hour asked.
- seq 25/26/27: whole plant (no portid), beginTime 2025-11-10 12:00, 2024-11-10 12:00, 2023-11-20 12:00 -> all {"total":0,"rows":[]} (025_06eb8a39.json, 026_5f6086e7.json, 027_25370639.json). No data one, two, three years back.
- seq 28/29/30 (written up by third session): whole plant, 2026-11-10 12:00 -> total 9 (028_94fd9349.json); 2026-10-18 12:00 -> total 10 incl. 烟气温度 (flue gas temperature) 66.1 C, 负荷率 (load rate) 53.11 % (029_df994a59.json); 2026-08-18 12:00 -> total 0 (030_bcc91804.json). So history exists one month back but not three months back.

## Third agent session (2026-11-19, about 03:25 China time; budget 80, 30 used at start)
- WebSearch unavailable (shared search limit used up), so no further off-site discovery was possible; all leads come from the agency's own pages.
- seq 31: GET /qygkzxjc/jsp/view/jcsj/wasteAutoInfoMore.jsp?baseId=54 -> 200, saved 031_b3c23f3e.html (Huaneng Shidongkou No.1 plant)
- seq 32: GET /qygkzxjc/jsp/view/jcsj/wasteAutoInfoMore.jsp?baseId=52 -> 200, saved 032_c44018b2.html (Huaneng Shanghai Shidongkou Power Generation Co)
