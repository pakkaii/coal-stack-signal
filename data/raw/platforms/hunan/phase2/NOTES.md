# Hunan 湖南 - Phase 2 source check notes (tag: hunan)

Machine location: Singapore. All platform requests made with src/probe.py (queued, 2-5 s pause, saved).
Date of test: 2026-11-18.

## Target plants (from plants.csv, province "Hunan 湖南")
- China Resources Power 华润电力: 湖南华润电力鲤鱼江有限公司 (CR Power Hunan Liyujiang Co Ltd), Chenzhou 郴州 - Liyujiang B 2x650 MW (1300 MW) and Liyujiang A 2x315 MW (600 MW)
- China Resources Power 华润电力: 华润电力（涟源）有限公司 (CR Power (Lianyuan) Co Ltd), Loudi 娄底 - 2x300 MW (600 MW)
- Huaneng Power International 华能国际: 华能湖南岳阳发电有限责任公司 (Huaneng Hunan Yueyang Power Generation Co Ltd), Yueyang 岳阳 - 2x600 + 2x362.5 MW (1925 MW)
- Huaneng Power International 华能国际: 华能国际电力股份有限公司岳阳电厂 (Huaneng Power International Yueyang Power Plant), Yueyang 岳阳 - 2x300 MW (600 MW) [same site as above]

## How the platforms were found
- WebSearch (third-party lead only) said the agency home page carries two entries. Confirmed by fetching the agency home page from this machine:
- req 001 GET https://sthjt.hunan.gov.cn/ -> HTTP 200, 72,928 bytes, saved 001_c187dbbe.html
  - line 557: "湖南省重点污染源监测数据公开平台" (Hunan Province key pollution source monitoring data disclosure platform) -> https://hunan.jointsky.com:9029/emphasis/index.html#/
  - line 575: "企业自行监测平台" (enterprise self-monitoring platform) -> https://wryjc.cnemc.cn/gkpt/mainZxjc/430000  (this is the NATIONAL platform; not tested here, another agent covers that host)
- Third-party lead (epmap.org/selfmonitorplatform, not a test): says Hunan publishes automatic monitoring data only, for some industries, about 3 years of history.

## Requests log

### Platform B: 湖南省重点污染源监测数据公开平台 (Hunan Province key pollution source monitoring data disclosure platform)
URL: https://hunan.jointsky.com:9029/emphasis/index.html#/   (server IP seen 218.76.24.159; operator named in config: 湖南省生态环境厅 Hunan Dept of Ecology and Environment)
- req 002 GET /emphasis/index.html -> HTTP 200, 1,659 bytes, title "湖南省数据公开平台" (Hunan Province data disclosure platform). A JavaScript single-page app. Saved 002_9001f846.html
- req 003 GET /emphasis/config.env.js -> 200 (003_6597b0ca.js) site config
- req 004 GET /emphasis/js/app.ab46183a.js -> 200 (004_55fb82ba.js) API list + response decoder + click-CAPTCHA component
- req 005 GET /emphasis/js/Home.f3b32f64.js -> 200 (005_f60c12bb.js) list page + company detail + online-data table
- req 006 GET /emphasis/js/Home~Report.5db16b10.js -> 200 (006_76b1cd1c.js); req 007 GET /emphasis/js/Report.47aaae3b.js -> 200 (007_e29d6230.js)

What the page's own scripts show (004, 005):
- No sign-in, no registration anywhere in the app.
- API calls (all GET, parameters in the query string, page adds _t=<timestamp>):
  /emphasis/basic/info/getRegionCode                 list of cities
  /emphasis/basic/info/psinfoPsBase                  company list (indurstyType, pageNo, pageSize, region, psName)
  /emphasis/basic/info/psinfoDetails?psId=           company details
  /emphasis/basic/info/findMpInfoByPsId?psId=        monitoring points (stacks / outlets) of a company
  /emphasis/basic/info/findOutletInfo?psId=          outlets with pollutants and emission standards (排放标准)
  /emphasis/basic/info/findMonitorItemByMpId?mpId=   monitored items (columns) of a monitoring point
  /emphasis/onlineMonitor/info/findMpMonitorData     data for "other" industries (dataType 0 = 日数据 daily, 1 = 小时数据 hourly)
  /emphasis/onlineMonitor/info/findThreeMpMonitorData data for 火电 thermal power, 水泥 cement, 造纸 paper
  /emphasis/api/gv/getClickImage, getImage, checkCode   click-the-characters CAPTCHA ("请顺序点击" = click in order)
