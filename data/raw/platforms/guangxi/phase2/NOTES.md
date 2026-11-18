# Guangxi 广西 - Phase 2 source check notes (tag: guangxi)

All platform requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18.

## Target plants (from plants.csv)
Only one row has province "Guangxi 广西":
- China Resources Power 华润电力: Hezhou power station 华润电力贺州发电厂 (plants.csv plant_name_cn "賀州 (华润电力贺州发电厂)"),
  operating subsidiary (English, from plants.csv) "China Resources Electric Power (Hezhou) Co Ltd"; the Chinese subsidiary name column is EMPTY in plants.csv.
  City Hezhou 贺州, 2 units x 1045 MW, coal capacity 2000 MW in plants.csv.
  (Likely registered Chinese name 华润电力（贺州）有限公司 = "China Resources Power (Hezhou) Co Ltd": this is my reading of the English name, NOT confirmed on any platform.)
- No Huaneng Power International 华能国际 plant in Guangxi in plants.csv. (data/reference/plants_excluded.csv lists Nanning power station 国电南宁发电厂 as excluded: associate, not consolidated.)

## Discovery (leads, not results)
- WebSearch was NOT available in this run: the shared web-search budget for the whole workflow turn was already used up
  ("limit: 200 WebSearch calls per turn"). No search could be made for current Guangxi platform addresses. Not worked around.
- Lead from another agent's saved files (data/raw/platforms/national/phase2/NOTES.md, router script 003_b74c80c4.js): the national
  platform 全国污染源监测数据管理与共享系统 (National Pollution Source Monitoring Data Management and Sharing System), public page
  https://wryjc.cnemc.cn/gkpt/mainZxjc/450000, ACCEPTS province code 450000 Guangxi 广西. And the ministry's own list of separate
  provincial self-monitoring sites (national/phase2/018_a4c88f29.js, listed in that NOTES.md) has NO entry for Guangxi (450000).
  => Guangxi's self-monitoring disclosure (kind a) goes through the national platform.
- Third-party reference page https://epmap.org/selfmonitorplatform (Qingyue 青悦 NGO table "自行监测平台可用性" = availability of
  self-monitoring platforms, updated 2025-10-30), read with WebFetch (reference page only): the Guangxi row (no. 9) has NO URL, blank
  availability, blank notes; responsible body 广西自治区生态环境厅 (Guangxi Dept of Ecology and Environment). The page's footnote 1 says a
  blank availability means the provincial self-monitoring disclosure platform has been discontinued and manual data are on the permit
  platform (permit.mee.gov.cn). The Guangxi row is NOT marked "省级自动监控平台" (provincial automatic-monitoring platform).
- https://zhuanlan.zhihu.com/p/617954552 (third-party list used by the Jiangxi agent): WebFetch got HTTP 403, nothing read.

## Running log of probe.py requests
1. GET http://sthjt.gxzf.gov.cn/ (广西壮族自治区生态环境厅 Guangxi Dept of Ecology and Environment home page) -> timed out after 60 s,
   0 bytes; TCP connected to 202.103.252.132 but nothing came back (001_45d3cfc6.headers.txt, empty). Made at 18:15 before this run.
2. Same URL with --retry-failed at 22:22 -> timed out again after 60 s, 0 bytes (002_45d3cfc6.headers.txt, empty).
3. GET https://sthjt.gxzf.gov.cn/ -> connection timed out after 15 s (003_98c6fc4e.headers.txt, empty).
4. GET http://www.gxzf.gov.cn/ (广西壮族自治区人民政府 Guangxi regional government portal) -> connected to 221.7.196.145, then
   "Connection was reset" after 30 s, 0 bytes (004_ad688885.headers.txt, empty).
5. GET http://www.gxhz.gov.cn/ (贺州市人民政府 Hezhou municipal government portal; the Hezhou ecology bureau 贺州市生态环境局 pages
   are expected under it) -> connection timed out after 15 s (005_0768b03d.headers.txt, empty).
6. GET http://www.gxepb.gov.cn/ (the department's former domain, lead from memory) -> DNS failure "Could not resolve host"
   (006_542b49c7.headers.txt, empty). The old domain no longer exists.
7. GET http://zxjc.sthjt.gxzf.gov.cn/ (a guessed "zxjc" = 自行监测 self-monitoring subdomain; pure guess, to see if the name exists)
   -> DNS failure "Could not resolve host" (007_3ae11928.headers.txt, empty). No such host. No further guessing done.
8. Retry of http://www.gxzf.gov.cn/ (--retry-failed) -> this time resolved to 202.103.252.132 and timed out after 60 s, 0 bytes
   (008_ad688885.headers.txt, empty).
