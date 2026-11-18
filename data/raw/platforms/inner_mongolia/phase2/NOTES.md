# Phase 2 notes: Inner Mongolia 内蒙古 (tag "inner_mongolia")

All requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18. Request budget 80.

## Target plants (from plants.csv, province "Inner Mongolia 内蒙古") - both China Resources Power 华润电力; no Huaneng Power International plant
1. 华润电力（锡林郭勒）有限公司 (China Resources Power (Xilinguole) Co Ltd); plant 华润电力锡林郭勒公司五间房电厂 (Wujianfang power station);
   Xilingol 锡林郭勒盟; 1,320 MW coal (2 x 660 MW).
2. 内蒙古磴口金牛煤电有限公司 (Inner Mongolia Dengkou Jinniu Coal and Electricity Co Ltd); plant 华润电力内蒙古磴口金牛发电厂 (Dengkou power station);
   Bayannur 巴彦淖尔市; 600 MW coal (2 x 330 MW).

## Finding the platform
- WebSearch was NOT available: both search calls returned "this turn's web search budget is used up (limit: 200 WebSearch calls per turn,
  shared by every agent)". No search-engine discovery was possible; I did not work around it.
- Lead used instead: data/raw/platforms/national/phase2/NOTES.md item N3 (script 018_a4c88f29.js of wryjc.mee.gov.cn, the ministry's own
  list of provincial self-monitoring sites) gives for 150000 Inner Mongolia 内蒙古:
  https://sthjt.nmg.gov.cn/qyzxjc/PollutionMonitor/publish.action  (on the domain of 内蒙古自治区生态环境厅, Inner Mongolia Department of Ecology and Environment).
- The national notes also show the national public page (wryjc.cnemc.cn) does NOT accept province code 150000, so Inner Mongolia is not
  published through the national public page.

## Running log
(Notes resumed 2026-11-18 about 22:20 +08:00 by a second run of this step; the first run was interrupted after request 1.
WebSearch was tried again and again answered "web search budget is used up", so no search-engine discovery was possible in this run either.)

1. `GET https://sthjt.nmg.gov.cn/qyzxjc/PollutionMonitor/publish.action` -> HTTP 200, 15 KB, saved 001_f99fafc9.html (18:14).
   Title 内蒙古自治区污染源监测数据管理与信息共享平台 (Inner Mongolia Autonomous Region Pollution Source Monitoring Data Management and
   Information Sharing Platform). Host is the agency's own domain (主办单位 organiser: 内蒙古自治区生态环境厅, Inner Mongolia Department of
   Ecology and Environment). Public page with two tabs: 自行监测 (company self-monitoring) and 执法监测 (enforcement monitoring,
   publishSupervisory.action); a search form 行政区 (district: city 市 / county 县) + 企业名称 (company name), buttons 网页搜索 (web search)
   and 地图搜索 (map search, publishmap.action). A 用户登录 (user sign-in) link exists (index.do) but it is for company users; the public
   list is on the page without sign-in. The page embeds a per-visit value `csrfToken` that its own data calls append to the URL.
2. `GET .../res/publish/js/publish.js?version=3.7.2` -> 200, saved 002_fcb27e1a.js. The page's own data calls:
   - company list: POST publishEnterpriseList.action?csrfToken=<token from page>, form fields page=<n>, rows=10, SHI=<city code>, XIAN=<county code>, QYMC=<name>
     -> JSON {total, rows:[{tempRowNumber, area, ID, QYMC}]}
   - city/county codes: POST publishGetArea.action?csrfToken=<token>
   - company detail page: GET publishEnterpriseInfo.action?back=list&ID=<ID>
3. `POST publishEnterpriseList.action?csrfToken=402861b5...` QYMC=华润 (China Resources), using the token from the page saved 4 hours earlier
   -> HTTP 200, 69 bytes, saved 003_e440793a.json: {"message":"非法操作！","title":"提示消息","statusCode":300}
   (非法操作 = "illegal operation"; 提示消息 = "notice"). Most likely the visit (session) that the token belonged to had expired after
   4 hours. Next: load the entry page again for a fresh visit + token, as a browser would, and repeat the same public search once.
