# Guangdong 广东 - Phase 2 source check - running notes

Tested from this machine (Singapore connection) on 2026-11-18 with src/probe.py (tag "guangdong"). Budget 80 requests.

## Target plants (from plants.csv)
| Company | Plant (CN) | Plant (EN) | Operating subsidiary (CN / EN) | City | Coal MW |
|---|---|---|---|---|---|
| China Resources Power 华润电力 | 廣州熱電 (华润电力广州南沙热电) | Guangzhou Thermal / Nansha | 广州华润热电有限公司 / Guangzhou China Resources Thermal Power Co Ltd | Guangzhou | 600 |
| China Resources Power 华润电力 | 深汕 (海丰) | Shenshan / Shanwei Haifeng | 深圳市深汕特别合作区华润电力有限公司 / Shenzhen Shenshan Special Cooperation Zone CR Power Co Ltd | Shanwei | 4000 |
| China Resources Power 华润电力 | 雲浮 (华润电力西江发电厂) | Yunfu / Xijiang | (plants.csv lists parent 华润电力控股有限公司) | Yunfu | 1320 |
| Huaneng Power International 华能国际 | 华能汕头海门电厂 | Haimen power station | 华能汕头海门发电有限责任公司 / Huaneng Shantou Haimen Power Generation Co Ltd | Shantou | 4144 |
| Huaneng Power International 华能国际 | 华能国际汕头电厂 | Shantou power station | 华能国际电力股份有限公司汕头电厂 / Huaneng Power International Shantou Power Plant | Shantou | 1200 |

## Discovery (WebSearch - leads only, not results)
- Several WebSearch queries for the Guangdong self-monitoring / automatic-monitoring disclosure platform returned no platform URL.
  Only lead: a Dongguan notice (2023) sends companies to the national platform https://wryjc.cnemc.cn/ (tested by another agent, not by me).
- So candidates are taken from the agency's own website (gdee.gd.gov.cn), fetched with probe.py.

## Request log (chronological)
1. GET https://gdee.gd.gov.cn/ -> 200, agency home page (广东省生态环境厅 Guangdong Dept of Ecology and Environment). Saved 001_1bb882c8.html.
   Relevant links found: 污染源环境信息 (pollution source environmental information) https://gdee.gd.gov.cn/wryml/zdwry/ ;
   环境数据 (environment data) https://gdee.gd.gov.cn/gdeepub/data/index ; //gdee.gd.gov.cn/gdeepub/front/dal/dal/newindex (image link, no text).
2. GET https://gdee.gd.gov.cn/wryml/zdwry/ -> 200. Saved 002_03245cc1.html. Sidebar has two banner links:
   (i) title "省排污单位自行监测信息公开平台、省重点排污单位监督性监测信息公开平台" (provincial self-monitoring disclosure platform / supervisory monitoring disclosure platform) -> https://gdee.gd.gov.cn/wryml/content/post_3841259.html
   (ii) "广东省生活垃圾焚烧发电厂自动监测数据公开平台" (waste-incineration plants automatic monitoring disclosure) -> https://ljgk.envsc.cn/... (incinerators only, not coal plants; NOT tested)
   Also lists yearly key-polluter lists (重点排污单位名录) 2018-2023 as xlsx/posts.
3. GET https://gdee.gd.gov.cn/gdeepub/data/index -> 200. Saved 003_b0c868f2.html. "Environment data" portal: only directories (vehicle test stations, sewage plants,
   hazardous waste licences, enterprise credit, ODS firms ...) plus a link to the national permit site permit.mee.gov.cn. No stack-monitoring data section.
4. GET https://gdee.gd.gov.cn/wryml/content/post_3841259.html -> 200. Saved 004_2872d3fa.html. Page "广东省污染源监测信息平台" (Guangdong pollution source monitoring
   information platform), dated 2022-03-03. It states the province's platforms are:
     广东省排污单位自行监测信息公开平台 (self-monitoring disclosure): https://wryjc.cnemc.cn/gkpt/mainZxjc/440000
     广东省重点排污单位执法监测信息公开平台 (enforcement monitoring disclosure): https://wryjc.cnemc.cn/gkpt/mainJdxjc/440000
   => Guangdong uses the NATIONAL platform (wryjc.cnemc.cn, province code 440000). Not tested by me (another agent tests that host).
