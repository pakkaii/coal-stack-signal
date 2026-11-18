# Phase 2 notes: Hainan 海南 (tag "hainan")

All requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18. Budget 80 requests.

## Target plants (from plants.csv, province "Hainan 海南") - both Huaneng Power International 华能国际; no China Resources Power plant in Hainan
1. 华能海南发电股份有限公司东方电厂 (Huaneng Hainan Power Generation Co Ltd, Dongfang Power Plant); plant name 华能海南东方发电厂
   (Hainan East / Dongfang power station); Dongfang city 东方市; 1,400 MW coal (4 x 350 MW).
2. 华能海南发电股份有限公司海口电厂 (Huaneng Hainan Power Generation Co Ltd, Haikou Power Plant); plant name in plants.csv
   华能澄迈马村海口电厂燃气发电项目; at Macun 马村, Chengmai county 澄迈县 (administratively Chengmai, not Haikou city); 660 MW coal (2 x 330 MW).

## Finding the platform
- WebSearch was NOT available to this agent (the shared web-search budget for the turn was already used up: "limit: 200 WebSearch calls").
  So no address could be discovered by searching. Leads used instead: (i) the agency's own website, (ii) saved pages of other provinces.
- data/raw/platforms/national/phase2/NOTES.md (another agent): the national platform wryjc.cnemc.cn does NOT accept province code
  for Hainan in its public router, so Hainan is not published through the national public page.
- Agency website address http://hnsthb.hainan.gov.cn/ (海南省生态环境厅, Hainan Provincial Department of Ecology and Environment)
  taken from the "links to other provinces" footers saved for other provinces (e.g. data/raw/platforms/yunnan/phase2/001_74a00b35.html).

## Running log
1. GET https://hnsthb.hainan.gov.cn/ -> network failure: curl exit 28, connection timed out after 15 s. No body. Headers file 001_84eeeef3.headers.txt.
2. GET https://hnsthb.hainan.gov.cn/ again (second and last try) -> same timeout. Headers file 002_84eeeef3.headers.txt (empty).
3. GET http://hnsthb.hainan.gov.cn/ (plain http) -> timeout after 15 s. Headers file 003_8394a3e0.headers.txt (empty).
   So the agency's own website did not answer from Singapore at all (three attempts, 18:11-18:17 local time). No body was ever received.

## Second session (same day, continuing; requests 1-3 above were made by an earlier run of this step)
- WebSearch tried again twice: still refused ("this turn's web search budget is used up (limit: 200 WebSearch calls per turn, shared
  by every agent)"). No search-engine discovery was possible. Not worked around.
- NEW LEAD from saved files of the national step: data/raw/platforms/national/phase2/018_a4c88f29.js (script of wryjc.mee.gov.cn,
  the ministry's own list of provincial self-monitoring sites, see national NOTES.md item N3) gives for 460000 Hainan 海南:
  http://218.77.183.189:8989/PollutionMonitor/publish.action
  This is kind (a) 企业自行监测信息发布平台 (enterprise self-monitoring information publishing platform), the "PollutionMonitor" software
  also used by Tianjin, Inner Mongolia, Gansu and Xinjiang.
4. GET http://218.77.183.189:8989/PollutionMonitor/publish.action -> network failure: curl exit 28, connection timed out after 15 s.
   No body. Headers file 004_8881d0b9.headers.txt (empty). (22:23 local time)
5. Same URL, second and last try (--retry-failed) -> same timeout after 15 s. Headers file 005_8881d0b9.headers.txt (empty). (22:26)
   So the self-monitoring platform address held by the ministry does not accept a connection from Singapore. No page was ever received,
   so nothing is known about its content, registration, fields or history.
6. GET http://hnsthb.hainan.gov.cn/ (agency home page, plain http), second and last try, 4 hours after the first -> same timeout
   after 15 s. Headers file 006_8394a3e0.headers.txt (empty). (22:27)
7. GET http://www.hainan.gov.cn/ (海南省人民政府 Hainan Provincial People's Government portal; address taken from the link footers
   saved for other provinces) as a diagnostic -> timeout after 15 s. Headers file 007_94ece9be.headers.txt (empty). (22:32)

