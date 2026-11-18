# Henan 河南 - Phase 2 source check - running notes

Tag: henan. Request budget: 80. All requests made with src/probe.py from this machine (Singapore connection). Date of testing: 2026-11-18.

## Target plants (from plants.csv, province "Henan 河南")
| Company | Plant | Operating subsidiary (name a platform would list) | City | Coal MW |
|---|---|---|---|---|
| China Resources Power 华润电力 | Dengfeng 登封 | 华润电力登封有限公司 (China Resources Power Dengfeng Co Ltd) | Zhengzhou 郑州 | 1840 |
| China Resources Power 华润电力 | Jiaozuo Longyuan 焦作龙源 | 华润电力焦作有限公司 (China Resources Power Jiaozuo Co Ltd) | Jiaozuo 焦作 | 1320 |
| China Resources Power 华润电力 | Shouyangshan 首阳山 | 河南华润电力首阳山有限公司 (Henan CR Power Shouyangshan Co Ltd) | Luoyang 洛阳 | 1200 |
| China Resources Power 华润电力 | Gucheng 古城 | 河南华润电力古城有限公司 (Henan CR Power Gucheng Co Ltd) | Zhumadian 驻马店 | 600 |
| Huaneng Power International 华能国际 | Qinbei 沁北 | 华能沁北发电有限责任公司 (Huaneng Qinbei Power Generation Co Ltd) | Jiyuan 济源 | 4400 |
| Huaneng Power International 华能国际 | Luoyang 洛阳 | 华能洛阳热电有限责任公司 (Huaneng Luoyang Thermal Power Co Ltd) | Luoyang 洛阳 | 700 |
| Huaneng Power International 华能国际 | Mianchi 渑池 | 华能渑池热电有限责任公司 (Huaneng Mianchi Thermal Power Co Ltd) | Sanmenxia 三门峡 | 700 |

## Discovery (WebSearch, not from this connection - leads only)
- Eight WebSearch queries (Chinese and English) for the Henan self-monitoring disclosure platform (企业自行监测信息公开/发布平台) and the automatic-monitoring disclosure platform (自动监控数据公开) returned no platform address. Only indirect documents.
- Plan: load the agency's own website (河南省生态环境厅 Henan Department of Ecology and Environment, sthjt.henan.gov.cn) with probe.py and look for the links it publishes.

## Requests log (chronological)
1. GET https://sthjt.henan.gov.cn/ (Henan Department of Ecology and Environment 河南省生态环境厅 home page)
   -> HTTP 403, 1.6 KB block page. Text set by its script: "抱歉，您的请求被阻断了 / Sorry, you have been blocked", "您无法继续访问 / You are unable to access", with a Request-ID and the caller's IP. Headers show a CDN ("x-via ... Cdn Cache Server V2.0", "Ws-Action: com").
   Saved: 001_369e623a.html, 001_369e623a.headers.txt
   STOP RULE APPLIED (block page). Host sthjt.henan.gov.cn declared stopped with probe.py --stop. No further requests to it. Not worked around.
   Consequence: the agency's own link list could not be read from this connection, so platform addresses must come from other leads.
2-3. GET http://222.143.24.250:98/ (lead: address long used for the Henan self-monitoring publication platform; a 2019 agency notice seen in search results ends its platform address with ":98/")
   -> connection timed out after 15 s, twice (second try with --retry-failed). No response body. Headers files 002_2978830b.headers.txt, 003_2978830b.headers.txt (empty of content).
4. GET http://222.143.24.250:8247/ (lead: third-party Zhihu list gives this as Henan's "enterprise environmental information legal disclosure system" 企业环境信息依法披露系统 - annual reports, not hourly data)
   -> connection timed out after 15 s. 004_546a284b.headers.txt
5. GET https://sthj.nanyang.gov.cn/2022/12-27/335627.html (Nanyang municipal bureau 南阳市生态环境局 page titled "河南省排污单位自行监测信息公开平台 / Henan polluter self-monitoring disclosure platform", found by WebSearch)
   -> HTTP 403, same block page as request 1, same CDN IP. Saved 005_c6fb6ef5.html. Host declared stopped.
   Observation: both Henan government web hosts tried (provincial and municipal) sit behind one CDN that blocks this connection.

