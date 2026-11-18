# Phase 2 notes: Heilongjiang 黑龙江 (tag "heilongjiang")

All requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18. Request budget: 80.

## Target plants (from plants.csv, province "Heilongjiang 黑龙江")

All four belong to Huaneng Power International 华能国际. China Resources Power 华润电力 has no plant in this province in plants.csv.

| Plant (English) | Plant (Chinese) | Operating subsidiary (Chinese / English) | City | Coal MW | Units |
|---|---|---|---|---|---|
| Hegang power station | 华能鹤岗发电厂 | 华能鹤岗发电有限公司 / Huaneng Hegang Power Generation Co Ltd | Hegang 鹤岗 | 1200 | 1x600, 2x300 |
| Huaneng Daqing power station | 华能大庆热电厂 | 华能大庆热电有限公司 / Huaneng Daqing Thermal Power Co Ltd | Daqing 大庆 | 700 | 2x350 |
| Yichun cogen power station | 华能伊春热电 | 华能伊春热电有限公司 / Huaneng Yichun Thermal Power Co Ltd | Yichun 伊春 | 700 | 2x350 |
| Xinhua power station | 华能新华发电厂 | 华能新华发电有限责任公司 / Huaneng Xinhua Power Generation Co Ltd | Daqing 大庆 | 330 | 1x330 |

## Discovery limits

- WebSearch was NOT available to this run: the shared web-search budget for the whole workflow was already used up
  ("limit: 200 WebSearch calls per turn") before the first Heilongjiang search could run. No search result was seen.
  So platform addresses could only be looked for (1) on the agency's own website through probe.py and (2) by testing
  addresses remembered from older public lists of provincial platforms. Remembered addresses are LEADS ONLY and are marked as such.
- From the notes of the agent testing the national platform (data/raw/platforms/national/phase2/NOTES.md, step 3): the national
  public page https://wryjc.cnemc.cn/gkpt/mainZxjc/<code> accepts province code 230000 Heilongjiang 黑龙江. So Heilongjiang's
  company self-monitoring disclosure is served by the national platform 全国污染源监测数据管理与共享系统
  (National Pollution Source Monitoring Data Management and Sharing System). That host is reserved for the "national" agent;
  not tested here. (That agent found its data API needs a script-computed signature and can demand a CAPTCHA, and stopped.)

## Running log

1. `GET http://sthj.hlj.gov.cn/` (黑龙江省生态环境厅 Heilongjiang Department of Ecology and Environment, home page)
   -> no HTTP answer: "curl exit 28: Connection timed out after 15008 milliseconds". Only headers stub saved: 001_5c7f122e.headers.txt.
2. `GET https://sthj.hlj.gov.cn/` -> same: connection timed out after 15 s. 002_1b31f5b7.headers.txt.
3. `GET http://sthj.hlj.gov.cn/` again with --retry-failed -> timed out again after 15 s. 003_5c7f122e.headers.txt.
   (A plain DNS lookup shows sthj.hlj.gov.cn resolves to 116.182.14.239; the connection to it simply never opens from here.)
   RESULT: the agency's own website does not load from Singapore, so links published there could not be read.
4. `GET http://1.189.191.146:8000/zxjc/` (LEAD from memory of older public lists, said to be 黑龙江省重点监控企业自行监测信息发布平台 =
   Heilongjiang key monitored enterprises self-monitoring information publishing platform; NOT confirmed by any page seen in this run)
   -> "curl exit 7: Failed to connect to 1.189.191.146 port 8000 after 14336 ms: Could not connect to server". 004_043fb0ec.headers.txt.
