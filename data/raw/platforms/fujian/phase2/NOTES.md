# Fujian 福建 - Phase 2 source check notes (tag: fujian)

Date of test: 2026-11-18, from the project machine (Singapore connection). All requests via src/probe.py.

## Target plants (from plants.csv, province = Fujian 福建) - all Huaneng Power International 华能国际
| plant (CN) | plant (EN) | operating subsidiary (CN / EN) | city | coal MW | units |
|---|---|---|---|---|---|
| 华能国际福州电厂 | Huaneng Fuzhou power station | 华能（福建）能源开发有限公司 / Huaneng (Fujian) Energy Development Co Ltd | Fuzhou | 2020 | 2x660, 2x350 |
| 华能罗源电厂 | Huaneng Luoyuan power station | 华能罗源发电有限责任公司 / Huaneng Luoyuan Power Generation Co Ltd | Fuzhou | 1320 | 2x660 |
| 华能古雷热电 | Huaneng Gulei power station | 华能（福建漳州）能源有限责任公司 / Huaneng (Fujian Zhangzhou) Energy Co Ltd | Zhangzhou | 200 | 4x50 |
No China Resources Power 华润电力 plants in Fujian in plants.csv.

## How the platform was found (WebSearch = leads only)
- WebSearch surfaced http://wryfb.fjemc.org.cn/ = 福建省污染源信息综合发布平台 (Fujian Pollution Source Information Comprehensive Publication Platform),
  named in a Fujian Department of Ecology and Environment 福建省生态环境厅 notice (sthjt.fujian.gov.cn/zwgk/zfxxgkzl/zfxxgkml/mlkjjc/201601/t20160105_424183.htm)
  as the publication platform of the province's self-monitoring system from 2016.
  Example company page seen in search results: http://wryfb.fjemc.org.cn/page0.aspx?id=16XK9EYV-O1U2-RCYY-3RNO-Z1UJB8JKBFX0

## Request log (appended as I go)
- 001, 002: GET http://wryfb.fjemc.org.cn/ -> status 0, "curl exit 28: Connection timed out after 15 s" both times (first try + one --retry-failed). No body saved; see 001_b5007e7d.headers.txt, 002_b5007e7d.headers.txt (empty).
- 003: GET https://sthjt.fujian.gov.cn/ (Fujian Department of Ecology and Environment 福建省生态环境厅 home page) -> HTTP 200, 143,899 bytes, saved 003_3f1a9101.html.
  The home page links (picture links near the bottom):
    * https://wryfb.fjemc.org.cn/  title "福建省污染源监测信息综合发布平台" (Fujian Pollution Source Monitoring Information Comprehensive Publication Platform)  <- the target platform, official link is HTTPS
    * http://220.160.52.213:10053/idp-province/#/home  title "福建省企业环境信息依法披露" (Fujian statutory enterprise environmental information disclosure - annual reports, not hourly data)
    * https://shj.fjemc.org.cn//AutoData/Business/DataPublish_FJ/index.html#!/ranking  "福建省地表水水质实时信息公开系统" (surface water quality, not relevant)
    * http://120.35.30.208:10055/kqzl-fb/ "福建省空气质量监测" (ambient air quality, not relevant)
    * https://fjsty.fjeec.cn:10060/tpf/#/tpfIndex "碳排放信息报送平台" (carbon emissions reporting platform, for companies)
- 004, 005: GET https://wryfb.fjemc.org.cn/ -> status 0, "curl exit 28: Connection timed out after 15 s" both times (first try + one --retry-failed). Files 004_6ea74788.headers.txt, 005_6ea74788.headers.txt (empty).
- DNS (nslookup via local resolver, not a request to the platform): wryfb.fjemc.org.cn -> 120.35.29.164. So the name resolves; the TCP connection to ports 80 and 443 gets no answer from this connection.
- Reference (WebFetch of agency notice 闽环保科〔2015〕150号, sthjt.fujian.gov.cn/.../t20160105_424183.htm): from 2016 the self-monitoring system is
  管理平台 (management platform) http://wrygl.fjemc.org.cn, 企业平台 (enterprise data-entry platform) http://zxjc.fjemc.org.cn, 信息发布平台 (public publication platform) http://wryfb.fjemc.org.cn.
  The pre-2016 publication platform was http://218.66.59.96:8080/zxjcfb.
