# Phase 2 notes: Gansu 甘肃 (tag "gansu")

All requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18. Request budget 80.

## Target plant (from plants.csv)
- Huaneng Power International 华能国际: 华能平凉电厂 (Pingliang power station), operating subsidiary
  华能平凉发电有限责任公司 (Huaneng Pingliang Power Generation Co Ltd), city Pingliang 平凉, 2,520 MW coal, 6 units (2x600, 4x330).
- China Resources Power 华润电力: no Gansu rows in plants.csv.

## Important limitation of this run
- WebSearch was NOT available: the first search call returned "this turn's web search budget is used up (limit: 200 WebSearch
  calls per turn, shared by every agent)". So no search-engine discovery of platform addresses was possible. I did not work around it.
- The national notes (data/raw/platforms/national/phase2/NOTES.md, item 3) show that the national public page's router does NOT
  accept province code 620000 (Gansu), so Gansu is not published through wryjc.cnemc.cn's public page.

## Running log
1. `GET http://sthj.gansu.gov.cn/` (甘肃省生态环境厅 Gansu Department of Ecology and Environment home page; address confirmed by the
   "friendly links" on other provinces' saved pages, e.g. data/raw/platforms/yunnan/phase2/001_74a00b35.html)
   -> redirected to https://sthj.gansu.gov.cn/ -> HTTP 412 Precondition Failed, 6,437 bytes, remote IP 118.180.24.72,
   saved 001_ef04160e.html (+ 001_ef04160e.headers.txt). The body is only an obfuscated JavaScript challenge (`$_ts` ... sets a
   cookie and reloads) = anti-bot script challenge. STOP RULE APPLIED: host sthj.gansu.gov.cn declared stopped with probe.py --stop.
   No further requests to that host. Consequence: I could not read the agency's own link list to its monitoring platforms.

## Second session (same day, continuing; requests 1-4 above were made by an interrupted earlier session)
- Stops already declared by the earlier session (logs/stops/): sthj.gansu.gov.cn (412 script challenge, 001_ef04160e.html),
  www.gansu.gov.cn (412 script challenge, 003_bb5da51b.html), www.pingliang.gov.cn (403 Forbidden, 002_73340922.html).
  Request 4 (http://61.178.81.50:8003/, an unverified remembered address) timed out after 15 s; nothing saved.
- WebSearch again NOT available in this session (same "web search budget is used up" message). Not worked around.
- LEAD found in the repository itself: the ministry's own script saved by the national agent
  (data/raw/platforms/national/phase2/018_a4c88f29.js) lists, for province code 620000 Gansu 甘肃, the provincial
  self-monitoring site https://zwfw.sthj.gansu.gov.cn/zxjc/pollutionMonitor/publishmap.action
  (host zwfw.sthj.gansu.gov.cn is a different host from the stopped sthj.gansu.gov.cn). Testing it next.
5. `GET https://zwfw.sthj.gansu.gov.cn/zxjc/pollutionMonitor/publishmap.action` -> HTTP 200, 40.5 KB, 2.4 s, remote IP 125.74.7.100,
   saved 005_844b5e2b.html. Title 甘肃省重点排污单位监测数据管理与信息公开系统 (Gansu Province Key Polluter Monitoring Data Management and
   Information Disclosure System). Public map page with a company list 企业列表, search by 市/县 (city/county) and 企业名称 (company name),
   a 列表模式 (list mode) link to publish.action, and a 用户登录 (user sign-in, index.do) link for company users. No sign-in, CAPTCHA or
   challenge to see the page. Footer: 技术支持：北京中联普瑞科技有限公司 (technical support: Beijing Zhonglian Purui Technology Co Ltd) -
   the same "PollutionMonitor" software family as Inner Mongolia / Hainan / Tianjin / Xinjiang.
   The page embeds a per-visit value csrfToken in plain HTML which its own data calls append to the URL; a JSESSIONID cookie is set.
   Page's own company-list call: POST publishEnterpriseList.action?csrfToken=<token> with form fields QYMC (name), SHI (city), XIAN (county).
   Company detail: GET publishEnterpriseInfo.action?back=list&ID=<ID>.
6. `POST publishEnterpriseList.action?csrfToken=<token>` body QYMC=华能平凉&SHI=&XIAN= (+ X-Requested-With, Referer) -> HTTP 200, 333 bytes,
   saved 006_37819e7f.json: total 1; 华能平凉发电有限责任公司 (Huaneng Pingliang Power Generation Co Ltd), ID 247112131330120,
   area 平凉市崆峒区 (Pingliang city, Kongtong district), address 甘肃省平凉市工业园区 (Pingliang industrial park), QYLB 工业企业 (industrial company),
   coordinates 106°46'57.36"E 35°30'2.66"N. TARGET PLANT FOUND.
7. `GET publishEnterpriseInfo.action?back=list&ID=247112131330120` -> 200, saved 007_1a09aed8.html. Company page, no sign-in.
   企业名称 (company name) 华能平凉发电有限责任公司; 社会信用代码 (unified social credit code) 91620000224369878C;
   排污许可证编号 (discharge permit number) 91620000224369878C001P, issued 2017-06-19. Tabs: 企业信息 (company info),
   监测方案 (monitoring plan, &type=20), 自动监测数据 (AUTOMATIC monitoring data, &type=30), 手工监测数据 (manual monitoring data, &type=40),
   未开展监测情况 (monitoring not carried out, &type=50), 年度报告 (annual report, &type=60), 历史数据查询 (historical data query, &type=900).
8. `GET ...&type=30` -> 200, 18 KB, saved 008_51b6275c.html. The automatic-monitoring tab. Filters: 监测点类型 (point type: 废气 FQ waste gas /
   废水 FS waste water), 年份 (year: 2019 ... 2026 offered), 月份 (month 1-12; the page pre-selects 10 = October although today is 18 Nov),
   监测点名称 DWMC (monitoring point name), 监测项目名称 XMMC (item name), 是否超标 SFCB (exceeded? 0 no / 1 yes). NO day or hour picker:
   the query unit is one calendar month.
   Table columns: 监测点位 JCDMC (monitoring point), 监测时间 JCRQ (monitoring time), 监测项目 ZBMC (item), 监测结果 ZSND (result; for waste
   gas the page shows field ZSND = 折算浓度 oxygen-corrected concentration, for waste water SCND = 实测浓度 measured), 标准限值 XZXZ (limit),
   单位 XZDW (unit), 是否超标 SFCB (exceeded?), 超标倍数 CBBS (exceedance multiple), 超标原因/备注 WJCYY (reason / remark).
   Data call: var url = 'publishZXJGlist.action?ID=<company ID>'.
   CAPTCHA NOTE: the page code has a fallback: if the server answers {"result":false,"msg":...} the page opens a dialog with a 4-character
   image CAPTCHA (publishValidCode.action) and resends with validCode=. So the server CAN demand a CAPTCHA on this data call. If that
   answer ever comes back, the stop rule applies.
9. `GET res/publish/js/publishDetail.js?...` -> 200, saved 009_5c741b96.js. getData(): POST <url>&csrfToken=<token on the page>, form
   fields = toolbar fields + page=<n> + rows=30 (fixed in the script); answer {result, total, rows:[...]}; pages = ceil(total/30).
10. `GET res/tools/tool.1.0.1.js?...` -> 200, saved 010_bc376b97.js. getQueryParm('toolbar') sends every input/select of the toolbar by its id:
   DWMC, XMMC, lX, year, month, SFCB.
11. `POST publishZXJGlist.action?ID=247112131330120&csrfToken=<token of page 008>` body DWMC=&XMMC=&lX=FQ&year=2026&month=11&SFCB=&page=1&rows=30
   -> 200, 35 bytes, saved 011_7798f21f.json: {"result":true,"total":0,"rows":[]}. No CAPTCHA demanded. November 2026: ZERO rows
   (so the recent day 2026-11-10 is not available, at least not yet).
12. Same call with month=10 (October 2026, the page's default month) -> 200, 17 KB, saved 012_89f317ed.json: result true, total 9216 rows,
   30 rows on the page, newest first (2026-10-31 23:00, 22:00). HOURLY DATA CONFIRMED, no sign-in, no CAPTCHA.
   Six monitoring points 废气监测点1 ... 废气监测点6 (waste gas monitoring point 1-6; the plant has 6 units), three items each:
   氮氧化物 (NOx), 二氧化硫 (SO2), 烟尘 (particulate / dust). One row per point x hour x item, and every row also carries the flue-gas state:
   LIULIANG 流量 (flow; e.g. 950616.938, unit not stated in the row - by size it is m3/h), HANYANGLIANG 含氧量 (oxygen, e.g. 7.46 %),
   WENDU 温度 (temperature, e.g. 49.298 C), SHIDU 湿度 (moisture, e.g. 10.64 %), SCND 实测浓度 (raw measured concentration, e.g. 32.3),
   ZSND 折算浓度 (oxygen-corrected concentration, e.g. 35.8), XZXZ 标准限值 (limit: 200 for NOx and SO2, 30 for dust), XZDW 单位 (unit mg/Nm3),
   SFCB 是否超标 (exceeded? 否 = no), CBBS 超标倍数 (exceedance multiple), WJCYY 超标原因/备注 (reason / remark),
   SJFBRQ 数据发布日期 (publication time: 2026-11-04 15:44:26), TBSJ 填报时间 (filing time: 2026-11-04 15:32:05),
   SCFUHE 生产负荷 (production load: EMPTY), LIUSU 流速 (velocity: EMPTY), JCRQ 监测时间 (hour stamp), QYMC company, X_ID/JCDJCXMBH point-item id.
   18 rows per hour when all six points report; 9216 rows = 512 point-hours x 18... i.e. not every point reports every hour (to be checked).
   The October data were published on 4 November, i.e. data seem to be uploaded in a batch after month end (explains November = 0 rows).
13. Same call (October 2026) with rows=1000 instead of the page's fixed 30 -> 200, 568 KB, 5.4 s, saved 013_2489398a.json: 1000 rows returned,
   total 9216. THE SERVER HONOURS A LARGER PAGE SIZE (plain paging parameter of the public query; no wall involved).
   1000 rows = 56 hours (2026-10-29 16:00 .. 10-31 23:00), 18 rows in each full hour (6 points x 3 items). Flow per point ranged roughly
   0.6-1.7 million (m3/h by size); point 6 dropped to 51,378, and remark 机组停运 ("unit shut down") appears in WJCYY - the plant flags
   outages. NOx limit is 200 at some points and 100 at others; SO2 200; dust 30 (mg/Nm3). SCFUHE (load) and LIUSU (velocity) always empty.
   9216 rows / 18 = 512 hours = exactly 2026-10-10 16:00 .. 10-31 23:00 if continuous, i.e. October may not be complete (to check on last page).
14. `GET ...&type=900` (历史数据查询, historical data query tab) -> 200, saved 014_97ded946.html. A separate archive from an older system:
   data call publishOldDatalist.action?oldId=1226 ; types FQZX 废气在线 (waste gas online), FSZX 废水在线 (waste water online),
   FQSG 废气手工 (waste gas manual), FSSG 废水手工 (waste water manual), ZSSG 噪声 (noise); years offered 2015-2018 only; columns
   点位名称 JCDMC (point), 项目名称 JCXMMC (item), 监测时间 MONITORTIME (time), 浓度 ZSND (concentration), 单位 JCXMDW (unit),
   标准限值 BZXZ (limit), 是否超标 SFCB, 超标倍数 CBBS, 备注/原因 WJCYY. Not needed for 2023 onward (the main tab offers 2019-2026); not queried.
15. History test, November 2025: same call, year=2025&month=11&page=9&rows=1000 -> 200, 569 KB, 11.5 s, saved 015_519fc8f1.json:
   total 12096 rows for the month (= 672 hours x 18); this page holds 59 hours 2025-11-09 08:00 .. 2025-11-11 18:00, so 2025-11-10 IS covered
   with hourly rows for all six points. Published (SJFBRQ) 2025-11-21, i.e. about 10-12 days after the readings. One row shows a stopped unit:
   point 4 at 2025-11-11 16:00 flow 0, oxygen 20.853 %, temperature 28.9 C.
16. History test, November 2024: year=2024&month=11&page=9&rows=1000 -> 200, 570 KB, 7 s, saved 016_bf41741f.json: total 12798 rows;
   this page holds 56 hours 2024-11-10 04:00 .. 2024-11-12 11:00 for all six points. 2024-11-10 IS covered. Published 2024-11-12 and 2024-11-21.
17. History test, November 2023: year=2023&month=11&page=5&rows=1000 -> 200, 570 KB, 17.6 s, saved 017_a2641660.json: total 12456 rows;
   this page holds 56 hours 2023-11-19 10:00 .. 2023-11-21 17:00 for all six points. 2023-11-20 IS covered, with flow, oxygen, temperature,
   moisture, raw and corrected concentrations and limits. Published 2023-11-28 / 2023-12-05.
18. (logged by the third session from the saved file) History test, January 2023: year=2023&month=1&page=1&rows=30 -> 200, saved 018_6d9ae0fd.json:
   total 12312 rows; first rows are 2023-01-31 23:00 and 22:00, six points, with flow, oxygen, temperature, moisture, raw + corrected. Published 2023-02-21.
19. History test, January 2019 (earliest year the page offers): year=2019&month=1&page=1&rows=30 -> 200, saved 019_651d477f.json: total 12816 rows;
   hourly rows 2019-01-31 23:00 / 22:00 with flow 1127533.625, oxygen 5.77, temperature 44.5, moisture 10.66, raw 26.99, corrected 26.57, limit 200.
   Published 2019-04-22. EARLIEST CONFIRMED HOURLY DATA: January 2019.
20. `GET ...&type=20` (监测方案 monitoring plan tab) -> 200, saved 020_6eea1a01.html. Only a list page; its data call is publishJCFAlist.action?ID=<ID>
   (columns 方案名称 FAMC plan name, 创建日期 CJSJ creation date; plan files download through publishDownFile.action?fileId=). List not yet queried.

## Third session (2026-11-19)
- Re-read every saved JSON response with a script and confirmed the figures in items 6-19 above (totals, time ranges, six points, three items).
- WebSearch still NOT available ("this turn's web search budget is used up", twice). So there was again no search-engine discovery of a
  separate kind-(b) platform (automatic monitoring data disclosure) for Gansu. A search of the whole data/raw/platforms tree for other
  Gansu hosts found only sthj.gansu.gov.cn, www.gansu.gov.cn (both stopped) and the zwfw.sthj.gansu.gov.cn link. Not worked around.
