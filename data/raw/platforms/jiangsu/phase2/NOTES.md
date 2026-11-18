# Jiangsu 江苏 - Phase 2 source check notes (tag: jiangsu)

Started 2026-11-18. All requests via src/probe.py from this machine (Singapore). Budget 80.

## Target plants (from plants.csv)
China Resources Power 华润电力:
- 铜山华润电力有限公司 Tongshan China Resources Power (Xuzhou Pengcheng), Xuzhou, 2000 MW
- 华润电力（常熟）有限公司 CR Power (Changshu), Suzhou, 1950 MW
- 江苏南热发电有限责任公司 Jiangsu Nanre Power Generation, Nanjing, 1200 MW
- 南京化学工业园热电有限公司 Nanjing Chemical Park Thermal Power, Nanjing, 670 MW
- 徐州华鑫发电有限公司 Xuzhou Huaxin Power Generation, Xuzhou, 660 MW
- 南京华润热电有限公司 Nanjing Huarun Thermal Power, Nanjing, 660 MW
Huaneng Power International 华能国际:
- 华能太仓发电有限责任公司 Huaneng Taicang Power, Suzhou, 3900 MW (tracker figure)
- 华能淮阴第二发电有限公司 Huaneng Huaiyin No.2 Power Generation, Huai'an, 1320 MW
- 华能国际电力江苏能源开发有限公司南通电厂 Huaneng Nantong Power Plant, Nantong, 700 MW
- 华能南京热电有限公司 Huaneng Nanjing Thermal Power (two sites: Nanjing 640 MW, Liuhe 100 MW), Nanjing

## Discovery (WebSearch, leads only)
- WebSearch did not return a current URL for either platform. Provincial documents on sthjt.jiangsu.gov.cn name two systems:
  江苏省企业自行监测信息发布平台 (Jiangsu enterprise self-monitoring information publication platform) and
  江苏省重点污染源自动监控系统平台 (Jiangsu key pollution source automatic monitoring system platform).
- Lead from prior knowledge (NOT a result until tested): http://218.94.78.61:8080/newPub/web/home.htm (old self-monitoring publication platform).

## Request log
- 001/008 GET http://218.94.78.61:8080/newPub/web/home.htm -> connection timed out after 15 s, twice (001_fa8df994.headers.txt; retry seq 8). No response body. Old self-monitoring platform address does not answer from Singapore.
- 002 GET https://sthjt.jiangsu.gov.cn/ -> 200 (002_dc2127d9.html). Agency home page loads. Links to 环保脸谱 (enterprise "environmental face" rating) at ywxt.sthjt.jiangsu.gov.cn:18181.
- 003/004 header/footer scripts (003_16d19225.js, 004_f2a672d4.js): nav = 生态环境质量 (environment quality) col83804, 政务服务入口 (services) col83817.
- 005 col83817 (005_dc355ae0.html): service links; no self-monitoring platform link; has 江苏企业"环保脸谱"（一企一档） http://ywxt.sthjt.jiangsu.gov.cn:18181/ptl/entlogin (enterprise login - not touched).
- 006 col83804, 007 col83806 重点污染源 (key pollution sources) (007_3b1e69b8.html): only monthly "automatic monitoring system operation" bulletins (col83857) and waste-incinerator platform links (ljgk.envsc.cn). No coal-plant hourly data platform linked here.
- 009 GET http://ywxt.sthjt.jiangsu.gov.cn:18181/spsarchive-webapp/web/viewRunner.html?viewId=.../yfpl/views/home/index.js -> 200 (009_2d2edb9c.html), a shell that loads a view script.
- 010 GET .../sps/views/yfpl/views/home/index.js -> 200 (010_31cf3c6f.js). This is the "信息公开平台" (information disclosure platform) home. Menu includes
  自行监测信息发布 (self-monitoring information publication) -> https://hblp.jsshbt.cn/spsarchive-webapp/web/viewRunner.html?viewId=./sps/views/yfpl/views/infoPublic/index.js
  NOTE: the company search on this home view calls api/external/trace/getcaptcha (image CAPTCHA: traceImage/traceKey/traceValue) before opening a company's page (enterprisePublic view). That route is a CAPTCHA wall; NOT called.

