# Shandong 山东 - Phase 2 source check - running notes

Tested from this machine (Singapore connection) on 2026-11-18 with src/probe.py (tag "shandong"). All saved responses are in this folder.

## Target plants (from plants.csv, province = Shandong 山东)
- China Resources Power 华润电力: Heze 菏泽 (华润电力菏泽发电厂; subsidiary English name "Huarun Power (Heze) Co Ltd", Chinese subsidiary name blank in plants.csv), 1200 MW, 2x600
- Huaneng 华能国际 (14 rows): Dezhou 德州 2700 MW (华能国际电力股份有限公司德州电厂); Laiwu 莱芜 2390 MW (华能莱芜发电有限公司);
  Rizhao 日照 2060 MW (华能国际电力股份有限公司日照电厂); Weihai 威海 2000 MW (华能威海发电有限责任公司); Huangtai 黄台 (Jinan) 1360 MW (华能济南黄台发电有限公司);
  Yantai Bajiao 烟台八角 1340 MW (华能万华烟台八角热电有限公司); Jining 济宁 700 (华能国际电力股份有限公司济宁电厂); Linyi 临沂 700 (华能临沂发电有限公司);
  Dongjiakou 董家口 (Qingdao) 700 (华能青岛热电有限公司); Liaocheng 聊城 660 (华能聊城热电有限公司); Xindian 辛店 (Zibo) 660 (华能辛店发电有限公司);
  Yunhe 运河 (Jining) 660 (华能济宁运河发电有限公司); Baiyanghe 白杨河 (Zibo) 600 (华能山东发电有限公司白杨河发电厂); plus a 330 MW row listed under 华能辛店发电有限公司 / Laiwu.

## Leads from web search (third-party pages, NOT tests of this connection)
- epmap.org/selfmonitorplatform (青悦数据 Qingyue Data, an NGO; table updated to 2025-10-20): Shandong row says
  "省级自动监控平台 / 1年 / 仅自动监控公开" = provincial automatic-monitoring platform only, history 1 year, self-monitoring platform no longer separately public. No URL given.
- data.sd.gov.cn (Shandong public open-data portal 山东公共数据开放网) lists catalog items from the provincial environment department, including
  "山东省重点污染源企业自动监控数据信息" (automatic monitoring data of key pollution-source enterprises; waste gas / waste water) and
  "山东省省控及以上重点监管企业生态环境自行监测信息" (self-monitoring info, updated yearly).
- From memory only (to be tested, may be dead): old Shandong disclosure pages were on fb.sdem.org.cn:8801 (/wryfb/ automatic monitoring release, /zxjc/ self-monitoring).

## Request log (in order)
- 001/002: GET http://sthj.shandong.gov.cn/ (provincial environment department 山东省生态环境厅 home page) -> connection timed out after 15 s, twice (second with --retry-failed). No body saved. Files 001_7395c3c5.headers.txt, 002_7395c3c5.headers.txt.
- 003: GET https://data.sd.gov.cn/portal/catalog/index?filterParam=org_code&filterParamCode=11370000MB2847192R&page=1&from=index (Shandong open-data portal, environment dept catalog) -> connection timed out after 15 s. File 003_95de5dd5.headers.txt.
- Web-search lead: the department's phone app "环境随身带" (Environment-on-the-go, launched Jan 2019, later inside the "爱山东" Love Shandong government app) has a pollution-source module showing key polluters' real-time SO2/NOx/particulate; news articles give no web URL. Search result also shows a department page http://zlc.sdein.gov.cn/zdwryxx/ (重点排污单位名录 key polluter list) whose header links to the app.
- 004: GET http://zlc.sdein.gov.cn/zdwryxx/ (department sub-site, key polluter list) -> connection timed out after 15 s. File 004_b196769f.headers.txt.
- 005: GET http://fb.sdem.org.cn:8801/wryfb/ (old release-site address, from memory, unverified) -> connection timed out after 15 s (the name resolved, the connection did not open). File 005_341db625.headers.txt.
- Many more web searches (Chinese keywords for the automatic-monitoring disclosure platform, the app's web version, Huaneng plants' self-monitoring plans) did not turn up a current public web address. The department's own pages (which reportedly carry the links) do not load from here.
- 006: GET http://fb.sdem.org.cn:8801/wryfb/ again (--retry-failed) -> connection timed out. File 006_341db625.headers.txt.
- 007: GET https://data.sd.gov.cn/portal/catalog/bbd64cc64cc54e9b911efc84c7a845a1 (open-data portal, catalog page "山东省省控及以上重点监管企业生态环境自行监测信息" = self-monitoring info of provincially-controlled key enterprises; second test of this host) -> connection timed out. File 007_*.headers.txt.
- 008: GET http://www.sdein.gov.cn/ (older domain of the provincial environment department; other provinces' sites still link to it) -> connection timed out. File 008_94f90550.headers.txt.
- 009: GET http://dzbee.dezhou.gov.cn/n16731291/n38313522/n38313364/n38312071/c99981603/content.html (Dezhou 德州 municipal bureau, "重点污染源监测" key pollution source monitoring page; monthly supervisory monitoring, not hourly) -> connection timed out. File 009_*.headers.txt.
- Web search quota for this run (shared by all agents) ran out at this point; no further searching was possible.
- Third-party pages read for leads only (not tests): cleanairchina.org and iqilu.com news about the "环境随身带" app (pollution-source module shows SO2, NOx, particulate for waste-gas enterprises; no web URL given; no mention of flow/oxygen or of history); mee.gov.cn page on the Shandong environmental information and monitoring centre (no URL).

