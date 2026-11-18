# Phase 2 source check - TAG "datasets" (published research datasets built on Chinese CEMS data)

Started 2026-11-18. Machine in Singapore. All requests to dataset hosts go through `python src/probe.py --tag datasets`.
Web searches (WebSearch tool, US-based) are leads only, not results.

## Leads from web search (not yet tested from this machine)
- CEAP (China Emissions Accounts for Power Plants), Tang et al., Scientific Data 7:325 (2020), https://www.nature.com/articles/s41597-020-00665-1
  - figshare collection https://figshare.com/collections/Air_pollution_emissions_from_Chinese_power_plants_based_on_the_continuous_emission_monitoring_systems_network/4813653 (DOI 10.6084/m9.figshare.c.4813653.v3)
  - 2014-2017, 2,714 plants / 6,267 units; older hosting at http://www.ieimodel.org/
- CIED (Chinese Industrial Emissions Database), Scientific Data 2023 s41597-023-02054-w, CEMS 2015-2018.
- Henan CEMS scrape 2017-2019 paper ("Evaluating the data quality of continuous emissions monitoring systems in China").
- CREA monthly "China energy and emissions trends" snapshots; methodology page to locate.
- arXiv 2604.06661: global plant-level daily emission database from near-real-time generation data (57 countries) - check whether China included.

## Requests log (see also `python src/probe.py --tag datasets --log`)

### 1. CEAP on figshare - TESTED, loads from Singapore, NOT usable (too old, too coarse)
- 001_e7b27371.json  GET https://api.figshare.com/v2/collections/4813653/articles?page_size=100 -> 200. Three items.
- 002_62bcd564.json  GET https://api.figshare.com/v2/articles/11573403 ("CEAP-Stack gas concentrations, 2014-2017") -> 200; 1 file, 42,547 bytes; licence CC BY 4.0
- 003_20faaf85.json  GET https://api.figshare.com/v2/articles/11573397 ("CEAP-Summary descriptions, 2014-2017") -> 200; 1 file, 22,807 bytes; CC BY 4.0
- 004_d5b2ee4b.json  GET https://api.figshare.com/v2/articles/11573412 ("CEAP-Absolute emissions, 2014-2017") -> 200; 1 file, 749,447 bytes; CC BY 4.0
- 005_2e22ad0f.csv   GET https://ndownloader.figshare.com/files/24198353 -> 200 (redirects to Cloudflare R2 storage). File is named .csv but is really an Excel workbook (zip, starts "PK").
    Sheets 2014..2017 + Note. Content: MONTHLY mean SO2/NOx/PM concentration by 6 REGIONS (North, Northeast, East, Center & South, Southwest, Northwest). No plants, no hours, no flow.
- 006_3f5548c7.csv   GET https://ndownloader.figshare.com/files/24198359 -> 200. Also an Excel workbook. Sheets 2014..2017, ~2,714 rows each:
    No., Region, Province, Plant name (English, truncated at 40 chars), Number of units, Total plant installed capacity (MW), Fuel type, SO2/NOx/PM emissions (Mg) = ANNUAL totals per plant.
- Verdict: open, free, CC BY 4.0, but annual plant totals + monthly regional means for 2014-2017 only. No hourly data, no flue gas flow, nothing after 2017.
  Possible minor use: a cross-check list of plant names/capacities (e.g. "HUANENG BEIJING THERMAL POWER CO., LTD.").

