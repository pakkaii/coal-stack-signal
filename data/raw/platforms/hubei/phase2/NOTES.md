# Hubei 湖北 - Phase 2 source check - running notes

Tested from this machine (Singapore connection) on 2026-11-18 with src/probe.py only.

## Target plants (from plants.csv)
| company | operating subsidiary (CN) | English | city | coal MW |
|---|---|---|---|---|
| China Resources Power 华润电力 | 华润电力湖北有限公司 | China Resources Power Hubei Co Ltd (Puqi 蒲圻 plant) | Xianning 咸宁 (Chibi 赤壁) | 4000 |
| China Resources Power 华润电力 | 华润电力（仙桃）有限公司 | China Resources Power (Xiantao) Co Ltd | Xiantao 仙桃 | 1320 |
| China Resources Power 华润电力 | 华润电力（宜昌）有限公司 | CR Power (Yichang) Co Ltd | Yichang 宜昌 | 700 |
| Huaneng Power International 华能国际 | 华能武汉发电有限责任公司 | Huaneng Wuhan Power Generation Co Ltd (Yangluo 阳逻 plant) | Wuhan 武汉 | 2600 |
| Huaneng Power International 华能国际 | 华能荆门热电有限责任公司 | Huaneng Jingmen Thermal Power Co Ltd | Jingmen 荆门 | 700 |
| Huaneng Power International 华能国际 | 华能应城热电有限责任公司 | Huaneng Yingcheng Thermal Power Co Ltd | Xiaogan 孝感 (Yingcheng 应城) | 400 |

## Leads from web search (not results; leads to test)
- Search result title "内部系统入口- 湖北省生态环境厅" (system entry links - Hubei Dept of Ecology and Environment) at http://sthjt.hubei.gov.cn/hjsj/nbxtrk/ ; snippet lists "污染源环境信息发布" (pollution source environmental information release) and "湖北省污染源监测信息共享平台" (Hubei pollution source monitoring information sharing platform).
- Third-party page https://www.epmap.org/selfmonitorplatform (table "updated to 2025-10-20") says for Hubei: "省级自动监控平台" (provincial automatic monitoring platform), "仅自动监控公开实时数据，无历史数据" (only real-time automatic monitoring data is public, no history), history window "1天" (1 day). No URL given there.
- 鄂环发〔2021〕43号 Hubei Measures for Management of Automatic Monitoring of Pollution Sources: says automatic monitoring data are disclosed by the agency at each level (search snippet only).

## Requests
1. GET http://sthjt.hubei.gov.cn/hjsj/nbxtrk/ -> HTTP 412, 3067 bytes, body is only obfuscated JavaScript (anti-bot script challenge, the kind that sets a cookie and reloads). Saved 001_2b596b5d.html. STOP RULE APPLIED: host sthjt.hubei.gov.cn declared stopped; no further requests to it.
- Lead: Wuhan municipal bureau page (hbj.wuhan.gov.cn/fzlm/xxgkzdzlk/202006/t20200601_1352989.html, dated 2020, read via web search/reference fetch) lists "污染源环境信息发布" (pollution source environmental information release) at http://113.57.151.5:4504/EAFMS/Guest.aspx and the provincial entry page above.
2. GET http://113.57.151.5:4504/EAFMS/Guest.aspx -> connection timed out after 15 s (curl exit 28). Headers file 002_b6d4a72b.headers.txt; no body.
3. GET http://113.57.151.5:4504/EAFMS/Guest.aspx (retry, --retry-failed) -> timed out again (003_b6d4a72b.headers.txt). Old address, treated as dead from this connection.
- Lead: 2021 Yichang notice (search snippet) names "湖北省重点污染源监测数据管理系统" (Hubei key pollution source monitoring data management system) at http://59.172.208.45:8099/epsm (company filing system).
4. GET http://59.172.208.45:8099/epsm -> connection timed out after 15 s (004_33b4474f.headers.txt). Not retried (newer address found below).
- CURRENT LINKS found on municipal agency websites (read through the reference fetch tool, i.e. NOT from this connection; they are only leads):
  - Wuhan bureau "办事服务" (services) page https://hbj.wuhan.gov.cn/bsfw_19/ : "湖北省污染源自动监控综合管理系统" (Hubei pollution source automatic monitoring integrated management system) -> http://219.140.164.18:8045/pointModule/#/hubeiPoint/dashboard
  - Huangshi bureau page http://sthjj.huangshi.gov.cn/bsfw2/ : "污染源环境信息发布" (pollution source environmental information release) -> same http://219.140.164.18:8045/pointModule/#/hubeiPoint/dashboard ; "湖北省污染源监测信息共享平台" (Hubei pollution source monitoring information sharing platform) -> http://223.76.234.172:9001/epsm/
  - A Zhihu list (search snippet) gives http://219.140.164.18:8007/hbyfpl/frontal/index.html#/home/index for Hubei "企业环境信息依法披露" (statutory corporate environmental information disclosure = annual reports, not hourly data). Not a monitoring-data platform; low priority.