5. `GET http://www.hljdep.gov.cn/` (LEAD from memory: the agency's former domain) -> "curl exit 6: Could not resolve host". 005_da0265d7.headers.txt.
6. `GET https://www.hlj.gov.cn/` (黑龙江省人民政府 Heilongjiang Provincial People's Government portal) -> HTTP 200, 149 KB, saved 006_5a6627d7.html.
   So the provincial government portal DOES load from here (it sits behind a content-delivery / WAF service, dbappwaf / saaswaf).
   Its department list links 省生态环境厅 (Provincial Department of Ecology and Environment) -> http://sthj.hlj.gov.cn/ , the same address
   that times out. No other environment-monitoring link on the portal home page.
   (Reference check, not a platform test: the ministry's website www.mee.gov.cn also lists 黑龙江省生态环境厅 as http://sthj.hlj.gov.cn/ ;
   read through WebFetch on a ministry navigation page.)
7. `GET https://www.hlj.gov.cn/so/s?qt=自行监测信息发布平台` (the portal's own site-search box) -> HTTP 200, saved 007_4cfab793.html.
   The page is an empty search shell; results are loaded by script from an outside search service (api.so-gov.cn). No result text in the
   saved page. Not pursued further (it is a search service, and the workflow's search budget is exhausted).

### Second run (same day, from about 22:20 Singapore time)

- WebSearch still NOT available ("this turn's web search budget is used up"); tried twice, no result seen.
- Reference attempt (not a platform test): WebFetch (which runs from a server in another country and always uses https) on the agency
  home page sthj.hlj.gov.cn -> "connect ECONNREFUSED 116.182.14.239:443". So the agency site could not be read that way either;
  no link published on the agency's own website has been seen by any route.
8. (seq 8-10, first run, not yet written up) retry of `http://1.189.191.146:8000/zxjc/` -> timed out after 15 s (008_043fb0ec.headers.txt).
   `GET https://www.daqing.gov.cn/` (大庆市人民政府 Daqing municipal government portal) -> timed out after 15 s (009_ade1a4c9.headers.txt).
   `GET https://www.hegang.gov.cn/` (鹤岗市人民政府 Hegang municipal government portal) -> HTTP 200, 83 KB, saved 010_5889923f.html.
   The Hegang home page has no direct link to the municipal ecology bureau (市生态环境局) or to any monitoring-data page; it links
   a page of "政府信息公开平台链接" (government information disclosure platform links) at /hegang/xqzfxxgk/zwgk_zn.shtml.
11. `GET https://www.hegang.gov.cn/hegang/xqzfxxgk/zwgk_zn.shtml` -> HTTP 200 headers, then the connection was reset after 162 bytes
    (47 s; "curl exit 56: Recv failure: Connection was reset"). Truncated body saved 011_fb9c0bb4.html.
12. Same URL, single retry (--retry-failed) -> timed out after 15 s. 012_fb9c0bb4.headers.txt.
    RESULT: the Hegang portal is unstable from this connection (home page loaded once at 18:19, inner page reset / timed out at 22:24-22:30).
    Note: each probe.py call waited roughly 5 minutes in the shared queue, so requests are being spent sparingly.
13. `GET https://www.hlj.gov.cn/hlj/c108395/redirect_firstChannel.shtml` (provincial portal, 法定主动公开内容 = statutory proactive
    disclosure index) -> HTTP 200, 840 bytes, a plain forward to /hlj/c108397/zfxxgk.shtml. 013_497f96c3.html.
14. `GET https://www.hlj.gov.cn/hlj/c108397/zfxxgk.shtml` -> HTTP 200, 119 KB, saved 014_910af2ae.html.
    The only environment links on it are 省生态环境厅 (Provincial Department of Ecology and Environment) ->
    http://sthj.hlj.gov.cn/sthj/c111974/public_tt.shtml and http://sthj.hlj.gov.cn/sthj/gkzn/public_zfxxgk.shtml?tab=gkzn ,
    both on the agency host that does not open from here. No monitoring-data platform address is published on the portal page.
15. `GET https://www.hegang.gov.cn/hegang/wzdt/wzdt.shtml` (Hegang portal site map) -> timed out after 15 s. 015_9d6c9348.headers.txt.
16. `GET https://www.yc.gov.cn/` (LEAD from memory: 伊春市人民政府 Yichun municipal government portal) -> timed out after 15 s. 016_c906c709.headers.txt.
17. Same URL, single retry -> HTTP 200, 91 KB, title 伊春市人民政府 (Yichun Municipal People's Government), saved 017_c906c709.html.
    Home page has no link to the municipal ecology bureau or to any monitoring-data page; it links a site map
    (站点地图) at /ycsrmzf/wzdt/wzdt.shtml and 法定主动公开内容 (statutory disclosure) at /ycsrmzf/c102008/xxgk_list.shtml.
18. `GET https://www.yc.gov.cn/ycsrmzf/wzdt/wzdt.shtml` (Yichun site map) -> timed out after 15 s. 018_57c64f90.headers.txt.
19. Same URL, single retry -> timed out again. 019_57c64f90.headers.txt.
20. `GET https://www.daqing.gov.cn/` single retry (first attempt was seq 9) -> timed out again after 15 s. 020_ade1a4c9.headers.txt.

## Where this ended (20 of 80 requests used)

No stop rule was triggered: no CAPTCHA, sign-in wall, phone-number request, block page or anti-bot challenge was seen on any
Heilongjiang host. What was seen is plain network failure:

| Host | What it is | Result from this connection | Saved file |
|---|---|---|---|
| sthj.hlj.gov.cn | 黑龙江省生态环境厅 Heilongjiang Department of Ecology and Environment (agency website) | timed out 3 of 3 (http twice, https once) | 001, 002, 003 headers stubs |
| 1.189.191.146:8000/zxjc/ | LEAD from memory only: old 黑龙江省重点监控企业自行监测信息发布平台 (self-monitoring publishing platform) | connect failed, then timed out | 004, 008 |
| www.hljdep.gov.cn | LEAD from memory: agency's former domain | does not resolve (DNS failure) | 005 |
| www.hlj.gov.cn | 黑龙江省人民政府 provincial government portal | loads, HTTP 200, 4 of 4 | 006, 007, 013, 014 |
| www.hegang.gov.cn | 鹤岗市人民政府 Hegang municipal portal | home page loaded once; 3 later requests reset / timed out | 010 ok; 011, 012, 015 failed |
| www.daqing.gov.cn | 大庆市人民政府 Daqing municipal portal | timed out 2 of 2 | 009, 020 |
| www.yc.gov.cn | 伊春市人民政府 Yichun municipal portal | home page loaded on 2nd try; site map timed out twice | 017 ok; 016, 018, 019 failed |

Platforms:
- (a) Self-monitoring disclosure: Heilongjiang (code 230000) is one of the provinces served by the national platform
  wryjc.cnemc.cn (see data/raw/platforms/national/phase2/NOTES.md and its saved router script 003_b74c80c4.js). Not tested here
  (reserved for the "national" agent, which stopped at a script-computed signature / CAPTCHA and reports that the public side shows
  only manual sampling data, no hourly view).
- (b) A separate provincial page for automatic (online) monitoring data: NOT FOUND. No address for one was seen on any page that
  loaded. Whether one exists is unknown: the only place likely to publish it (the agency website) does not open from here and
  web search was unavailable.
- No company list, stack list or hourly reading for any Heilongjiang plant was retrieved. History depth, fields, request recipe: not tested.

Not done, on purpose:
- The provincial portal's site search (www.hlj.gov.cn/so/s) runs on an outside search service (api.so-gov.cn). Not used: the
  workflow's search budget is exhausted and the notice forbids replacing it with other search engines.
- No further remembered IP addresses were tried: I have no page that confirms any of them, and probing guessed addresses is not a test.

Leads for a follow-up run (none confirmed):
- Run a web search for "黑龙江省 重点排污单位 自动监控数据 公开" (Heilongjiang key polluters automatic monitoring data disclosure) and
  "黑龙江省 污染源 在线监测 信息公开 平台" when search is available again, then test the address with probe.py.
- Read the agency site's 政府信息公开 (government information disclosure) page http://sthj.hlj.gov.cn/sthj/gkzn/public_zfxxgk.shtml?tab=gkzn
  if the host ever opens from this connection (it may only be an evening / routing problem; all tests were between 18:00 and 22:55 Singapore time).