### 2. Repository searches (Zenodo, figshare) - loads fine, nothing relevant found
- 007, 008  Zenodo API searches without AND -> 200 but results are just "most recent" noise (my query was too loose). Ignore.
- 009  Zenodo, size=40 -> HTTP 400 "Page size cannot be greater than 25" (my mistake, not a block).
- 010  Zenodo q=+CEMS +China +power -> 200, total 0.
- 011  Zenodo q=(CEMS OR "continuous emission(s) monitoring") AND (China OR Chinese) AND (power OR coal OR thermal) -> 200, total 0.
- 012  Zenodo q=CEMS AND China -> 200, total 1 (a food-safety paper, irrelevant).
- 013  Zenodo q="power plant" AND China AND (hourly OR daily) AND (stack OR "flue gas") -> 200, total 1 (a 2025 presentation, id 17539180; title in Greek letters; not a CEMS dataset - check title if needed).
- 014  figshare search "CEMS China power plant hourly" -> 200, 0 results.
- 015  figshare search "continuous emission monitoring" China -> 200 but 50 unrelated newest items (figshare search ORs the words).
- 016  figshare :title: "continuous emission monitoring" -> 200, 0 results (odd, since CEAP collection has that title; items inside are titled "CEAP-...").
- 017  figshare :title: CEMS -> 100 items, none about Chinese power plants (cell lines "CEM", Moessbauer "CEMS", etc.).
- 018  figshare :title: CIED -> 100 unrelated items (matches "CI", "cis").
- Verdict: no deposit of plant-level hourly Chinese CEMS data found on Zenodo or figshare by keyword. Keyword search is imperfect; absence is not proof.

### Leads from reading papers (WebFetch on PMC / arXiv, third-party pages - leads only)
- Wu, Geng, Qin, Tong, Zheng, Lei, Zhang (2022) "Daily Emission Patterns of Coal-Fired Power Plants in China Based on Multisource Data Fusion",
  ACS Environmental Au 2(4) 363-372, DOI 10.1021/acsenvironau.2c00014, PMC10125283.
  Used stack-level HOURLY CEMS incl. emission rates, FLUE GAS FLOW and oxygen, 3,146 plants / 5,768 stacks, 2017-2020, from the Ministry's supervision centre (envsc.cn).
  Says daily SO2/NOx/PM2.5/CO2 emissions 2017-2020 for 30 provinces "can be accessed from" http://meicmodel.org/?page_id=2232 . Raw CEMS not stated as public. -> probe meicmodel.org.
- arXiv 2604.06661 (Li, Wang, Zhu, Liu; Apr 2026) "Global near-real-time daily emissions of atmospheric pollutants from power plants": 57 countries, 2019-2025, daily, plant-level;
  abstract does not say whether China is included or where data is hosted. (Same group as Carbon Monitor.)
- NOTE: the shared WebSearch allowance ran out at this point (limit 200 per turn across all agents). Remaining candidates are taken from the task brief and from pages already found.

## Session 2 (resumed 2026-11-18 evening; the first session was interrupted after request 22)

### 3. MEIC (Multi-resolution Emission Inventory for China, Tsinghua University) - daily coal power emissions 2017-2020 - TESTED
- 019_8a4039af.html  GET http://meicmodel.org/?page_id=2232 -> 200 (redirects to meicmodel.org.cn, server in mainland China, IP 47.95.39.217). Loads from Singapore.
    Page text: daily SO2 / NOx / PM2.5 / CO2 emissions of coal-fired power plants, 2017-2020, for 30 PROVINCES (not plants). One Excel file:
    "Provincial_Daily_Emissions_from_Coal-Fired_Power_Plants_in_China_2017-2020.xlsx". Contact: Qiang Zhang, Tsinghua. The page has a 登录/注册 (Login/Register)
    link in the menu, but the file link itself is a plain public link (not a wall).
- 020_9f3a147c  HEAD on the .xlsx at meicmodel.org -> 301 to meicmodel.org.cn, then the follow-up timed out after 60 s (curl exit 28). Size therefore not known. Not retried yet.
- Verdict: province-level daily totals 2017-2020. Not plant level, ends 2020. Not usable for this project.

### 4. CEADs (Carbon Emission Accounts and Datasets) - home page TESTED
- 021_14c42b1b.html  GET https://www.ceads.net/ -> 200 (IP 47.238.30.138). Loads from Singapore. Menu: Data -> /data, /data/carbon-inventory/, /data/input-output-tables/;
    "Real-time Carbon Data" -> https://carbonmonitor.org.cn/ ; "Login to Visualization System" -> /user/sso.php (account needed for downloads, to be checked).

