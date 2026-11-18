# Liaoning 辽宁 - Phase 2 source check notes (tag: liaoning)

Run from the Singapore machine on 2026-11-18. All requests via src/probe.py. Files named NNN_xxxxxxxx.* are in this folder.

## Target plants (from plants.csv, province "Liaoning 辽宁")
| Company | Operating subsidiary (Chinese / English) | City | Coal MW |
|---|---|---|---|
| China Resources Power 华润电力 | 华润电力（盘锦）有限公司 / Huarun Power (Panjin) Co Ltd | Panjin 盘锦 | 700 |
| China Resources Power 华润电力 | 沈阳华润热电有限公司 / Shenyang Huarun Thermal Power Co Ltd | Shenyang 沈阳 | 700 |
| Huaneng Power Intl 华能国际 | 华能国际电力股份有限公司营口电厂 / Huaneng Power Intl Yingkou Power Plant | Yingkou 营口 | 1840 |
| Huaneng Power Intl 华能国际 | 华能国际电力股份有限公司大连电厂 / Huaneng Power Intl Dalian Power Plant | Dalian 大连 | 1400 |
| Huaneng Power Intl 华能国际 | 华能（大连）热电有限责任公司 / Huaneng (Dalian) Thermal Power Co Ltd | Dalian 大连 | 800 |
| Huaneng Power Intl 华能国际 | 华能国际电力股份有限公司丹东电厂 / Huaneng Power Intl Dandong Power Plant | Dandong 丹东 | 700 |
| Huaneng Power Intl 华能国际 | 华能营口热电有限责任公司 / Huaneng Yingkou Thermal Power Co Ltd | Yingkou 营口 | 700 |
| Huaneng Power Intl 华能国际 | 华能营口仙人岛热电有限责任公司 / Huaneng Yingkou Xianrendao Thermal Power Co Ltd | Yingkou 营口 | 100 |

