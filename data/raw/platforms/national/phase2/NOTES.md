# Phase 2 notes: national platform (tag "national")

Platform: 全国污染源监测数据管理与共享系统 (National Pollution Source Monitoring Data Management and Sharing System),
https://wryjc.cnemc.cn/ , run by 中国环境监测总站 (China National Environmental Monitoring Centre, CNEMC).
All requests made from the Singapore machine through src/probe.py. Date of test: 2026-11-18.

## Running log

1. `GET https://wryjc.cnemc.cn/` -> HTTP 200, saved 001_91acc115.html (made before this step started).
   The home page is ONLY a sign-in form titled 欢迎登录 (Welcome, please sign in):
   user name / phone number (用户名/手机号), password (密码), image CAPTCHA (图形验证码, /system/general/kaptcha),
   and a hidden SMS-code block (短信验证码) for when "the sign-in environment has changed".
   There is no link on this page to any public disclosure section (信息公开 / 公开平台). The only navigation
   target in the script is /hb/login, /hb/home (after sign-in), /hb/doLogin, /hb/sendSms.
   So the public section, if one exists, has to be found at a different path. Leads to test next.

2. `GET https://wryjc.cnemc.cn/gkpt/mainZxjc/370000` -> HTTP 200, 633 bytes, saved 002_eaad1384.html.
   This is the public section. Title 全国环境监测数据公开平台 (National Environmental Monitoring Data Disclosure Platform).
   It is an empty shell page for a JavaScript single-page app (Vue + Vite); all content comes from scripts.
3. `GET https://wryjc.cnemc.cn/assets/index-C_Ki0x-a.js` -> 200, saved 003_b74c80c4.js (router).
   Public routes: /gkpt/mainZxjc/<province code> (自行监测 = company self-monitoring),
   /gkpt/mainJdxjc/<province code> (监督性监测 = government supervisory monitoring), /gkpt/zxjc/jcfa/<plan id> (监测方案 = monitoring plan detail).
   The router only accepts these 23 province codes (any other code goes to an error page):
   110000 Beijing 北京, 130000 Hebei 河北, 210000 Liaoning 辽宁, 220000 Jilin 吉林, 230000 Heilongjiang 黑龙江, 310000 Shanghai 上海,
   330000 Zhejiang 浙江, 340000 Anhui 安徽, 360000 Jiangxi 江西, 370000 Shandong 山东, 410000 Henan 河南, 420000 Hubei 湖北,
   430000 Hunan 湖南, 440000 Guangdong 广东, 450000 Guangxi 广西, 510000 Sichuan 四川, 520000 Guizhou 贵州, 530000 Yunnan 云南,
   540000 Tibet 西藏, 610000 Shaanxi 陕西, 630000 Qinghai 青海, 640000 Ningxia 宁夏, 660000 Xinjiang Production and Construction Corps 新疆生产建设兵团.
   NOT accepted (so not published through this national page): Jiangsu 江苏 320000 (so China Resources Power Changshu cannot be looked up here),
   Tianjin, Shanxi, Inner Mongolia, Fujian, Hainan, Chongqing, Gansu, Xinjiang.
4. `GET https://wryjc.cnemc.cn/assets/enterprise-DzLOYCqL.js` -> 200, saved 004_3a67361b.js (API client).
   - Base path /api/v1. Endpoints (all GET): /enterprises, /enterprises/<id>, /plans, /plans/<id>, /plans/<id>/tree, /reports, /alarms,
     /monitoring/fq, /monitoring/fs, /monitoring/wzz, /monitoring/zb, /monitoring/zs, /monitoring/jdxjc-fq, /monitoring/jdxjc-fs,
     /monitoring/jdxjc-qt, /monitoring/bd-fq, /monitoring/bd-fs.
   - EVERY call is signed by the page's script: headers X-Timestamp (unix seconds), X-Nonce (12 random bytes, hex) and
     X-Sign = HMAC-SHA256 over timestamp+nonce+path with a key that is embedded in the script.
   - The same script has a built-in CAPTCHA dialog: if the server answers HTTP 403 "captcha required", the page fetches
     /api/v1/captcha, shows a question titled 请完成验证 (Please complete the verification) with an answer box 请输入答案 (enter the answer),
     and sends it to /api/v1/captcha/verify. So the server can demand a CAPTCHA on any public data call.