### 5. Harvard Dataverse search - TESTED, nothing relevant
- 022_ea5e7dfd.json  GET https://dataverse.harvard.edu/api/search?q=(CEMS OR "continuous emission(s) monitoring") AND China -> 200, 3 hits, all the same economics
    replication package (openICPSR E194521, "Does the Squeaky Wheel Get More Grease?", a field experiment on citizen appeals about polluting firms) - not a CEMS data archive.

### 6. CEADs data page - TESTED
- 023_086dd526.html  GET https://www.ceads.net/data/ -> 200. Categories: Carbon Emission Inventories (national / provincial / city / emerging economies / "Energy Infrastructure - files"),
    Input-Output Tables. These are ANNUAL carbon accounts. No hourly CEMS product is listed on this page. "Energy Infrastructure" sub-page to be checked (may hold CEAP).

### 7. DataCite (the DOI registry behind Zenodo, figshare, Mendeley Data, Dryad, many university repositories) - TESTED
- 024_e937b877.json  GET https://api.datacite.org/dois?query=(CEMS OR "continuous emission(s) monitoring") AND (China OR Chinese) AND (power OR coal OR thermal) -> 200, total 10 DOIs:
    - CEAP figshare collection + its metadata record (6 DOIs, already covered in section 1)
    - 10.17863/cam.43262: Tang et al. 2019 Nature Energy paper (the article text in Cambridge's repository, not data)
    - 10.7916/d8vx20g4: Karplus, Zhang, Almond 2018 "Quantifying coal power plant responses to tighter SO2 emissions standards in China" (the paper text at Columbia, not data; CEMS 2014-2016 era)
    - 10.6084/m9.figshare.20459889 (+ .v1): "Remotely sensed and surface measurement derived mass-conserving inversion of daily NOx emissions ... Northern China" - Shanxi Province 山西,
      satellite (TROPOMI) NOx inversion that used CEMS fluxes as input; gridded 0.05 degree, 3 years. To check what files it holds.
- Verdict: the DOI registry knows of no deposit of recent plant-level hourly Chinese CEMS data under these English keywords.

### Leads from reading papers, session 2 (WebFetch of third-party pages; leads only). NOTE: WebSearch was still unavailable in session 2 (shared limit used up),
    so discovery relied on repository/registry searches through probe.py and on papers already known.
- CIED = "Chinese industrial air pollution emissions based on the continuous emission monitoring systems network", Tang, Jia, Yang, Li, Bo, Mi, Scientific Data 10:153 (2023),
  DOI 10.1038/s41597-023-02054-w, PMC10030638 (read via Europe PMC full text). 2015-2018, 26 provinces, 10,933 plants, 10 industrial sectors; MONTHLY emissions per source;
  flue gas rates are THEORETICAL (modelled) - paper says measured flue gas data is largely missing from their CEMS database. Raw CEMS "exclusively provided by" the Ministry
  (envsc.cn). Deposit: figshare collection DOI 10.6084/m9.figshare.c.6269295 (5 Excel files). -> confirm with probe.
- Carbon Monitor Power = Zhu et al., Scientific Data 10:217 (2023), DOI 10.1038/s41597-023-02094-2, PMC10108797. For China it is NATIONAL only: monthly generation from
  NBS (National Bureau of Statistics) / CEC (China Electricity Council) split into days using CCTD (China Coal Transportation and Distribution association) daily coal burn at
  coastal plants. Not plant level, not CEMS. -> confirm landing page with probe.
- CREA monthly China snapshot (April 2024 PDF, read with pdftotext): "Data sources" box says industrial output and power generation come from "Chinese government data, through Wind
  Financial Terminal" (Wind = a PAID Chinese financial data terminal) and "Some of the data is not included in public releases". Air quality from government monitoring stations.
  No mention of CEMS / stack data in that snapshot. No data download linked from the snapshot page. -> check https://energyandcleanair.org/data-products/ with probe.
- arXiv 2604.06661 abstract page: no country list and no data link shown. Unresolved whether China is included; if so it would be generation-based (not CEMS) daily estimates.
- arXiv 2604.06661 (Li, Wang, Zhu, Liu 2026), PDF read with pdftotext: China IS one of the 57 countries, daily 2019-2025, "plant level" - BUT the plant numbers are the national daily
  total "allocated to the power plant level based on installed capacity" (their equation 8). So every Chinese plant gets the same daily shape; there is no plant-specific signal.
  Data: figshare DOI 10.6084/m9.figshare.31901356. Code on request. -> confirm landing with probe. Verdict: not usable for telling one company's plants from another's.

### 8. CREA (Centre for Research on Energy and Clean Air) data products page - TESTED
- 025_5cfb64de.html  GET https://energyandcleanair.org/data-products/ -> 200 (Cloudflare-fronted, loads from Singapore; the word "captcha" in the page is only a CSS class of the
    newsletter form, not a challenge). Tools listed: Indonesia air quality tracker, India PM2.5 map, EU CO2 tracker, Russia trackers, "Power generation - Access daily-updated power
    generation data for European countries, China, India, US and more" (link: https://crea.shinyapps.io/power), biomass burning, air quality data portal, NO2 before/after,
    emission inventories dashboard, Emisimap. NO product built on Chinese stack-monitoring (CEMS) data is offered. Contact: getintouch@energyandcleanair.org.