## Continuation (second sitting, same day, from 22:20 +08:00)
- Web search: still unavailable (the shared search quota for this run is used up), so no new searching was possible in this sitting.
- Lead found in another agent's saved file (not a test): the ministry's own national platform script, data/raw/platforms/national/phase2/018_a4c88f29.js,
  lists the Shandong self-monitoring site as http://fb.sdem.org.cn:8801/zxjc/index.htm and labels its button 历史自行监测数据 (HISTORICAL self-monitoring data).
- epmap.org/selfmonitorplatform re-read (third-party page, lead only): Shandong row = "省级自动监控平台 / 1年 / 仅自动监控公开 / 山东省生态环境厅"
  (provincial automatic-monitoring platform, 1 year of history, only automatic monitoring is public, run by the provincial department); the row carries no link.
- 013: GET http://fb.sdem.org.cn:8801/zxjc/index.htm (kind (a) self-monitoring site, address from the ministry list) -> connection timed out after 15 s. File 013_792ec153.headers.txt.
  This host has now timed out on three requests (005, 006, 013).
- 014: GET http://www.shandong.gov.cn/col/col305223/index.html?vc_xxgkarea=113700000045022274&number=SD3412 (provincial government portal, environment department's disclosure section 环境保护 "environmental protection") -> HTTP 200, 168,824 bytes, saved 014_d2e85487.html. A generic disclosure-catalogue page; it links to xxgk.sdein.gov.cn (department's disclosure sub-site) but carries no link to a monitoring-data platform.
- 015: GET https://hbj.linyi.gov.cn/ (Linyi 临沂 municipal ecology bureau home page) -> HTTP 200, 79,584 bytes, saved 015_cf3dfbfe.html. No link to an online-monitoring data disclosure site. Links found: 重点企业监督性监测 (supervisory monitoring of key enterprises, i.e. occasional government spot checks, hbj.linyi.gov.cn/hjzl/zdqyjdxjc.htm) and http://221.214.62.226:8090/EnvironmentDisclosure/enterpriseRoster/openPublicEnterpriseRosterPage (a provincial "EnvironmentDisclosure" system = 企业环境信息依法披露 statutory annual environmental disclosure, not hourly data).
- 016: GET https://sthj.shandong.gov.cn/ (provincial department home page over https) -> connection timed out after 15 s. File 016_6bfc0265.headers.txt. (Third timeout on this host: 001, 002 over http, 016 over https.)
- 017: GET http://221.214.62.226:8090/EnvironmentDisclosure/enterpriseRoster/openPublicEnterpriseRosterPage (provincial statutory disclosure system on a bare IP, link from 015) -> connection timed out after 15 s. File 017_a63a4653.headers.txt.
- 018: GET http://jnepb.jinan.gov.cn/ (Jinan 济南 municipal ecology bureau home page) -> HTTP 200, 65,382 bytes, saved 018_044b77de.html.
  KEY FINDING: the page links 污染源自动监测数据公开 (pollution-source automatic monitoring data disclosure) -> http://fb.sdem.org.cn:8801/wryfb/MapMainT.html
  Also links: 城市环境空气质量发布 (city air quality) -> http://fb.sdem.org.cn:8801/airdeploy.web/AirQuality/MapMain.aspx ; 企业环境信息依法披露系统管理平台（山东） (statutory disclosure system) -> http://221.214.62.226:8090/EnvironmentDisclosure/ ;
  国家排污许可申报和信息公开系统 (national permit system) -> https://permit.mee.gov.cn ; 污染源环境监管信息公开 (pollution-source supervision disclosure column) -> /col/col27563/index.html