5. `GET https://wryjc.cnemc.cn/assets/MainZxjc-CRuvRXNa.js` -> 200, saved 005_28abc96c.js (the self-monitoring page).
   What the page offers, read from its code (NOT seen as live data):
   - Page heading "<province> 排污单位自行监测信息公开平台" (<province> Polluter Self-Monitoring Information Disclosure Platform).
   - Company list 自行监测企业名录 (search by 企业名称 company name and 市 city): GET /enterprises?page=&pageSize=20&type=1&sheng=<code>&keyword=&shi=
   - Company detail drawer with tabs: 基本信息 (basic info), 自行监测数据 (self-monitoring data), 自行监测方案 (monitoring plan),
     年度监测报告 (annual monitoring report), 未开展监测信息 (monitoring-not-carried-out notices).
   - The 自行监测数据 (self-monitoring data) tab has exactly five sub-tabs: 废气手工 (waste gas, MANUAL sampling) -> /monitoring/fq,
     废水手工 (waste water, MANUAL) -> /monitoring/fs, 无组织 (fugitive emissions) -> /monitoring/wzz, 周边环境 (surrounding environment) -> /monitoring/zb,
     噪声 (noise) -> /monitoring/zs. THERE IS NO 自动监测 (automatic / CEMS) TAB AND NO HOURLY-DATA VIEW in the page code.
   - Query parameters for data: qybh=<company id>, sheng=<province code from company detail>, page, pageSize (default 20), year (defaults to current year), startDt, endDt (YYYY-MM-DD).
   - Columns of the waste-gas manual table: 省 province SHENG, 市 city SHI, 县 county XIAN, 企业名称 company QYMC, 排放设备名称 emitting equipment PFSBMC,
     监测点名称 monitoring point JCDMC, 项目名称 pollutant JCXMMC, 温度 temperature WENDU, 流速 velocity LIUSU, 生产负荷 production load SCFUHE,
     含氧量 oxygen HANYANGLIANG, 湿度 humidity SHIDU, 流量 flow LIULIANG, 实测浓度 measured concentration SCND, 折算浓度 oxygen-corrected concentration ZSND,
     采样时间 sampling time CYSJ, 发布日期 publication date SJFBRQ, 限值上限 upper limit XZSX, 限值下限 lower limit XZXX, 监测项目单位 unit JCXMDW,
     是否超标 exceeded? SFCB, 超标倍数 exceedance multiple CBBS, 超标原因 reason CBYY, 频次值 frequency value PCZ, 频次单位 frequency unit PCDW, and product/normalisation fields.
6. `GET https://wryjc.cnemc.cn/api/v1/enterprises?page=1&pageSize=20&type=1&sheng=370000&keyword=德州电厂` (plain request, Referer + Accept only)
   -> HTTP 400, body `{"code":400,"message":"missing signature","result":null}`, saved 006_46ff28bc.json.
   The public data API refuses an ordinary request. It only answers requests carrying the script-computed signature, and can
   additionally demand a CAPTCHA.

## Decision: STOP for wryjc.cnemc.cn

The data API is protected by a script-computed request signature plus a server-triggered CAPTCHA. Under the project's stop rules
(anti-bot script challenge / CAPTCHA; no forged tokens; no pretending to be a browser) I did NOT compute the signature and made no
further requests. Nothing behind /api/v1 was seen. No company, monitoring point or reading was retrieved.
Whether to allow the helper to compute the page's signature is a decision for the project owner. Even if allowed, the page code
shows only MANUAL (hand-sampled, typically quarterly/monthly) data on the public side, not hourly CEMS data.