## Continued (second session, same day). WebSearch was unavailable (shared search budget used up), so discovery from here uses only the agency's own pages and the platform's own scripts.
- 011 GET https://hblp.jsshbt.cn/spsarchive-webapp/web/viewRunner.html?viewId=./sps/views/yfpl/views/infoPublic/index.js -> 200 (011_baf4ae47.html). Shell page of 自行监测信息发布 (self-monitoring information publication); page title set by script: 江苏企业"环保脸谱"信息公开 (Jiangsu enterprise "environmental face" information disclosure).
- 012 page script infoPublic/index.js (012_cfb65c99.js): on load it calls queryPublicEnterpriseList (public company list, columns 行政区 district / 企业名称 company name / 统一社会信用代码 unified social credit code / 排污许可证代码 discharge permit code / 国民经济行业 industry / 操作 action = 查看详情 "view details").
  "View details" calls verification(): GET https://hblp.jsshbt.cn/external-project/api/external/trace/getcaptcha -> shows a CAPTCHA image (traceImage) and needs the typed value (traceValue) + traceKey, which are then sent to
  POST .../external-project//api/external/enterprise/querypollutionbasicinfo and passed on to the detail page (enterprisePublic view). => IMAGE CAPTCHA WALL in front of every company's monitoring data. Not called, not attempted.
- 013-017 the page's own helper scripts (service/index.js, appSettings.js, service/ledger.js, utils/axios.js, utils/common.js). Base URL for hblp.jsshbt.cn = https://hblp.jsshbt.cn/ ; the list call is a form POST with fields queryParams, pagingParams (each JSON text) and ticket (the page sends the literal text "undefined" when the URL has no ticket).
- 018 POST https://hblp.jsshbt.cn/spsarchive-webapp/service/selfExaminePublic/queryPublicEnterpriseList  body queryParams={"keyword":"华能","cantonCode":""}&pagingParams={"pageIndex":1,"pageSize":10}&ticket=undefined -> 200 JSON, status "1", totalCount 31 (018_23247bc3.json). No sign-in, no CAPTCHA for the LIST.
- 019 same with pageSize 40 -> all 31 华能 (Huaneng) matches in one response (019_ea74c1bf.json).
- 020 keyword 华润 (China Resources), pageSize 40 -> 21 matches (020_c008ce24.json).
  Targets found so far (spCode = platform company ID):
    华能太仓发电有限责任公司 Huaneng Taicang Power                      320585000370
    华能淮阴第二发电有限公司 Huaneng Huaiyin No.2                        3208000200002347
    华能国际电力江苏能源开发有限公司南通电厂 Huaneng Nantong Power Plant  3206020201001429
    华能南京热电有限公司 Huaneng Nanjing Thermal Power (新材料科技园 = chemical park site) 3201950200003276
    华能国际电力江苏能源开发有限公司南京电厂 Huaneng ... Nanjing Power Plant (大厂街道 Dachang = the 2x320 MW "Nanjing power station" site) 320100000025
      NOTE: plants.csv gives 华能南京热电有限公司 as operating subsidiary for BOTH Nanjing sites; the platform lists the Dachang site under a different registered name.
    铜山华润电力有限公司 Tongshan CR Power                                320300000089
    华润电力（常熟）有限公司 CR Power (Changshu)                          320581003799
    南京华润热电有限公司 Nanjing Huarun Thermal Power                     320100000038
  The list gives no stack count; stacks are only on the detail page behind the CAPTCHA.
- 021 keyword 南热 -> 江苏南热发电有限责任公司 Jiangsu Nanre Power Generation, spCode 320100000085 (021_81ff79a2.json)
- 022 keyword 化学工业园热电 -> 南京化学工业园热电有限公司 Nanjing Chemical Park Thermal Power, spCode 320100000045 (022_8f14a51f.json)
- 023 keyword 华鑫发电 -> 徐州华鑫发电有限公司 Xuzhou Huaxin Power Generation, spCode 320323502401 (023_01f583a3.json)
  => all 10 target registered names are on the platform's public company list.
- STOP declared for host hblp.jsshbt.cn (image CAPTCHA before the detail/monitoring data; see 012_cfb65c99.js). No request was made to getcaptcha, querypollutionbasicinfo or the detail view. The same system is also served at ywxt.sthjt.jiangsu.gov.cn:18181/spsarchive-webapp (same IP 218.94.78.91, same CAPTCHA setting in 014_2c280c7d.js line ~662) so that route is not used either.
  What the detail page shows (hourly data or not, which fields, how far back) is therefore UNKNOWN.