- RESPONSE ENCODING: every API response is {"code":200,"msg":"调用成功"(call succeeded),"data":[<base64 blocks>]}. The page's own
  response handler (004, module 8334) decodes each block with an RSA key that is shipped inside the public script to every visitor,
  joins the pieces and parses JSON. I decoded SAVED responses offline the same way (no extra request, nothing sent to the server);
  decoded copies are saved beside the raw files as *.decoded.json. This is a deliberate obfuscation layer -> flagged for the owner.
- CAPTCHA TRIGGER: the response handler sends the visitor to an "/err" page with a click-CAPTCHA when the API answers code 1220.
  Not seen so far. If it appears: stop (per stop rules).
- Date limits coded in the page for thermal power: earliest selectable date 2022-12-31; latest selectable = today minus 3 days;
  message "只能选择同一天的时间范围" (only a time range within one single day can be selected). For non-thermal industries the page
  says "在线监测数据实时发布，未经审核" (online data published in real time, not audited).

Data calls made:
- req 008 GET /emphasis/basic/info/getRegionCode?_t=... -> 200, code 200; decoded = 15 regions (province 430000000 + 14 cities). 008_ea67bd90.json / .decoded.json
- req 009 GET /emphasis/basic/info/psinfoPsBase?indurstyType=火电&pageNo=1&pageSize=40&region=430000000&psName= -> 200, code 200;
  decoded total=30 thermal power companies, all 30 in one page. 009_76358314.json / .decoded.json
  Target plants found (psId = platform enterprise ID):
    430000000022  华能湖南岳阳发电有限责任公司 (Huaneng Hunan Yueyang Power Generation Co Ltd)  岳阳市-岳阳楼区 (Yueyang - Yueyanglou district)
    430000000028  湖南华润电力鲤鱼江有限公司 (CR Power Hunan Liyujiang Co Ltd)  郴州市-资兴市 (Chenzhou - Zixing)
    430000000031  华润电力湖南有限公司 (China Resources Power Hunan Co Ltd)  郴州市-苏仙区 (Chenzhou - Suxian district)  <- NOT a separate name in plants.csv; likely the Liyujiang B (2x650 MW) operating company. To be checked.
    430000000049  华润电力（涟源）有限公司 (CR Power (Lianyuan) Co Ltd)  娄底市-涟源市 (Loudi - Lianyuan)
  Not listed under its own name: 华能国际电力股份有限公司岳阳电厂 (Huaneng Power International Yueyang Power Plant) - same site as 430000000022.

(Session resumed 2026-11-18 ~22:20 +08. Requests 010-015 had been made before the interruption; notes for them follow.)
- req 010 GET /emphasis/basic/info/findMpInfoByPsId?psId=430000000022 -> 200, code 200 (010_8991bb13.json / .decoded.json)
  Huaneng Hunan Yueyang: 6 gas monitoring points (mp_type 2 = 气 gas), one per boiler:
    1号炉 (boiler 1) mp_id 43000000002225 ; 2号炉 4300000000222015 ; 3号炉 4300000000222025 ; 4号炉 4300000000222035 ;
    5号炉 4300000000222385 ; 6号炉 4300000000222395.   Six boilers = the whole Yueyang site (both plants.csv rows).
- req 011 GET /emphasis/basic/info/findMonitorItemByMpId?mpId=4300000000222385 -> 200 (011_3b622b8a.json / .decoded.json)
  Items for boiler 5: 001 颗粒物 (particulate), 002 二氧化硫 (SO2), 003 氮氧化物 (NOx); concentration unit 毫克/立方米 (mg/m3),
  emission unit 千克 (kg). NO separate item for 流量 (flow), 氧含量 (oxygen), 烟气温度 (temperature) or 烟气湿度 (moisture).