## Permit platform 全国排污许可证管理信息平台-公开端 (National Pollutant Discharge Permit Management Information Platform, public side), permit.mee.gov.cn

Stop rules apply to this host separately; limit 10 requests.
P1. `GET https://permit.mee.gov.cn/` -> 200, 124 bytes, saved 007_acb595be.html: a one-line script that forwards the browser to
    http://permit.mee.gov.cn/permitExt/defaults/default-index!getInformation.action (ordinary forward, no challenge).
P2. `GET http://permit.mee.gov.cn/permitExt/defaults/default-index!getInformation.action` -> redirected to https, 200, 135 KB,
    saved 008_fdf61807.html. Title 全国排污许可证管理信息平台-公开端. Public portal; no sign-in needed to browse. Menu:
    申请前信息公开 (pre-application disclosure), 许可信息公开 (permit information disclosure), 限期整改 (rectification orders),
    登记信息公开 (registration disclosure), 许可注销公告 / 许可撤销公告 / 许可遗失声明 (cancellation / revocation / loss notices),
    重要通知 (notices), 法规标准 (laws and standards), 网上申报 (online filing: this one is for companies and needs sign-in).
P3. `GET https://permit.mee.gov.cn/perxxgkinfo/syssb/xkgg/xkgg!licenseInformation.action` -> 200, saved 009_eb7aac9f.html.
    许可信息公开 list: 10 permits per page, 38,318 pages; search form with 省/直辖市 province, 地市 city, 管理类别 management class,
    单位名称 unit name, 许可证编号 permit number, 行业类别 industry, 发证日期 issue date. No CAPTCHA on the form.
    The page script says jumping beyond page 3000 is refused ("narrow the query with filters").
P4. Search by unit name (public form, POST):
    `POST https://permit.mee.gov.cn/perxxgkinfo/syssb/xkgg/xkgg!licenseInformation.action`
    body `page.pageNo=1&page.orderBy=&page.order=&tempReportKey=<hidden value from the list page>&province=&city=&management=&registerentername=<URL-encoded name>&xkznum=&treadname=&treadcode=&publishtime=`
    With registerentername=德州电厂 -> 200, saved 010_e40484e6.html, exactly 1 result:
    山东省 Shandong / 德州市 Dezhou / permit no. 91371400167270774F001P / 华能国际电力股份有限公司德州电厂 (Huaneng Power International Dezhou Power Plant) /
    行业 热电联产 (combined heat and power) / valid 2025-11-10 to 2030-11-09 / 重点管理 (key management) /
    detail link /perxxgkinfo/xkgkAction!xkgk.action?xkgk=getxxgkContent&dataid=203b7df698d447a5b36f9533026f49a1
P5. `GET https://permit.mee.gov.cn/perxxgkinfo/xkgkAction!xkgk.action?xkgk=getxxgkContent&dataid=203b7df698d447a5b36f9533026f49a1`
    -> 200, saved 011_e0565416.html. Permit summary page: address 山东省德州市德城区东风西路1868号, coordinates 116.24307 E 37.44661 N,
    issuing authority 德州市生态环境局 (Dezhou Ecology and Environment Bureau), 13 permit versions from 2017-06-13 to 2025-11-10,
    air pollutants 二氧化硫 SO2, 氮氧化物 NOx, 烟尘/颗粒物 particulate, 汞及其化合物 mercury, 氨 ammonia, 林格曼黑度 Ringelmann blackness...,
    air standard 火电厂大气污染物排放标准 DB37/664-2019 (Shandong thermal power plant air pollutant emission standard).
    Sub-pages linked (same host, same dataid): xkgk=approveAtmosphere_xkzgk (air emission info), approveWater_xkzgk (water),
    waterFqwrw_xzkgk, approvespreport_xkzgk, approvespinfoopen_xkzgk, accountxk_xkzgk, approveothercon_xkzgk, and an embedded frame
    xkgk=getxxgkContentzxbg. The page also embeds a frame from ANOTHER host:
    https://wryjc.mee.gov.cn/gkpt/detail/?id=<opaque id> (the national monitoring platform under the ministry's domain).