## Diagnosis (what the failures have in common)
- Name look-ups on this machine's own resolver (nslookup; these are not requests to the sites) answer normally:
  hnsthb.hainan.gov.cn -> 218.77.183.197 ; www.hainan.gov.cn -> 218.77.183.230 ; dongfang.hainan.gov.cn (Dongfang city government)
  -> 218.77.183.197 ; chengmai.hainan.gov.cn (Chengmai county government) -> 218.77.183.126.
  The self-monitoring platform sits at 218.77.183.189. So the agency website, the provincial portal, the two municipal sites and the
  monitoring platform are all in the same small address block 218.77.183.x (Hainan government hosting).
- Every connection attempt to that block from this Singapore connection (7 attempts, 3 hosts, ports 80, 443 and 8989, at about 18:11-18:17
  and 22:23-22:32 China time) ended in a silent connection timeout: no reply at all, no error page, no block notice.
  Other provinces' platforms answered from this same machine during the same hours (see their NOTES.md), so this is not a local outage.
  What cannot be told from here: whether the block is deliberately closed to overseas addresses or whether there is some other fault.
- Because the municipal sites resolve into the same block, no request was spent on them.

## Result for Hainan
- Platform (a) 海南省企业自行监测信息发布平台 (Hainan enterprise self-monitoring information publishing platform, "PollutionMonitor" software),
  http://218.77.183.189:8989/PollutionMonitor/publish.action : DOES NOT LOAD from Singapore (timeout twice, entries 4 and 5).
  Nothing about its content was seen: company list, stacks, fields, hourly data, history, registration are all UNKNOWN.
- Platform (b) automatic-monitoring disclosure: NOT FOUND. The only place to look for its address without a search engine was the
  agency website http://hnsthb.hainan.gov.cn/ , which does not load (timeout four times, entries 1, 2, 3, 6). Whether Hainan has one is UNKNOWN.
- National platform: the national step's saved router script (data/raw/platforms/national/phase2/003_b74c80c4.js) accepts 23 province
  codes and 460000 (Hainan) is not among them; and the ministry's own script (018_a4c88f29.js) sends Hainan users to the provincial
  address above. So Hainan does not appear to publish through the national public page. Not tested by this step (other step's host).
- Target plants: neither 华能海南发电股份有限公司东方电厂 (Huaneng Hainan Dongfang Power Plant, 1,400 MW) nor
  华能海南发电股份有限公司海口电厂 (Huaneng Hainan Haikou Power Plant, 660 MW) could be searched for: status "not searched".
- No stop rule was triggered (no CAPTCHA, sign-in wall, phone-number request, block page or script challenge was ever shown, because no
  page was ever received). No host was declared stopped. Nothing was done to get around the timeouts (no proxy, VPN, mirror or cache).
- Request recipe for Phase 3: NONE. The only command that exists is the entry-page probe, which currently times out:
  python src/probe.py --tag hainan --url "http://218.77.183.189:8989/PollutionMonitor/publish.action" --retry-failed
- Requests used: 7 of 80. Testing ended because there was no further lead that could be tested from this connection.
- Text on pages addressed to the reader: none (no page was received).

## Open questions for the project owner
1. Hainan is 2 plants / 2,060 MW, all Huaneng. Options: leave Hainan out of the stack signal; or re-test the same address on another
   day/time; or have someone on a mainland connection confirm whether the platform is still live (the owner's decision; not attempted here).
2. WebSearch was unavailable, so the address of any Hainan automatic-monitoring (kind b) disclosure page could not be looked up. A later
   run with search available could at least establish whether such a page exists and on which host.
3. The same software on a reachable host (Inner Mongolia, https://sthjt.nmg.gov.cn/qyzxjc/PollutionMonitor/publish.action, see
   data/raw/platforms/inner_mongolia/phase2/NOTES.md) shows what the Hainan site would probably look like, but that is an analogy, not a test.
