# Phase 2 notes: Hebei 河北 province (tag "hebei")

All platform requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18.
Web searches (WebSearch, US-based) and third-party page reads (WebFetch, US-based) were used ONLY to find leads; they are
marked "lead" below and say nothing about what loads from Singapore.

## Target plants (from plants.csv, province "Hebei 河北")

| Company | Plant (EN) | Operating subsidiary (CN) | City | Coal MW |
|---|---|---|---|---|
| China Resources Power 华润电力 | Caofeidian 曹妃甸 | 华润电力（唐山曹妃甸）有限公司 (CR Power (Tangshan Caofeidian) Co Ltd) | Tangshan 唐山 | 2600 |
| China Resources Power 华润电力 | Bohai Xinqu 渤海新区 | 华润电力（渤海新区）有限公司 (CR Power (Bohai New Area) Co Ltd) | Cangzhou 沧州 | 700 |
| China Resources Power 华润电力 | Tangshan Fengrun 唐山丰润 / Tangshan West | 唐山华润热电有限公司 (Tangshan CR Thermoelectricity Co Ltd) | Tangshan 唐山 | 700 |
| China Resources Power 华润电力 | Yundong 运东 | 华润电力（沧州运东）有限公司 (CR Power (Cangzhou Yundong) Co Ltd) | Cangzhou 沧州 | 700 |
| China Resources Power 华润电力 | Cangzhou 沧州 | 沧州华润热电有限公司 (CR Cangzhou Co-generation Co Ltd) | Cangzhou 沧州 | 660 |
| Huaneng Power International 华能国际 | Shang'an 上安 | 华能国际电力股份有限公司(上安电厂) (Huaneng Power International Inc, Shang'an plant) | Shijiazhuang 石家庄 | 2540 |

## Leads (how candidate addresses were found)

- WebSearch: the provincial agency 河北省生态环境厅 (Hebei Department of Ecology and Environment) site https://hbepb.hebei.gov.cn/
  has a 数据中心 (data centre) page listing 企业自行监测信息公开 (enterprise self-monitoring disclosure) and
  重点污染源在线监控数据 (key pollution source online monitoring data). Search results did not show the link targets.
- WebFetch (US server) of https://hbepb.hebei.gov.cn/hbhjt/sjzx/ failed: "connect ECONNREFUSED 36.144.10.42:443". Not a result for this connection.
- Third-party list https://www.epmap.org/selfmonitorplatform (updated 2025-10): Hebei row says 省级自动监控平台
  (provincial automatic monitoring platform), history 1年 (1 year), note 通过自动监控平台进行公开 (disclosed through the automatic
  monitoring platform). No URL given. LEAD ONLY.
- WebFetch (US server) of the Baoding municipal bureau home page https://sthjj.baoding.gov.cn/ (保定市生态环境局) lists:
  - 排污单位自行监测信息公开平台 (self-monitoring disclosure platform) -> https://wryjc.cnemc.cn/gkpt/mainZxjc/130000 (the NATIONAL platform, Hebei page, code 130000)
  - 排污单位监督性监测信息公开 (supervisory monitoring disclosure) -> https://wryjc.cnemc.cn/gkpt/mainJdxjc/130000 (national platform)
  - 污染源自动监控系统 (pollution source automatic monitoring system) -> http://111.62.218.180:9051/index/
- Old address seen in search results (Hengshui bureau page, age unknown): http://121.28.49.84:8003/MonResData.aspx
  国家重点监控企业污染源监督性监测信息公开平台 (supervisory monitoring disclosure platform; old).

## Running log (probe.py requests)

1. GET https://hbepb.hebei.gov.cn/hbhjt/sjzx/ -> status 0, curl exit 28 "Connection timed out after 15001 ms". No body. Headers file 001_f6847efa.headers.txt.
2. Same URL with --retry-failed -> again curl exit 28 timeout (002_f6847efa.headers.txt). The agency's own website does not load from Singapore.
3. GET http://111.62.218.180:9051/index/ (Baoding bureau's link 污染源自动监控系统, pollution source automatic monitoring system)
   -> status 0, curl exit 28 timeout after 15 s. No body (003_70280257.headers.txt is empty of a response).
4. GET http://hbepb.hebei.gov.cn/ (agency home page over plain http) -> curl exit 28 timeout (004_8f1eab0f.headers.txt).
   Lead: WebFetch (US) of the same agency host also failed (ECONNREFUSED 36.144.10.42:443), so the link target of the agency's
   重点污染源在线监控数据 (key pollution source online monitoring data) entry could not be read from anywhere.
5. GET http://222.222.8.168:9050/index (Shijiazhuang bureau 石家庄市生态环境局 home page link 污染源自动监控数据查询,
   pollution source automatic monitoring data query; lead found by WebFetch of https://sthjj.sjz.gov.cn/) -> curl exit 28 timeout (005_02226b78.headers.txt).
   Note: Baoding :9051/index/ and Shijiazhuang :9050/index look like the same software, one instance per city.
