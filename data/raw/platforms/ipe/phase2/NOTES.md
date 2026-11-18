# IPE (公众环境研究中心 Institute of Public and Environmental Affairs) Blue Map (蔚蓝地图) - Phase 2 notes

All requests made with src/probe.py --tag ipe from the Singapore machine. Times are local (UTC+8).

## Log
- 001 GET https://www.ipe.org.cn/ -> HTTP 200, 48,850 bytes, server IP 47.93.95.224 (Alibaba Cloud Beijing). Saved 001_e120410e.html.
  Home page is plain server-rendered HTML (ASP.NET). Menu links found:
  - /IndustryRecord/Regulatory.html (企业表现 corporate performance; 环境监管记录 environmental supervision records)
  - /IndustryRecord/Regulatory.html?index=21 (自动监测 automatic monitoring)
  - /IndustryRecord/Regulatory.html?index=22 (排放数据 emissions data)
  - /IndustryRecord/DataIntro.aspx (数据介绍 data introduction)
  - /about/DataServices.html (数据服务 data services)
  - /about/law.html (法律声明 legal statement), /about/disclaimer.html (用户协议 user agreement)
  - /GreenSupplyChain/download.html?isfile=0 (常见问题 FAQ)
  - Home-page script mentions response codes: IsSuccess -1000 -> SubmitCheckCode_x (a check-code / CAPTCHA step), 201 -> show111() (probably sign-in prompt), 202 -> "本用户涉嫌违规操作" (this user is suspected of irregular operation, contact IPE).
- 002 GET /IndustryRecord/Regulatory.html?index=21 -> HTTP 200, 33,229 bytes. Saved 002_d3f7bd5e.html. Title 企业表现 (corporate performance).
  Search box (企业名称、统一社会信用代码 = company name or unified social credit code) and tabs: 环境监管记录 (environmental supervision records, vv=1),
  自行监测 (self-monitoring, vv=21), 排放数据 (emissions data, vv=22), 监督性监测 (supervisory monitoring, vv=6) and others.
  The page loads a third-party CAPTCHA library: https://cdn.dingxiang-inc.com/ctu-group/captcha-ui/index.js (顶象 Dingxiang slider CAPTCHA) and /js/fingerprint.js.
  The list itself is not in the HTML; it is loaded by script (see 003).
- 003 GET /IndustryRecord/js_fxy/Regulatory2023.js -> HTTP 200, 16,299 bytes. Saved 003_600f601e.js. The page's own public query recipe:
  POST https://www.ipe.org.cn/data_ashx/GetAirData.ashx?xx=getRecords   (tab 1, company list)
       form: cmd=getRecords, keycode=<hidden input #keycode in every page>, pageSize=15, pageIndex=1, countryId, provinceId, cityId, professionId, indusName=<keyword>, index=1
  POST https://www.ipe.org.cn/data_ashx/GetAirData.ashx?xx=GetCommonTab (other tabs; TypeId=21 is 自行监测 self-monitoring)
       form: cmd=GetCommonTab, keycode, pageSize, pageIndex, countryId, provinceId, cityId, professionId, TypeId, indusName, startYear, endYear, startMonth, endMonth, type
  Response codes handled by the script: isSuccess 1 = data; 200 = reload; 201 = show111() (sign-in prompt, to be confirmed);
  202 = alert(msg); 203 = redirect to /yuyincheck.aspx (语音 voice check?); -1000 = alert + SubmitCheckCode (CAPTCHA); 2 = 验证码错误 (wrong check code).
  Detail page for a company: /IndustryRecord/regulatoryrecord.aspx?companyId=<id>&companyIdCJ=<id>&type=21 (self-monitoring detail).
- 004 GET /about/DataServices.html -> HTTP 200, 19,548 bytes. Saved 004_c1a0c285.html. Title 数据服务 (data services); heading 数据目录 (data catalogue).
  It is only a catalogue of links into the website; no price, no API, no bulk-request form, no contact on this page. Relevant line:
  重点监控企业在线监测数据 (online monitoring data of key monitored enterprises): "2014年起国控和省控废水废气企业每小时排放数据"
  = "hourly discharge data of nationally- and provincially-controlled wastewater and waste-gas enterprises since 2014",
  linking to /MapPollution/Pollution.aspx?q=7&type=1 . Footer note: 所有数据获取自政府部门，真实性由原发布单位负责
  (all data obtained from government departments; the original publisher is responsible for accuracy).
- 005 GET /about/disclaimer.html -> HTTP 200, 49,963 bytes. Saved 005_1fff9315.html. Page title 免责声明 (disclaimer); content is the
  用户使用协议 (User Agreement) of Blue Map. Key clauses (my translation):
  * Preamble: the agreement takes effect as soon as you start browsing or using Blue Map.
  * I.1: Blue Map is a public-interest platform providing data services (air, water, enterprise environmental information...). Anyone quoting
    its information must credit "蔚蓝地图" (Blue Map); changing the form or content of quoted information needs IPE's prior written consent.
  * II.5: "未经公众环境研究中心许可，任何单位或个人不得通过任何方式（包括但不限于恶意注册蔚蓝地图账号，机器抓取、复制、镜像等方式）不合理地获取
    蔚蓝地图网站、APP内的信息、资讯、数据等" = without IPE's permission nobody may, by any means (including malicious account registration,
    MACHINE SCRAPING, copying, mirroring), unreasonably obtain the information/data in the Blue Map website or app.
  * IV.3: no malicious account registration. IV.6: no copying, selling, reselling or any other commercial use of the service.
  * VII: IPE may close accounts and pursue legal liability for breaches. IX: PRC law, courts at IPE's domicile (Beijing).
  * Contact for the agreement: ipe@ipe.org.cn.
  => Automated bulk collection from IPE is NOT allowed without IPE's permission. Phase 2 probing is kept to a handful of look-ups.