### 9. Qingyue Data 青悦数据 (Shanghai Qingyue, an environmental NGO; "Qingyue Open Environmental Data Center") - TESTED home page
- 026_3fd0f66d.html  GET https://data.epmap.org/ -> 200, redirects to /page/index (IP 47.111.217.133, mainland China). Loads from Singapore. Title "环境数据下载与 API 服务 | 青悦数据"
    (Environmental data download and API service | Qingyue Data).
    Menu "污染" (Pollution) -> "监测数据" (Monitoring data): /product/polem "自行监测" (enterprise self-monitoring), /product/polem-manual "自行监测手工监测" (self-monitoring, manual samples),
    /product/wryjc "执法监测数据" (enforcement monitoring data); "重点单位与危废": /product/gipp "垃圾焚烧厂" (waste incinerators), /product/keypollutions "重点排污单位" (key polluting units);
    /product/permit "排污许可" (discharge permits).
    The home page says (my translation): hourly real-time data is not republished historically by the authorities; this site has archived as much as it could and offers
    self-service download; downloads are CHARGED ("本站数据下载收费很低" = fees are low), with 1/2 or 1/4 price for research/education partners who send proof of affiliation, and
    "some data free". Buying = register + top up an account ("直接注册充值下载"). API key and an "MCP" access route also offered.
    -> PAID source, needs an account. Product page /product/polem to be read (no sign-up) to learn coverage. Nothing to be bought or registered without the owner's say-so.

### 10. Li et al. 2026 global daily plant-level power emissions (arXiv 2604.06661) on figshare - TESTED landing (metadata only, no data file downloaded)
- 027_385e4160.json  GET https://api.figshare.com/v2/articles/31901356 -> 200. Title "Global near-real-time daily emissions of atmospheric pollutants from power plants",
    published 2026-04-03, CC BY 4.0, total 1,857,864,489 bytes (about 1.86 GB) in 101 CSV parts of about 18.4 MB each (part_1.csv ... part_100.csv; part_23 appears twice).
    Each part is over the 5 MB limit, so none was downloaded. Open download, no registration.
- Verdict: reaches 2025 and names plants, but for China the plant figures are the NATIONAL daily total shared out by installed capacity (paper eq. 8), so it carries no
  plant-specific information. Not CEMS. Not usable as a signal; no flue gas flow.

### 11. CIED on figshare - TESTED landing
- 028_63062ea2.json  GET https://api.figshare.com/v2/collections/6269295/articles -> 200. Five items, all dated 2023-02-12:
    "CIED-Absolute emissions, 2015-2018" (21408261), "CIED-Activity data, 2015-2018" (21408288), "CIED-Emission factors, 2015-2018" (21408291),
    "CIED-Stack gas concentrations, 2015-2018" (21408297), "CIED-Additional description" (22082666).
- Verdict: 2015-2018 only, monthly at best (per the paper), industrial sectors (the power sector is in the sister dataset CEAP). Not usable for 2023-2026.

