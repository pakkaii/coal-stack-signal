# Phase 2 notes: Chongqing 重庆 (tag "chongqing")

All requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18. Request budget 80.

## Target plant (from plants.csv)
- Huaneng Power International 华能国际: 华能珞璜发电厂 (Luohuang power station), operating subsidiary
  华能重庆珞璜发电有限责任公司 (Huaneng Chongqing Luohuang Power Generation Co Ltd), 2,640 MW coal (2x600 + 4x360), 6 units,
  about 29.3474 N 106.4332 E (Luohuang town 珞璜镇, Jiangjin district 江津区).
- No China Resources Power 华润电力 plant in Chongqing in plants.csv.

## Discovery
- WebSearch was NOT available in this run (the shared search budget for the turn was already used up), so no web search was done.
  Candidate addresses therefore come only from (i) the agency's own website and (ii) leads recalled from memory, each marked as such and tested.
- National platform notes (data/raw/platforms/national/phase2/NOTES.md) show that the national public page does not accept a
  Chongqing province code (500000 is not in its list of 23), so Chongqing is not published through the national public page.

## Running log
1. `GET http://sthjj.cq.gov.cn/` (重庆市生态环境局 Chongqing Municipal Ecology and Environment Bureau home page; address taken from
   link lists on other provinces' agency pages) -> NO RESPONSE: curl exit 28, connection timed out after 15 s. Headers file 001_6a5adf64.headers.txt (empty body).
2. Same URL again with --retry-failed -> again timed out after 15 s (002_6a5adf64.headers.txt).
3. `GET https://sthjj.cq.gov.cn/` -> timed out after 15 s (003_b3dece07.headers.txt). The agency's own website does not answer
   from this connection at all (no TCP connection; not a block page, simply silence), so its link list could not be read.
4. `GET http://119.84.149.34:20003/` -> timed out after 15 s (004_0c376192.headers.txt). This address is a LEAD FROM MEMORY, not from a
   search or an official page: I recall it as the old bare-IP address of 重庆市重点污染源监测数据发布平台 (Chongqing key pollution source
   monitoring data publishing platform, the self-monitoring disclosure site). Unverified; it may simply be out of date.
5. Same URL again with --retry-failed -> timed out again (005_0c376192.headers.txt).
6. `GET https://www.cq.gov.cn/` (重庆市人民政府 Chongqing Municipal People's Government portal; asked only to see whether the whole
   cq.gov.cn family is silent from here) -> timed out after 15 s (006_456e98e8.headers.txt). So both the bureau's site and the city
   government portal give no answer from this Singapore connection. This is silence, not a block page; the cause is not known.
7. `GET http://www.cqemc.cn/` (LEAD FROM MEMORY: thought to be the Chongqing Ecological Environment Monitoring Centre) -> HTTP 200, 4,660 bytes,
   saved 007_0a3f1df9.html, served from 208.98.40.37. It is NOT a monitoring site: the page says the domain cqemc.cn is for sale
   ("您正在访问的域名可以转让 / This domain name is for sale", price CNY 16,897). Dead lead, discard.
8. `GET http://222.177.117.35:800/` (weak LEAD FROM MEMORY) -> no connection: curl exit 7 "Could not connect to server" after 11 s
   (008_adb9d093.headers.txt, empty). Dead lead.

## Second session (same day, continuing; requests 9 onward)
- WebSearch was tried again twice and again refused ("this turn's web search budget is used up"), so still no web search.
- OFFICIAL LEAD found in a file already saved by the national-platform agent: data/raw/platforms/national/phase2/018_a4c88f29.js
  (the script of the ministry's own page wryjc.mee.gov.cn/gkpt/detail). It holds the ministry's list of provincial self-monitoring sites
  opened by the button 自行监测数据 (self-monitoring data); for code 500000 重庆 (Chongqing) the address is
  http://119.84.149.34:20003/publish2/dataSearchPub/entList.aspx
  So the memory lead tested in steps 4-5 (same host, root path) is in fact the address the ministry itself links to, and for Chongqing the
  button is labelled "self-monitoring data", not "historical self-monitoring data" (Chongqing is not in the script's history-only list).
9. `GET http://119.84.149.34:20003/publish2/dataSearchPub/entList.aspx` (the exact address from the ministry's script; 22:23 local time,
   about 4 hours after steps 4-5) -> NO RESPONSE: curl exit 28, connection timed out after 15 s. 009_2823f7a3.headers.txt (empty, no body saved).
10. Same URL with --retry-failed -> timed out again (010_2823f7a3.headers.txt, empty).
    So this host has now been tried 4 times (2 paths, 2 times of day about 4 hours apart) and never completed a TCP connection.
11. `GET https://sthjj.cq.gov.cn/` with --retry-failed (4 hours after step 3) -> timed out again (011_b3dece07.headers.txt, empty).
12. `GET https://www.cq.gov.cn/` with --retry-failed (4 hours after step 6) -> timed out again (012_456e98e8.headers.txt, empty).
13. `GET http://www.cepb.gov.cn/` (LEAD FROM MEMORY, unverified: former domain of the Chongqing Environmental Protection Bureau 重庆市环境保护局)
    -> DNS failure: curl exit 6 "Could not resolve host" (013_*.headers.txt, empty). The name no longer exists. Dead lead.

## Result for Chongqing (13 of 80 requests used; stopped testing because there were no further leads, not because of a wall)

| # | Platform | Address | Kind | Result from Singapore |
|---|----------|---------|------|-----------------------|
| 1 | 重庆市污染源监测数据发布平台 (Chongqing pollution source monitoring data publishing platform; name from memory, address confirmed by the ministry's script) | http://119.84.149.34:20003/publish2/dataSearchPub/entList.aspx | (a) enterprise self-monitoring disclosure | Connection timed out, 4 attempts of 4 (requests 4, 5, 9, 10). Nothing loaded. |
| 2 | 重庆市生态环境局 (Chongqing Municipal Ecology and Environment Bureau) website, where links to any platform of kind (b) would be published | http://sthjj.cq.gov.cn/ and https://sthjj.cq.gov.cn/ | agency site (other) | Connection timed out, 4 attempts of 4 (requests 1, 2, 3, 11). Nothing loaded. |
| 3 | 全国污染源监测数据管理与共享系统 (national pollution source monitoring data platform) | https://wryjc.cnemc.cn/ | uses_national_platform: NO for the public page | Not tested by me. The national agent's notes show the national public page does not accept province code 500000, and the ministry's script points Chongqing to platform 1 instead. |

- What kind of failure: plain silence at TCP level (curl exit 28 "Connection timed out after 15 s"). No HTTP status, no block page, no CAPTCHA,
  no sign-in page was ever seen, because no connection was made. The stop rule (--stop) was therefore NOT invoked; these are network failures.
  The same pattern is seen for many other provinces' bare-IP platforms and several *.gov.cn sites in the other tags' request logs,
  while other mainland hosts answer normally from this machine, so the line itself works. The cause (overseas traffic dropped, or the
  server being down) cannot be told apart from here.
- Not learned (all UNKNOWN, nothing may be assumed): whether registration is needed; whether 华能重庆珞璜发电有限责任公司
  (Huaneng Chongqing Luohuang Power Generation Co Ltd) is listed; number of stacks; whether hourly CEMS readings are shown; which fields
  (flue gas flow 烟气流量, oxygen 氧含量, SO2 二氧化硫, NOx 氮氧化物, particulate 颗粒物, limits 排放限值, temperature 烟温, moisture 湿度);
  history depth; request recipe. No date (2026-11-10, 2025-11-10, 2024-11-10, 2023-11-20) could be tested.
- A separate Chongqing platform of kind (b) (public disclosure of automatic/online monitoring data, 重点排污单位自动监控数据公开) was NOT found:
  no web search was available in either session and the agency website, the only official place to look, does not answer.
  Whether one exists is unknown.
- Dead leads: www.cqemc.cn (domain for sale, 007_0a3f1df9.html), 222.177.117.35:800 (connection refused/failed), www.cepb.gov.cn (does not resolve).

## Recipe to re-test (Phase 3 cannot use Chongqing as things stand)
python src/probe.py --tag chongqing --url "http://119.84.149.34:20003/publish2/dataSearchPub/entList.aspx" --retry-failed
(The helper allows one more repeat only; the request was already repeated once. No data recipe exists because nothing ever loaded.)

## Open questions for the project owner
1. Chongqing's platforms are unreachable from Singapore. Only one target plant is affected (Huaneng Luohuang, 2,640 MW). Options that stay
   within the rules: drop Luohuang from the CEMS sample and record it in ASSUMPTIONS.md, or have someone on a mainland connection check
   whether the address loads there at all (that would tell us whether it is an overseas-traffic matter or a dead server).
2. A web search (not available to this agent) should still be run for a Chongqing platform of kind (b) and for the current address of platform 1.
3. The national permit platform permit.mee.gov.cn works from Singapore (see national NOTES.md) and could give Luohuang's stack list and
   emission limits (3 requests), but it has no hourly data.