P6. `GET .../xkgkAction!xkgk.action?xkgk=approveAtmosphere_xkzgk&dataid=203b7df698d447a5b36f9533026f49a1&isVersion=&operate=readonly`
    -> 200, saved 012_feefa96e.html. Title 大气污染物排放信息 (air pollutant emission information). Lists every stack and its limits.
    Huaneng Dezhou main stacks (主要排放口): DA001 1号机组烟气排放口 (Unit 1 flue gas outlet), DA004 Unit 2, DA002 Unit 3, DA005 Unit 4,
    DA003 Unit 5, DA006 Unit 6. Permitted hourly concentration limits (许可排放小时浓度限值), same for all six:
    二氧化硫 SO2 35 mg/Nm3, 氮氧化物 NOx 50 mg/Nm3, 烟尘 particulate 5 mg/Nm3, 汞及其化合物 mercury 0.03 mg/Nm3, 氨 ammonia 2.5 mg/Nm3,
    林格曼黑度 Ringelmann blackness grade 1. Permitted annual totals (许可年排放量限值, t/a): 颗粒物 particulate 319.601, SO2 2237.209, NOx 3196.009.
P7. `GET .../xkgkAction!xkgk.action?xkgk=waterFqwrw_xzkgk&dataid=...&isVersion=&operate=readonly&isAdmin=basetrue`
    -> 200, 246 KB, 14 s, saved 013_1bbdaecf.html. Title 自行监测要求 (self-monitoring requirements).
    For each of DA001-DA006: 氮氧化物 NOx, 二氧化硫 SO2, 烟尘 particulate are monitored by 自动 (automatic) equipment "CEMS",
    networked (自动监测是否联网 = 是 yes), installed at 烟囱入口烟道 (stack inlet duct), with manual back-up when the analyser fails;
    mercury, ammonia and blackness are 手工 (manual) once per quarter. Monitored flue parameters: 烟气流速 velocity, 烟气温度 temperature
    (烟气压力 pressure for DA006), 烟气含湿量 moisture, 烟气量 flue gas volume, 氧含量 oxygen.
    So the permit confirms that CEMS exists on all six stacks, but the permit platform itself carries no readings.
P8. `GET .../xkgkAction!xkgk.action?xkgk=getxxgkContentzxbg&dataid=...` -> 200, saved 014_baa71d0f.html. A frame listing
    执行报告 (permit execution reports) the plant has filed: 月报 (monthly reports) Jan-Sep 2026 and 季报 (quarterly reports) Q1-Q3 2026,
    each linking to https://permit.mee.gov.cn/permitrep/report/#/pubView?reportId=...&reportType=month|quarter ; plus empty sections
    监督执法信息 (enforcement information) and 自行监测信息 (self-monitoring information).
    NOT OPENED: the reports themselves. They may contain plant production figures (fuel burnt, generation, operating hours), which
    could touch the project's hold-out rule, so the project owner should decide before anyone opens one.
P9. Second public search, registerentername=华润电力（常熟）有限公司 -> 200, saved 015_2228f26c.html, exactly 1 result:
    江苏省 Jiangsu / 苏州市 Suzhou / permit no. 91320000710936305U001P / 华润电力（常熟）有限公司 (China Resources Power (Changshu) Co Ltd) /
    火力发电 (thermal power generation) / valid 2024-07-22 to 2029-07-21 /
    detail /perxxgkinfo/xkgkAction!xkgk.action?xkgk=getxxgkContent&dataid=32626394dbf542878285a8b2d6784eae (not opened).
Total requests to permit.mee.gov.cn: 9 (limit 10). No CAPTCHA, no sign-in, no block met on the public side. Not stopped.

### Recipe for the permit platform (works from Singapore, no sign-in)
1. Get a form token: `python src/probe.py --tag national --url "https://permit.mee.gov.cn/perxxgkinfo/syssb/xkgg/xkgg!licenseInformation.action"`
   and read the hidden field `tempReportKey` in the saved page (each response carries a fresh one; use the latest).
   (That exact GET is already saved, so the helper will answer from the saved copy; the token from the latest saved search
   response, 015_2228f26c.html, is the one to try first.)