### Request recipe for the company list only (works without sign-in or CAPTCHA)
POST https://hblp.jsshbt.cn/spsarchive-webapp/service/selfExaminePublic/queryPublicEnterpriseList
form body: queryParams={"keyword":"<name part>","cantonCode":"<6-digit city code or empty>"}&pagingParams={"pageIndex":1,"pageSize":10}&ticket=undefined
returns data.dataList[] {fullName, spName, spCode, creditCode, spUnifiedCode (permit no.), indCode, indName, cantonCode, fullEnc} and data.pagingParams.totalCount. pageSize 40 was accepted.

## Looking for a kind (b) platform (public automatic/online monitoring data) - agency pages only, no WebSearch available
- 024 GET https://sthjt.jiangsu.gov.cn/art/2026/11/12/art_83857_11858954.html -> 200 (024_49fbfc35.html). Monthly bulletin 全省重点污染源自动监控系统运行情况 (operation of the province-wide key pollution source automatic monitoring system), Oct 2026: only one summary line (7055 companies connected, 13230 monitoring points, data transmission validity 97.76%). No plant data, no link to a public data platform.
  The agency's 重点污染源 (key pollution sources) column (007_3b1e69b8.html) links only these bulletins and the waste-incinerator platform ljgk.envsc.cn (not coal plants).
- 025 GET https://data.jszwfw.gov.cn:18001/extranet/openportal/pages/resource/resourcelist.html?depart=320000hb -> 200 (025_f408cf82.html) 江苏省公共数据开放网站 (Jiangsu public data open website), linked from the agency's service page as 数据服务 (data services). Page shell only; data comes from scripts.
- 026 its script resourcelist.js (026_e032ff93.js): list comes from Config.ajaxUrls.getResourceList; downloads/collection check Config.isLogin (sign-in).
- 027 wrong relative path (302 to portal home, 027_49c2bf87.html) - wasted request.
- 028 deploy-config.js (028_8ae8ca15.js): all API calls go through a gateway https://data.jszwfw.gov.cn:18001/kfwz-gateway/rest/ that needs an OAuth token (/oauth/token). Not pursued: it is a general open-data catalogue, a token flow is needed even to list datasets, and there is no indication it holds plant-level hourly stack data. Left as UNKNOWN.
- 029 GET https://sthjj.suzhou.gov.cn/ -> 200 (029_478248b4.html) Suzhou bureau home. Relevant links: 排污单位监测信息公开 (discharge-unit monitoring information disclosure), 污染源环境监管信息公开 (pollution source supervision information disclosure).
- 030 GET https://sthjj.suzhou.gov.cn/szhbj/zljpjctxjs/zljpjctxjs_lists.shtml -> 200 (030_92f59fa1.html). Only 监督性监测 (government spot-check monitoring) annual reports and periodic result tables as documents. No hourly/automatic monitoring data platform linked.
- 031 GET https://sthjj.nanjing.gov.cn/ -> 200 (031_ecb49dae.html) Nanjing bureau home. No automatic-monitoring data link on the home page.
- 032 GET https://sthjj.nanjing.gov.cn/ztzl/wryjgxxgk/ -> 200 (032_97e5721f.html) column 污染源监管信息公开 (pollution source supervision information disclosure): monthly 监督监测 (government spot-check) tables only. The page source holds a COMMENTED-OUT link
  `<a href="/WEBOPEN/">重点企业废水废气自动监控情况</a>` (key enterprises' waste water / waste gas automatic monitoring status), i.e. the bureau has taken that link off the visible page. Lead to test once.

## Third session (2026-11-19). WebSearch again unavailable (shared budget used up: "web search budget is used up"), so no search-engine discovery at all was possible for Jiangsu in any session after the first.
- Stop for hblp.jsshbt.cn confirmed on file: logs/stops/hblp.jsshbt.cn.txt (declared 2026-11-18T22:43:56+08:00).
- Cross-reference from the national agent's notes (data/raw/platforms/national/phase2/NOTES.md, N3): the ministry's own script lists Jiangsu 320000 -> http://218.94.78.61:8080/newPub/web/home.htm as the provincial self-monitoring site, and the national public page does NOT accept province code 320000. So Jiangsu is not published through the national public page; the ministry still points to the old address that times out from here (001, 008).