### 12. CEADs "Energy Infrastructure" files page - TESTED
- 029_16afa3b9.html  GET https://www.ceads.net/data/carbon-inventory/energy-infrastructure/ -> 200. Three entries only: Global Refinery Facility CO2 inventory (2000-2018, annual),
    China Transmission Project inventories (2015, annual). CEAP is NOT hosted here; no CEMS product on CEADs. (Downloads on CEADs need an account - the "Account" menu - not tested.)

## Session 3 (19 Nov 2026, early morning Singapore time). Requests 30-34 from session 2 had no notes yet; written up here from the saved files.
NOTE: WebSearch was tried again at the start of session 3 (3 queries) and refused each time: "this turn's web search budget is used up (limit 200, shared by every agent)".
So session 3 again relies on the search functions of the dataset repositories themselves (through probe.py) and on candidates already known. No general web search was possible.

### 13. GitHub repository search for open-source archives of provincial platform data - TESTED, nothing found
- 030_ca610f1c.json  GET api.github.com/search/repositories?q=污染源 自动监控 (pollution source automatic monitoring) -> 200, 2 repositories, both by siyuanliu086 (2018):
    tools that simulate/check the HJ 212 data-transmission protocol between an analyser and a platform. No data archive.
- 035_b2b533a8.json  GET api.github.com/search/repositories?q=自行监测 (self-monitoring) -> 200, "470" hits but GitHub splits the Chinese characters, so the hits are unrelated
    (pedestrian detection, irrigation, etc.). None of the first 50 is about pollution-source monitoring. (The first attempt on 18 Nov was cut off mid-download; this is the repeat.)

### 14. Carbon Monitor (Tsinghua / LSCE) - TESTED landing pages
- 031_ea500d71.html  GET https://power.carbonmonitor.org/ -> 200. "Carbon Monitor-Power": daily power GENERATION by COUNTRY and source ("Electricity evolution PER YEAR PER COUNTRIES (GWh)"),
    "Download full dataset" button, "fair use open data policy". Country level only; for China national (see paper, Zhu et al. 2023). Not plant level, not CEMS.
- 034_ad9e92ba.html  GET https://cn.carbonmonitor.org/ -> 200. "Carbon Monitor China": PROVINCIAL daily CO2 emissions; news item says provincial daily emissions "updated to the end of 2023".
    Province level, CO2 estimates from activity statistics, ends 2023. Not plant level, not CEMS.
- Verdict: free and loads, but far too coarse (country / province). Not usable for telling one company's plants from the rest.

### 15. Qingyue Data 青悦数据 self-monitoring product page - TESTED (reading only)
- 032_2d7a7843.html  GET https://data.epmap.org/product/polem -> 200. "自行监测数据" (self-monitoring data): source = the provincial self-monitoring / automatic-monitoring disclosure
    platforms. Record layout: company 公司名称, monitor 监测点位 (monitoring point), monitor_info 污染物名称 (pollutant name), monitor_value 监测值 (value), unit, zs_value 折算值
    (oxygen-corrected value), threshold 超标限值 (limit), exceed_flag, data_status, remark, pubtime 监测时间 (time). API tool "监测数据（2024年及以后）" (monitoring data, 2024 onwards).
    No flow field in the published layout. Paid per record, account + access key needed.
- This source was then examined in depth under its own tag: see data/raw/platforms/qingyue/phase2/NOTES.md (price 0.0004 yuan per record for 2024-onward data, 20 provinces,
    company-level coverage unknown without signing in; the host data.epmap.org is now recorded as STOPPED there - sign-in needed for lookup/quote). I make no further requests to it.

### 16. DataCite search in Chinese - TESTED, nothing relevant
- 033_f1ace9af.json  GET api.datacite.org/dois?query=(烟气 OR 自动监控 OR 在线监测 OR 自行监测) AND (电厂 OR 火电 OR 燃煤 OR 排污单位) -> 200, 227 DOIs, first 50 read: unrelated
    (Zenodo essays, ScienceDB coal-combustion lab experiments, a 2019-2020 north-west China wind/solar monitoring dataset). No stack-monitoring archive.