## Finding the platforms
- WebSearch (leads only): the agency home page https://sthj.ln.gov.cn/sthj/index/ has a "数据服务" (data services) box
  listing "重点排污单位自行监测信息发布平台" (key polluters' self-monitoring information release platform).
- Request 001: GET https://sthj.ln.gov.cn/sthj/index/ -> HTTP 200, 142 kB, saved 001_893c874e.html.
  Lines 2022-2030 of that file, the "数据服务" (data services) box, link to:
    - 空气质量实时发布系统 (air quality real-time system) http://218.60.147.143:8089/#/home  (not relevant)
    - 重点排污单位自行监测信息发布平台 (key polluters' self-monitoring release platform)
      https://zxjc.ywzh.lnsthj.cn:18188/zxjc-main-pub/#/home   <-- candidate A, kind (a)
    - (commented out in the HTML) 重点排污单位监督性监测信息公开平台 (regulator's supervisory monitoring disclosure)
      https://wryjc.cnemc.cn/gkpt/mainJdxjc/210000  = the national platform, Liaoning page (code 210000). Not tested here (another agent).
    - 功能区声环境质量自动监测实时数据发布平台 (noise monitoring) - not relevant.
    - also on the home page (line 1305): "污染源自动监控" (pollution source automatic monitoring) -> https://www.lnsthj.cn/hepbase/   <-- candidate B, kind (b)
    - also: 辽宁省企业环境信息依法披露系统 (statutory enterprise environmental information disclosure system, annual reports,
      not hourly data) https://qyxxpl.ywzh.lnsthj.cn:8802/home/index

## Candidate A - 辽宁省重点排污单位自行监测信息发布平台 (Liaoning key polluters' self-monitoring information release platform)
URL: https://zxjc.ywzh.lnsthj.cn:18188/zxjc-main-pub/#/home
- Request 002: GET https://zxjc.ywzh.lnsthj.cn:18188/zxjc-main-pub/ -> NO RESPONSE. curl exit 28 "Connection timed out after 15004 ms".
  Nothing saved except an empty headers file 002_0844153e.headers.txt; the record is in requests.jsonl (seq 2).
- Request 003: same URL, the one permitted retry (--retry-failed) -> same timeout (seq 3, 003_0844153e.headers.txt empty).
- DNS (local nslookup, not a request to the platform): zxjc.ywzh.lnsthj.cn -> 120.201.111.215 and 218.60.154.215
  (mainland addresses). So the name resolves; the TCP connection is never answered from this Singapore connection.
- Result: loads = no, barrier = timeout. No page, no script, no data seen. Fields, history, plant list: all UNKNOWN.

## Candidate B - 污染源自动监控 (pollution source automatic monitoring), system path "hepbase"
URL: https://www.lnsthj.cn/hepbase/
- Request 004: GET https://www.lnsthj.cn/hepbase/ -> NO RESPONSE, curl exit 28 connection timed out after 15 s (seq 4).
- Request 005: the one permitted retry -> same timeout (seq 5).
- DNS: www.lnsthj.cn -> 120.201.111.214 and 218.60.154.214.
- Result: loads = no, barrier = timeout. Whether this is a public data page or a staff/enterprise sign-in system is UNKNOWN
  (nothing came back).

## Diagnostic: is the whole lnsthj.cn domain unreachable from here?
- Request 007: GET https://qyxxpl.ywzh.lnsthj.cn:8802/home/index (sibling service, statutory disclosure system) -> same
  connection timeout (seq 7). So three different hosts/ports under lnsthj.cn (the agency's business-system domain) all fail to
  connect from Singapore, while the agency's ordinary website sthj.ln.gov.cn (served from 61.183.52.213) loads fine (001, 006).
  This pattern is consistent with the lnsthj.cn servers not answering overseas connections, but that is an inference:
  no block page or notice was received.

## Reference pages fetched
- Request 006: GET https://sthj.ln.gov.cn/sthj/hjgl/hjyj/yjcs/27AF8F0C903D4318B267006ACD909A3E/index.shtml -> 200, 006_9587077e.html.
  2019 notice 辽环综函〔2019〕93号: key polluters must enter their self-monitoring plan and, the day after obtaining data, the
  results into "辽宁省重点排污单位自行监测信息发布平台" (the candidate A platform) for public disclosure. It states original
  records must be kept at least three years (至少保存三年) by the company; it gives no platform address and no platform retention rule.
- Request 008: GET https://epb.dl.gov.cn/ (Dalian municipal bureau, address from a search result) -> DNS failure
  "Could not resolve host" (seq 8). Old address, apparently retired.
- Request 009: GET https://www.ln.gov.cn/web/zwgkx/lnsrmzfgb/2023n/zk/zk16/bmwj/2023120814543425241/index.shtml -> 200, 009_3b07f7f7.html.
  辽宁省排污单位自行监测管理办法 (Liaoning Measures for Self-Monitoring by Polluting Units), agency Notice 2023 No. 12, dated 2023-11-28:
    - Art. 16: units "应通过全国排污许可证管理信息平台公开自行监测信息" = must disclose self-monitoring information through
      the NATIONAL Pollutant Discharge Permit Management Information Platform (permit.mee.gov.cn). So since late 2023 the
      provincial rule points to a national platform, not the provincial one.
    - Art. 17(1): units with automatic monitoring equipment must publish each day the previous day's 1-hour averages
      ("每日公布前一日各监测指标的每1小时均值").
    - Art. 12: company ledgers (台账) kept at least 5 years ("保存期限不得少于5年") - a duty on the company, not a statement
      about how much history any website shows.
- Request 010: GET https://sthj.dl.gov.cn/ -> DNS failure (seq 10). NOTE: this address was my own guess from the usual naming
  pattern after epb.dl.gov.cn failed; it was not taken from an official page. Treat as "no Dalian municipal site found", nothing more.
- Request 011: GET https://sthj.ln.gov.cn/sthj/ztzl/pgt/359CE7BE7C1E4DE5BB8D15AF4D94E96B/index.shtml -> 200, 011_d1cc11ab.html.
  July 2020 list of 55 key polluters that had not disclosed on the provincial platform. Confirms the platform name; gives no
  address. None of the eight target plants is on that list.

## National platforms that Liaoning points to (NOT tested under this tag; the "national" agent covers these hosts)
- https://wryjc.cnemc.cn/gkpt/mainJdxjc/210000 - 重点排污单位监督性监测信息公开平台 (regulator's supervisory monitoring disclosure,
  Liaoning = 210000) on 全国污染源监测数据管理与共享系统 (National Pollution Source Monitoring Data Management and Sharing System).
  Present in 001_893c874e.html lines 2026-2028 but commented out of the visible page.
- permit.mee.gov.cn - 全国排污许可证管理信息平台 (National Pollutant Discharge Permit Management Information Platform), named by
  Art. 16 of the 2023 Measures (009_3b07f7f7.html).

## Municipal platforms
- None found. WebSearch gave no municipal address for Dalian, Shenyang, Yingkou, Dandong or Panjin, and the shared WebSearch
  allowance for this run ran out before more searches could be made (three planned searches were refused). The agency home
  page (001) contains no links to municipal bureaus.

## What was NOT possible (all UNKNOWN, not tested)
- Whether platform A needs sign-in/CAPTCHA; its data calls; company list; hourly readings; field list (flow, O2, SO2, NOx, PM,
  limits, temperature, moisture, raw vs oxygen-corrected); history depth; retention; request recipe; requests per plant-month.
- Whether any of the eight target plants is listed. No plant search was made because no platform page ever loaded.

## Request recipe for Phase 3
- None. From this Singapore connection there is nothing to collect from Liaoning's own platforms. The only commands that
  reproduce the result are:
    python src/probe.py --tag liaoning --url "https://zxjc.ywzh.lnsthj.cn:18188/zxjc-main-pub/" --referer "https://sthj.ln.gov.cn/sthj/index/"
    python src/probe.py --tag liaoning --url "https://www.lnsthj.cn/hepbase/" --referer "https://sthj.ln.gov.cn/sthj/index/"
  (both answer from the saved record: status 0, curl exit 28 connection timed out).

## Stop rules
- No CAPTCHA, sign-in wall, phone-number request, block page or anti-bot challenge was seen (nothing was received at all from
  lnsthj.cn). No --stop was declared. Nothing was done to get around the timeouts (no other User-Agent, proxy, mirror or cache).

## Requests used: 11 of 80 (5 to the two candidate platforms incl. retries, 1 sibling-host diagnostic, 5 to government web pages).