4. `GET publish.action` again (Referer https://sthjt.nmg.gov.cn/) -> 200, saved 004_2e2a81e8.html; fresh token in the page.
5. `POST publishEnterpriseList.action?csrfToken=<fresh token>` body `page=1&rows=10&SHI=&XIAN=&QYMC=华润` (URL-encoded), headers
   X-Requested-With: XMLHttpRequest + Referer publish.action -> 200, saved 005_32648751.json. WORKS, no sign-in. total=4 companies whose
   name contains 华润 (China Resources). The only power plant among them:
   - 华润电力（锡林郭勒）有限公司 (China Resources Power (Xilinguole) Co Ltd), area 锡林郭勒盟西乌珠穆沁旗 (Xilingol League, West Ujimqin Banner),
     address ...五间房产业园区 (Wujianfang industrial park), platform ID E442CD3D6F4546A28662031FDEFCC0D7.
   (the other three are a gas filling station and two breweries.)
   Row fields: area, SHI (city), QYMC (company name), QYXXDZ (address), QYLB (company class), ID, latitude/longitude in degrees-minutes-seconds.
6. Same call with QYMC=金牛 (Jinniu) -> 200, saved 006_c7c6a0b0.json. total=2; the target:
   - 内蒙古磴口金牛煤电有限公司 (Inner Mongolia Dengkou Jinniu Coal and Electricity Co Ltd), area 巴彦淖尔市磴口县 (Bayannur, Dengkou County),
     address 内蒙古巴彦淖尔市磴口县工业园区, platform ID 247112141333074.
   BOTH TARGET PLANTS ARE LISTED on the platform.
7. `GET publishEnterpriseInfo.action?back=list&ID=E442CD3D6F4546A28662031FDEFCC0D7` -> 200, saved 007_4125a7a4.html. Company page for
   China Resources Power (Xilinguole): tabs 企业信息 (company info), 监测方案 (monitoring plan, &type=20), 自动监测数据 (automatic monitoring
   data, &type=30), 手工监测数据 (manual monitoring data, &type=40), 未开展监测情况 (monitoring not carried out, &type=50), 年度报告 (annual report, &type=60).
   Company info shown: 社会信用代码 (unified social credit code) 91152500MA0MYWLM3X, 排污许可证编号 (discharge permit no.) 91152500MA0MYWLM3X001P
   issued 2018-11-07, 建成投产年月 (commissioned) 2019-12, coordinates 116°41'50.496'' E 44°36'50.496'' N, description "2x660MW" coal units,
   70% China Resources Power Investment / 30% Beijing Jingneng Power. (The page also shows a named contact person, phone and e-mail: not copied here.)
8. `GET publishEnterpriseInfo.action?back=list&ID=E442...&type=30` -> 200, saved 008_bc415cb8.html. The 自动监测数据 (automatic monitoring data) tab.
   From the page code (NOT seen as live data):
   - query form: 监测点类型 (point type) lX = FQ 废气 (waste gas) / FS 废水 (waste water); 年份 (year) from the current year back to 2019;
     月份 (month) 1-12; 监测点名称 (monitoring point name) DWMC; 监测项目名称 (monitored item name) XMMC; 是否超标 (exceeded?) SFCB; button 查询 (query).
   - data call: POST publishZXJGlist.action?ID=<company ID>&csrfToken=<token from page>, form fields page=<n>, rows=30 (+ the form filters).
   - table columns: JCDMC 监测点位 (monitoring point), JCRQ 监测时间 (monitoring time), ZBMC 监测项目 (monitored item),
     ZSND 监测结果 (result; for waste gas this is the field usually meaning 折算浓度 oxygen-corrected concentration; for waste water the page
     shows SCND 实测浓度 measured concentration instead), XZXZ 标准限值 (standard limit), XZDW 单位 (unit), SFCB 是否超标 (exceeded?),
     CBBS 超标倍数 (exceedance multiple), WJCYY 超标原因/备注 (reason / remark). No column for flue gas flow, oxygen, temperature or moisture
     in the table definition (whether they appear as separate 监测项目 rows is unknown: no data was seen).
   - 30 rows per page, one row per point x time x item; paging by page=<n>.
   - THE PAGE HAS A BUILT-IN IMAGE CAPTCHA: if the server answers {result:false}, the script opens a dialog with the server's message,
     a 4-character input box and an image from publishValidCode.action, and re-sends the query with field validCode.
9. `GET res/publish/js/publishDetail.js?version=3.7.2` -> 200, saved 009_186e3bd0.js (generic paging/query code used by the tabs above).
10. `POST publishZXJGlist.action?ID=E442...&csrfToken=<token from page 008>` body `page=1&rows=30` (exactly the page's first call)
   -> HTTP 200, 49 bytes, saved 010_657e5bbf.json:  {"result":false,"msg":"验证码不能为空！"}
   (验证码不能为空 = "the verification code must not be empty"). The server demands the image CAPTCHA on the very first automatic-data query.

## STOP for sthjt.nmg.gov.cn (2026-11-18 22:38 +08:00)
An image CAPTCHA stands between the public and the automatic monitoring data. Under the project's stop rules I did not fetch the CAPTCHA
image, did not try to answer it, and made no further request to this host (stop declared with probe.py --stop). Not tested and therefore
UNKNOWN: whether data are hourly, which items (flow, oxygen, SO2, NOx, particulate) are published, how far back data really go (the
year selector offers 2019 to now), the stack list in the 监测方案 (monitoring plan) tab, whether the manual-data tab also needs a CAPTCHA.
Requests used on this host: 10.

## Looking for a second platform, kind (b) automatic-monitoring disclosure, on OTHER hosts
WebSearch was unavailable and the provincial agency's own host is stopped, so the only places left to look were the two municipal
ecology bureaus for the target plants. Their addresses were remembered, not found by search (flagged UNVERIFIED before testing);
both turned out to be real and to load.
11. `GET http://sthjj.xlgl.gov.cn/` -> redirected to https, HTTP 200, 81 KB, saved 011_4b087a2f.html. Title 锡林郭勒盟生态环境局
    (Xilingol League Ecology and Environment Bureau). Home page links: news, 政务公开 (government disclosure), 环境管理 (environment
    management), 12369 举报平台 (complaints platform, http://1.202.247.200/netreport/...), link to the provincial agency. No link to any
    monitoring-data disclosure page.
12. `GET https://sthjj.xlgl.gov.cn/sthjj/fzlm/wzdt/index.html` (网站地图 site map) -> 200, saved 012_81924f5d.html. Columns include
    环境监测 (environmental monitoring) and 在线监控与环境信息 (online monitoring and environmental information); no data platform link.
13. `GET https://sthjj.xlgl.gov.cn/sthjj/hjgl/zxjkyhjxx/gzdt/index.html` (在线监控与环境信息 column) -> 200, saved 013_7b521640.html.
    Only news items (vehicle checks, site inspections, new data-transmission standards) and a 标准规范 (standards) sub-column. No public data page.
14. `GET http://sthjj.bynr.gov.cn/` -> redirected to https, 200, 55 KB, saved 014_4bcb3b54.html. Title 巴彦淖尔市生态环境局 (Bayannur
    Ecology and Environment Bureau). Menu: 政务公开 (government disclosure), 数据开放 (open data), 政务服务 (government services),
    政民互动 (public interaction); links to the other league/city bureaus of Inner Mongolia. No monitoring-data platform link.
15. `GET https://sthjj.bynr.gov.cn/fzlm/wzdt/` (site map) -> 200, saved 015_98927300.html. 数据开放 (open data) holds only 空气质量预报 (air
    quality forecast), 地表水质量 (surface water quality), 声功能区环境质量状况 (noise), 环境质量状况公报 (environment quality bulletin).
    Special topics include 企业环境信息依法披露 (statutory corporate environmental information disclosure). No pollution-source data platform.
16. `GET https://sthjj.bynr.gov.cn/zwgk/zdxxgk/` (重点信息公开 key information disclosure) -> 200, 54 bytes, saved 016_54458163.html:
    an ordinary one-line forward to ./jczf/ (not a challenge).
17. `GET https://sthjj.bynr.gov.cn/zwgk/zdxxgk/jczf/` -> 200, saved 017_8cba3cbf.html. Sub-columns: 监察执法 (inspection and enforcement),
    污染源监管 (pollution source supervision), 大气管理 (air), 水环境 (water), 土壤环境 (soil), 项目环境监管 (project supervision)...
18. `GET https://sthjj.bynr.gov.cn/zwgk/zdxxgk/wryjg/` (污染源监管 pollution source supervision) -> 200, saved 018_6bb8fc12.html.
    Contains only quarterly 排污许可证核发信息 (discharge permit issuance notices), 2024 Q2 to 2026 Q3. No monitoring data.
Result: NO separate automatic-monitoring (kind b) disclosure platform was found for Inner Mongolia. That means "not found with the means
available", not "does not exist": no search engine was available and the provincial agency's website could not be browsed after the stop.
No CAPTCHA, sign-in, block page or challenge was met on the two municipal sites; they are not stopped.

## Result for Inner Mongolia
- Platform (a): 内蒙古自治区污染源监测数据管理与信息共享平台 (Inner Mongolia Pollution Source Monitoring Data Management and Information Sharing
  Platform), https://sthjt.nmg.gov.cn/qyzxjc/PollutionMonitor/publish.action . LOADS from Singapore (HTTP 200). No registration or sign-in to
  list companies and see company information. Both target plants are listed. The 自动监测数据 (automatic monitoring data) tab is behind an
  IMAGE CAPTCHA (010_657e5bbf.json) -> STOPPED. No reading of any kind was retrieved.
- Platform (b): not found (see above).
- National platform: per the national step's saved router script, the national public page does not accept province code 150000, and the
  ministry's own script sends Inner Mongolia users to the provincial address above. Not tested here (other step's host).
- History: NOT TESTED (no data reachable). The only hint is in page code: the year selector on the automatic-data tab runs from the current
  year back to 2019 (008_bc415cb8.html). No retention rule is stated on the pages seen.
- Time resolution: UNKNOWN. The query form selects a whole month (year + month) and returns 30 rows per page, one row per monitoring point
  x time x item, which is consistent with hourly rows but was not seen.
- Requests used: 18 of 80 (10 on the stopped provincial host, 8 on the two municipal sites).
- Text on pages addressed to the reader: none that asked for any action.

## Request recipe (what works, and where it stops)
A. Fresh visit + token (the token is printed in the page as `var csrfToken="..."`; it stops working when the visit expires: a 4-hour-old
   token got "非法操作！" (illegal operation), 003_e440793a.json):
   python src/probe.py --tag inner_mongolia --url "https://sthjt.nmg.gov.cn/qyzxjc/PollutionMonitor/publish.action"
B. Company search (WORKED, 005/006):
   python src/probe.py --tag inner_mongolia --method POST --url "https://sthjt.nmg.gov.cn/qyzxjc/PollutionMonitor/publishEnterpriseList.action?csrfToken=<TOKEN>" --data "page=1&rows=10&SHI=&XIAN=&QYMC=<URL-encoded part of name>" --header "X-Requested-With: XMLHttpRequest" --referer "https://sthjt.nmg.gov.cn/qyzxjc/PollutionMonitor/publish.action"
C. Company page (WORKED, 007): GET publishEnterpriseInfo.action?back=list&ID=<ID>  ; tabs &type=20 (monitoring plan, NOT fetched),
   &type=30 (automatic data page, fetched 008), &type=40 (manual data, NOT fetched), &type=50, &type=60.
D. Automatic data (BLOCKED BY CAPTCHA, 010): POST publishZXJGlist.action?ID=<ID>&csrfToken=<TOKEN> with page=<n>&rows=30 and, from the
   form, lX=FQ (waste gas), year, month, DWMC, XMMC, SFCB (exact parameter names for the filters were not confirmed: the helper script
   res/tools/tool.1.0.1.js that builds them was not fetched). The server answers {"result":false,"msg":"验证码不能为空！"} and wants field
   validCode = the 4 characters of an image from publishValidCode.action. NOT attempted.
   NOTE: the helper now refuses every request to sthjt.nmg.gov.cn (host declared stopped), so A-C will also be refused until the project
   owner decides otherwise.
   If the owner ever obtains access another way, the cost would be one request per 30 rows. A 2-stack plant with, say, 3 pollutants per
   stack and hourly rows would be 2 x 3 x 24 x 30 = 4,320 rows = about 144 requests per plant-month (an estimate from page code, not a
   measurement; more if flow/oxygen are separate items; fewer if the XMMC item filter can be used to fetch only the items needed).

## Open questions for the project owner
1. The automatic-data tab needs a 4-character image CAPTCHA typed by a person. Options: (i) leave Inner Mongolia's two China Resources
   plants (1,320 MW + 600 MW) out of the stack signal; (ii) the owner opens the page in a browser, types the CAPTCHA once and reports whether
   the data are hourly, which items are listed, and whether one CAPTCHA unlocks the whole visit; (iii) look for the same data on IPE or in
   an open dataset (other steps). I did none of these.
2. A later run with WebSearch available should look for a separate Inner Mongolia automatic-monitoring disclosure page (kind b); none
   could be looked up in this run.
3. The 监测方案 (monitoring plan) tab, which would list the stacks and limits, was not fetched because the host was already stopped.
   Stack lists and limits are also available from the national permit platform (permit number shown on the company page for Xilinguole:
   91152500MA0MYWLM3X001P).
