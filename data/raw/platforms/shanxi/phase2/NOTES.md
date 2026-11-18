# Phase 2 notes: Shanxi 山西 (tag "shanxi")

All requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18. Budget 80 requests.

## Target plants (from plants.csv, province "Shanxi 山西")
- Huaneng Power International 华能国际: 华能榆社发电厂 (Yushe power station), operating company 华能榆社发电有限责任公司
  (Shanxi Huaneng Yushe Electric Power Co Ltd), Jinzhong 晋中, 600 MW (2x300).
- Huaneng Power International 华能国际: 华能左权发电厂 (Zuoquan power station), operating company 华能左权煤电有限责任公司
  (Huaneng Zuoquan Coal & Power Co Ltd), Jinzhong 晋中, 1262 MW (2x631).
- China Resources Power 华润电力: no Shanxi rows in plants.csv.

## Discovery
- WebSearch was NOT available (the shared search budget for this run was already used up: "limit: 200 WebSearch calls per turn").
  So platform addresses could only be looked for on the agency's own website (via probe.py) and in other agents' saved notes.
- data/raw/platforms/national/phase2/NOTES.md: the national page's router does not accept Shanxi's province code (140000), and the
  ministry's own list of provincial self-monitoring sites (018_a4c88f29.js) has no entry for Shanxi.

## Running log
1. `GET https://sthjt.shanxi.gov.cn/` (山西省生态环境厅, Shanxi Department of Ecology and Environment; address confirmed by the
   "friend links" on other provinces' saved pages, e.g. data/raw/platforms/shandong/phase2/018_044b77de.html)
   -> no HTTP answer: "curl exit 28: Connection timed out after 15006 milliseconds". Record: 001_6e5e328e.headers.txt (empty) and requests.jsonl seq 1.
2. `GET http://sthjt.shanxi.gov.cn/` (plain http) -> same connection timeout after 15 s. requests.jsonl seq 2 (002_998176eb.headers.txt).
3. `GET https://sthjt.shanxi.gov.cn/` again with --retry-failed (the one permitted repeat) -> same timeout. seq 3 (003_6e5e328e.headers.txt).
4. `GET https://www.shanxi.gov.cn/` (山西省人民政府, Shanxi provincial government portal) -> same connection timeout. seq 4 (004_4fd11b7a.headers.txt).
5. `GET https://sthjj.sxjz.gov.cn/` (晋中市生态环境局, Jinzhong municipal ecology and environment bureau; both target plants are in
   Jinzhong; address is from memory, a lead only) -> same connection timeout. seq 5 (005_16adaa62.headers.txt).
6. Same URL again with --retry-failed -> same timeout. seq 6 (006_16adaa62.headers.txt).

Side check (DNS only, through the local resolver; no contact with any Shanxi host, not counted in the request budget, not saved by the helper):
- sthjt.shanxi.gov.cn resolves to 183.201.253.164, 1.71.182.101 and 2409:8c0c:310:2500:1000::8
- www.shanxi.gov.cn resolves to 183.201.253.169, 1.71.182.99 and 2409:8c0c:310:2500:1000::9
- sthjj.sxjz.gov.cn and www.sxjz.gov.cn resolve to 60.223.255.13
  So the names exist; it is the connection itself (TCP connect) that gets no answer from this Singapore line. That pattern is what an
  address filter that silently drops foreign visitors would produce, but nothing on screen says so: all that was observed is a timeout.
- Candidate host names tried in DNS only, to see whether a platform name could be found without search:
  zxjc / wryjc / xxgk / zdjk / wry / sjzx / zwfw .sthjt.shanxi.gov.cn, zxjc.shanxi.gov.cn, www.sxhb.gov.cn, zxjc.sxhb.gov.cn,
  www.sxemc.cn, www.sxemc.com.cn, www.jinzhong.gov.cn -> none exist.
  www.sxhjjc.cn resolves to 156.240.195.121, an address outside mainland China's government networks; it looks like a lapsed domain now
  in other hands, so it was NOT contacted.

## Result for Shanxi

- NO monitoring platform for Shanxi was reached, and none could even be identified, from this machine in this session.
  - The agency's own website, the place where the platform links are published, does not answer from Singapore (3 attempts, http and https).
  - The provincial government portal and the Jinzhong municipal bureau site do not answer either (same timeout).
  - WebSearch was unavailable (shared search budget exhausted), so the current platform address could not be looked up elsewhere.
  - No address was guessed and probed: bare IP addresses from memory are not reliable enough to contact.
- National platform: per the national agent's saved files, Shanxi's province code 140000 is NOT among the 23 codes the public page
  https://wryjc.cnemc.cn/gkpt/mainZxjc/<code> accepts (data/raw/platforms/national/phase2/003_b74c80c4.js, see national NOTES.md step 3),
  and the ministry's script that forwards users to provincial self-monitoring sites has NO entry for Shanxi
  (data/raw/platforms/national/phase2/018_a4c88f29.js: list N has 15 provinces, 140000 missing; for a missing province the script shows
  该省自行监测数据平台地址暂未配置 = "this province's self-monitoring data platform address is not configured yet").
  So whether Shanxi publishes through the national system or through a provincial site of its own is UNKNOWN. That host is stopped anyway
  (signature + CAPTCHA) and was not contacted under this tag.
- Nothing was tested about: registration, company lists, target plants, hourly data, fields, history depth. All "unknown / not tested".
- No CAPTCHA, sign-in wall, phone request or block page was seen (nothing was seen at all), so no host was declared stopped with --stop.
- No request recipe exists for Shanxi.
- Requests used: 6 of 80.

## Leads for a later session (all UNTESTED)
- With web search available, look up the current addresses of: 山西省排污单位自行监测信息公开平台 (Shanxi polluter self-monitoring disclosure
  platform) and 山西省重点排污单位自动监控数据公开 (Shanxi key polluters' automatic monitoring data disclosure), then test them with
  `python src/probe.py --tag shanxi --url "<address>"`. If they sit in the same government network as sthjt.shanxi.gov.cn they may time out too.
- The permit platform permit.mee.gov.cn (tested by the national agent, works from Singapore) can confirm each Shanxi plant's stacks,
  limits and that CEMS is installed, at 3 requests per plant, but it carries no readings (national NOTES.md, "Recipe for the permit platform").
- IPE Blue Map and research datasets are the fallbacks for Shanxi (see the ipe and datasets notes); datasets NOTES.md mentions a
  figshare deposit about Shanxi NOx that used CEMS fluxes as input (10.6084/m9.figshare.20459889), still to be checked there.

## Text on pages addressed to the reader
No page content was received, so nothing to report.