2. Search by name (URL-encode the Chinese name; a distinctive part of the name is enough):
   `python src/probe.py --tag national --method POST --url "https://permit.mee.gov.cn/perxxgkinfo/syssb/xkgg/xkgg!licenseInformation.action" --data "page.pageNo=1&page.orderBy=&page.order=&tempReportKey=<TOKEN>&province=&city=&management=&registerentername=<URL-ENCODED NAME>&xkznum=&treadname=&treadcode=&publishtime=" --referer "https://permit.mee.gov.cn/perxxgkinfo/syssb/xkgg/xkgg!licenseInformation.action"`
   Result rows: province, city, permit number, unit name, industry, validity, issue date, class, and a link with `dataid=<32 hex>`.
   10 rows per page; next pages by page.pageNo=2,3,... (the site refuses jumps beyond page 3000).
3. Stacks and limits: `python src/probe.py --tag national --url "https://permit.mee.gov.cn/perxxgkinfo/xkgkAction!xkgk.action?xkgk=approveAtmosphere_xkzgk&dataid=<DATAID>&isVersion=&operate=readonly"`
4. Which pollutants have CEMS at which stack: `python src/probe.py --tag national --url "https://permit.mee.gov.cn/perxxgkinfo/xkgkAction!xkgk.action?xkgk=waterFqwrw_xzkgk&dataid=<DATAID>&isVersion=&operate=readonly&isAdmin=basetrue"`
   (large page, about 250 KB, took 14 s; the chosen value of each drop-down is the `<option ... selected>` one).
   Cost: 3 requests per plant (search, stacks/limits, monitoring requirements). No hourly data here.

## wryjc.mee.gov.cn (frame embedded by the public permit page)

N1. `GET https://wryjc.mee.gov.cn/gkpt/detail/?id=<opaque id from the permit page>` -> 200, 585 bytes, saved 016_c63d5e8e.html.
    Title 自行监测信息 (self-monitoring information); again an empty shell for a script app.
N2. `GET https://wryjc.mee.gov.cn/gkpt/assets/index-CzpAAUBu.js` -> 200, saved 017_ff26f01e.js (router; single route /detail).
N3. `GET https://wryjc.mee.gov.cn/gkpt/assets/enterprise-ChkzX5am.js` -> 200, saved 018_a4c88f29.js (page + API client). From the code:
    - Data calls GET /api/v1/enterprise/detail?id=<id> and GET /api/v1/enterprise/pollution?id=<id>&type=fq|fs|wzz|zb|zs&year=<2021..now>&sheng=&page=&pageSize=(10..500).
    - Same protection as wryjc.cnemc.cn: script-computed X-Timestamp/X-Nonce/X-Sign and a CAPTCHA dialog on 403 "captcha required".
    - Table columns for 废气 (waste gas): 企业名称 company, 监测点名称 monitoring point, 项目名称 pollutant, 实测浓度 measured concentration,
      折算浓度 oxygen-corrected concentration, 采样时间 sampling time, 监测项目单位 unit. No flow, no oxygen, no limits. Year picker 2021 to current year.
    - USEFUL LEAD (untested here, for the provincial steps): the script holds the ministry's own list of provincial self-monitoring
      sites that the button 自行监测数据 / 历史自行监测数据 (self-monitoring data / historical self-monitoring data) opens:
        110000 Beijing 北京          http://xxgk.bevoice.com.cn/monitor-pub/index.do
        120000 Tianjin 天津          https://zxjc.sthj.tj.gov.cn:8888/PollutionMonitor-tj/publish.do
        150000 Inner Mongolia 内蒙古  https://sthjt.nmg.gov.cn/qyzxjc/PollutionMonitor/publish.action
        210000 Liaoning 辽宁         https://zxjc.lnsthj.cn/web/#/home
        320000 Jiangsu 江苏          http://218.94.78.61:8080/newPub/web/home.htm
        340000 Anhui 安徽            http://39.145.0.253:8081/index
        350000 Fujian 福建           http://wryfb.fjemc.org.cn/index.aspx
        370000 Shandong 山东         http://fb.sdem.org.cn:8801/zxjc/index.htm
        420000 Hubei 湖北            http://223.76.234.172:9001/epsm/
        460000 Hainan 海南           http://218.77.183.189:8989/PollutionMonitor/publish.action
        500000 Chongqing 重庆        http://119.84.149.34:20003/publish2/dataSearchPub/entList.aspx
        510000 Sichuan 四川          http://103.203.219.138:6666/hb/scgkpt
        610000 Shaanxi 陕西          http://113.140.66.227:9777/envinfo_ps/gjxkzpublicity/list
        620000 Gansu 甘肃            https://zwfw.sthj.gansu.gov.cn/zxjc/pollutionMonitor/publishmap.action
        650000 Xinjiang 新疆         https://www.xjpmic.cn:8012/PollutionMonitor-xj/publish.do
      For 110000, 210000, 340000, 370000, 510000, 610000, 420000 the button is labelled 历史自行监测数据 (HISTORICAL self-monitoring data),
      i.e. the script treats those provincial sites as holding history only.