5. GET https://gdee.gd.gov.cn/gdeepub/front/dal/dal/newindex -> 200. Saved 005_6e32314f.html. This is the province's
   企业环境信息依法披露系统 (enterprise statutory environmental-information disclosure system): tabs 企业名单 (enterprise list), 披露报告 (disclosure reports),
   search by name / credit code / city. It holds annual and ad-hoc REPORTS, not hourly stack readings. (A "tyrzLogin" sign-in function exists for companies filing reports; the list is open.)
6. GET .../gdeepub/front/dal/ent/list?entName=华能汕头海门&creditCode=华能汕头海门 -> 200, 0 rows. Saved 006_898196f2.html. (The plant is not registered under the plants.csv name.)
7. GET .../ent/list?entName=华能&areaCode=440500 -> 200, 1,454 rows (name filter ignored unless creditCode is sent too; this is just all Shantou). Saved 007_7a5fa567.html.
8. GET .../ent/list?entName=华能&creditCode=华能 -> 200, 21 rows (10 per page; page param = "page"). Saved 008_d45ea42d.html. Found:
     华能（广东）能源开发有限公司海门电厂 (Huaneng (Guangdong) Energy Development Co Ltd, Haimen Power Plant), credit code 91440500MA55UFP39N, Shantou, listed 2024/2025/2026 as 重点排污企业 (key polluter)
     华能(广东）能源开发有限公司汕头电厂 (Huaneng (Guangdong) Energy Development Co Ltd, Shantou Power Plant), credit code 91440500MA55UGJ5XH, Shantou, listed 2025/2026
   NOTE: these registered names differ from plants.csv (华能汕头海门发电有限责任公司 / 华能国际电力股份有限公司汕头电厂). Use the new names + credit codes when searching the national platform.
9. GET .../ent/list/detail?entId=c9cca174-f8ce-4363-ba45-c4f92e121458 -> 200. Saved 009_9048f4ab.html. Detail page for the Haimen plant: basic info (address 汕头市潮阳区海门镇洪洞村,
   industry code D4419), a list of 披露报告 (disclosure reports: 年度报告 annual reports for 2022-2025, 临时报告 ad-hoc reports 2023-2026), and an empty 关键数据 (key data) block.
   Clicking a report opens a "下载验证" (download verification) box: the page calls /gdeepub/api/dalapi/get_captcha and asks the user to solve an arithmetic CAPTCHA
   ("请计算 ... =?") before the PDF is served from https://www-app.gdeei.cn/stfw/dal/report/pdf/download/... (see lines 538-600 of 009_9048f4ab.html).
   => CAPTCHA before the reports can be reached. STOP RULE APPLIED: I did not request the CAPTCHA, did not request any report, and made no further requests to gdee.gd.gov.cn
      or www-app.gdeei.cn. (So the China Resources plants were NOT searched in this list.) In any case this system has no hourly data.
   --stop declared for host gdee.gd.gov.cn (reason: CAPTCHA before disclosure reports).

## Municipal bureaus (looking for a kind-(b) automatic-monitoring disclosure page)
10. GET https://www.shantou.gov.cn/epd/ -> 200. Shantou bureau (汕头市生态环境局) home. Saved 010_8d628481.html. No monitoring-data link on the home page.
11. GET https://www.shantou.gov.cn/epd/ztzl/index.html -> 200. Special topics index. Saved 011_afa6af38.html. Has 污染源环境监管信息公开 (pollution-source supervision information disclosure).
12. GET https://www.shantou.gov.cn/epd/ztzl/wryhjjgxxgk/index.html -> 200. Saved 012_2d83ffb2.html. Sub-sections: 重点排污单位信息公开 (key polluter disclosure), 污染防治, 监察执法, 行政处罚, 环境应急. Only notices; no data platform link.
13. GET https://www.shantou.gov.cn/stssthjbhzhzfj/ztzl/zdpwdwxxgk/ -> 200. Saved 013_b179c8a7.html. Only QUARTERLY 执法监测结果 (enforcement monitoring results) posts, 2025 Q2 - 2026 Q3.
    No hourly/automatic monitoring disclosure found on the Shantou site.
14-16. Shenzhen bureau (深圳市生态环境局, covers the Shenshan zone where the CR Power Haifeng/Shenshan plant sits):
    GET http://meeb.sz.gov.cn/ -> no response: "Connection timed out after 15009 ms" (014_51cf0584.headers.txt); retry -> "Recv failure: Connection was reset" (015_51cf0584.headers.txt);
    GET https://meeb.sz.gov.cn/ -> "Recv failure: Connection was reset" during TLS (016_ccd0922c.headers.txt). => Shenzhen bureau site does NOT load from this connection (network-level failure, no page seen).
17. GET http://sthjj.gz.gov.cn/ -> 200. Guangzhou bureau (广州市生态环境局) home. Saved 017_2d29391d.html. Only link of interest: 环境监测 (environmental monitoring) /zwgk/hjjcdt.
18. GET http://sthjj.gz.gov.cn/zwgk/hjjcdt -> 200. Saved 018_ce382ac7.html. News items about monitoring stations only; no data.
19. GET http://sthjj.gz.gov.cn/ztlm/ -> 200. Saved 019_fffeed21.html. Special columns: 污染源环境监管信息公开专栏 (pollution-source supervision disclosure column),
    生活垃圾焚烧发电厂自动监测数据公开 (waste-incinerator automatic monitoring disclosure -> ljgk.envsc.cn; incinerators only), 广州市政府数据统一开放平台 (open-data portal, gddata.gd.gov.cn).
20. GET http://sthjj.gz.gov.cn/ztlm/wryhjjgxxgk -> 200. Saved 020_9015539b.html. Sub-sections 重点污染源基本信息 (key polluter basic info), 污染源监测 (pollution source monitoring).
    The only platform link is 广东省重点排污单位监督性监测信息公开平台 (provincial supervisory-monitoring disclosure platform) -> https://wryjc.cnemc.cn/gkpt/mainJdxjc/440000 (the NATIONAL platform again).
    Other items are quarterly supervisory-monitoring result posts (last ones dated 2023). No hourly / automatic-monitoring disclosure page.

(An earlier session of this agent was interrupted after request 20; the notes for 14-20 above were written from the saved files and requests.jsonl by the continuing session.)
21. GET http://sthjj.gz.gov.cn/ztlm/wryhjjgxxgk/wryjc -> 200. Saved 021_947a357b.html. Guangzhou "污染源监测" (pollution source monitoring) column: only posts of
    国家重点监控企业污染源监督性监测结果 (supervisory monitoring results, quarterly, 2023) and again the link to the national platform. No automatic-monitoring data page.

## "开放广东" Open Guangdong government data portal (gddata.gd.gov.cn) - linked from the agency's 环境数据 page (003) and the Guangzhou bureau page (019)
(WebSearch was no longer available to the continuing session - shared search budget used up - so discovery went through links on official pages only.)
22. GET https://gddata.gd.gov.cn/data/dataSet/toDataSet/dept/4 -> 200, single-page app shell (022_8f521be6.html).
23. GET /config.js?version=3.22.0 -> 200 (023_2aae99b8.js): API base "/backOpen/open/data".
24-25. GET /static/js/index.a8406715.js -> first try timed out after 15 s (024_4657d73b.headers.txt); retry -> 200 (025_4657d73b.js). Dataset search call is
    POST /backOpen/open/data/data/openCatalog/findPageBySearch (JSON body). (验证码 CAPTCHA in this script belongs to the comment-posting form only, not to search.)
26-31. POST https://gddata.gd.gov.cn/backOpen/open/data/data/openCatalog/findPageBySearch  body {"pageNo":1,"pageSize":20,"keyword":"..."} -> 200 JSON, no sign-in needed.
    keyword 自动监控 (automatic monitoring): 40 datasets (026_86ea3517.json, 027_22efa0f9.json) - almost all Dongguan 东莞 town-level "重点监控企业废水废气自动监控情况" (DAILY means), plus
        Maoming, Heyuan, Zhaoqing, Jieyang, Guangzhou summary tables. Nothing for Shantou, Shanwei/Shenshan, Yunfu, Nansha plants.
    keyword 烟气 (flue gas): 8 datasets (028_e4d72920.json) - Shaoguan report file, Huizhou cooking-fume/VOC monitors. Not power plants.
    keyword 在线监测 (online monitoring): 13 datasets (029_d137fbeb.json) - Shaoguan daily concentration summaries, petrol-station vapour recovery. Not target cities.
    keyword 自动监测 (automatic monitoring, other term): 33 datasets (030_fe197104.json) - air/water/noise/radiation stations. No stack data.
    keyword 废气 (waste gas): 62 datasets, first 50 saved (031_92b135ab.json) - Zhuhai 珠海 "重点监控企业污染源废气监测信息" (1.78 million records), Huizhou daily/monthly means, Dongguan, Zhanjiang ... none for the target cities.
    => The open-data portal loads and is searchable without sign-in, but holds no stack-monitoring dataset covering the five target plants' cities (Shantou, Shanwei/Shenzhen-Shenshan, Yunfu, Guangzhou-Nansha). Not pursued further.
