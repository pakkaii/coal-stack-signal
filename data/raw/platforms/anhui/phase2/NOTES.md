# Anhui 安徽 - Phase 2 source check notes (TAG anhui)

Tested from the project machine (Singapore connection) on 2026-11-18. All requests via src/probe.py.

## Target plants (plants.csv rows with province "Anhui 安徽")
- Huaneng Power International 华能国际: 华能巢湖发电厂 (Chaohu power station), operating subsidiary
  华能巢湖发电有限责任公司 (Huaneng Chaohu Power Generation Co Ltd), city Chaohu (巢湖, part of Hefei 合肥), 1200 MW, 2 x 600 MW.
- China Resources Power 华润电力: no Anhui rows in plants.csv.

## Discovery
- WebSearch was NOT available: the first call returned "web search budget is used up (limit: 200 WebSearch calls per turn,
  shared by every agent)". So no search-engine discovery was possible. Candidate addresses below come from the agency
  website attempt and from leads already saved in this repository by other agents; each is only a lead until tested.

## Requests
1. GET https://sthjt.ah.gov.cn/  (安徽省生态环境厅 Anhui Department of Ecology and Environment, home page)
   -> HTTP 403, 7366 bytes, remote IP 27.155.113.167, header "X-Via-JSL". Body is the block page of the
      知道创宇云防御 / 创宇盾 (Knownsec "Chuangyu Shield" cloud web firewall): fields 当前网址 (current URL), 客户端特征
      (client fingerprint), 拦截时间 (time intercepted), 本次事件ID (event ID).
   Saved: 001_e2721f4a.html, 001_e2721f4a.headers.txt
   STOP RULE APPLIED (block page). Host sthjt.ah.gov.cn declared stopped with probe.py --stop. No further requests to it.

## Lead found inside the repository
- data/raw/platforms/national/phase2/018_a4c88f29.js (a script of the national platform wryjc.mee.gov.cn, saved by the national
  agent) holds the ministry's own list of provincial self-monitoring sites. For 340000 Anhui 安徽 it gives
  http://39.145.0.253:8081/index and labels the button 历史自行监测数据 (HISTORICAL self-monitoring data), i.e. the ministry treats
  the Anhui provincial site as history only; current Anhui self-monitoring data is meant to be on the national platform
  (Anhui code 340000 is one of the 23 province codes the national public page accepts; see national/phase2/NOTES.md).
  The national hosts are tested (and were stopped) by the national agent; not contacted here.

2. GET http://39.145.0.253:8081/index  (安徽省排污单位自行监测信息发布平台 = Anhui polluter self-monitoring information
   publishing platform, kind (a); name not confirmed because nothing loaded)
   -> NO RESPONSE: "curl exit 28: Connection timed out after 15008 milliseconds". No body saved. 002_c4f8faa8.headers.txt (empty attempt record)
3. Same URL again with --retry-failed -> again "Connection timed out after 15007 milliseconds". 003_c4f8faa8.headers.txt
   Result: the provincial self-monitoring platform does not answer from this connection (TCP connection never opens).
   Plain network failure, not a wall. No further attempts (the rules allow one retry).

4. GET https://sthjj.hefei.gov.cn/  (合肥市生态环境局 Hefei Municipal Ecology and Environment Bureau, home page; the Chaohu
   plant is in Hefei) -> HTTP 403, 7386 bytes, remote IP 36.158.231.203. Same 创宇盾 (Knownsec Chuangyu Shield) block page as
   the provincial agency site. Saved: 004_22d2ad77.html, 004_22d2ad77.headers.txt
   STOP RULE APPLIED (block page). Host sthjj.hefei.gov.cn declared stopped with probe.py --stop. No further requests.

## Result for Anhui (4 requests used of 80)
- Kind (a) provincial self-monitoring platform http://39.145.0.253:8081/index : connection timed out twice. Nothing loaded.
- Agency websites (provincial sthjt.ah.gov.cn and Hefei municipal sthjj.hefei.gov.cn): both answer HTTP 403 with a web-firewall
  block page, so the official link lists could not be read from this connection. Both hosts stopped; nothing was done to get round it.
- Kind (b) automatic-monitoring (CEMS) disclosure platform for Anhui: NOT FOUND. No address could be discovered, because
  WebSearch was unavailable (shared search budget used up) and the agency sites that would publish the link are blocked.
  No address was guessed.
- National platform (wryjc.cnemc.cn / wryjc.mee.gov.cn): Anhui (code 340000) is served there according to the national
  agent's notes; not tested here (other agent's host; it was stopped there for a request-signature + CAPTCHA protection).
- Target plant 华能巢湖发电有限责任公司 (Huaneng Chaohu Power Generation Co Ltd): not searched on any platform (none loaded).
- Hourly data, fields, history depth, request recipe: all UNKNOWN / not tested. There is no working recipe for Anhui.

## Open questions for the project owner
- Run the web search for Anhui again when search budget is available: 安徽省 重点排污单位 自动监控数据 公开 (Anhui key polluter
  automatic monitoring data disclosure) and 安徽省排污单位自行监测信息发布平台 (Anhui self-monitoring publishing platform), to see
  whether a current address other than 39.145.0.253:8081 exists.
- Only one Anhui plant is in plants.csv (Huaneng Chaohu, 1200 MW), so losing Anhui costs little coverage.

## Text on pages addressed to the reader
The two block pages only say that the request was intercepted and invite the site administrator to sign in to the firewall
console or report a false positive. Not acted on.