- req 012 GET /emphasis/onlineMonitor/info/findThreeMpMonitorData?dataType=0&startTime=2026-11-10 00:00:00&endTime=2026-11-10 23:59:59
  &mpId=4300000000222385&mpType=2&pageNo=1&pageSize=30&industryType=04 -> 200, code 200, total=24, 24 hourly rows
  (dataTime "2026-11-10 23" down to "2026-11-10 00"). 012_8f363ea0.json / .decoded.json
  Fields in each hourly row, per pollutant code NNN (001 PM, 002 SO2, 003 NOx):
    avg_value_NNN  = 浓度 (concentration as measured, mg/m3)            [page label "浓度"]
    avg_zs_NNN     = 折算 (oxygen-corrected concentration, mg/m3)       [page label "折算"]
    use_zs_NNN     = 浓度值 (the value the page shows for thermal power; identical to avg_zs in the samples)
    cou_value_NNN  = 排放量 (mass emitted in the hour, kg)
    outlet_standard_NNN = 标准值 (limit value: PM 30, SO2 200, NOx 100 mg/m3 for this stack)
    zd_flag_NNN / rg_flag_NNN = 自动监测设备维护标记 自动/人工 (CEMS maintenance flag, automatic / manual), e.g. 数据有效 (data valid)
    zd_workcordSc / rg_workcordSc (+ _5, _code) = 生产设施工况标记 自动/人工 (production-facility operating-condition flag, automatic / manual) - empty in the samples
    workcordNh = another operating-condition flag (empty in the samples; meaning not confirmed)
  The page itself shows only 浓度值 + 标准值 + flags for thermal power; raw concentration and kg/h come back in the response anyway.
  DERIVED (not a published field): hourly flue-gas volume = cou_value / avg_value. For 2026-11-10 23h: PM 2.352 kg / 2.019 mg/m3,
  SO2 20.465 / 17.569, NOx 36.736 / 31.537 -> all three give about 1.165 million m3/h. Oxygen can likewise be inferred from avg_zs / avg_value
  (= 15 / (21 - O2%) for coal boilers at 6% reference oxygen). These are inferences to verify in Phase 3, not published values.
- req 013 same call, day 2025-11-10 -> 200, code 200, 24 hourly rows (013_eb491f71.json / .decoded.json)
- req 014 same call, day 2024-11-10 -> 200, code 200, 24 hourly rows (014_f1a2558d.json / .decoded.json)
- req 015 same call, day 2023-11-20 -> 200, code 200, 24 hourly rows (015_d8b3ac4f.json / .decoded.json)
  (All four raw files are 66,542 bytes because the encoded blocks have fixed size; the decoded contents differ by date - checked.)
- req 016 GET findMpInfoByPsId?psId=430000000028 -> 200, code 200 (016_afb5d5c7.json / .decoded.json)
  湖南华润电力鲤鱼江有限公司 (CR Power Hunan Liyujiang): gas points 1号炉 (boiler 1) mp_id 43000000002825, 2号炉 (boiler 2) 4300000000282015;
  plus one water outlet "#1、2机组直流冷却水排口" (units 1-2 once-through cooling water outlet, mp_type 1 = 水 water).
  Address 湖南省资兴市东江街道大兴路41号 (Zixing city).
- req 017 GET findMpInfoByPsId?psId=430000000031 -> 200, code 200 (017_b5e5997a.json / .decoded.json)
  华润电力湖南有限公司 (China Resources Power Hunan Co Ltd): gas points 1号炉 (boiler 1) mp_id 43000000003115, 2号炉 (boiler 2) 43000000003125.
  Address 湖南省郴州市苏仙区飞天山镇下渡村 (Chenzhou, Suxian district). Two boilers; plants.csv has no row under this company name.