- 006 GET /about/law.html -> HTTP 200, 18,350 bytes. Saved 006_4c2de31e.html. 法律声明 (legal statement, dated 2008-12-24): IPE is a
  public-interest organisation; it never charges brands/suppliers for publishing information on its site (a fraud warning).
  Contact: tel 010 6718 9470, ipe@ipe.org.cn. Nothing about data licensing or price.
- WebSearch (third-party lead only, not a result): nothing found describing a public IPE API or price list. A 2019 IPE document says
  online monitoring data for 18,000+ key polluters is shown in real time in the Blue Map app (蔚蓝地图APP). There is also a separate
  "蔚蓝企业版 Blue Map Enterprise" app for business users.
- 007 GET /IndustryRecord/DataIntro.aspx -> HTTP 200, 32,762 bytes. Saved 007_eeecf1aa.html. 数据介绍 (data introduction). A list of data
  categories IPE holds, including 排污单位自动监测 (automatic monitoring of pollutant-discharging units), 排污单位手工监测 (manual monitoring),
  排污单位监督性监测 (supervisory monitoring), 排污许可执行报告 (discharge-permit execution reports), 企业碳排放数据 (enterprise carbon data).
  Says the database is used through the PC browser and the phone app, with 检索、关注、定制服务 (search, follow, "customised services").
  No field list, no time resolution, no price.
- 008 POST /data_ashx/GetAirData.ashx?xx=getRecords (the page's own public company search, tab 1 环境监管记录), body saved in
  req_bodies/getRecords_dezhou.txt, keyword 华能国际电力股份有限公司德州电厂 (Huaneng Power International Dezhou power plant),
  headers X-Requested-With + form Content-Type + Referer (what the page itself sends), session cookie kept by the helper.
  -> HTTP 200, 57 bytes, saved 008_2fdb44f8.txt:  {isSuccess:'201',msg:'本栏目需要登录才能访问'}
  Translation: "This section requires sign-in to access." In the page script (003) code 201 calls show111(), the sign-in prompt.
  ==> SIGN-IN WALL on the company search. Per the stop rules: no further requests to www.ipe.org.cn. Not tested (and not to be tested
  without the owner's say-so): the sign-in / registration form itself, the 自行监测 (self-monitoring) tab query, any company detail page,
  the enterprise map (/IndustryMap/IndustryMap.html) and the online-monitoring map (/MapPollution/Pollution.aspx?q=7&type=1),
  the Changshu search, the English mirror wwwen.ipe.org.cn, the Blue Map app.
  I did NOT try sending extra cookies/fields, other endpoints, or the English mirror: that would be working around the wall.
- Host www.ipe.org.cn declared stopped with probe.py --stop (reason: sign-in wall, see 008). Requests used: 8 of 70.
- The saved pages do not contain the sign-in form (the header's sign-in box, div#lblHead, is filled in by script), so WHAT the sign-in asks
  for (email? mainland phone? WeChat?) is NOT known from this run. Clues only: the Regulatory page loads a Dingxiang (顶象) slider-CAPTCHA
  library and the script has branches for a check code (-1000 / SubmitCheckCode) and a redirect to /yuyincheck.aspx (语音 = "voice" check, my
  reading of the name; not opened).
- WebSearch budget for the whole run ran out after 5 searches from this agent; no third-party page was found that states IPE's
  registration requirements, an API, or a price list.

## Summary (plain English)
1. Company page without sign-in? NO. The site's own company search answers "本栏目需要登录才能访问" (this section requires sign-in). Evidence 008.
   Only the Huaneng Dezhou search was sent; the Changshu search was not sent because of the stop rule.
2. Online monitoring data? The site SAYS (004) it has hourly discharge data for nationally/provincially controlled waste-gas and wastewater
   enterprises since 2014, and lists 排污单位自动监测 (automatic monitoring) as a data category (007). Not seen: any actual reading, the field
   list (烟气流量 flue-gas flow, 氧含量 oxygen), the history depth for a given plant. All unknown.
3. Sign-in type: unknown (form not opened). Sign-in is required at least for the company search.
4. Data service / API: the 数据服务 (data services) page is only a catalogue of website sections; no API, bulk download, price or request form
   was found in the pages saved. The data-introduction page mentions 定制服务 (customised services) without terms. Contact: ipe@ipe.org.cn,
   tel 010 6718 9470. Whether it costs money: unknown; the owner would have to ask IPE.
   Terms: User Agreement II.5 forbids obtaining site/app data by machine scraping, copying or mirroring without IPE's permission; IV.6 forbids
   commercial use; quoting requires crediting 蔚蓝地图 (Blue Map).

## Request recipe (for the record; do not reuse without the owner's decision and IPE's permission)
POST https://www.ipe.org.cn/data_ashx/GetAirData.ashx?xx=getRecords
Headers: X-Requested-With: XMLHttpRequest; Content-Type: application/x-www-form-urlencoded; charset=UTF-8; Referer: https://www.ipe.org.cn/IndustryRecord/Regulatory.html
Body: req_bodies/getRecords_dezhou.txt  (cmd=getRecords&keycode=<page hidden input>&pageSize=15&pageIndex=1&countryId=0&provinceId=0&cityId=0&professionId=-1&indusName=<name>&index=1)
Result without sign-in: {isSuccess:'201',msg:'本栏目需要登录才能访问'}
Prepared but NOT sent: req_bodies/getRecords_changshu.txt, req_bodies/GetCommonTab21_dezhou.txt, req_bodies/GetCommonTab21_changshu.txt