## Leads from third-party pages (not from this connection)
- h2o-china.com reprint of the 2018 provincial notice: enterprises must publish self-monitoring results on the national platform (全国污染源监测信息与管理平台) and on the "Henan pollution source environmental monitoring information platform" (河南省污染源环境监测信息平台). No URL in the reprint.
- epmap.org/selfmonitorplatform (third-party availability table, "updated to 2025-10-20"): Henan row says "provincial platform - manual only" (省级平台-仅手工) and "only manual monitoring data is published; more monitoring data is published through an APP" (仅公开手工监测数据，更多监测数据通过APP公开). No URL given.
- WebSearch summary of the agency site (not loaded from here): home page lists "河南省排污单位自行监测信息公开平台" (Henan polluter self-monitoring disclosure platform) and "排污单位执法监测信息公开平台" (enforcement-monitoring disclosure platform) under business systems.
- WebSearch (extended) result summary: server 222.143.24.250 hosts several Henan agency systems on different ports: :8000 EIA registration, :8208 heavy-pollution performance grading, :8247/home/home enterprise environmental information legal disclosure system (企业环境信息依法披露系统), :97 the 2013 "state key monitored enterprises self-monitoring publication platform". (Leads only.)
- NOTE: the shared WebSearch budget for this run ran out at this point; no further searches were possible.

6. GET http://222.143.24.250:8247/ retry -> timed out again (15 s). 006_546a284b.headers.txt (empty)
7. GET http://222.143.24.250:97/ -> timed out (15 s). 007_16c03b10.headers.txt (empty)
8. GET https://hbj.jiyuan.gov.cn/ (Jiyuan municipal bureau 济源产城融合示范区生态环境局; Jiyuan is the city of Huaneng Qinbei)
   -> HTTP 200, 68.6 KB, loads normally from here (different server, 221.13.152.231, not the blocking CDN). Saved 008_7f870a92.html
   Links published on this agency page (the current official addresses):
     http://222.143.24.250:8215/  "河南省排污单位自行监测信息公开" / "河南省污染源自行监测信息公开" (Henan polluter / pollution-source self-monitoring information disclosure)  <- candidate (a)
     http://222.143.24.250:8210/  "河南省排污单位执法监测信息公开" (Henan polluter enforcement-monitoring information disclosure; government spot checks, not hourly CEMS)
     http://permit.mee.gov.cn/... national pollution-permit public system
   No link on this page to a separate automatic-monitoring (自动监控) data disclosure site.
   Context in 008: these links sit in the home-page block headed "业务信息系统" (business information systems).
9-10. GET http://222.143.24.250:8215/ (official current address of the self-monitoring disclosure platform)
   -> connection timed out after 15 s, twice (second with --retry-failed). 009_1e851b6a.headers.txt, 010_1e851b6a.headers.txt (empty)
11. GET http://222.143.24.250:8210/ (enforcement-monitoring disclosure platform)
   -> connection timed out after 15 s. 011_d1578068.headers.txt (empty)
   RESULT SO FAR: every attempt to reach server 222.143.24.250 from this connection timed out at the connection stage (8 attempts, ports 97, 98, 8210, 8215, 8247), while other Chinese hosts answered within seconds in the same session. No page, no CAPTCHA, no sign-in wall was ever seen because nothing came back at all.