6. GET http://121.28.49.84:8003/ (old provincial disclosure platform address) -> curl exit 28 timeout (006_e4a6e354.headers.txt).
7. GET https://sthjj.tangshan.gov.cn/sthjj/index.html (Tangshan bureau 唐山市生态环境局; search says its home page links to
   河北省污染源自动监控信息公开, Hebei pollution source automatic monitoring information disclosure)
   -> HTTP 405, a web-application-firewall block page, title "NWAF页面", Server: CT2-WAAP. Text: 该网站已接入 中国电信·网站安全防护服务,
   由于您使用的请求方法存在潜在安全风险,被网站安全防护拦截 (this site uses China Telecom website protection; your request was
   intercepted as a potential security risk). The page offers a feedback form asking for a mobile number: NOT used.
   Saved 007_2c01915e.html. STOP declared for host sthjj.tangshan.gov.cn (block page). No further requests to it.
   (The US-based WebFetch got the same HTTP 405 from this host.)
8. GET http://sthjj.hengshui.gov.cn/ (Hengshui bureau 衡水市生态环境局 home page) -> HTTP 200, 66,748 bytes, saved 008_1a1b4729.html.
   This is the only Hebei government page that loaded from Singapore. Links found in the saved page:
   - 重点污染源在线监控 (key pollution source online monitoring) -> http://111.62.218.180:9051/index/
     (the SAME address the Baoding bureau page gives, so this is a province-wide platform, not a city one)
   - 重点排污单位监测信息公开平台 (key polluter monitoring information disclosure platform) -> https://wryjc.cnemc.cn/gkpt/mainJdxjc/130000 (national platform, Hebei page)
   - 生活垃圾焚烧发电厂自动监测数据公开平台 (waste incineration plants automatic monitoring disclosure) -> https://ljgk.envsc.cn/... (not relevant: waste incinerators only)
   - 重点单位安装联网信息管理系统 -> https://111.62.218.180:9046/login and 自动监控设备运行维护监管系统 -> https://111.62.218.180:9048/login
     (sign-in systems for companies/maintenance firms on the same provincial host; NOT public data; not requested)
   - sister-city bureau addresses, e.g. 沧州市生态环境局 (Cangzhou bureau) http://hb.cangzhou.gov.cn/
9. Retry (--retry-failed) GET http://111.62.218.180:9051/index/ -> curl exit 28 timeout again (009_70280257.headers.txt).
10. Retry GET http://222.222.8.168:9050/index -> curl exit 28 timeout again (010_02226b78.headers.txt).
11. Retry GET http://121.28.49.84:8003/ -> curl exit 28 timeout again (011_e4a6e354.headers.txt).
12. GET http://hb.cangzhou.gov.cn/ (Cangzhou bureau home page, to see which platform it links to) -> curl exit 28 timeout (012_*.headers.txt). Not retried.

Requests used: 12 of 80. Web search budget for the whole run ran out during this step (shared limit), so two planned searches were not run.

## Result for Hebei (as seen from Singapore, 2026-11-18)

| # | Platform | Address | Result from this machine |
|---|---|---|---|
| a | 排污单位自行监测信息公开平台 (self-monitoring disclosure) = NATIONAL platform, Hebei page | https://wryjc.cnemc.cn/gkpt/mainZxjc/130000 | NOT TESTED here (another agent tests wryjc.cnemc.cn) |
| b1 | 重点污染源在线监控 (provincial key pollution source online monitoring; linked by Hengshui and Baoding bureaus) | http://111.62.218.180:9051/index/ | timeout twice (requests 3, 9) |
| b2 | 污染源自动监控数据查询 (Shijiazhuang city automatic monitoring data query) | http://222.222.8.168:9050/index | timeout twice (requests 5, 10) |
| old | 国家重点监控企业...信息公开平台 (old provincial disclosure platform) | http://121.28.49.84:8003/ | timeout twice (requests 6, 11) |
| - | 河北省生态环境厅 (provincial agency website) | https://hbepb.hebei.gov.cn/ | timeout on https twice and http once (requests 1, 2, 4) |
| - | 唐山市生态环境局 (Tangshan bureau website) | https://sthjj.tangshan.gov.cn/ | HTTP 405 firewall block page; host STOPPED (request 7) |
| - | 沧州市生态环境局 (Cangzhou bureau website) | http://hb.cangzhou.gov.cn/ | timeout (request 12) |
| - | 衡水市生态环境局 (Hengshui bureau website) | http://sthjj.hengshui.gov.cn/ | HTTP 200 (request 8) |

No entry page of any Hebei monitoring platform loaded, so NOTHING below was tested and all of it is unknown:
registration needs, how data is requested, company search, whether the 6 target plants are listed, hourly fields, history depth.
No CAPTCHA, sign-in wall or phone-number request was seen on a monitoring platform, because no platform page was received at all.

## Request recipe for Phase 3

None can be given. The only tested fact is the entry address:
  python src/probe.py --tag hebei --url "http://111.62.218.180:9051/index/" --retry-failed
which times out from Singapore. Endpoints, parameters, paging and date span are unknown.

## Leads not tested (for the project owner to decide)

- Third-party list epmap.org says the Hebei provincial automatic monitoring platform keeps 1 year of history (1年). Unverified.
- Whether the national platform's Hebei page (wryjc.cnemc.cn/gkpt/mainZxjc/130000) carries the automatic (hourly) data for Hebei plants: see the "national" tag notes.
- Cangzhou and Tangshan city platforms (5 of the 6 target plants are in those two cities) could not be located: Tangshan's site is firewalled, Cangzhou's timed out.
