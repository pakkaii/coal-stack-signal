# Yunnan 云南 - Phase 2 source check notes (TAG yunnan)

Date of test: 2026-11-18. Machine: Singapore connection. All requests via src/probe.py.

## Target plants (from plants.csv)
- Huaneng Power International 华能国际: 华能云南滇东能源公司滇东电厂 (Diandong power station), operating subsidiary 华能云南滇东能源有限责任公司 (Huaneng Yunnan Diandong Energy Co Ltd), Qujing 曲靖 (Fuyuan county 富源县), 4x600 MW = 2400 MW.
- Huaneng Power International 华能国际: 华能云南滇东雨汪能源公司雨汪电厂 (Diandong Yuwang power station), operating subsidiary 云南滇东雨汪能源有限公司 (Yunnan Diandong Yuwang Energy Co Ltd), Qujing 曲靖, 2x600 MW = 1200 MW.
- China Resources Power 华润电力: no Yunnan rows in plants.csv.

## Discovery (WebSearch, leads only)
- Five WebSearch queries for the Yunnan self-monitoring / automatic-monitoring disclosure platform returned no Yunnan platform address. Next: read the agency's own site sthjt.yn.gov.cn via probe.py.

## Requests log (append)
- seq 1: GET https://sthjt.yn.gov.cn/ -> 200, 124 KB, saved 001_74a00b35.html. Home page of 云南省生态环境厅 (Yunnan Department of Ecology and Environment). In the 污染源监测 (pollution source monitoring) list it links "云南省排污单位污染源自动监控信息公开平台" (Yunnan polluting-unit pollution-source automatic monitoring information disclosure platform) -> http://183.224.17.39:19268 . Other unlabeled image links: http://220.163.62.151:10085/zhywglptQyd/frontal/index.html#/home/index , http://183.224.17.39:19292/home , http://112.112.4.82:13808/views/environment/index.html (environment quality), http://www.ynsem.com.cn/ (Yunnan Ecological Environment Monitoring Centre).
- seq 2: GET http://183.224.17.39:19268 -> NO RESPONSE. curl exit 28 "Connection timed out after 15001 milliseconds" (TCP connect never completed). Headers file 002_490284f0.headers.txt (no body saved).
- seq 3: same URL with --retry-failed -> again curl exit 28 connection timed out after 15 s. 003_490284f0.headers.txt. Per rules no third attempt at this URL.
- seq 4: GET https://sthjt.yn.gov.cn/xxgk/hjjcyxxh/wryjc/ -> 200, saved 004_2af5d7a9.html. The agency's 污染源监测 (pollution source monitoring) column: 11 items, only platform link is again http://183.224.17.39:19268 ; no link to a separate 自行监测 (self-monitoring) platform and no mention of wryjc.cnemc.cn.
- WebSearch (2 more queries, exact platform name and IP addresses): nothing found.
- seq 5: GET http://183.224.17.39:19292/home (unlabeled image link on agency home page; same IP as the platform, other port) -> curl exit 28 connection timed out after 15 s. 005_1d248686.headers.txt.
- seq 6: GET http://www.ynsem.com.cn/ (云南省生态环境监测中心, Yunnan Ecological Environment Monitoring Centre) -> curl exit 28 connection timed out after 15 s. 006_d69e8af7.headers.txt.
- seq 7: GET http://220.163.62.151:10085/zhywglptQyd/frontal/index.html (unlabeled image link on agency home page) -> curl exit 28 connection timed out after 15 s. 007_862ec676.headers.txt.
- Pattern so far: the agency website sthjt.yn.gov.cn (served from 193.119.15.11) loads; every Yunnan-hosted bare-IP service and the monitoring centre site time out at TCP connect from this Singapore connection.
- WebSearch lead: the agency's 环境质量 (environment quality) page https://sthjt.yn.gov.cn/hjzl/ is said to list "云南省国家重点监控企业废气自动监控数据" (automatic monitoring data, waste gas, national key monitored enterprises). To test.
- seq 8: GET https://sthjt.yn.gov.cn/hjzl/ -> 200, saved 008_84b12afd.html. 环境质量 (environment quality) page links the same platform with its in-app route: http://183.224.17.39:19268/#/station (link date shown 2024.07.26). Two older entries are commented out in the HTML: partial/fs.aspx "云南省国家重点监控企业废水自动监控数据" (waste water automatic monitoring data, national key monitored enterprises) and partial/fq.aspx "云南省国家重点监控企业废气自动监控数据" (waste gas automatic monitoring data) -> the older agency-hosted pages appear retired in favour of the 19268 platform.
- seq 9: GET https://sthjt.yn.gov.cn/hjzl/partial/fq.aspx (legacy waste-gas page, commented-out link) -> HTTP 404 nginx, saved 009_312f5652.html. Legacy page is gone.
- Third-party lead (WebFetch of https://www.epmap.org/selfmonitorplatform , an NGO-style status table "排污单位自行监测数据公开平台可用性统计" = availability statistics for self-monitoring disclosure platforms, table dated 2025-10-20): Yunnan row says 省级平台 (provincial platform), history limit 1天 (one day), note "仅公开自动监测实时数据，无历史数据" (only real-time automatic monitoring data is published, no historical data). No URL given. Its legend says manual monitoring data can be looked up on the national permit platform (排污许可平台, permit.mee.gov.cn). THIS IS A LEAD ONLY, NOT TESTED FROM HERE.
- seq 10: GET https://sthjj.qj.gov.cn/ (曲靖市生态环境局, Qujing Municipal Ecology and Environment Bureau; address first guessed, then confirmed as the official domain by WebSearch) -> curl exit 6 "Could not resolve host" (DNS failure). 010_e2010b26.headers.txt.
- seq 11: same URL --retry-failed -> again DNS failure. 011_e2010b26.headers.txt.
- seq 12: GET https://www.qj.gov.cn/html/zdlyxxgk/ggqsydwxx2/hjbh/ (Qujing city government portal, environmental protection column, URL from WebSearch) -> HTTP 404 nginx, 138 bytes, saved 012_2d4f333a.html. Not pursued further (no municipal monitoring-data platform identified).
- seq 13: GET https://sthjt.yn.gov.cn/xxgk/hjjcyxxh/jcgl/ (agency 监测管理 = monitoring management column) -> 200, saved 013_dd625e56.html. 12 items, none about 自行监测 (self-monitoring) disclosure, no link to cnemc.cn or any other platform.
- WebSearch budget for the whole workflow ran out at this point (tool refused further searches), so no more discovery searches were possible.

## Conclusions (2026-11-18, from the Singapore connection)

### Platform 1 (kind b): 云南省排污单位污染源自动监控信息公开平台 (Yunnan polluting-unit pollution-source automatic monitoring information disclosure platform)
- Address published by the agency: http://183.224.17.39:19268 (home page and 污染源监测 column), http://183.224.17.39:19268/#/station (环境质量 page). Link dated 2024.07.26 on the agency site (008_84b12afd.html).
- Result: DOES NOT LOAD from here. Two attempts, both "Connection timed out after 15 s" at TCP connect (002_490284f0.headers.txt, 003_490284f0.headers.txt). No HTTP response at all, so there is no CAPTCHA / sign-in / block page to report; cannot tell from here whether the server is down or filters non-mainland addresses. A second service on the same IP (port 19292) also timed out (005_1d248686.headers.txt), as did two other Yunnan-hosted addresses (006, 007).
- Nothing about fields, time resolution, history, company list or request recipe could be tested. All "unknown".
- Untested third-party lead (epmap.org table dated 2025-10-20): the Yunnan provincial platform shows only real-time automatic monitoring data with about one day of history. If true, it could not supply 2023-2025 history even from a connection that can reach it.
- No workaround attempted (no proxy, VPN, mirror, cache or archived copy), per the stop rules.

### Platform 2 (kind a): no separate Yunnan self-monitoring disclosure platform found
- The agency pages fetched (001, 004, 008, 013) carry no link to an 企业自行监测 (enterprise self-monitoring) platform and no link to wryjc.cnemc.cn. Legacy agency-hosted pages for key-enterprise automatic monitoring data (partial/fq.aspx, partial/fs.aspx) are commented out and return 404 (009_312f5652.html).
- Third-party lead only: manual self-monitoring data is expected on the national permit platform (permit.mee.gov.cn) / national system; not tested by this agent (national host is tested by another agent).

### Municipal (Qujing 曲靖)
- 曲靖市生态环境局 sthjj.qj.gov.cn: DNS does not resolve from here (010, 011). No municipal data platform identified.

### Target plants
- 华能云南滇东能源有限责任公司 (Huaneng Yunnan Diandong Energy Co Ltd; Diandong power station 2400 MW) - not searched (platform unreachable).
- 云南滇东雨汪能源有限公司 (Yunnan Diandong Yuwang Energy Co Ltd; Yuwang power station 1200 MW) - not searched (platform unreachable).

### Request recipe for Phase 3
- None. No endpoint could be observed. Requests used: 13 of 80.