N4. `GET https://wryjc.mee.gov.cn/api/v1/enterprise/pollution?id=<id>&type=fq&year=2026&page=1&pageSize=20` (plain request)
    -> HTTP 400 `{"code":400,"message":"missing signature"}`, saved 019_855cda3e.json. Same refusal. STOPPED this host too.

## Result for the national platform

- Home page https://wryjc.cnemc.cn/ : sign-in wall (user name, password, image CAPTCHA, SMS code). For companies and officials.
- Public pages https://wryjc.cnemc.cn/gkpt/mainZxjc/<province code> and https://wryjc.mee.gov.cn/gkpt/detail/?id=... load from Singapore
  (HTTP 200 in about 1 s), but they are empty shells; every data call needs a script-computed signature and may be met with a CAPTCHA.
  A plain request is refused with "missing signature". Not bypassed. Both hosts declared stopped.
- No company list, monitoring point list or reading was obtained from the national platform. History depth: not testable.
- From the page code only: the public side offers MANUAL monitoring records (waste gas manual, waste water manual, fugitive,
  surroundings, noise), no automatic/hourly CEMS view; and only 23 province codes (Jiangsu not among them).
- There is therefore NO working recipe for hourly data on the national platform. Requests used: 19 of about 60
  (wryjc.cnemc.cn 6 including the earlier home page, permit.mee.gov.cn 9, wryjc.mee.gov.cn 4).

### What a recipe WOULD look like if the project owner allows the helper to send the page's signature (NOT TESTED, read from code only)
1. Company list: GET https://wryjc.cnemc.cn/api/v1/enterprises?page=1&pageSize=20&type=1&sheng=<province code>&keyword=<name>&shi=<city code>
2. Company detail: GET /api/v1/enterprises/<id>  (returns sheng_code among others)
3. Monitoring plan and points: GET /api/v1/plans?qyId=<id>&page=1&pageSize=20 , then GET /api/v1/plans/<V_ID>/tree
4. Manual waste-gas records: GET /api/v1/monitoring/fq?qybh=<id>&sheng=<sheng_code>&page=1&pageSize=20&year=<YYYY>&startDt=<YYYY-MM-DD>&endDt=<YYYY-MM-DD>
Each needs X-Timestamp, X-Nonce, X-Sign headers and may be answered with 403 "captcha required". Even then it is manual data, not hourly.

## Text on pages addressed to the reader
None of the pages contained instructions aimed at an automated reader. The permit portal shows a banner warning users about
paid third-party apps (温馨提示：警惕各类 App、小程序收费引流 ... = "beware of apps and mini-programs that charge fees; this official
platform is free"). Not acted on, not relevant.