## Continuation (second session, same day, from 22:20 Beijing time)
- WebSearch was still unavailable (shared search budget used up), so no new discovery by search was possible. Leads below come only from pages saved by probe.py.
12. GET https://sthjj.zhengzhou.gov.cn/ (Zhengzhou municipal bureau 郑州市生态环境局; city of CR Power Dengfeng)
   -> HTTP 200, 58.5 KB, loads normally (server 222.143.52.131). Saved 012_f782ec74.html
   Links to monitoring-data platforms on it: none. Only IP-address links are a noise system (http://222.143.24.250:8236/NoiseFB/#/index) and the national complaints site. No link to :8215 and no automatic-monitoring (自动监控) disclosure link.
13. GET https://sthjj.zhengzhou.gov.cn/action.jspx?tpl=sjfb ("数据发布" data publication page of the Zhengzhou bureau)
   -> HTTP 200, 36 KB. Saved 013_cb4ff456.html. Content: air-quality forecast/daily monitoring widgets (app.zhengzhou.gov.cn/api/zzepb/...), drinking-water reports, yearly bulletins. No pollution-source (stack) monitoring data and no link to one.
14. GET http://www.hnep.gov.cn:8215/ (same platform port, by the agency's old domain name; 008 still publishes a www.hnep.gov.cn:8000 link)
   -> DNS failure: "Could not resolve host: www.hnep.gov.cn". 014_c117d2c8.headers.txt (empty). The old domain no longer resolves from here.
15. GET https://sthjj.ly.gov.cn/ (guess at the Luoyang municipal bureau 洛阳市生态环境局 hostname, from the usual naming pattern - unverified)
   -> DNS failure: "Could not resolve host". 015_de97a8f6.headers.txt (empty). No further hostname guessing was done (no source for the real address without WebSearch).
16. GET https://hbj.jiyuan.gov.cn/kyxz/hjyw/t1012533.html (Jiyuan bureau news item dated 2026-11-12, "监测管理平台专题培训" training on the monitoring management platform)
   -> HTTP 200, 46.9 KB. Saved 016_35db40b8.html. It says the bureau trained enterprises on the "生态环境监测管理服务平台" (ecological-environment monitoring management service platform), covering the "生态环境手工监测系统" (manual-monitoring system: monitoring plans, data entry, public disclosure 信息公开公示), ahead of that platform "going live" (顺利上线). No web address is given. This fits the third-party note that Henan's public platform shows manual (手工) monitoring results only.
17-19. GET http://hbj.jiyuan.gov.cn/14196/17078/index.html -> script redirect page (017_9650a09c.html) -> .../17077/ (018_8e2c0b43.html, another script redirect) -> .../17077/17087/ (019_d22d0482.html, HTTP 200, 8 KB, "工作概况" work overview only).
   No section on pollution-source or automatic-monitoring data disclosure found. Chase ended here.
- WebFetch of third-party reference page https://www.epmap.org/selfmonitorplatform (not from this connection; a lead only), re-read: Henan row = "省级平台-仅手工" (provincial platform, manual only); note "仅公开手工监测数据，更多监测数据通过APP公开" (only manual monitoring data is published; more monitoring data is published through an APP); no URL and no APP name given; page update date 2025-10-30.

## RESULT (Henan, from this machine in Singapore, 2026-11-18) - 19 of 80 requests used
1. Candidate (a) 河南省排污单位自行监测信息公开(平台) / Henan polluter self-monitoring information disclosure platform, http://222.143.24.250:8215/ (address published on the Jiyuan bureau home page, saved 008): DOES NOT LOAD. Connection timed out twice (009, 010). Every other port tried on the same server also timed out (97, 98, 8210, 8247: files 002-004, 006, 007, 011). Nothing came back, so no CAPTCHA, sign-in wall or block page was seen on it; registration need, fields, time resolution and history are all UNKNOWN (not tested, because untestable).
2. 河南省排污单位执法监测信息公开 / Henan polluter enforcement-monitoring disclosure, http://222.143.24.250:8210/: timed out (011). (Government spot-check results, not hourly CEMS, by its title.)
3. Candidate (b), a separate public site for automatic/online monitoring (自动监控) data of key polluters: NOT FOUND. No link to one on the two municipal bureau pages that load (008 Jiyuan, 012/013 Zhengzhou). The provincial agency website, where such a link would normally be, returns a block page from here (001). WebSearch gave no address before the search budget ran out. Third-party lead says hourly/automatic data in Henan is shown through a mobile APP rather than a website (unverified, APP not named).
4. National platform (全国污染源监测数据管理与共享系统, wryjc.cnemc.cn): a 2018 provincial notice (third-party reprint, lead only) tells Henan enterprises to publish there as well. Not tested here (assigned to another agent).
5. Block pages (stop rule applied, hosts declared stopped, not worked around): https://sthjt.henan.gov.cn/ (001) and https://sthj.nanyang.gov.cn/... (005), both HTTP 403 "抱歉，您的请求被阻断了 / Sorry, you have been blocked" from the same CDN address 138.113.117.184.
6. Target plants: none could be searched for on any Henan platform (found = not_searched for all seven).
7. Request recipe for Phase 3: NONE. No endpoint was ever reached, so there is nothing to describe.

## Open questions for the project owner
- Is 222.143.24.250 reachable from a mainland connection at all right now (the links are current on a 2026 agency page), i.e. is this a filter on overseas addresses or a server fault? Cannot be answered from here.
- Does a public web site for Henan automatic-monitoring (hourly) data exist at all, or only the mobile APP mentioned by the third-party table? Needs WebSearch (budget was exhausted) or a person who can read the agency's site from inside China.
- Whether Henan plants' hourly data appear on the national platform or on IPE is for the agents testing those hosts.