- req 018 GET findMpInfoByPsId?psId=430000000049 -> 200, code 200 (018_a30f64ea.json / .decoded.json)
  华润电力（涟源）有限公司 (CR Power (Lianyuan)): gas points 1号炉 (boiler 1) mp_id 430000000049115, 2号炉 (boiler 2) 430000000049125.
  Address 湖南省涟源市渡头塘镇 (Lianyuan city, Dutoutang town).
- req 019 GET /emphasis/basic/info/psinfoDetails?psId=430000000031 -> 200, code 200 (019_8a7aa8ea.json / .decoded.json)
  华润电力湖南有限公司: shortName "华润电力B厂" (China Resources Power "B plant"), industry 火力发电 (thermal power), commissioned 2007-08-19,
  credit code 914310007178615539, lat 25.94056 lon 113.19278, isPower30w 是 (unit of 300 MW or more: yes).
  => This is the Liyujiang B plant (2x650 MW). plants.csv gives 湖南华润电力鲤鱼江有限公司 as the operating subsidiary for BOTH Liyujiang A and B;
     the platform lists B under 华润电力湖南有限公司 instead. Flag for ASSUMPTIONS.md (owner / lead agent to record).
- req 020 GET psinfoPsBase?indurstyType=&pageNo=1&pageSize=40&region=430000000&psName=华能 (all industries, name contains "Huaneng")
  -> 200, code 200, total 2 (020_342982a0.json / .decoded.json): only 华能湖南岳阳发电有限责任公司 (psId 430000000022) is a Huaneng plant
  (the other hit, 湖南冷水江新华能源发展有限公司, merely contains the same characters). So 华能国际电力股份有限公司岳阳电厂 has no separate entry;
  its boilers are among the six listed under 430000000022.
- req 021 GET /emphasis/basic/info/findOutletInfo?psId=430000000022 -> 200, code 200, 54 rows (021_f360a591.json / .decoded.json)
  "排污信息" (discharge information) for Huaneng Yueyang: 6 outlets x 9 items. Limits (排放标准, mg/m3): 颗粒物 PM 30, 二氧化硫 SO2 200,
  氮氧化物 NOx 200 for boilers 1-4 and 100 for boilers 5-6. The outlet list ALSO names 流量 (flow), 氧含量 (oxygen), 烟气流速 (gas velocity),
  烟气温度 (temperature), 烟气湿度 (moisture), 烟气压力 (pressure) for each boiler, with no limit - but these items do NOT come back in the
  hourly data call for thermal power (see req 011/012). Permit outlet number field flagNum, e.g. DA002 for boiler 3.
- req 022 hourly call, Huaneng Yueyang boiler 5, day 2023-01-01 -> 200, code 200, 24 hourly rows (022_b56e30c7.json / .decoded.json).
  Older rows have 6-decimal numbers and no zd_flag fields.
- req 023 hourly call, 华润电力湖南有限公司 (Liyujiang B) boiler 1 mp_id 43000000003115, day 2026-11-10 -> 200, code 200, 24 rows (023_dc68dff1.json / .decoded.json)
  e.g. 23h: SO2 19.137 mg/m3 raw, 23.674 corrected, 23.011 kg -> implied flow about 1.20 million m3/h.
- req 024 hourly call, Huaneng Yueyang boiler 5, day 2022-12-31 (the earliest date the page lets a visitor pick) -> 200, code 200, 24 rows
  (024_ecc68bc6.json / .decoded.json). EARLIEST CONFIRMED HOURLY DATA: 2022-12-31. Dates before that were not requested because the
  page does not offer them.
- req 025 hourly call, 湖南华润电力鲤鱼江有限公司 (Liyujiang A) boiler 1 mp_id 43000000002825, day 2026-11-10 -> 200, code 200, 24 rows (025_674bc2d5.json / .decoded.json)
- req 026 hourly call, 华润电力（涟源）有限公司 (Lianyuan) boiler 1 mp_id 430000000049115, day 2026-11-10 -> 200, code 200, 24 rows (026_861e9733.json / .decoded.json)
- req 027 hourly call, Huaneng Yueyang boiler 5, day 2026-11-16 (sent at about 22:50 on 2026-11-18) -> HTTP 200 but code 1406,
  msg "大行业监测数据仅公开2026-11-16 22前数据！" (for the major industries, monitoring data is public only up to before 2026-11-16 22:00), data null.
  (027_6a7ab6be.json) => the SERVER enforces a 2-day publication delay for thermal power. This is a data-availability rule, not a block. Not retried.