- Reference (third party, epmap.org/selfmonitorplatform): lists Fujian as still using a provincial platform ("省级平台"), history window "3年" (3 years). Lead only, not verified.
- 006: GET http://120.35.30.208:10055/kqzl-fb/ (ambient air quality site "福建省空气质量监测", linked from agency home page; used only as a reachability diagnostic for the neighbouring address block) -> status 0, connection timed out after 15 s.
- 007: GET http://220.160.52.213:10053/idp-province/ ("福建省企业环境信息依法披露" statutory enterprise environmental information disclosure system, linked from agency home page) -> status 0, connection timed out after 15 s.
- 008: GET http://218.66.59.96:8080/zxjcfb (pre-2016 self-monitoring publication platform from the 2015 notice) -> status 0, connection timed out after 15 s.
- DNS: zxjc.fjemc.org.cn and wrygl.fjemc.org.cn -> 120.35.29.164 (same address as wryfb); shj.fjemc.org.cn -> 220.160.53.29; fjsty.fjeec.cn -> 120.35.30.208.
- Pattern so far: the agency's own website (sthjt.fujian.gov.cn, served from 124.232.185.48) loads in 1.6 s; every Fujian-hosted data system tried (4 different addresses: 120.35.29.164, 120.35.30.208, 220.160.52.213, 218.66.59.96) gives a TCP connection timeout. No block page, CAPTCHA or sign-in was ever seen - there was simply no answer.
- 009: GET https://sthjt.fujian.gov.cn/ztzl/ (agency "专题专栏" special-topics page) -> HTTP 200, saved 009_40872d88.html. Lists the same external systems as the home page; the only pollution-source monitoring one is
  https://wryfb.fjemc.org.cn/ "福建省污染源监测信息综合发布平台". No separate automatic-monitoring (在线监测) disclosure site is linked.
- 010: GET http://www.fuzhou.gov.cn/zgfzzt/shbj/ (Fuzhou Municipal Ecology and Environment Bureau 福州市生态环境局) -> HTTP 200 (redirect to https), saved 010_be3c4827.html.
  No municipal platform for power-plant monitoring data is linked. Only monitoring-data link: https://ljgk.envsc.cn/ "垃圾焚烧厂自动监测数据公开专栏" (national waste-incinerator disclosure site; not relevant to coal plants).
- WebSearch found no evidence that Fujian has moved public disclosure to the national platform (全国污染源监测数据管理与共享系统 wryjc.cnemc.cn); not recorded as a Fujian platform. Unknown.
- 011: GET http://wryfb.fjemc.org.cn/page0.aspx?id=16XK9EYV-O1U2-RCYY-3RNO-Z1UJB8JKBFX0 (a public company page of the platform that appeared in web search results; used as a time-separated check about 20 minutes after request 001) -> status 0, connection timed out after 15 s. File 011_4bbe1c11.headers.txt (empty).
- 012: GET https://data.fujian.gov.cn/ (Fujian public open-data portal, linked as "数据开放" from the Fuzhou bureau page) -> status 0, connection timed out after 15 s. Not pursued further.
- WebSearch budget for the whole workflow ran out at this point, so no further searching for alternative addresses was possible.

## Result (2026-11-18)
- Platform (kind a+b in one site): 福建省污染源监测信息综合发布平台 (Fujian Pollution Source Monitoring Information Comprehensive Publication Platform), https://wryfb.fjemc.org.cn/ (120.35.29.164).
  Officially linked from the agency home page (003) and special-topics page (009). According to web search snippets (not tested) company pages carry basic information,
  the self-monitoring plan, monitoring points, and manual + automatic monitoring records for waste water, waste gas and noise.
- DOES NOT LOAD from this connection: 5 attempts (HTTP x2, HTTPS x2, a company page x1) between 17:38 and 18:00 all ended in a TCP connection timeout (no answer at all).
  This is a plain network failure, not a CAPTCHA / sign-in / block page, so no --stop was declared. Nothing about the data (fields, hourly resolution, history, plants, request recipe) could be tested: all UNKNOWN.
- Other Fujian-hosted official systems also time out from here (120.35.30.208:10055, 220.160.52.213:10053, 218.66.59.96:8080, data.fujian.gov.cn), while the agency website and the Fuzhou city website
  (both on CDN-type addresses) load normally. That pattern is consistent with these Fujian government data hosts not answering connections from outside mainland China, but that is an inference - no page said so.
- No separate provincial or municipal automatic-monitoring (在线监测 / 自动监控) public disclosure site was found for Fujian.
- No evidence found that Fujian sends the public to the national platform (wryjc.cnemc.cn); unknown.
- Target plants: none could be searched (platform unreachable).
- Request recipe for Phase 3: none (nothing loaded). Only working command is the entry-page test:
  python src/probe.py --tag fujian --url "https://wryfb.fjemc.org.cn/" --retry-failed
- Requests used: 12 of 80.

## Open questions
1. Does wryfb.fjemc.org.cn load from a mainland China connection (i.e. is this a geographic restriction or an outage)? Cannot be answered from this machine without a workaround, which the rules forbid.
2. If it does load elsewhere: does it publish hourly automatic-monitoring values (flow, O2, SO2, NOx, dust) or only daily averages / manual results, and how long is the history (a third-party page says 3 years - unverified)?
3. Whether the three Huaneng plants appear under the subsidiary names in plants.csv.
4. Fall-back for Fujian: national platform or IPE (tested by other agents).