- 019: GET http://sthjj.weihai.gov.cn/ (Weihai 威海 municipal ecology bureau) -> redirected to https, HTTP 200, 73,985 bytes, saved 019_655909f5.html.
  Links: 省控及以上企业自动监测信息发布 (automatic monitoring release for provincially-controlled-and-above enterprises) -> http://fb.sdem.org.cn:8801/wryfb/MapMainT.html ;
  排污单位自行监测信息发布 (self-monitoring release) -> https://permit.mee.gov.cn/perxxgkinfo/syssb/xkgg/xkgg!licenseInformation.action (the NATIONAL permit platform; reserved for the national agent, not tested here).
- 020: GET http://mbee.qingdao.gov.cn/ (Qingdao 青岛 municipal ecology bureau) -> connection timed out after 15 s. File 020_e08d0925.headers.txt.
- 021: GET http://hbj.yantai.gov.cn/ (Yantai 烟台 municipal ecology bureau) -> redirected to https, HTTP 200, 49,518 bytes, saved 021_4e0eafe5.html.
  Links: 重点监控企业自动监测信息发布 (automatic monitoring release for key monitored enterprises) -> http://fb.sdem.org.cn:8801/wryfb/MapMainT.html ; 污染源环境监管信息公开 -> /col/col23896/index.html.
  (The words 登录/验证码 on this page belong to a member sign-in panel of the bureau web site, not to any data.)