No CAPTCHA (code 1220), sign-in, phone request or block page was met in any of the 27 requests. Slowest response 9.9 s; typical 1-4 s.

### Platform A: 企业自行监测平台 (enterprise self-monitoring platform)
The agency home page (001_c187dbbe.html line 575) links to https://wryjc.cnemc.cn/gkpt/mainZxjc/430000 = the national platform
全国污染源监测数据管理与共享系统 (National pollution source monitoring data management and sharing system), Hunan page.
NOT tested here (another agent tests that host for all provinces; probe.py refuses it for this tag).

### Other things seen, not tested
- 环境信息依法披露 (statutory environmental information disclosure system) https://yfpl.sthjt.hunan.gov.cn:8181/hnyfpl/... linked from the agency
  home page (001 line 828). That is annual company disclosure reports, not hourly monitoring data. Not requested.
- A second WebSearch for any older provincial self-monitoring site could not be run (the shared web-search allowance for this run was used up).
  The two links above come from the agency home page fetched from this machine, so discovery does not depend on the search.
- NOT tested on purpose (outside what the public page itself does): date ranges longer than one day (the page refuses them: "只能选择同一天的时间范围"),
  dates before 2022-12-31 (not selectable), the non-thermal endpoint findMpMonitorData with a thermal stack ID (the page never does that),
  and anything on the CAPTCHA endpoints.

## Request recipe for Phase 3 (Platform B)
All GET, no sign-in, no cookie needed so far; Referer https://hunan.jointsky.com:9029/emphasis/index.html was sent on every call
(not tested without it). _t is just a cache-buster timestamp the page adds.
1. Company list (once):  /emphasis/basic/info/psinfoPsBase?indurstyType=火电&pageNo=1&pageSize=40&region=430000000&psName=   (30 thermal companies fit in one page)
2. Stacks of a company (once per company): /emphasis/basic/info/findMpInfoByPsId?psId=<psId>   -> mp_id, mp_name, mp_type (2 = gas)
3. Limits (once per company): /emphasis/basic/info/findOutletInfo?psId=<psId>
4. Hourly data, ONE STACK x ONE DAY per request:
   /emphasis/onlineMonitor/info/findThreeMpMonitorData?dataType=0&startTime=YYYY-MM-DD 00:00:00&endTime=YYYY-MM-DD 23:59:59
       &mpId=<mp_id>&mpType=2&pageNo=1&pageSize=30&industryType=04
   (URL-encode the space as %20 and ":" as %3A.) 24 rows come back in one page, newest hour first; data.total gives the row count.
   Earliest date 2022-12-31; latest = now minus 2 days (server answers code 1406 beyond that).
5. Each response is {"code":200,"msg":"调用成功","data":[...encoded blocks...]}; decode offline with hunan_decode.py (copy saved in this folder),
   which uses the key the site ships inside its public script 004_55fb82ba.js. If code == 1220 appears, the site wants a click-CAPTCHA: STOP.
Working example:
   python src/probe.py --tag hunan --url "https://hunan.jointsky.com:9029/emphasis/onlineMonitor/info/findThreeMpMonitorData?dataType=0&endTime=2026-11-10%2023%3A59%3A59&mpId=4300000000222385&mpType=2&pageNo=1&pageSize=30&startTime=2026-11-10%2000%3A00%3A00&industryType=04&_t=1795000000004" --referer "https://hunan.jointsky.com:9029/emphasis/index.html"