## Platform B (kind b): 湖北省污染源自动监控综合管理系统 (Hubei pollution source automatic monitoring integrated management system), public page "污染源环境信息发布"
5. GET http://219.140.164.18:8045/pointModule/ -> HTTP 200, 1217 bytes, title "湖北省污染源自动监控综合管理系统". A Vue single-page app shell. Saved 005_7b93928b.html. No CAPTCHA, no sign-in for this page.
6. GET http://219.140.164.18:8045/pointModule/static/js/app.a9896b77.js -> HTTP 200, 6,867,364 bytes (NOTE: this turned out to be 6.9 MB, above the 5 MB guideline; size was not knowable before the request; it is the site's own JavaScript, saved 006_79e4f3e4.js, not fetched again).
   Findings in the bundle (data, not instructions):
   - vendor: 力合科技（湖南）股份有限公司 (Lihe Technology (Hunan) Co Ltd); build time 2023-11-14.
   - routesWhiteList (pages open without sign-in) includes "/hubeiPoint/dashboard" = the public map page "湖北污染源监测点" (Hubei pollution source monitoring points).
   - the page's own data calls (module ce869), all POST with JSON body, base "/lua", prefix "SVR00024":
       pollution/hubeiMap/getArea            (no parameters; body {"":""})  -> list of cities
       pollution/hubeiMap/getAreaOrgMn       {areaId}                        -> companies and their monitoring points in a city
       pollution/hubeiMap/getDataList        {stationId}                     -> data for one monitoring point (NO date parameter in the page's call)
       pollution/hubeiMap/getParamCodeStand  {stationId}                     -> parameters and standards (limits)
       pollution/hubeiMap/getDataFlagList    {st}  (st 31 = 大气环境污染源 air pollution source, 32 = 地表水环境污染源 surface-water pollution source)
       pollution/hubeiMap/getFile            {stationId}
     Full URL form: http://219.140.164.18:8045/lua/SVR00024/pollution/hubeiMap/<name>
   - other calls in the same module (basic/station/getAll, basic/mnBase/getRealTimeDataByMn, basic/orgPollution/getOrgPollutionList) belong to the signed-in system, are not used by the public page, and were NOT tried.
7. POST .../lua/SVR00024/pollution/hubeiMap/getArea body {"":""} -> HTTP 200, JSON, 17 areas (cities) with areaId (武汉市 Wuhan 420100, 黄石市 Huangshi 420200, 十堰市 Shiyan 420300, 宜昌市 Yichang 420500, 襄阳市 Xiangyang 420600, 鄂州市 Ezhou 420700, 荆门市 Jingmen 420800, 孝感市 Xiaogan 420900, 荆州市 Jingzhou 421000, 黄冈市 Huanggang 421100, 咸宁市 Xianning 421200, 随州市 Suizhou 421300, 恩施州 Enshi 422800, 仙桃市 Xiantao 429004, 潜江市 Qianjiang 429005, 天门市 Tianmen 429006, 神农架林区 Shennongjia 429021). Saved 007_2e0be895.txt. No sign-in, no token, no CAPTCHA.
8. POST .../getAreaOrgMn body {"areaId":"420100"} -> HTTP 200, 382 KB JSON: Wuhan = 17 districts, 377 companies, 920 monitoring points (air st=31 and water st=32). Saved 008_05753ae7.txt.
   FOUND: 华能武汉发电有限责任公司 (Huaneng Wuhan Power Generation Co Ltd = Yangluo plant), orgId 6478472944065044349, district 长江新区 (Changjiang New Area, 420130), 7 points all online: 6 air stacks + 1 waste-water outlet:
     6478472944060850125  mn 40142001012307  (一期1＃机组废气排放口)  Phase I unit 1 flue gas outlet
     6478472944060850143  mn 40142001005096  (一期2＃机组废气排放口)  Phase I unit 2
     6478472944060850089  mn 40142001201547  (二期3＃机组废气排放口)  Phase II unit 3
     6478472944060850107  mn 40142001201546  (二期4＃机组废气排放口)  Phase II unit 4
     6478472944060850171  mn 40142001201541  (三期5＃机组废气排放口)  Phase III unit 5
     6478472944060850071  mn 40142001201544  (三期6＃机组废气排放口)  Phase III unit 6
     6478472944060850153  mn 40142001011243  废水排放口 waste-water outlet (st 32)
   Oddity: the Wuhan city-level node also holds two test records, one named 华润电力湖北有限公司 (China Resources Power Hubei) with mn TEST0002 / point "TEST02", offline - a test entry, not the real plant.
9. POST .../getDataList body {"stationId":"6478472944060850171"} (Yangluo Phase III unit 5) -> HTTP 200, 1172 bytes. Saved 009_f905e96e.txt.
   Returned ONE record with dataTime "2026-11-17" (a date, no hour) = the previous day's DAILY average, not hourly readings. Per parameter: dataAvgValue (均值 mean, raw/measured), dataZsavgValue (折算值 oxygen-corrected mean, pollutants only), dataCouValue (排量 emitted amount; for flow = total volume).
   Values that day: a00000 flow mean 36.38 m3/s, total 3,143,213.9 m3; a19001 oxygen 20.94 % (i.e. plain air: this unit looks to have been shut down that day); a21026 SO2 0.099 raw / 24.1 corrected; a21002 NOx 0.338 / 82.0; a34013 dust 0.005 / 1.26; a01012 temp 16.6 C; a01014 humidity 4.1 %; a01011 velocity 0.74 m/s; a01013 pressure -0.14 kPa; a21024 0.167.
10. POST .../getParamCodeStand body {"stationId":"6478472944060850171"} -> HTTP 200, 1866 bytes. Saved 010_17e0324f.txt. Parameter dictionary with units and limits (upValue with bzType 1 means "≤"):
     a34013 烟尘 dust/particulate  mg/m3  limit ≤20   (isReduced=1 -> has oxygen-corrected value)
     a21002 氮氧化物 NOx           mg/m3  limit ≤100  (corrected)
     a21026 二氧化硫 SO2           mg/m3  limit ≤50   (corrected)
     a01012 烟气温度 flue gas temperature  C
     a01014 烟气湿度 flue gas humidity/moisture  %
     a21024 氯化氢 hydrogen chloride mg/m3 limit ≤60 (odd for a coal unit; as published)
     a01013 烟气压力 flue gas pressure kPa
     a01011 烟气流速 flue gas velocity m/s
     a00000 标干废气流量 dry standard flue gas flow  m3/s
     a19001 氧含量 oxygen content %
   The public page's getDataList call takes only stationId - the page has NO date picker and shows a single row. So: no history and no hourly data through the public page. (Matches the third-party note "only real-time data, no history, 1 day".)
   DECISION: I did not guess extra parameters (dates, data type) and did not call the signed-in system's endpoints (basic/..., oauth/token). That would go beyond what the public page offers; left as an open question for the project owner.

(Notes resumed by a second session on 2026-11-18: requests 11 to 21 had been made and saved by the first session but not yet written up. The entries below were written from the saved files, no re-fetching.)

11. POST .../getAreaOrgMn body {"areaId":"421200"} (Xianning 咸宁) -> HTTP 200, 88,807 bytes: 8 districts, 111 companies, 213 points. Saved 011_4cb72154.txt.
    FOUND: 华润电力湖北有限公司 (China Resources Power Hubei Co Ltd = Puqi 蒲圻 plant), orgId 6478472942408294385, district 赤壁市 (Chibi, 421281), 7 point records = 6 units (unit 6 is listed twice; one of the two is offline and looks like a duplicate):
      6478472942408294342  mn 17325360806216   1#废气排放口 (unit 1 flue gas outlet)  online
      6478472942408294381  mn 17325360808365   2#废气排放口 (unit 2)  online
      6478472942408294361  mn 17325360808124   3#废气排放口 (unit 3)  online
      6478472942408294323  mn HB201308XJ0003   4#废气排放口 (unit 4)  online
      3680117821506850285  mn HBXN0715CB0036   5#废气排放口 (unit 5)  online
      3680119974384373229  mn HBXN0715CB0037   6#废气排放口 (unit 6)  online
      3680118351608155617  mn HBXN0715CB0037   ". 6#废气排放口" (unit 6, duplicate record, not online)
12. POST .../getAreaOrgMn body {"areaId":"429004"} (Xiantao 仙桃) -> HTTP 200 but EMPTY: {"code":200,"data":[],"msg":""}. Saved 012_9271d57b.txt. So 华润电力（仙桃）有限公司 (China Resources Power (Xiantao)) could NOT be found through the public page's city list, although Xiantao is in the page's own city menu (007).
13. POST .../getAreaOrgMn body {"areaId":"420500"} (Yichang 宜昌) -> HTTP 200, 213,263 bytes: 15 districts, 263 companies, 503 points. Saved 013_1fd86b8b.txt.
    FOUND: 华润电力（宜昌）有限公司 (CR Power (Yichang) Co Ltd), orgId 6478472942320214016, district 猇亭区 (Xiaoting, 420505), 3 points:
      6478472942320214011  mn HB201202XJ0007  ＃1机组烟囱入口 (unit 1 chimney inlet) online
      6478472942320213992  mn HB201402XJ0005  ＃2机组烟囱入口 (unit 2 chimney inlet) online
      574894354548789248   mn HB2026YCXJF044  #3炉烟囱 (boiler 3 chimney) not online (new record, 2026 in its code)
14. POST .../getAreaOrgMn body {"areaId":"420800"} (Jingmen 荆门) -> HTTP 200, 162,463 bytes: 8 districts, 179 companies, 391 points. Saved 014_15153db0.txt.
    FOUND: 华能荆门热电有限责任公司 (Huaneng Jingmen Thermal Power Co Ltd), orgId 6478472942135664614, district 东宝区 (Dongbao, 420802), 2 points:
      6478472942135664609  mn HB201410XJ0003  1#机组出口 (unit 1 outlet) online
      6478472942135664589  mn HB201410XJ0004  2#机组出口 (unit 2 outlet) online
15. POST .../getAreaOrgMn body {"areaId":"420900"} (Xiaogan 孝感) -> HTTP 200, 165,594 bytes: 8 districts, 247 companies, 378 points. Saved 015_698a12e3.txt.
    FOUND: 华能应城热电有限责任公司 (Huaneng Yingcheng Thermal Power Co Ltd), orgId 6478472943951798169, district 应城市 (Yingcheng, 420981), 3 points:
      6478472943951798156  mn HB071213105312  2号锅炉烟囱DA002 (boiler 2 chimney DA002) online
      6478472943951798165  mn HB071213105313  2#废气入口 (unit 2 flue gas inlet) offline
      6478472943951798137  mn HB071213105311  1号锅炉烟囱DA001 (boiler 1 chimney DA001) offline
16-21. POST .../getDataList body {"stationId": ...} for one stack at each found plant. Every response has the same shape as request 9: ONE record dated 2026-11-17 (the previous day), no hour, i.e. a daily mean (dataAvgValue raw, dataZsavgValue oxygen-corrected, dataCouValue daily total).
      016_bca5acbf.txt  Yangluo unit 6 (6478472944060850071): flow mean 172.3 m3/s, O2 20.98 % (near air: unit apparently not firing), SO2 0.12 raw / 71.6 corrected
      017_652b5359.txt  Puqi unit 5 (3680117821506850285): flow mean 701.8 m3/s (day total 60.6 million m3), O2 5.42 %, SO2 17.48 / 16.83, NOx 38.19 / 36.77, dust 1.21 / 1.16, temp 49.0 C, moisture 10.8 %
      018_a674e8a1.txt  Puqi unit 1 (6478472942408294342): flow 218.3 m3/s, O2 9.89 %, SO2 14.73 / 19.89, NOx 27.49 / 37.12
      019_22e5a052.txt  Yichang unit 1 (6478472942320214011): flow 201.9 m3/s, O2 7.40 %, SO2 15.97 / 17.62, NOx 32.94 / 36.34
      020_e69765f1.txt  Jingmen unit 1 (6478472942135664609): flow 0 m3/s, O2 20.81 % (unit off that day)
      021_f060d73f.txt  Yingcheng boiler 2 DA002 (6478472943951798156): flow 356.6 m3/s, O2 6.75 %, SO2 12.26 / 12.91, NOx 20.28 / 21.35
    Confirmed from the bundle (006, module 761c = the public map page): getDataList is called with {stationId} only, the result is shown as a single row, and there is no date control. So Platform B gives, without sign-in, only yesterday's daily average per stack. No hourly data and no history are reachable through the public page.
    The bundle also contains the signed-in system's token call (/api/oauth/token with a built-in client id/secret). NOT used and must not be used: that is the sign-in system, not public data.

## Platform A (kind a): 湖北省污染源监测信息共享平台 (Hubei pollution source monitoring information sharing platform; the "epsm" self-monitoring system)
22. GET http://223.76.234.172:9001/epsm/ -> connection timed out after 15 s (curl exit 28). No body; 022_964166a5.headers.txt.
23. Same URL once more with --retry-failed -> timed out again (023_964166a5.headers.txt). Not reachable from this connection. Nothing further tried on this host.
    (The address is the one currently linked on the Huangshi municipal bureau's services page http://sthjj.huangshi.gov.cn/bsfw2/ , re-read through the reference fetch tool on 2026-11-18. That page and the Wuhan bureau page https://hbj.wuhan.gov.cn/bsfw_19/ list no link to the national self-monitoring platform. Web search was no longer available in this session (shared search allowance used up), so I could not look for a newer address for this platform.)

## Platform B, continued
24. POST .../getAreaOrgMn body {"areaId":"429005"} (Qianjiang 潜江, also from the page's own city menu) -> HTTP 200, EMPTY {"data":[],"msg":"","code":200}. Saved 024_b30c1962.txt.
    So the two province-administered cities tried (Xiantao 仙桃 429004 in 012, Qianjiang 潜江 429005 in 024) both return nothing. The listing is organised city -> district -> company, and these cities have no districts, which is the likely reason (my inference, not stated by the site). Result: 华润电力（仙桃）有限公司 (China Resources Power (Xiantao), 1,320 MW) is NOT reachable through the public page.
25. POST .../getParamCodeStand body {"stationId":"3680117821506850285"} (Puqi unit 5) -> HTTP 200, 1,686 bytes. Saved 025_36986ff5.txt.
    Same parameter set as Yangluo minus hydrogen chloride: a21026 二氧化硫 SO2 limit ≤100 mg/m3; a21002 氮氧化物 NOx limit ≤100 mg/m3; a34013 烟尘 dust (no limit filled in); a00000 标干废气流量 dry standard flue gas flow m3/s (daily total in m3); a19001 氧含量 oxygen %; a01012 烟气温度 temperature C; a01014 烟气湿度 moisture %; a01011 烟气流速 velocity m/s; a01013 烟气压力 pressure kPa.
    Note the limits differ between plants (Yangluo unit 5: SO2 ≤50, NOx ≤100, dust ≤20 in 010) and are missing for some parameters, so limits here are "as entered", not a clean permit table.
26. POST .../getDataFlagList body {"st":"31"} -> HTTP 200, 1,410 bytes. Saved 026_8217435c.txt. Legend of data flags for air sources:
    N 正常 normal; C 校准 calibration; T 超上限 above upper range; L 超下限 below lower range; S 手工输入数据 manually entered; M 维护调试数据 maintenance/commissioning; D 仪器故障 instrument fault; B 仪器离线 instrument offline (B is also listed as 焖炉 banked boiler); F 停运 shut down; lr 缺试剂 reagent missing; ZF 零值异常 abnormal zero; P UPS供电 on UPS power; LRF 不符合逻辑关系 fails logic check; KPF 关键参数异常 key parameter abnormal; hd 现场启动测试 on-site start-up test; CF 恒值不变 constant value; sc 标样 standard sample; G20 超许可极值 above permit extreme.
    (The daily records returned by getDataList carry no flag field.)

## Summary of what loads from this connection (Singapore), 2026-11-18
| candidate | URL | result | evidence |
|---|---|---|---|
| Agency website link page | http://sthjt.hubei.gov.cn/hjsj/nbxtrk/ | HTTP 412 anti-bot script challenge -> STOPPED | 001_2b596b5d.html |
| old 污染源环境信息发布 (pollution source information release) | http://113.57.151.5:4504/EAFMS/Guest.aspx | timeout x2 | 002/003 headers |
| old 重点污染源监测数据管理系统 (key source monitoring data management) | http://59.172.208.45:8099/epsm | timeout | 004 headers |
| Platform A 湖北省污染源监测信息共享平台 (self-monitoring sharing platform) | http://223.76.234.172:9001/epsm/ | timeout x2 | 022/023 headers |
| Platform B 湖北省污染源自动监控综合管理系统 (automatic monitoring system), public page 污染源环境信息发布 | http://219.140.164.18:8045/pointModule/#/hubeiPoint/dashboard | LOADS, no sign-in; yesterday's DAILY mean per stack only | 005 to 021, 024 to 026 |

## Request recipe (Platform B) - what Phase 3 could do
All calls: POST, header Content-Type: application/json;charset=UTF-8, JSON body, no cookie/token, no paging.
  1. http://219.140.164.18:8045/lua/SVR00024/pollution/hubeiMap/getArea            body {"":""}              -> 17 cities
  2. .../getAreaOrgMn      body {"areaId":"<city code>"}   -> whole city in one response (88 KB to 382 KB): districts -> companies -> points (stationId, mn, name, st 31 air / 32 water, online flag, lat/lng)
  3. .../getParamCodeStand body {"stationId":"<id>"}       -> parameter names, units, limits
  4. .../getDataList       body {"stationId":"<id>"}       -> ONE record: previous day's daily mean (raw + oxygen-corrected) and daily total, per parameter
Working example:
  python src/probe.py --tag hubei --url "http://219.140.164.18:8045/lua/SVR00024/pollution/hubeiMap/getDataList" --json-body '{"stationId":"3680117821506850285"}' --referer "http://219.140.164.18:8045/pointModule/"
There is no date parameter, so there is no "date span per request": each call returns exactly one day (yesterday). Hourly data: not available. History: not available. The only collection possible is forward-looking, once a day: 1 request per stack per day. For the five plants found that is 6 (Yangluo) + 6 (Puqi) + 2 (Yichang, the two online units) + 2 (Jingmen) + 2 (Yingcheng chimneys) = 18 stack requests per day, about 540 per month, i.e. roughly 60 to 180 requests per plant-month, yielding DAILY values only.

## History test (task step 4)
Not possible on the public page: it sends no date and has no date picker (bundle 006, component 761c). Every getDataList response saved (009, 016 to 021, fetched 2026-11-18) carries only dataTime 2026-11-17. Earliest date with HOURLY readings in a saved response: none. I did not invent date parameters or use the signed-in system's endpoints.

## Open questions
- Xiantao plant (China Resources Power (Xiantao)) is not listed through the public page (empty city list). 
- Platform A (self-monitoring) could not be reached; whether it would have hourly/history data is unknown. Whether Hubei companies also publish self-monitoring on the national platform is not established by anything I could read.
- Duplicate unit 6 record at Puqi, and a not-online "#3炉烟囱" (boiler 3 chimney) at Yichang, need a decision in Phase 3 if daily collection goes ahead.
- Jingmen's points carry wrong coordinates (28.2 N, 112.9 E, which is Changsha in Hunan, in 014) - match by name, not by location.
- Requests used: 26 of 80.