=> Three municipal bureaus (pages saved today) all point to the SAME provincial kind-(b) platform: http://fb.sdem.org.cn:8801/wryfb/MapMainT.html. This confirms the address is current and official.
- 022: GET http://fb.sdem.org.cn:8801/wryfb/MapMainT.html (the exact official entry page) -> connection timed out after 15 s. File 022_fbbcea2a.headers.txt.
- 023: GET http://jnepb.jinan.gov.cn/col/col27563/index.html -> 200, a script redirect to /col/col27564/index.html. Saved 023_5c1410fd.html.
- 024: GET https://hbj.yantai.gov.cn/col/col23896/index.html (Yantai column 污染源环境监管信息公开) -> 200, saved 024_2e6e8d29.html. Sub-columns: 重点污染源基本信息 (key source basic info), 污染源监测 (source monitoring), 总量控制 (total-quantity control), etc. Document lists, no data platform.
- 025: GET http://jnepb.jinan.gov.cn/col/col27564/index.html -> 200, saved 025_9642cc35.html. Same kind of column menu (污染源监测 = /col/col27565/).
- 026: GET http://jnepb.jinan.gov.cn/col/col27565/index.html (Jinan 污染源监测 pollution source monitoring) -> 200, saved 026_9bdb06c5.html; list is filled by a script call.
- 027: GET http://jnepb.jinan.gov.cn/api-gateway/jpaas-publish-server/front/page/build/unit?parseType=bulidstatic&webId=21&tplSetId=pMB9pkaz19HYYbLAOTZtY&pageType=column&tagId=信息列表&editType=null&pageId=27565
  (the page's own content call) -> 200 JSON, saved 027_65b7ce69.json. It lists MONTHLY articles "2026年9月重点污染源信息公开" (key pollution source disclosure, September 2026) back to mid-2025 on page 1.
- 028: GET http://jnepb.jinan.gov.cn/col/col27565/art/2026/art_b296219053b54171ab8ac615336e4bd4.html (the September 2026 article) -> 200, saved 028_99781c1f.html.
  Attachments are two PDFs: 济南市2026年9月重点污染源废水监测数据.pdf (waste-WATER monitoring data) and 济南市2026年9月重点污染源无组织监测数据.pdf (fugitive-emission monitoring data).
  These are monthly government spot-check results, not hourly stack readings; PDFs not downloaded. => Jinan's own site offers nothing usable for this project.
- 029: GET http://sthjj.jining.gov.cn/ (guessed address of the Jining 济宁 bureau) -> DNS failure "Could not resolve host". File 029_0bcbc6c1.headers.txt. (The guess was wrong; says nothing about the real site.)
- 030: GET http://sthjj.heze.gov.cn/ (guessed address of the Heze 菏泽 bureau) -> DNS failure "Could not resolve host". File 030_a705a04b.headers.txt. (Same remark.) No more host names were guessed.
- DNS lookup only (no web request): fb.sdem.org.cn resolves to 117.73.254.13 and 124.128.64.174; sthj.shandong.gov.cn resolves to 124.128.19.247 (and an IPv6 address). So the names exist; it is the connection that never opens.
- 031: GET http://fb.sdem.org.cn:8801/wryfb/MapMainT.html again (--retry-failed, the one permitted retry of the exact URL) -> connection timed out after 15 s. File 031_fbbcea2a.headers.txt.
- Free check on an already-saved page: the Linyi 2025 key-unit list (011_f8d0337d.html) contains 华能临沂发电有限公司 (Huaneng Linyi Power Generation Co Ltd), credit code 913713001682717872, 罗庄区 (Luozhuang district), in two category tables. This is a municipal list, not the monitoring platform.

## RESULT for Shandong 山东 (requests used: 31 of 80; stopped early because nothing further could be tested)

Platforms identified
1. (kind b, automatic monitoring) 山东省污染源自动监测数据公开 / 省控及以上企业自动监测信息发布
   (Shandong pollution-source automatic monitoring data disclosure / automatic monitoring release for provincially-controlled-and-above enterprises)
   URL http://fb.sdem.org.cn:8801/wryfb/MapMainT.html  -- address confirmed as current by three municipal bureau home pages saved today (018 Jinan, 019 Weihai, 021 Yantai).
   From this machine: CONNECTION TIMED OUT on every attempt: 005, 006 (/wryfb/ at 17:50 and 17:55), 022, 031 (/wryfb/MapMainT.html at 22:44 and 22:53). No byte of the platform was ever received.
   Therefore unknown from our own tests: registration, fields (flow, oxygen, SO2, NOx, particulate, limits, temperature, moisture), time resolution, history, company list, request recipe.
   Third-party lead only (epmap.org table, Oct 2025): about 1 year of history, automatic monitoring only.
2. (kind a, self-monitoring) 山东省企业自行监测信息发布 (Shandong enterprise self-monitoring release), URL http://fb.sdem.org.cn:8801/zxjc/index.htm
   -- address from the ministry's own script (national/phase2/018_a4c88f29.js), where it is labelled HISTORICAL self-monitoring data. Same host as 1. Timed out (013).
3. National platform: the Weihai bureau page (019) sends users to https://permit.mee.gov.cn/... for 排污单位自行监测信息发布 (self-monitoring release), i.e. current self-monitoring
   disclosure for Shandong is on the national platform (permit.mee.gov.cn / wryjc.cnemc.cn). Not tested here (reserved for the national agent; see data/raw/platforms/national/phase2/NOTES.md).
4. (other) 山东公共数据开放网 Shandong public open-data portal, https://data.sd.gov.cn, said by web search to carry a dataset
   "山东省重点污染源企业自动监控数据信息" (automatic monitoring data of key pollution-source enterprises). Timed out twice (003, 007). Content, resolution and whether sign-in is needed: unknown.
5. (other, not hourly) 企业环境信息依法披露系统（山东） statutory environmental disclosure system, http://221.214.62.226:8090/EnvironmentDisclosure/ -> timed out (017).

Pattern seen from this connection
- Provincial-level environment hosts never opened: sthj.shandong.gov.cn (001, 002, 016), www.sdein.gov.cn (008), zlc.sdein.gov.cn (004), fb.sdem.org.cn:8801 (005, 006, 013, 022, 031),
  data.sd.gov.cn (003, 007), 221.214.62.226:8090 (017). Also timed out: Dezhou bureau (009), Rizhao bureau (012), Qingdao bureau (020).
- Hosts that DID load: www.shandong.gov.cn (010, 014), hbj.linyi.gov.cn (011, 015), jnepb.jinan.gov.cn (018, 023, 025-028), sthjj.weihai.gov.cn (019), hbj.yantai.gov.cn (021, 024).
- No CAPTCHA, sign-in wall, block page or anti-bot challenge was met on any Shandong platform, because no platform page was ever delivered. Nothing was bypassed; no --stop was needed (a timeout is a result, not a wall).
- A silent timeout from abroad on hosts whose names resolve is consistent with these servers not accepting connections from outside mainland China, but that is an inference, not something a saved response states.

Target plants: none could be searched on the platform (platform unreachable). Request recipe for Phase 3: none can be given.
Web search was unavailable for the whole second sitting (shared quota used up), so the search for municipal automatic-monitoring sites was limited to links on pages that loaded.

Open questions for the project owner
- Whether someone with a mainland connection (or the project owner on a trip) can open http://fb.sdem.org.cn:8801/wryfb/MapMainT.html and report what it shows; from Singapore it cannot be assessed.
- Whether to rely on the national platform result for Shandong (see national notes: public data calls there need a script-computed signature and may raise a CAPTCHA; that agent stopped).
