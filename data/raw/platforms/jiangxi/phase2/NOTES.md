# Jiangxi 江西 - Phase 2 source check notes (tag: jiangxi)

Tested from this machine (Singapore) on 2026-11-18 with src/probe.py only.

## Target plants (from plants.csv; all Huaneng Power International 华能国际; no China Resources Power plants in Jiangxi)
| plant (EN) | plant (CN) | operating subsidiary (CN / EN) | city | coal MW |
|---|---|---|---|---|
| Ruijin power station | 华能瑞金发电厂 | 华能秦煤瑞金发电有限责任公司 / Huaneng Ruijin Power Generation Co Ltd | Ganzhou 赣州 | 2700 (2x1000, 2x350) |
| Jinggangshan power station | 华能井冈山发电厂 | 华能国际电力股份有限公司井冈山电厂 / Huaneng Power International Inc Jinggangshan Power Plant | Ji'an 吉安 | 1920 (2x660, 2x300) |
| Anyuan power station | 华能安源发电厂 | 华能安源发电有限责任公司 / Huaneng Anyuan Power Generation Co Ltd | Pingxiang 萍乡 | 1320 (2x660) |

## Leads from web search (NOT results; search engine runs elsewhere)
- Agency "business systems" page 业务系统: http://sthjt.jiangxi.gov.cn/col/col42223/index.html (lists 企业自行监测数据上报 = enterprise self-monitoring data reporting).
- Third-party list (zhihu.com/p/617954552) gives a Jiangxi address http://111.75.227.203:15000/ (context: enterprise environmental information disclosure 企业环境信息依法披露, not CEMS).
- epmap.org/selfmonitorplatform (third-party availability table): Jiangxi row has NO provincial self-monitoring URL and blank availability, which the page's footnote says means the provincial self-monitoring disclosure platform is discontinued; manual-monitoring data then only via national permit platform permit.mee.gov.cn.
- ifeng Jiangxi news 2025-02-06: Jiangxi enterprise self-monitoring management system 江西省企业自行监测管理系统 has 11,000+ companies, feeds the national system 全国污染源监测数据管理与共享系统; no URL, no statement that the public can view data.
- Jiangxi Regulation on Pollution Source Automatic Monitoring Data Management 江西省污染源自动监测数据管理条例 (2025): province runs one unified automatic monitoring platform 全省统一自动监控平台.

## Request log (probe.py)
1. GET http://sthjt.jiangxi.gov.cn/ -> curl 28 connection timed out after 15 s (001_4c320d91.headers.txt, no body)
2. same URL, --retry-failed -> timed out again (002_4c320d91.headers.txt)
3. GET https://sthjt.jiangxi.gov.cn/col/col42223/index.html (agency business-systems page) -> timed out (003_a3f29014.headers.txt). DNS does resolve (59.63.125.18), so this is a connection timeout, not a DNS failure.
   Per web-search snippets (not seen from here) that page lists: 企业自行监测数据上报 (enterprise self-monitoring data reporting), 江西省环境质量信息发布平台 (ambient quality release platform), 江西省危险废物监管平台 (hazardous waste), 江西省垃圾焚烧厂自动监测数据公开平台 (waste-incinerator automatic monitoring disclosure - incinerators only, not coal plants), 全国排污许可证管理信息平台 (national permit platform). No general CEMS disclosure platform is listed in the snippets.
   A WebFetch of that agency page was refused by the tool permission system; not retried by other means.
4-5. GET http://111.75.227.203:15000/ (third-party-listed Jiangxi enterprise environmental information disclosure system) -> timed out twice (004_9b98a67b.headers.txt, 005_9b98a67b.headers.txt)
6. GET http://111.75.227.203:8000/jxout/ (same IP, agency external web app seen in a Nanchang notice link) -> timed out (006_e174f07f.headers.txt)
7. GET http://111.75.227.207:19500/ (older address, unverified lead for the former self-monitoring release platform) -> timed out (007_b174aecc.headers.txt)

Context: logs/probe_index.jsonl shows other hosts (wryjc.cnemc.cn, ipe.org.cn, gdee.gd.gov.cn, sthjt.jiangsu.gov.cn ...) answering 200 from this machine at the same time, so the timeouts are specific to these Jiangxi hosts, not a local network fault.

