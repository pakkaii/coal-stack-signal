# Phase 2 notes: Jilin 吉林 province (tag "jilin")

All requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18.
WebSearch was NOT available in this run (the shared search budget was already used up), so platform addresses were
found only by following links on the agency's own website (吉林省生态环境厅 = Jilin Provincial Department of Ecology and Environment).

## Target plants (from plants.csv)
- Huaneng Power International 华能国际: 华能吉林发电有限公司长春热电厂 (Huaneng Jilin Power Generation Co Ltd, Changchun Thermal Power Plant), Changchun, 2x350 MW = 700 MW
- Huaneng Power International 华能国际: 华能吉林发电有限公司九台电厂 (Huaneng Jilin Power Generation Co Ltd, Jiutai Power Plant), Changchun (Jiutai), 2x670 MW = 1340 MW
- China Resources Power 华润电力: no plants in Jilin in plants.csv.

## Running log
1. GET http://sthjt.jl.gov.cn/ -> HTTP 200, 105 KB, saved 001_fc31c64d.html. Agency home page. Relevant links on it:
   - ./hjzl/wryjcxjcxx/ "污染源监测性监测信息" (pollution-source supervisory monitoring information)
   - ./hjzl/wryjcxjcxx/jlspwdwzxjcxxgkpt/ "吉林省排污单位自行监测信息公开平台" (Jilin Polluter Self-Monitoring Information Disclosure Platform)
   - ./hjsj/ "环境数据" (environmental data)
   - http://36.135.7.198:9015/index "企业环境信息依法披露系统" (enterprise environmental information statutory disclosure system; annual reports, not monitoring data)
   - http://permit.mee.gov.cn/... national permit platform (tested by another agent)