Volume: requests per plant-month = number of boilers x days in month.
   Huaneng Yueyang 6 boilers -> about 180 ; Liyujiang A 2 -> about 60 ; Liyujiang B 2 -> about 60 ; Lianyuan 2 -> about 60.
   All 12 target boilers, 2023-01-01 to 2026-11-16 (1,416 days) -> about 17,000 requests; at one request every ~7 s that is roughly 33 hours.

## Stack / ID table (targets)
| platform company (psId) | English | plants.csv plant | gas stacks (mp_id) |
|---|---|---|---|
| 华能湖南岳阳发电有限责任公司 (430000000022) | Huaneng Hunan Yueyang Power Generation | Huaneng Yueyang (both rows) | 1号炉 43000000002225, 2号炉 4300000000222015, 3号炉 4300000000222025, 4号炉 4300000000222035, 5号炉 4300000000222385, 6号炉 4300000000222395 |
| 湖南华润电力鲤鱼江有限公司 (430000000028) | CR Power Hunan Liyujiang | Liyujiang (A) 2x315 MW | 1号炉 43000000002825, 2号炉 4300000000282015 |
| 华润电力湖南有限公司 (430000000031) | China Resources Power Hunan ("B plant") | Hunan (Liyujiang B) 2x650 MW | 1号炉 43000000003115, 2号炉 43000000003125 |
| 华润电力（涟源）有限公司 (430000000049) | CR Power (Lianyuan) | Lianyuan 2x300 MW | 1号炉 430000000049115, 2号炉 430000000049125 |
(号炉 = boiler number)

## Open questions for the owner
1. The site scrambles every data response and unscrambles it in the visitor browser with a key that is inside its public script. I unscrambled
   saved responses offline the same way, only to report what the data contains. It is not a CAPTCHA / sign-in / block page, but it is a deliberate
   hurdle against bulk copying, so the owner should decide whether Phase 3 may rely on it.
2. A click-CAPTCHA exists in the site and is triggered by response code 1220 (not seen in 27 requests). Unknown what volume triggers it;
   Phase 3 would need about 17,000 requests for Hunan. If it appears, collection stops.
3. Flow and oxygen are not published as their own hourly fields for thermal power. They can be inferred (flow = kg emitted / raw concentration;
   oxygen from corrected / raw concentration). Is an inferred flow acceptable as the load proxy?
4. plants.csv: Liyujiang B is listed on the platform under 华润电力湖南有限公司 (short name 华润电力B厂), not 湖南华润电力鲤鱼江有限公司.
5. Which Yueyang boilers belong to which legal entity (plants.csv has 2x600 + 2x362.5 under one and 2x300 under the other; the platform has six boilers under one company).

## Follow-up pass, 2026-11-19 - STOPPED AT STEP 1, NO REQUESTS SENT
Planned follow-up (span test, remaining 7 target stacks, retired-unit check, China Resources history, latest-data check,
company details, outlet lists, Referer test; up to 30 requests) was gated on one condition: the owner must first accept
offline decoding of saved responses with the key in the site's public script (hunan_decode.py).
What the project record says (read-only check, no network):
- ASSUMPTIONS.md A26: "Hunan's encrypted responses - OPEN, your decision. ... Assumed: Hunan is not collected unless you say
  decoding is acceptable."
- ASSUMPTIONS.md A35 (19 Nov 2026): "You chose Gansu only. ... Hunan is not collected (A26)."
- HANDOFF.md, README.md, logs/stops_lifted/: no entry accepting the decoding. The owner's request for this run does not mention it.
Result: the owner's acceptance could NOT be confirmed, so the gate is not passed. No request was sent to
hunan.jointsky.com in this pass (request count for tag hunan stays at 27; last saved response is 027_6a7ab6be.json), and no
saved response was newly decoded. The host was NOT declared stopped with --stop, because no CAPTCHA, sign-in, block page or
code 1220 was seen - this is a pending owner decision, not a wall.
Every gap in the planned list stays open exactly as written in the corrected record. If the owner says yes to A26, the
planned list can be run as is (about 22 requests, each an ordinary public query the page itself makes, one-day or
page-default two-day windows only, dates from 2022-12-31 onward; stop at once on code 1220).
