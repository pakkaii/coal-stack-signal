# Tianjin 天津 - Phase 2 source check notes (TAG tianjin)

All requests made with `python src/probe.py --tag tianjin ...` from the Singapore machine on 2026-11-18.
File names below are relative to `data/raw/platforms/tianjin/phase2/`.

## Target plant (from plants.csv)

| company | plant (CN) | plant (EN) | operating subsidiary (CN / EN) | coal MW | units |
|---|---|---|---|---|---|
| Huaneng Power International 华能国际 | 华能杨柳青发电厂 | Yangliuqing power station | 天津华能杨柳青热电有限责任公司 / Tianjin Huaneng Yangliuqing Co-Generation LLC | 1200 | 4 x 300 |

Only one Tianjin row in plants.csv. No China Resources Power 华润电力 plant in Tianjin.

## How candidates were found

- WebSearch was NOT available: the first search call was refused ("this turn's web search budget is used up"). No web search
  results were used at all. Candidate addresses therefore come from (1) the bureau's own website, tried first, and (2) addresses
  recalled from general knowledge, which are leads only and are marked as such.

## Request log

1. `GET https://sthj.tj.gov.cn/` (Tianjin Ecology and Environment Bureau 天津市生态环境局 home page)
   -> HTTP 403, body is 13 bytes `<html></html>`, response header `WZWS-RAY: ...` (a web application firewall).
   Saved `001_e71cd0af.html`, `001_e71cd0af.headers.txt`.
   This is a block/denial page. STOP declared for host sthj.tj.gov.cn; no further requests to it.

2. `GET http://zxjc.sthj.tj.gov.cn:8888/PollutionMonitor-tj/publish.do` (address recalled from general knowledge; a lead only)
   -> no HTTP response: "curl exit 28: Connection timed out after 15025 milliseconds". Nothing saved except an empty
   headers file `002_723b2d78.headers.txt`; the attempt is recorded in `requests.jsonl` (seq 2).
3. Same URL, single allowed retry (`--retry-failed`) -> timed out again after 15 s (`requests.jsonl` seq 3, `003_723b2d78.headers.txt` empty).
   A local DNS lookup (nslookup, not a request to the platform) resolved zxjc.sthj.tj.gov.cn to 180.213.33.131, so this is a
   connection timeout, not a DNS failure.

   Official confirmation of the address: the Ministry's permit-platform script saved by the national agent,
   `data/raw/platforms/national/phase2/018_a4c88f29.js`, contains the province link table entry
   `12e4: https://zxjc.sthj.tj.gov.cn:8888/PollutionMonitor-tj/publish.do` (120000 = Tianjin 天津). So this IS the address the
   Ministry of Ecology and Environment sends users to for Tianjin self-monitoring data (自行监测数据), with HTTPS rather than HTTP.
   The national notes (`data/raw/platforms/national/phase2/NOTES.md`, item 3) also record that the national public page
   wryjc.cnemc.cn does NOT accept province code 120000, i.e. Tianjin is not published through the national platform.

4. `GET https://zxjc.sthj.tj.gov.cn:8888/PollutionMonitor-tj/publish.do` (the HTTPS form the Ministry publishes)
   -> timed out after 15 s, no response (`requests.jsonl` seq 4, `004_d45512a3.headers.txt` empty).
5. Same URL, single allowed retry -> timed out again (`requests.jsonl` seq 5, `005_d45512a3.headers.txt` empty).
6. `GET http://zxjc.sthj.tj.gov.cn/` (diagnostic: is the host reachable on the default web port 80?)
   -> timed out after 15 s (`requests.jsonl` seq 6, `006_3f7f4771.headers.txt` empty).

Requests used: 6 of 80. Stopped here on purpose: there is nothing left that can be tested honestly.

## Result

| # | platform | kind | loads from Singapore? | evidence |
|---|---|---|---|---|
| 1 | 天津市污染源监测数据管理与信息共享平台 (Tianjin Pollution Source Monitoring Data Management and Information Sharing Platform; the Chinese title is recalled, NOT seen on a page) https://zxjc.sthj.tj.gov.cn:8888/PollutionMonitor-tj/publish.do | (a) enterprise self-monitoring disclosure | NO - connection timeout x5 (http:8888 twice, https:8888 twice, http:80 once) | requests.jsonl seq 2-6 |
| 2 | 天津市生态环境局 (Tianjin Ecology and Environment Bureau) website https://sthj.tj.gov.cn/ - the place where a kind (b) automatic-monitoring disclosure page or link would be published | portal (other) | NO - HTTP 403, empty page, firewall header WZWS-RAY. Block page: STOPPED | 001_e71cd0af.html, 001_e71cd0af.headers.txt |

- Kind (b) platform (重点排污单位自动监控数据公开, public disclosure of automatic monitoring data for key polluters): NOT FOUND.
  Web search was unavailable and the bureau's own site is blocked, so no address could be discovered. Not tested; unknown whether one exists.
- National platform (全国污染源监测数据管理与共享系统, wryjc.cnemc.cn): Tianjin is not served there according to the national agent's
  saved router script (see above), so it is not a fallback for Tianjin.

## Nothing below could be tested (all unknown)

- Whether public data needs registration or sign-in.
- Whether the target plant 天津华能杨柳青热电有限责任公司 (Tianjin Huaneng Yangliuqing Co-Generation LLC) is listed, its platform ID, its stacks.
- Whether hourly readings exist; which fields (flow 烟气流量, oxygen 氧含量, SO2 二氧化硫, NOx 氮氧化物, particulate 颗粒物, limits 排放限值).
- History depth (no date was tested: 2026-11-10, 2025-11-10, 2024-11-10, 2023-11-20 all untested).
- Request recipe. The path name "PollutionMonitor-tj/publish.do" suggests the same software family as the Inner Mongolia, Hainan
  and Gansu sites in the Ministry's list (PollutionMonitor/publish.action); if one of those loads for another agent, its recipe is a
  lead for Tianjin, but that is an inference from the URL only.

## Open questions for the project owner

1. The Tianjin self-monitoring host does not answer from Singapore on any port tried. It may be closed to overseas addresses, or
   simply down/closed at the time of the test (22:43-22:50 China time, 2026-11-18). A repeat at a different time of day would tell
   which; nothing else was tried and nothing was done to get around it.
2. The bureau website returns a firewall 403 from here, so the kind (b) page could not be looked for.
3. Only one target plant is affected (Huaneng Yangliuqing, 1,200 MW). IPE (tested by another agent) is the next source in order.