(Second session, same day, continuing. WebSearch again refused: "web search budget is used up". So discovery is limited to
links on official pages and to what other agents' saved files show.)

2. GET http://sthjt.jl.gov.cn/hjzl/wryjcxjcxx/jlspwdwzxjcxxgkpt/ -> HTTP 404 (002_a6100de1.html), and
3. GET http://sthjt.jl.gov.cn/hjzl/wryjcxjcxx/ -> HTTP 404 (003_12b388a4.html).
   Explanation: on the home page (001_fc31c64d.html, lines 1066 and 1073) both links sit inside HTML comments <!-- ... -->,
   i.e. the agency has switched off its "pollution-source monitoring information" section and its link to the
   吉林省排污单位自行监测信息公开平台 (Jilin Polluter Self-Monitoring Information Disclosure Platform). The pages no longer exist.
4. GET http://sthjt.jl.gov.cn/hjsj/ -> 200 (004_6b91a85d.html). "环境数据" (environmental data) section: only air quality AQI, PM2.5,
   water quality, 7-day air forecast, noise. No pollution-source / company monitoring link.
5. GET http://sthjt.jl.gov.cn/hjzl/ -> 200 (005_e9aa3f0a.html). "环境质量" (environmental quality) section: state-of-environment
   bulletins, air and water monthly reports, noise. No pollution-source monitoring sub-section any more.
6. GET http://sthjt.jl.gov.cn/kz/wzdt/ -> 200 (006_6b3de01c.html). Site map: no pollution-source monitoring entry.
7. GET http://sthjt.jl.gov.cn/kz/ss/index.html?q=自行监测 -> 200 (007_d20dc9dd.html). Agency site-search page (script driven).

Evidence from the national-platform agent's saved files (not my requests):
- data/raw/platforms/national/phase2/003_b74c80c4.js (router of https://wryjc.cnemc.cn/gkpt/): province code 220000 (Jilin 吉林) IS one of the
  23 codes the national public page accepts -> Jilin's self-monitoring disclosure is served by the national platform
  全国污染源监测数据管理与共享系统 (National Pollution Source Monitoring Data Management and Sharing System), page
  https://wryjc.cnemc.cn/gkpt/mainZxjc/220000 . That host is tested (and was stopped: request signature + CAPTCHA) by the national agent.
- data/raw/platforms/national/phase2/018_a4c88f29.js: the ministry's own table of separate provincial self-monitoring sites has
  no entry for 220000 Jilin.

8. POST https://haiyun.jl.gov.cn/irs/front/search (the agency site-search API that page 007 calls; JSON body
   {"code":"184f0750f67","searchWord":"自行监测信息公开平台","dataTypeId":"542","orderBy":"related","searchBy":"all","pageNo":1,"pageSize":10,...})
   -> 200 (008_b54a6915.json), 432 hits. Top hit: a 2017 "链接文档" (link document) titled 吉林省国家重点企业自行监测信息公开平台
   (Jilin National Key Enterprises Self-Monitoring Information Disclosure Platform), url /bsfw/ywpt/gjjkqy/ . No platform address in the record.
9. GET http://sthjt.jl.gov.cn/bsfw/ywpt/gjjkqy/ -> 404 (009_29fabe39.html). The link document has been removed.
10. GET http://sthjt.jl.gov.cn/bsfw/ywpt/ -> 404 (010_8855c388.html). The old "business platforms" list has been removed too.
11. Site search "自动监控数据公开" (automatic monitoring data disclosure) -> 200 (011_0d206bb3.json), 204 hits, all news items about
    inspections/crackdowns; no public data platform among the first 10.
12. GET http://sthjt.jl.gov.cn/zmhd/myzj/yjzj_415627/202207/t20220721_2167937.html -> 200 (012_7be5665f.html). A 2022 draft
    enforcement-capacity plan. It only NAMES the systems that exist: 吉林省国家重点监控企业自行监测信息公开平台 (the old provincial
    self-monitoring disclosure platform), 吉林省环境行政处罚及信用评价平台 (penalties and credit platform), "双随机、一公开" platform,
    and an internal 污染源在线监控系统 (pollution source online monitoring system, for enforcement staff). No web addresses.
13. Site search "全国污染源监测数据管理与共享系统", newest first -> 200 (013_7f509e0b.json), 68 hits. The agency's press conference of
    2025-10-31 says self-monitoring of key polluters in the province is supervised "依托全国排污许可管理平台、全国污染源监测管理信息系统"
    (relying on the national permit platform and the national pollution source monitoring information system). Consistent with
    Jilin having moved to the national platform.
14. Site search "污染源在线监测数据发布" (publication of pollution source online monitoring data) -> 200 (014_99e075cf.json), 49 hits,
    none is a public data platform (news about an internal "吉美蓝天" smart air platform, press conferences, permit Q&A).
15. GET http://sthjj.changchun.gov.cn/ -> DNS failure "Could not resolve host" (015, headers file only). This host name was my guess; wrong name.
16. GET http://www.changchun.gov.cn/ -> 200 (016_0b992150.html). City portal; gives the bureau's real address http://hjj.changchun.gov.cn/ .
17. GET http://hjj.changchun.gov.cn/ -> 200 (017_d00e1d7c.html). 长春市生态环境局 (Changchun Ecology and Environment Bureau) home page.
    Only pollution-source link: ./ztzl/wryhjjgxxgk/zdwryjdxjcxx/ (重点污染源监督性监测信息 = supervisory monitoring of key pollution sources).
18. GET http://hjj.changchun.gov.cn/ztzl/wryhjjgxxgk/ -> 200 (018_68e585d2.html). Section 污染源环境监管信息公开 (pollution source supervision
    information disclosure): a list of documents (yearly lists of key supervised units, yearly "监督性/执法监测数据" = government spot-check
    monitoring results for 2019-2025). These are once-a-year documents, not hourly data, and there is no link to an automatic-monitoring platform.
19. GET http://hjj.changchun.gov.cn/bsfw/ywpt/ -> 200 (019_10ccd165.html). Bureau's platform list: national permit platform, national
    radiation filing system, Jilin hazardous-waste platform, EIA filing. No monitoring-data platform.