## Continuation (second session, same day) - requests 8-21 were made by the earlier session but not yet written up
8. GET https://sthjj.ganzhou.gov.cn/ (Ganzhou municipal ecology bureau 赣州市生态环境局; Ruijin plant is in Ganzhou) -> HTTP 200, 31 KB (008_2d522d2a.html). Loads fine from Singapore (served by a CDN).
9. GET .../gzssthjj/wzdt/wzdt.shtml (site map 网站地图) -> 200 (009_26766ed8.html). Relevant links: 污染源监管信息公开 (pollution source supervision disclosure, a news column), 生态环境质量信息发布系统 (ecological environment quality information release system) at https://111.75.255.25:8000/eipp/, 企业环境信息依法披露专栏 (enterprise environmental information statutory disclosure column). No link to any automatic-monitoring (CEMS) data platform.
10-12. Ganzhou columns 污染源监管信息公开 -> 污染源基本信息 (pollution source basic information, 011_3d625770.html) and 污染源监测 (pollution source monitoring, 012_41a3de64.html) -> 200. Contents are monthly/half-yearly notices on enforcement monitoring 执法监测 (government spot checks), not hourly CEMS data and no data platform link.
13. GET https://111.75.255.25:8000/eipp/ (Jiangxi ecological environment quality information release system, linked from Ganzhou site map) -> connection timed out (013_c1fcf285.headers.txt). (Ambient air/water quality system, not stack data, in any case.)
14-16. Ganzhou statutory disclosure column and the 2026 list notice (014_aa5da800.html, 016_1e9cbf15.html) -> 200; no platform address in the page text (the list itself is a PDF attachment, not fetched).
15. Ganzhou 数据服务 (data services) column -> 200, a redirect stub to /gzssthjj/c103299/common_list.shtml (015_8b67d007.html), target not fetched.
17. Ganzhou copy of the press-conference transcript on the Jiangxi Regulation on Pollution Source Automatic Monitoring Data Management 江西省污染源自动监测数据管理条例 (2025-06-26) -> 200 (017_a6ce61f2.html). Mentions "social supervision 社会监督" in general terms; gives no public platform address.
18. GET https://sthjj.jian.gov.cn/ (guessed Ji'an bureau host) -> DNS failure, host does not exist (018_34ee2717.headers.txt).
19. GET https://sthjj.pingxiang.gov.cn/ (Pingxiang municipal ecology bureau 萍乡市生态环境局; Anyuan plant is in Pingxiang) -> HTTP 200 but the body is ONLY an anti-bot script loader (/ob_k8D2mP7sV4nQ9/js/index-*.js, token in a meta tag, ob_sid cookie), no content (019_9b047580.html). STOP RULE APPLIED: host declared stopped with probe.py --stop; script not fetched or run; no further requests to that host.
20. GET https://data.jiangxi.gov.cn/ (provincial open-data portal, guessed host) -> connection timed out (020_baf40086.headers.txt).
21. GET https://www.jiangxi.gov.cn/ (provincial government portal) -> connection timed out (021_9826345b.headers.txt).

Pattern so far: every host on the Jiangxi provincial government network (sthjt.jiangxi.gov.cn, www.jiangxi.gov.cn, data.jiangxi.gov.cn, 111.75.227.203, 111.75.227.207, 111.75.255.25) times out from this Singapore connection, while a municipal site on a commercial CDN (Ganzhou) loads. This looks like the provincial network silently dropping overseas connections; it is a result, not something to work around.
22. GET https://sthjj.ganzhou.gov.cn/gzssthjj/c103299/common_list.shtml (Ganzhou 数据服务 data services -> 污染源监测 pollution source monitoring) -> 200 (022_dde42c65.html). Same enforcement-monitoring notices; the only external data link is the national waste-incinerator platform 生活垃圾焚烧发电厂信息 (ljgk.envsc.cn, incinerators only, not coal plants; not requested). No Huaneng 华能 mention in any saved Ganzhou page.
23. Retry of https://sthjt.jiangxi.gov.cn/col/col42223/index.html at 22:28 (4.7 hours after the first attempt) -> timed out again (023_a3f29014.headers.txt). The provincial agency timeout is persistent.
24. Retry of http://111.75.227.207:19500/ -> timed out again (024_b174aecc.headers.txt).

## Web search
The shared WebSearch budget for this run was exhausted before this session could search again (the tool refused both queries). So the search for a current address of a Jiangxi automatic-monitoring (CEMS) public disclosure page rests on the earlier session's leads only. Not worked around.

## Conclusion for Jiangxi (requests used: 24 of 80)
- Platform kind (a), enterprise self-monitoring disclosure: no working provincial public platform found. Leads say the provincial release platform is discontinued and Jiangxi enterprises report through the provincial 江西省企业自行监测管理系统 (Jiangxi enterprise self-monitoring management system) into the national system 全国污染源监测数据管理与共享系统 (wryjc.cnemc.cn). Recorded as "uses_national_platform", loads "not_tested" here (tested under tag "national").
- Platform kind (b), automatic monitoring disclosure: no public provincial address found. The 2025 regulation describes one province-wide automatic monitoring platform 全省统一自动监控平台 but no public URL was found, and every provincial-network host tried timed out.
- Old/candidate provincial addresses 111.75.227.203:15000, 111.75.227.203:8000/jxout/, 111.75.227.207:19500: all timed out (twice for :15000 and :19500).
- Municipal: Ganzhou bureau loads but has no CEMS data; Pingxiang bureau shows an anti-bot script challenge (stopped); Ji'an bureau host unknown (guessed name does not resolve).
- No company list, no plant lookup, no hourly data, no history test and no request recipe could be produced. Nothing was bypassed.

## Request recipe for Phase 3
None. No Jiangxi platform returned any data from this connection.

## Open questions
- Is there a current public address for Jiangxi automatic-monitoring data (for example on the agency's 业务系统 page), and does it answer from a mainland connection? Could not be checked from here.
- Real host name of the Ji'an 吉安 municipal ecology bureau site.