9. Retry of http://www.gxhz.gov.cn/ (--retry-failed) -> this time resolved to 221.7.196.145, "Connection was reset" after 28 s
   (009_0768b03d.headers.txt, empty).

Pattern: the three Guangxi government names (sthjt.gxzf.gov.cn, www.gxzf.gov.cn, www.gxhz.gov.cn) resolve to the same two
addresses, 202.103.252.132 and 221.7.196.145 (a shared government hosting front). From this Singapore connection 202.103.252.132
accepts the TCP connection and then sends nothing for 60 s; 221.7.196.145 resets the connection after about 30 s; one https attempt
could not connect at all. Seven attempts over four hours (18:15 and 22:22-22:35 Singapore time), none returned a single byte.
At the same minutes logs/probe_index.jsonl shows other agencies answering 200 from this machine (e.g. sthjt.nmg.gov.cn,
e2.sthj.sh.gov.cn, sthjt.jl.gov.cn, zwfw.sthj.gansu.gov.cn), so this is specific to the Guangxi government network, not a local
fault. No page, message, CAPTCHA, sign-in form or block notice was ever received, so the reason is unknown (it behaves like the
network silently dropping overseas visitors, but that is an inference). Recorded as plain network failures; no host declared
stopped; nothing was done to get around it.

## Platforms

### (a) Enterprise self-monitoring disclosure: uses the national platform (NOT TESTED by me)
全国污染源监测数据管理与共享系统 / 全国环境监测数据公开平台 (National Pollution Source Monitoring Data Management and Sharing System /
National Environmental Monitoring Data Disclosure Platform), Guangxi page https://wryjc.cnemc.cn/gkpt/mainZxjc/450000.
Evidence that Guangxi is served there: the national router script data/raw/platforms/national/phase2/003_b74c80c4.js accepts
province code 450000, and the ministry's list of separate provincial sites in national/phase2/018_a4c88f29.js has no Guangxi entry.
I made no request to that host (another agent tests it; it has been declared stopped: logs/stops/wryjc.cnemc.cn.txt, because its
data calls need a script-computed signature and can demand a CAPTCHA). Per the national notes, its public side shows only MANUAL
monitoring records, no hourly CEMS view. Whether the Hezhou plant is listed there: unknown.

### (b) Provincial automatic-monitoring (CEMS) data disclosure platform: NONE FOUND, nothing testable
- No address could be discovered: WebSearch unavailable (budget used up), and the agency's own website, where such a link would be
  published, does not load from this connection (requests 1-3).
- The one third-party table consulted (epmap.org/selfmonitorplatform, updated 2025-10-30) does not mark Guangxi as having a
  provincial automatic-monitoring publication platform and gives no Guangxi URL.
- So: existence of a Guangxi public CEMS platform is UNKNOWN (not shown to exist, not shown to be absent).

## Results against the task list
- Entry page loads: no Guangxi page loaded at all. Registration needed: unknown. Data calls: unknown.
- Target plant (China Resources Power Hezhou 华润电力贺州发电厂) found on a platform: not searched (no platform reachable).
- Hourly readings / fields (flue gas flow 烟气流量, oxygen 氧含量, SO2 二氧化硫, NOx 氮氧化物, particulate 颗粒物, limits 排放限值,
  temperature 烟温, moisture 湿度, raw 实测 vs oxygen-corrected 折算): unknown, nothing seen.
- History depth (2026-11-10, 2025-11-10, 2024-11-10, 2023-11-20): not tested; earliest date with hourly readings in a saved response: none.
- Request recipe for Phase 3: none. There is no working recipe for Guangxi from this connection.
- Requests used: 9 of 80 (2 of them the same home page URL, 2 retries of portals). No response body was ever received, so the
  folder holds only empty *.headers.txt files plus requests.jsonl (which records each error).

## Text on pages addressed to the reader
No page content was received from any Guangxi host, so there was none.

## Open points for the project owner
1. A web search (when the search budget is available again) for: 广西 重点排污单位 自动监控数据 公开 (Guangxi key polluters automatic
   monitoring data disclosure) and 华润电力（贺州）有限公司 自行监测 (CR Power Hezhou self-monitoring) could still reveal a platform on a
   different network (bare IP / non-gxzf host) that might load from Singapore.
2. The national permit platform permit.mee.gov.cn loads from Singapore (see national NOTES.md) and could confirm the Hezhou plant's
   registered name, stacks and limits in 3 requests, but it carries no hourly readings. Not done here (outside this step).
3. plants.csv has no Chinese subsidiary name for the Hezhou plant; it should be filled in once confirmed on a platform.
4. Guangxi is one plant (2000 MW); if no source is found it would have to be dropped from, or handled separately in, the stack signal.
