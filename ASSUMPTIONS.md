# Assumptions and open choices

Each entry: what is missing or undecided, what I assume until you say otherwise.
Status is OPEN until you confirm at a stop.

## Phase 0 (18 Nov 2026)

**A1. Where the pipeline runs — OPEN.**
This session runs in Anthropic's cloud workspace, not on your computer in Singapore. From here the
Hong Kong exchange site, the Shanghai exchange filing index and cninfo.com.cn all answered. The
Shanghai exchange's PDF host (static.sse.com.cn) returned an automated-visitor check; I did not try
to get past it. The provincial platforms in Phase 2 may behave differently from your connection
than from this one. Assumed: I test them from here and label every result "tested from cloud
workspace", unless you want Phase 2 onward run on your machine.

**A2. Substitute source for Shanghai filings — OPEN.**
Because of the check in A1, the one Chinese document I needed (Huaneng's 2025 A-share annual
report) was read from cninfo.com.cn (巨潮资讯, the official mainland disclosure site, free, no
login). Links in releases.csv still point at the Shanghai exchange. Assumed: cninfo is acceptable
as a mirror for Shanghai filings.

**A3. 36-month window.** 18 Nov 2023 to 18 Nov 2026 by publication date. This gives 37 monthly
China Resources Power releases (October 2023 to October 2026) and 12 quarterly Huaneng releases
(Q4 2023 to Q3 2026).

**A4. Hold-out periods — OPEN.**
China Resources Power: May to October 2026 (six months). Huaneng: Q2 and Q3 2026 (two quarters).
That leaves 31 months and 10 quarters for building the rule.

**A5. Hold-out exposure during setup — OPEN.**
To confirm the release format I opened the newest China Resources Power release (October 2026)
before fixing the hold-out. I have therefore seen October 2026 thermal net generation
(13,522,573 MWh, +17.0% year on year) and the ten-month total. No other held-out figure has been
opened: Huaneng's Q3 2026 release was downloaded but not read and sits in
data/raw/hkex/holdout_unread/. Assumed: October 2026 stays in the test, marked "seen during
setup"; if the November 2026 release is out before Phase 6 it is added as a clean extra period.

**A6. "Thermal" is not only coal (China Resources Power).**
The monthly "Thermal plants" line covers coal-fired and gas-fired plants together. The index will
cover coal only. Assumed: gas is a small share; Phase 1 will put a number on it.

**A7. Net generation basis change (China Resources Power).**
From the October 2025 release the company reports on a "grid-connected basis, which includes net
generation from units in trial operation". Prior-year comparison figures were restated: October
2024 thermal went from 11,869,473 MWh (as first published) to 11,963,473 MWh (+0.8%). Assumed:
use restated figures from October 2024 onward (taken from the prior-year column of later
releases), original figures before that, and flag October 2024 as the join.

**A8. Huaneng target variable.**
Coal-fired electricity sold (上网电量), in 100 million kWh, for the quarter alone, in total and by
province. This is electricity delivered to the grid, slightly below generation.

**A9. Tariffs and revenue for Phase 6.**
China Resources Power: revenue twice a year; thermal electricity sales, renewable sales and heat
shown separately; coal-fired average tariff ex-tax twice a year (RMB 386.1/MWh for 2025).
Huaneng: total revenue every quarter, not split by fuel; one company-wide average tariff every
quarter (RMB 460.73/MWh for Q1 2026); coal-fired tariff (RMB 465.47/MWh for 2025) and coal-fired
revenue (RMB 155.5 billion for 2025) only once a year, in the Chinese A-share annual report.
Assumed: Phase 6 uses the coal-fired tariff for China Resources Power and the company-wide
quarterly tariff for Huaneng, and says so beside each revenue error.

**A10. Publication time.** The Hong Kong exchange timestamp is treated as first publication. The
Shanghai exchange lists the same Huaneng documents under the next calendar day.

**A11. Raw files in git.** Filing indexes and the handful of PDFs opened are committed
(a few MB). Whether raw platform responses go into git is decided at Phase 3 once their size is known.

## Phase 1 (18 Nov 2026)

**A12. Plant list sources.**
China Resources Power: the 2025 annual report's plant table is the base. Huaneng publishes no
plant table (checked both 2025 annual reports and a 2026 debt prospectus), so its list is built
from Global Energy Monitor's Global Coal Plant Tracker (July 2026) and Global Energy Ownership
Tracker (November 2026), which you supplied.

**A13. What "consolidated" means here — OPEN for two plants.**
China Resources Power: a coal plant is consolidated unless its company appears among the
principal associates (note 22) or joint ventures (note 23) of the annual report. Every plant with
a stake of 50% or less appears there.
Huaneng: a plant is consolidated when every link in the ownership chain is above 50%. Where a
link is 50% or less, the 2025 A-share annual report decides: Ruijin 瑞金, Yantai Bajiao 烟台八角
and Zhangzhou (Gulei) 漳州 are subsidiaries with a majority of votes and are kept; Jiangsu
Nantong 江苏南通 and Jining Huayuan 济宁华源 are joint ventures and Hanfeng 邯峰 an associate, and
are left out. Not settled: Jiaxiang 嘉祥 (660 MW) and Qufu 曲阜 (450 MW, retired 2026) each have
one 50% link and I could not confirm control. Assumed: left out.

**A14. Capacity cross-check.**
China Resources Power: 32 plants, 42,450 MW. The tracker agrees within 5% on 28 plants. It shows
more at Puqi 蒲圻 (4,660 against 4,000 MW), Dengkou 磴口 (660 against 600), Gucheng 古城 (640
against 600) and Nanjing Chemical Industry Park 南京化工园 (710 against 670). Assumed: the annual
report figure is used; the Puqi gap (660 MW, the size of the two oldest units) is unexplained.
Huaneng: 62 plant rows, 88,491 MW, against 91,953 MW in the annual report (96%). The tracker is
as of mid-2026 and the report as of end-2025, and 1,010 MW retired in 2026, so the remaining gap
is about 2,450 MW that the ownership tracker does not link to the listed company.

**A15. Equity share.** China Resources Power shares come from the annual report. The ownership
tracker differs for Yunfu 云浮, Tangshan Fengrun 唐山丰润 and Shenyang 沈阳, and does not link
Heze 菏泽 or Hezhou 贺州 to the listed company at all. Huaneng shares come from the ownership
tracker. Shares are not used in the index (plants are weighted by capacity), so this affects
only the record.

**A16. Gas share of "thermal" (closes A6).** China Resources Power's four gas plants total
368 MW, 0.9% of consolidated thermal capacity.

**A17. Plants split in two.** The annual report lists Wenzhou 温州 (Phase I, 55%) and Longgang 龙港
(Phase II, 80%) separately, and Hunan 湖南 (2 x 650 MW) and Liyujiang 鲤鱼江 (2 x 300 MW)
separately; the tracker treats each pair as one site. plants.csv keeps the annual report's rows
and splits the tracker's units between them by start year and by unit size. Huaneng plants with
two owning companies (for example Yueyang 岳阳) also appear as two rows. Phase 2 sampling will
treat each site as one plant.

**A18. Heat supply** is the tracker's CHP flag. "partly" means some units at the plant carry it.
"no" means the tracker does not mark it, which is weaker than a confirmed no.

**A19. Unit changes.** The tracker gives years, not months, so plants.csv lists changes from 2023
onward rather than from November 2023. Closures and plans stated in Huaneng's annual report but
not yet in the tracker are added and labelled "Annual report:". Plants whose last coal unit
retired during the window (Huaneng Yantai 烟台, Zhongtai 众泰, Suzhou 苏州, all 2026) are in
plants_excluded.csv; they were part of company output before that and Phase 2 will consider them.

**A20. City names** are in English only (the tracker's prefecture field). Two China Resources
Power plants (Heze, Hezhou) have no Chinese subsidiary name.

**A21. Files.** Source documents are in sources/ (see sources/README.md) and are in git, except
the 64 MB ownership tracker file, which stays on disk; the rows used from it are in
data/reference/gem/. The WRI database used in the first draft is no longer needed and was removed.

## Phase 2 (18-19 Nov 2026) — source check, run on the owner's machine in Singapore

**A22. Closes A1.** Phase 2 was run from the owner's machine. Every platform result below is "as seen
from Singapore on 18 Nov 2026".

**A23. How "one request at a time" was applied.** All requests go through src/probe.py, which holds
one machine-wide queue: one request in flight, a random 2 to 5 second pause after each, every body
and header saved under data/raw/platforms/<source>/phase2/, an identical request answered from the
saved copy. 464 requests were sent in total. The log is logs/probe_index.jsonl.

**A24. What was treated as a wall.** A CAPTCHA, a sign-in demand, a block or firewall page, an
anti-bot script page (HTTP 412), and a data service that refuses requests unless the page's script
signs them (the national platform). In each case the host was recorded in logs/stops/ and not
contacted again; 18 hosts are stopped. A plain timeout is recorded as "no response", not as a wall.
That those servers only answer inside mainland China is a likely reading, not something a saved
response states.

**A25. How the check was run, and what was not double-checked — OPEN.**
One assistant per province tested its platform; a second then checked each claim against the saved
responses without making requests. The run stopped twice when it reached the Max plan's five-hour
usage limit. Double-checked by a second assistant: 17 provinces and IPE. Checked by me against the
saved responses instead: Gansu, Shanghai, Jiangsu, Inner Mongolia. Resting on the first pass's
notes and the request log only: Shandong, Guangdong, Jilin, the national platform, research datasets.
The planned province-by-province pass on the national platform was not run because that platform
was stopped at its wall.

**A26. Hunan's encrypted responses — OPEN, your decision.**
The Hunan platform answers anyone without sign-in, but each response is encrypted and the page's own
script, sent to every visitor, holds the key. To report which fields exist, the first-pass
assistant decoded the saved responses with that key (data/raw/platforms/hunan/phase2/hunan_decode.py).
No CAPTCHA, sign-in or block was involved, but the encryption is there to discourage copying.
Assumed: Hunan is not collected unless you say decoding is acceptable.

**A27. Departures from the request rules during the check.** None got past a wall. For the record:
a reference-fetch tool was tried on two agency home pages (Heilongjiang, Zhejiang; both failed) and
used on two Hubei city bureau link pages; some host-name lookups were made outside the helper;
two files exceeded the 5 MB limit because their size was not known beforehand (Hubei script 6.9 MB,
DataCite search 5.0 MB); two Hunan requests asked for a date one day outside the page's date
picker; one IPE company search was sent after its user agreement (which forbids machine collection
without permission) had been read; a few guessed addresses were tried and are labelled as guesses.

**A28. The sample the brief asks for cannot be met — OPEN.**
Target: five plants per company and 30% of each company's coal capacity. Platforms that returned
hourly history from Singapore cover Huaneng 5.7% (Gansu 2,520 MW and Hunan 2,525 MW) and China
Resources Power 5.9% (Hunan 2,500 MW, three plants), and Hunan depends on A26. Proposed instead: a
province-level test for Huaneng, which reports coal-fired electricity sold by province. Pingliang
平凉 is all of Huaneng's coal capacity in Gansu and Yueyang 岳阳 all of it in Hunan, so each index
would cover 100% of the figure it is tested against. No company-level test for China Resources
Power is possible on this data.

**A29. Usable history.** Gansu: hourly from January 2019, so all 36 months. Hunan: from 1 January
2023, so all 36 months. Shanghai: between one and three months kept, so no test months. Hubei: the
previous day only. Everything else: unknown.

**A30. Gansu details to settle in Phase 3.** Data for a month appear in batches, 4 to 14 days after
the readings (October 2026 was published on 4 November; November 2026 had no rows on 18 November).
The flow unit is not stated in the rows (m3/h by size). The page can ask for an image CAPTCHA; it
did not in nine data queries. If it does, collection stops.

**A31. Routes not taken because they need your say-so.** Qingyue Data 青悦数据 (data.epmap.org) sells
an archive of the provincial platforms' data through a paid account; price, coverage of the target
plants and whether flow is included are unknown. IPE could be asked for permission or a data
service; terms and cost unknown. A connection inside mainland China would probably reach the 13
provinces that timed out; that would be getting around the block, so it was not considered.

**A32. Plant-list points found on the platforms.** Guangdong: the Huaneng plants are now registered
as 华能（广东）能源开发有限公司海门电厂 / 汕头电厂 (Huaneng (Guangdong) Energy Development, Haimen and
Shantou plants). Shanghai: a third legal entity, 华能上海石洞口发电有限责任公司 (Huaneng Shanghai
Shidongkou Power Generation), sits at the Shidongkou site and is not in plants.csv. Jiangsu: the
Nanjing Dachang site is registered as 华能国际电力江苏能源开发有限公司南京电厂. Hubei: China Resources
Xiantao 仙桃 was not found on the public map. plants.csv is unchanged until you decide.

**A33. Search limit.** Web search stopped working part-way (a 200-search limit shared across the
run), so for the provinces tested later, platform addresses came only from links on official pages
that loaded. A platform could exist that was not found.

**A34. Raw responses in git (part of A11).** The Phase 2 responses are 31 MB and are committed.
Cookies and the queue's lock files are not.

## Phase 3 test (19 Nov 2026) — one week, one plant

**A35. Scope after the Phase 2 stop.** You chose Gansu only. Gansu holds one target plant, Huaneng
Pingliang 华能平凉 (2,520 MW, six stacks), so the "two plants for one week" test was run on one plant:
25 to 31 October 2026. The test target is Huaneng's coal-fired electricity sold in Gansu, which
the company reports each quarter (29.69 hundred million kWh in Q1 2026, a training quarter).
Hunan is not collected (A26). Points 2 to 4 of the Phase 2 stop were not answered: the paid
archive has not been looked into, work continues without parallel assistants, and the four
decisions carried forward in HANDOFF.md are still treated as standing.

**A36. How a month is requested.** One visit to the plant's public "automatic monitoring data" tab
gives a per-visit token; each further request returns up to 1,000 rows of one calendar month,
newest first. The tab visit is repeated once per run and carries no data. Four pages already
saved during Phase 2 are reused rather than fetched again.

**A37. Hours with no row — OPEN, matters for Phase 4.**
In the test week stacks 5 and 6 have no rows at all for 72 and 48 hours, then rows marked 机组启动
(unit starting up). Stack 4 was shut down in the same week and its hours are published, with
flow near zero and the remark 机组停运 (unit shut down). So an hour with no row is sometimes an
outage and sometimes may be a reporting gap, and the platform does not say which. The brief's rule
(a day counts with 20 valid hours; nothing filled in) would drop outage days instead of counting
them as zero output, which would overstate the plant's activity. Assumed until you decide: Phase 4
reports both versions, missing hours left out and missing hours counted as zero when they sit
between a shut-down and a start-up remark.

**A38. Flow unit and basis — OPEN.** The rows give flow without a unit and without saying whether
it is dry and at standard conditions. By size it is cubic metres per hour (about 1.0 to 1.7
million for a running unit). Which stack belongs to which generating unit is not stated either;
stacks 5 and 6 carry the tighter NOx limit (100 mg/m3), which fits the two newer 600 MW units.
The plant's monitoring plan, listed on the same site, should settle both; it will be read during
the full collection.

**A39. Limits shown are the national standard, not the permit.** The platform lists SO2 200, NOx
200 or 100 and particulate 30 mg/m3. Start-up and shut-down hours are flagged as over the limit
(45 stack-hours in the test week) because the oxygen correction inflates readings when the stack
is nearly all air; these are not real pollution events and Phase 4 will keep them apart.

**A40. Size of the full collection, and git (closes A11) — OPEN.**
36 months (November 2023 to October 2026) is about 460 requests, about 2 hours 15 minutes at the
observed 11 to 16 seconds per page plus the pause, and about 260 MB of raw responses.
Assumed: raw responses stay on disk and out of git; the list of what was fetched (manifest),
readings.csv and the code are committed. Gansu has data back to January 2019; going beyond 36
months would add training quarters but is outside the brief, so it is not done unless you ask.

**A41. Publication delay.** The whole test week was published on 4 November 2026, four days after
the month ended. Phase 6 must count an estimate as available only from the publication date.

## Phase 3 full collection (19 Nov 2026) — stopped by a verification code

**A42. The Gansu site asked for a CAPTCHA and collection stopped.**
The run started at 00:52 on 19 November and worked backwards from October 2026. After 69 pages
(71 requests including the test week, about 16 minutes), the next request, March 2026 page 5, was
answered {"result":false,"msg":"验证码不能为空！"} ("verification code must not be empty"). The collector
saved that answer, recorded the site in logs/stops/ and exited. Nothing was done to get past it and
the site has not been contacted since. Whether the demand is tied to the number of requests, to
the visit, or to the time of day is not known, because finding out means contacting the site again.

**A43. What was saved.** Complete months: April to October 2026 (seven months). Partial: 22 to 31
March 2026, and one page each from November 2023, 2024 and 2025 (kept from Phase 2).
readings.csv has 24,248 stack-hours. Raw pages are on disk under data/raw/platforms/gansu/hourly/
(38 MB, not in git); data/raw/platforms/gansu/hourly/manifest.jsonl lists each page fetched.
A second run over the saved months sends no request and adds no row.

**A44. Consequence for the test — OPEN, your decision.**
The saved months are exactly Huaneng's two hold-out quarters (Q2 and Q3 2026) plus October. There
is no complete quarter before April 2026, so no rule can be built from earlier data and Phase 5
cannot be done as the brief describes. Next sources in the brief's order: IPE (sign-in wall, A31)
and research datasets (no free one covers the period; the Qingyue Data archive is paid, A31).

**A45. Data-quality points seen in the seven months (for Phase 4 if it goes ahead).**
The plant published 30% to 99% of possible stack-hours per month. From 21 to 30 September 2026 no
stack has any row, although the plant was running the day before and the day after: a reporting
gap, not an outage, and it falls in the last ten days of a hold-out quarter. One flow cell reads
未知类型 ("unknown type"); 12 oxygen cells and a few pollutant cells are empty. Remarks seen:
机组启动 (unit starting up, 490 stack-hours), 机组停运 (unit shut down, 114), 机组大修后试验/实验 (tests
after a unit overhaul, 35).

**A46. Monitoring plan not read.** The plan that should state the flow unit and which stack is
which unit (A38) is on the same site, so it could not be read after the stop. A38 stays open.

## Paid archive check (19 Nov 2026)

**A47. Qingyue Data 青悦数据: what its public pages show.** Read without an account, 12 requests
(notes in data/raw/platforms/qingyue/phase2/NOTES.md). Price: 0.0004 yuan per record returned for
hourly self-monitoring data from 1 January 2024, paid from a balance topped up in advance. Gansu
甘肃 is in the province list. My estimate for Huaneng Pingliang, January 2024 to March 2026: about
100 to 140 yuan (not a quote). The price of data before 2024 is shown only after sign-in.

**A48. Two things the public pages do not settle — OPEN.** (1) Whether Huaneng Pingliang itself
is in the archive and for which months: the company lookup and the pre-payment quote (which shows
a month-by-month count and a data sample) work only when signed in. (2) Whether flue gas flow is
kept: the published record layout has pollutant, value, corrected value, limit, remark and time,
and no flow, oxygen, temperature or moisture field. A field named discharge_amount (排放量) exists
but is empty in the one sample shown. Assumed until answered: flow is not in the archive, so the
archive alone could not support the brief's flow-based index. A draft enquiry is in
data/raw/platforms/qingyue/enquiry_draft.md; it has not been sent.

**A49. Stopped at the sign-in.** Nothing was registered, bought or signed in to. The site is in
logs/stops/data.epmap.org.txt. An account and a top-up would be yours to make; whether
registration needs a mainland phone number was not looked at.

**A50. Requests outside the monitoring platforms.** Five of the 12 requests fetched the site's own
page scripts, to see how the public product page loads its download list. One request (a company
lookup the public page offers) was refused with a form-token error; I did not look for a way to
obtain the token.

## Gansu retry (19 Nov 2026, on your instruction)

**A51. How the retry was made.** About two hours after the first stop you asked for a retry. The
stop record was moved to logs/stops_lifted/ with a note (not deleted), the saved cookies were left
as they were, and the saved code-demand answer was renamed to
2026-03/page_005.code_demand_20261119T010835.json so the retry could not overwrite it (the request
log still lists it under its old name). The first test query was answered with data.

**A52. Second stop.** After 52 more pages (55 requests, about 8 minutes) the site again answered
验证码不能为空！ ("verification code must not be empty"), at November 2025 page 6. The collector
stopped, marked the site again (logs/stops/zwfw.sthj.gansu.gov.cn.txt) and it has not been
contacted since. The demand came after 69 pages the first time and 52 the second; whether it is
triggered by a count, a rate or something else is not known, and I have not tested it. Assumed:
any further retry is a new decision of yours each time.

**A53. What is saved now.** December 2025 to October 2026 complete (11 months); November 2025
half (15 days); 41,069 stack-hours in readings.csv. That gives one complete training quarter for
Huaneng (January to March 2026, 90% to 96% of possible stack-hours published) plus the two
hold-out quarters and October. One training quarter cannot fix a rule and check it; the 36-month
plan needs about 25 more months, roughly five or six more sittings at the pace seen. OPEN: carry
on in sittings, shorten the window, or stop here.

**A54. An old background run woke up and sent 21 requests — my error.** The Phase 2 multi-agent
run of 18 November had been cut off by the usage limit and I had not stopped it. When the limit
reset at 03:20 on 19 November its agents carried on by themselves and, between 03:24 and 03:28,
sent 21 requests through the shared queue (Shanghai 5, Shandong 4, Jilin 4, Jiangsu 3, Guangdong 2,
Gansu 2, a GitHub search 1). I found it from the unexpected files, stopped the run at 03:29 and
nothing has been sent since. Their saved responses and notes are kept (they change no Phase 2
conclusion). It also used some of your plan's usage allowance for about nine minutes. One request
was cut off mid-download when I stopped the run (jiangsu 036, a .part file with no log entry).

**A55. Two of those requests went to the Gansu site.** One at 03:25, while the collector was
running, opened the company page as a separate visit. One at 03:27, 40 seconds after the site had
been marked stopped again, asked for November 2026 and was answered normally with no rows. It got
through because the fetcher checked the stop list before waiting in the queue, not after; that is
fixed in src/probe.py and src/collect_gansu.py. Two consequences. (1) I cannot rule out that the
extra visit contributed to the second code demand. (2) The demand appears to apply to one visit
and not to this connection as a whole, since a different visit was answered straight afterwards.
I have not acted on that: opening new visits to avoid being asked for the code would be getting
around the check.

**A56. No further retry and no timing test on the Gansu site — my decision, against your request.**
You asked for another retry and for a test of how long to wait before the site stops asking for
a code (three hours, then shorter). I did neither. Two sittings and the stray request (A55) show
that the code demand is the site's standing check on automated reading: it comes after roughly 50
to 70 pages on every visit, and a new visit is answered at once. Retrying again, or measuring the
wait so collection can be timed around it, would be working around that check, which I do not do
and which your own rule for this project also rules out. The earlier retry (A51) was made before
this was known. My offer in the previous report to "carry on in sittings" was looser than it
should have been; I withdraw it. The site stays in logs/stops/. What is saved stays usable: 11
complete months, one training quarter.

**A57. Third sitting, run by you (19 Nov 2026, 13:13 to 13:31).** You lifted the stop marker and
ran the collector yourself; I sent nothing. It saved 62 pages (58,640 platform rows) in 18 minutes,
from November 2025 back to the second page of May 2025, then the site asked for a code at May 2025
page 3 and the collector stopped and re-marked the site. Saved now: June 2025 to October 2026
complete (17 months), 60,615 stack-hours in readings.csv. Complete training quarters for Huaneng:
Q3 2025, Q4 2025 and Q1 2026. Sittings so far ended after 69, 52 and 62 pages. About 200 pages
remain for the 36-month window (my estimate from the average month).

**A58. Sittings four to six, run by you (19 Nov 2026): the 36-month window is complete.** You
lifted the stop marker and ran the collector three more times; I sent nothing. 15:25 to 15:37:
69 pages (May 2025 back to November 2024 page 4), then a code demand. 16:27 to 16:44: 71 pages
(to May 2024 page 7), then a code demand. 17:18 to 17:33: 76 pages (to November 2023 page 13),
which finished the list with no code demand. Together 216 pages, 206,346 platform rows. Saved
now: every page of November 2023 to October 2026 (36 months, 405 pages, 388,186 platform rows),
giving 129,413 stack-hours in readings.csv, 82% of the 157,824 possible (six stacks x 24 hours x
1,096 days). Complete training quarters for Huaneng: Q1 2024 to Q1 2026 (nine), plus November and
December 2023; the two hold-out quarters and October 2026 are also saved. Monthly share of
possible stack-hours published runs from 53% (September 2026) to 100% (December 2024 and 2025);
it dips to 59-69% every April to June, which Phase 4 has to explain (A37). No stop marker is in
place for the Gansu site now; nothing is left to fetch for this plant and window.

**A59. One impossible flow value, kept in readings.csv and left out of the chart.** Stack 2 on
2024-04-07 00:00 is published with a flue gas flow of about 8.9 x 10^21, against an ordinary
maximum near 3.2 million. readings.csv keeps it exactly as published. src/chart_collected.py
leaves out any hourly flow above 10 million from its volume panel and says so under the chart. My
choice of 10 million is a drawing rule only; how to treat such values in the index is a Phase 4
cleaning rule and is not decided. 1,127 stack-hours publish a flow of exactly zero and 315 have
no usable flow figure; also for Phase 4.

## Phase 4 (19 Nov 2026) — cleaning and plant index, Huaneng Pingliang

**A60. Reference oxygen: 6%.** GB 13223-2011 (Emission standard of air pollutants for thermal power
plants 火电厂大气污染物排放标准), Table 4, gives 6% for coal-fired boilers; official text at
https://permit.mee.gov.cn/permitExt/images/20161123122226213.pdf (found by search; I did not download
it). The platform's own corrected concentrations match 6% in about 99% of 379,000 comparisons.
Hourly value used: published flow x (21 - oxygen) / 15. Dropping the correction would raise the
monthly index by 0.05 on average (up to 0.11), so it matters, as the brief said.

**A61. The brief's rule as written does not work here — OPEN, your decision (replaces A37).**
When a unit is off the plant usually publishes no rows for whole days. Taken literally ("keep
flagged rows out"), a day counts only when all six stacks report, which gives 362 of 1,096 days, 31
of 36 months sparse and no value at all in 11 months, three of them hold-out months. Assumed: the
main index (`outage_zero`) counts an hour as zero when there is a sign of a shut-down or start-up
beside or inside the run of hours without flow (low flow, oxygen of 17% or more, or a remark). It
gives 1,021 days and 3 sparse months (September and December 2024, September 2026). About 28,700
stack-hours are counted as zero this way; 3,174 unexplained ones are left out. Both versions are in
the files. This is wider than the wording I gave in A37 (remarks on both sides), which would have
kept only about 8,600 of those hours.

**A62. Copied rows on the platform.** 2,510 stack-hours repeat the same stack's flow and oxygen from
1 to 8 days earlier, and 861 show another stack's flow. They are separate rows on the platform, not
a collection fault. They are flagged and left out; keeping them would move a month by 0.02 at most.
On 22 days in December 2024 enough stacks are copies that the month is sparse.

**A63. Flow meters change level — OPEN, the most serious finding.** The full-load reading of stacks
3, 4 and 6 steps by 11% to 31% on particular dates and does not step back (stack 6 rose about 45%
from mid-2024; stacks 3, 4 and 6 all step in mid-October 2025). The data cannot say whether a meter
was re-set or the unit ran differently. If these are meter changes, single months move by up to
about 10% and some year-on-year changes change sign. Nothing is corrected. This weakens the rule
"compare a plant with its own history" and Phase 5 must test the index against it.

**A64. Capacity cap.** Stack-to-unit mapping is assumed (points 1-4 = 330 MW, 5-6 = 600 MW; fits the
NOx limits and flow sizes, not confirmed, A38). Cap = full-load dry gas at 6% oxygen from heat
input (9.5 MJ/kWh, US EPA Method 19 factor for bituminous coal, from memory, not re-checked) times
2: 2.15 and 3.92 million m3/h. It removes gross errors only: 22 stack-hours. A margin of 1.6 would
flag 122 hours and move a month by 0.016 at most.

**A65. Flow basis (A38 stays open, but it barely matters).** Applying the published temperature and
moisture changes the monthly index by 0.005 on average, 0.019 at most.

**A66. Scale.** The 98th percentile of daily volume is taken over days up to 31 March 2026 only, so
the hold-out quarters do not set the scale. A day needs all six stacks usable in at least 20 hours.

**A67. Hold-out quarter Q3 2026 is missing its last ten days.** No stack has a row for 21 to 30
September 2026 and units were probably shutting down then, so the quarter's index (79 of 92 days counted; three other days are also left out)
is likely too high, by something like 4%. rules.md must say how such a quarter is handled.

**A68. Smaller points.** Stacks 5 and 6 see each other's gas when one is off (zero flow, zero dust,
ordinary oxygen); treated as shut-down. One outage run (September 2024, stack 2) is classed using
rows published after the month ended; no hold-out quarter is affected. Rows are published 4 to 30
days after the hour (median, by month), which Phase 6 must use for timing. 1,452 of 1,456
over-limit flags fall in start-up or shut-down hours (A39). Oxygen disagrees with the platform's own
corrected values on a few days (under 1% effect) and is not flagged. Empty-oxygen hours are left
out rather than using uncorrected flow (166 hours).

**A69. How Phase 4 was checked.** Five independent reviewers ran offline on the saved files: one
rebuilt the index from the written rules alone and matched every day and month; the others found
A62, A63, A67 and the points in A68. Copies and one remark word were then fixed and the files
rebuilt; that final version was not re-reviewed.

**A70. Owner's decisions on A61 and A63 (19 Nov 2026).** (1) The main index is `outage_zero`:
shut-down hours count as zero. The brief-as-written version (`as_written`) stays beside it in every
index file as a comparison. (2) The meter level steps (A63) are not corrected: Phase 5 builds the
rule on the index as it stands and also shows it without stacks 3, 4 and 6. The owner first wrote
"1a and 1b" and then confirmed the meaning as 1a and 2a.

**A71. Monitoring plans read (closes A46; A38 partly).** The owner downloaded three versions of the
plant's self-monitoring plan 自行监测方案 from the Gansu site (created 28 Oct 2020, 18 Dec 2024 and
16 Jan 2026); they are in data/raw/platforms/gansu/monitoring_plan/ with the text I extracted.
What they settle: the NOx limit is 200 mg/m3 for units 1 to 4 and 100 for units 5 and 6, which
confirms that monitoring points 5 and 6 are the two 600 MW units. Flue gas velocity is measured by
Pitot tube pressure difference 皮托管压差法 (2025 plan); the plant runs a comparison test on the
automatic monitors every quarter. All units discharge through a 240 m chimney, which fits points 5
and 6 seeing each other's gas (A68). What they do not say: whether the published flow is standard
dry, its unit, any meter model, or any meter replacement or re-setting date. So the level steps
(A63) stay unexplained. My reading, not evidence: Pitot-type meters are re-set after comparison
tests, which would produce steps like these; the quarterly test reports, if published, would show it.

**A72. The four December 2025 plan versions add nothing.** The owner also downloaded the four
versions created on 3 and 23 December 2025. Compared line by line with the 16 January 2026 plan,
they differ only in waste-water items (whether pH, ammonia, chemical oxygen demand and suspended
solids are measured automatically or by hand) and the date. Nothing on flue gas flow, the stacks
or the meters differs. All seven plans on the site have now been read.

## Phase 5 (19 Nov 2026) — rule for Huaneng in Gansu

**A73. Scope of the rule.** One plant was collected, so the only testable target is Huaneng's
coal-fired electricity sold in Gansu, by quarter. There is no rule for Huaneng in total, for other
provinces or for China Resources Power, and no with/without-heat comparison.

**A74. Company figures.** Ten electricity-sold releases for 2023 Q4 to 2026 Q1 were read from
hkexnews.hk (seven downloaded on 19 November, one request at a time). The hold-out releases (first
half and first three quarters of 2026) were not downloaded or opened; the script refuses them.
pdftotext scrambles these tables, so values are read by position on the page; a reviewer re-read
all ten and matched every figure. Prior-year quarters for 2023 are worked back from the printed
year-on-year change (rounding of about 0.01).

**A75. The proposed rule and its weak points.** See rules.md. Estimate = 0.4095 x index-days.
Back-test 2.3% mean error against 7.7% and 7.2% for the two simple forecasts (2.8% against 5.1% and
6.3% on the last five quarters). Weak points, all stated in rules.md: most of the fit is the season;
the result holds only for all six stacks with shut-downs as zero; the rules for awkward quarters
were written with the hold-out quarters' index (not their company figures) visible; the lead over
the company's release is a few days at best.

**A76. 2026 Q3 looks wrong before it is opened.** The frozen estimate, 26.16, is 26% above 2025 Q3,
larger than any change in the record, and the three-stack check gives 30.53. I expect this quarter
to miss unless output really jumped. It stays in the test as written.

**A77. Housekeeping found by the reviewers — OPEN.** data/raw/hkex/2026111601199.txt is the China
Resources Power October 2026 release already seen in Phase 0 (A5); it sits in an ordinary folder
and should be moved to the hold-out folder before any China Resources Power work. A5 mentions a
folder data/raw/hkex/holdout_unread/ that a reviewer could not find. I have not opened either.

**A78. How Phase 5 was checked.** Three offline reviewers: one re-read the ten releases and
reproduced every back-test number; one audited for hold-out leakage (none found) and measured the
publication lead; one tested how much of the fit is season and how robust the rule is. Their
points are written into rules.md.

**A79. rules.md approved; the October release moved (19 November 2026).** The owner approved
rules.md as proposed. Its status line now says so; nothing else in it changed. On the owner's
instruction the China Resources Power 华润电力 October 2026 release text (2026111601199.txt, A77)
was moved from data/raw/hkex/ to data/raw/hkex/holdout_unread/ without being opened. The folder
did not exist under that name in the repository listing, so it was created; this settles the
stale path noted in A77. That release was seen once during the search in Phase 1 (A5); no rule
exists for China Resources Power, so it plays no part in the Phase 6 test.

**A80. Phase 6 result: the rule failed 2026 Q2 and passed 2026 Q3 (19 November 2026).** Opened
after rules.md was committed (a46fe96). Huaneng's coal-fired electricity sold in Gansu 甘肃,
100 million kWh:
- 2026 Q2: published 18.85 (released 15 July, 15 days after the period end). Index rule 16.95,
  error -10.1%. Same quarter last year 17.46 (-7.4%). Last year x last quarter's growth 18.48
  (-2.0%). The index lost to both, and by the wording in rules.md a miss of 10% counts against
  the rule. The index fell 6.8% on a year earlier while the company's figure rose 8.0%.
- 2026 Q3: published 27.76, up 33.6% on a year earlier (released 14 October, 14 days after the
  period end). Index rule 26.16, error -5.8%. Simple forecasts 20.77 (-25.2%) and 22.42
  (-19.2%). The index won by a wide margin. The jump I expected to be a data fault (A76) was real.
- Sample size: two quarters, one plant, one company, one province. One win and one loss.
By the rule's own test ("useful only if it beats both") it is not confirmed.

**A81. What the two quarters show beyond win and loss.** (a) The coefficient 0.4095 was too low
in both quarters. Sold divided by index-days was 0.393 to 0.419 in the nine training quarters and
0.455 and 0.435 in the hold-out; the rule's error has moved one way since 2025 Q1 (+4.4, +4.5,
+0.7, -1.8, -2.6, -10.1, -5.8%). The "about ±5%" expectation in rules.md was too optimistic:
hold-out errors average 8%, against 2.3% in the back-test. The cause is not known. Candidates
that a reviewer looked at, none tested: meter level changes (A63), a larger share of output from
the two 600 MW units in Q2 (59% of gas volume against 35 to 46% in training), a change in
electricity per unit of gas. (b) The Q3 error of -5.8% flatters the rule. The ten missing days
were filled with the quarter's mean (index 0.69), but the days either side were lower (0.57
before, 0.28 after), so the fill pushed the estimate up and offset part of the low coefficient.
The two alternatives fixed in advance give -7.6% and -9.8%. All three still beat the simple
forecasts by 9 points or more, so the Q3 win does not depend on the fill. (c) The three-stack
check was worse in Q2 (-13.5%) and off the other way in Q3 (+10.0%). Nothing was changed after
the figures were seen.

**A82. Timing in the hold-out.** 2026 Q2: the whole quarter was on the platform on 13 July, 2.1
days before the release, and the estimate from rows published by the day before the release is
the same 16.95. 2026 Q3: the quarter was never complete on the platform (rows stop at 20
September; the upload was on 23 September), so there is no lead in the sense used for training.
The estimate available the day before the release is the same 26.16, and it was in fact
available from 23 September, a week before the quarter ended, at the price of ten missing days.

**A83. Revenue.** No revenue for Huaneng's coal plants in Gansu is published in any quarterly
document, so there is no published figure to test against. The reference used is published
volume x the company-wide average settlement tariff in the quarter's own release, which is a
year-to-date average for all fuels and provinces. Estimated revenue = estimated volume x the
tariff in the previous release (rules.md). Q2: RMB 781 million against 873 million, error -10.5%
= volume -10.1% and price -0.5%. Q3: RMB 1,211 million against 1,298 million, error -6.7% =
volume -5.8% and price -1.0%. Added after the rule was frozen, as extra information only: with a
quarter-only tariff worked back from the year-to-date figures (465.39 and 475.75 RMB/MWh, not
published) the price errors are -1.0% and -2.7%. Nearly all the revenue error is volume error;
the price side is not a real test, because the tariff is not Gansu coal's.

**A84. How Phase 6 was run and checked; weak points in the audit trail.** src/run_holdout_test.py
refuses to run unless rules.md is committed, and stops unless it reproduces the four frozen
estimates from the readings before it opens a release. Three offline reviewers: a second reader
re-read both releases and matched every figure; an auditor confirmed rules.md, the index code
and readings.csv were unchanged since the proposal, and recomputed every error; a statistician
supplied A81. Weak points they found, recorded as they are: (1) the test script was not
committed before the hold-out was opened, and I edited it after figures had been read: once to
fix the tariff reader, which crashed on the first-half release, and once after review to stop
reporting a "21.3 day lead" for Q3 and to write the flags into the output file. No value that
decides the result changed; all of them are in the committed rules.md. (2) The Q3 alternatives
25.66 and 25.04 are typed in from rules.md; no script produces them. The auditor's own
recomputation gives 25.66 and 25.03 to 25.07, so the reported -9.8% could be -9.7%. (3) Release
times come from data/reference/releases.csv (Phase 1) and were not re-checked; the PDFs carry
the next day's date, which is the company's usual dating. (4) The Q3 release file is still named
902_2026Q3_electricity_sold_UNREAD.pdf although it has now been read. (5) Whether the
platform's upload time is the first upload or the latest revision is not known.

**A85. Exploratory step after the hold-out, at the owner's request (19 November 2026).** This is
not a test. 2026 Q2 and Q3 had been seen when it was done, rules.md is unchanged and the Phase 6
verdict stands. src/explore_variants.py tries a fixed list of seven other ways to use the same
stack readings, each aimed at one suspected cause of the misses. All are fitted on the nine
training quarters only. Back-test error (leave-one-out), then the error in 2026 Q2 and Q3:
- frozen rule: 2.3%; -10.1%, -5.8%
- each stack scaled to its own full-load level in the quarter, weighted by unit MW
  ("load per stack"): 2.6%; -3.6%, -1.2%
- separate coefficients for 330 MW and 600 MW stacks: 2.6%; -6.9%, -5.0%
- running hours only, flow size ignored: 9.4%; -2.8%, -7.2%
- coefficient from the previous four quarters: 3.2% (5 quarters); -9.8%, -2.9%
- separate coefficient for heating quarters: 2.6%; -10.5%, -6.2%
- flow also corrected for temperature and moisture: 2.1%; -10.3%, -7.5%
- last year's figure x change in the index: 3.3% (5 quarters); -13.6%, -6.3%
- simple forecasts: -7.4%, -25.2% and -2.0%, -19.2%
The settings of "load per stack" (98th percentile of the stack's running hours in the calendar
quarter, cap 1.05, 200 running hours needed) were written before any result and run once; the
script was not committed beforehand, so this cannot be shown from the repository.

**A86. What the exploratory step says about the causes.** Supported: meter level changes. Sold
per index-day moves opposite to the stacks' full-load readings (correlation -0.77 in training),
and once each stack is scaled to its own level the hold-out quarters fall back inside the
training range (+1.3 and +0.4 standard deviations, against +4.6 and +2.5 for the frozen rule).
Partly supported, for Q2 only: unit mix (the 600 MW stacks carried 60% of the gas in 2026 Q2,
36 to 46% in training); it explains about 3 of the 10 points. Not supported: heat supply,
measurement basis, a slow drift of the ratio (the change is a jump). A reviewer found the Q2
improvement comes mostly from the two 600 MW stacks (5 and 6), not from stacks 3, 4 and 6 that
A63 suspected. The coefficient has a physical reading: the feature is in GWh, and 0.0084 means
electricity sold = 84% of (rated MW x estimated load x hours), against about 93% for a perfect
measure.

**A87. Why "load per stack" is a candidate and not a result.** (1) It was picked by the hold-out.
On the training quarters it is no better than the frozen rule (2.6% against 2.3%), so training
evidence alone would not have chosen it; across variants the back-test error does not predict the
hold-out error. Its 2.4% hold-out average is a best-of-seven number, not an expected error.
(2) It still fails the project's own test: 2026 Q2 at -3.6% loses to the better simple forecast
(-2.0%). A reviewer ran 312 combinations of its settings: none beats both simple forecasts in
both quarters (Q2 error is -10.1% to -2.3%, always negative); all 312 have a smaller hold-out
error than the frozen rule (1.6 to 7.4%, median 3.3%). So the result is not an accident of the
settings, and the claim that survives is "smaller error than the frozen rule", not "passes".
(3) What matters is structure: the level must be re-estimated close in time (a fixed level gives
-9.6%, -4.4%, the frozen rule again), units must be weighted by MW (equal weights: -14.6% in Q2),
and all six stacks used (stacks 1, 2, 5: +11% in Q3). Cap and minimum hours change nothing.
(4) It cannot tell a meter that reads lower from a unit that never reached full load in the
quarter. In a quarter of deep part-load running the estimate would be too high. (5) Its own
ratio drifts upward through training; fitted only on earlier quarters it was too low in seven
quarters of seven (-0.7 to -3.8%). (6) Q3 is still the impaired quarter: with the two fills
fixed in rules.md its Q3 error is -3.0% and -5.3%, not -1.2%. (7) One level per quarter does not
handle a meter step inside a quarter (stack 4 stepped during 2026 Q2).
What it does better beyond the two quarters: with the season removed its correlation with
electricity sold is 0.89 on training (frozen index 0.69), and it got the direction of the
year-on-year change right in 5 of 5 training quarters (frozen index 3 of 5), 7 of 7 with the
hold-out. A version with a trailing 90-day level, usable before the quarter ends, does as well
(2.5%; -3.5%, -0.4%).

**A88. Next clean test.** Nothing is frozen yet for a second rule; that is the owner's decision.
The next unseen figure is 2026 Q4, which Huaneng should release in mid-January 2027; it needs
the November and December 2026 readings, which only the owner can collect (A56). A reviewer's
estimate of what would count as evidence: a method with no skill wins "beats both" in 4 quarters
of 4 about 6% of the time, so at least four or five clean quarters are needed. How this step was
checked: three offline reviewers (code audit with an independent re-implementation that matched
every figure and found no look-ahead; a 312-setting stress test; a statistician). Labels
corrected after review: the load feature is in GWh, not "MW-days".

**A89. Second rule frozen, then amended once the same day (19 November 2026; replaces the first
sentence of A88).** On the owner's instruction the "load per stack" method was frozen as
rules2.md for quarters from 2026 Q4 onward (commit 6407c56), with src/rule2_estimate.py. Choices
made at the freeze: the settings exactly as first run in the exploratory step (98th percentile,
calendar quarter, cap 1.05, 200 running hours, running = above 20% of each stack's fixed
training scale, now written into the script as constants); the coefficient 0.008398 from the
nine training quarters, not refitted on 2026 Q2 and Q3; a trailing 90-day version as a side
check with a 5% flag; the awkward-quarter rules of rules.md. An independent check of the frozen
file then found points two people could read differently, and one error of mine, so rules2.md
was amended once, before any November or December 2026 reading or any 2026 Q4 figure existed:
(1) the judging standard said "four clean quarters with at most one loss" beside a 6% chance
figure that is true only for four wins of four (three of four happens by chance 31% of the
time); it is now four of four, or six of seven. (2) The estimate that is judged is now stated:
the one from rows on the platform the day before the release, committed before the release is
opened. (3) "Clean quarter" is defined; impaired quarters count neither way. (4) The two fills
and the trailing 90-day level are spelled out. (5) Three figures corrected: side check 2026 Q2
-3.4% (was -3.5%); "too low by 0.7 to 4.9%" (was 3.8%, also wrong in A87); the side check's
back-test is now leave-one-out like the rule's (2.5%, worst 6.5%). The formula and coefficient
did not change. Known gap: the script computes the formula, the side check and the 78-day
minimum only; the fills, the as-of estimate and the simple forecasts are worked out beside it
at test time.

**A90. Phase 7: report.md and how it was checked.** Two offline reviewers checked the report: one
verified every number against the data files (no wrong headline number), one checked it against
the brief and for overstatement. Corrected after their review: the index fell 6.7% in 2026 Q2,
not 6.8% (A80 carries the same rounding slip); one row in ten is uploaded more than 24 days
late, not 25; the owner ran the last four of six collection sittings, not all six; three
sentences that read as if the second rule or the meter explanation were proven were reworded;
missing weak points were added. Not corrected, noted here: A61 says the as-written index has no
value in 11 months, the monthly file shows 12; A5 and A79 place the one viewing of the China
Resources Power October release in Phase 0 and Phase 1 respectively (A5 is the original note).
The brief's "one chart of each company's index" is met for Huaneng in Gansu only.

## After the report: other plants (19 November 2026)

**A91. Hunan 湖南: decoding accepted by the owner, then the site asked for a CAPTCHA (closes A26).**
The owner said to go ahead with Hunan, which settles A26: saved responses are decoded offline with
the key the site's own public script carries. A one-week test (25 to 31 October 2026, the twelve
target boilers, 84 requests planned) was started through the usual queue, one request every 2 to 5
seconds. After 31 data pages the 32nd was answered {"msg":"访问频次异常","code":1220} ("abnormal
access frequency"), which is the site's signal to show a click-CAPTCHA. The collector saved the
answer, marked hunan.jointsky.com in logs/stops/ and exited. Nothing was retried. The full
collection would need about 17,000 such requests, so Hunan cannot be collected within the
project's rules; slowing down or spreading requests to stay under the check would be working
around it (the same reasoning as A56). Saved: 31 boiler-days, 744 boiler-hours
(data/readings/readings_hunan.csv). What the sample shows: the site publishes no flow, but mass
emitted / concentration gives the same hourly volume from SO2, NOx and dust (median spread 0.0%
on running boilers), so the derived flow is sound where a boiler is running.

**A92. Hubei 湖北: forward collection started.** src/collect_others.py hubei asks the public map
page for each target stack's latest daily mean: 21 air monitoring points at five plants (Huaneng
Yangluo 阳逻, Jingmen 荆门, Yingcheng 应城; China Resources Power Puqi 蒲圻 and Yichang 宜昌), 21
requests, about 90 seconds. First pull: 19 points answered with data dated 18 November 2026, two
(a duplicate Puqi unit 6 record and an offline Yingcheng inlet) with none. The site gives flow,
oxygen, temperature, moisture and velocity as daily means, with no history, so a day not
collected is lost. China Resources Xiantao 仙桃 is not on the page. Points include some that
are not chimneys (inlets, a "TEST" record is skipped); which to use is a cleaning decision for
later.

**A93. Shanghai 上海: forward collection is possible but thin.** One request returns one plant
and one hour. First pull, 17 November 2026: 72 requests (three plant entries x 24 hours), about 6
minutes, 334 rows. Two limits found: (1) each hour carries only a few of the items, so in 24
hours the load rate 负荷率 appears in 1 to 6 hours per outlet and the standard flow 标态风量 in 1
to 5; (2) only one unit per plant entry has a chimney-side outlet listed (Second plant unit 1,
No.1 plant unit 6, Shidongkou Power Generation unit 4), so at most three of the site's units
are seen. The site does publish load rate and active power 有功功率 directly, which no other
source does. Assumed: worth collecting daily for now because it costs little; whether a few
samples a day for three units can make an index is unknown until some weeks exist.

**A94. Not yet scheduled.** The Hubei and Shanghai pulls were each run once by hand. A daily
schedule on the owner's machine has not been set up; it changes the machine's settings and
needs the owner's say-so. Raw responses for the three sources are small (about 3 MB) and are
committed.

**A95. Hubei and Shanghai shelved (owner's decision, 19 November 2026).** No schedule was set up
and no back-fill was run. The collector (src/collect_others.py), the one day of saved responses
for each and the tables in data/readings/ stay in the repository so the work can be picked up
again. Neither host is marked stopped, since neither showed a wall.

**A96. Published research datasets cannot give a proof of concept (checked 19 November 2026).**
The owner asked whether older published datasets could be used to test the correlation on past
years. Checked offline against the files saved in Phase 2, plus three new web searches (leads
only). Only one public dataset names individual power plants: CEAP (China Emissions Accounts for
Power Plants, Tang et al. 2020, figshare, free). It holds one row per plant per year for 2014 to
2017: capacity and yearly SO2, NOx and dust emitted. About 2,100 coal plants a year; by name,
63 to 69 Huaneng coal plants (about 86 to 90 GW, the whole Huaneng group, not only the listed
company) and 31 to 32 China Resources plants (28 to 32 GW). Three reasons it cannot test the idea:
(1) yearly totals give four points per company, and the 2017 plant list and capacities are
identical to 2016 (the paper says 2017 activity was projected from provincial trends), so three
real years; (2) it holds emissions, not gas flow or load, and emissions fell because of clean-up
equipment, not output: Huaneng-named coal plants' SO2 went from 168,124 tonnes in 2014 to 40,653
in 2017 on flat capacity; (3) the emissions were themselves calculated from coal-use statistics
and a theoretical gas volume, so they are not an independent measurement of activity. The other
datasets are coarser still: CIED (industry, monthly, 2015 to 2018, no power plants), MEIC (daily,
province totals, 2017 to 2020), Carbon Monitor (country or province), Li et al. 2026 (plant
figures are the national total shared out by capacity). Company releases for 2014 to 2017 were
not looked up, since the data side fails first. Not checked: whether any of these papers' authors
would share raw hourly data on request.

**A97. Backward test of the second rule on 2019 to 2023 (set up 19 November 2026).** The owner
chose to extend the Pingliang history back to January 2019, the earliest the Gansu platform
offers. The test rules are fixed in rules2_backtest.md, committed before any of those readings
exist. Done so far: one request to the Hong Kong exchange for Huaneng's announcement list for
December 2018 to October 2023 (data/raw/hkex/titles_902_2018_2023.json), and 20 releases
downloaded to sources/company_filings/huaneng_backtest_unread/ (January 2019 to October 2023).
Each was checked by a script that masks every digit: all 20 print a "Coal-fired" row under "Gansu
Province". No figure was read. Format notes for later: 2019 and 2020 releases print power
generation and electricity sold side by side; most are in billion kWh, the January 2022 and
January 2023 ones in 100 million kWh. src/rule2_estimate.py gained an optional start date for
its window; with the window opened to 2019 and no new readings, every existing quarter's
estimate is unchanged. Collection is the owner's to run, as before (A56): I do not contact the
Gansu site. About 58 months remain, which at the earlier pace is roughly 600 to 650 pages.

**A98. Backward test: stack side frozen before any release is opened (21 November 2026).** The owner
finished collecting January 2019 to October 2026 (1,047 pages, every month complete) and rebuilt
readings.csv. The estimates file the owner wrote in step 4 had been made from a readings table that did
not yet hold most of January 2019 (2019 Q1 counted 41 days). It was made again from the full table
(2019 Q1: 84 days, 32.40; 2019 Q2 side check 13.93 to 13.98; nothing else changed). Neither version
had seen a company figure. src/backtest_freeze.py then fixes every number that comes from the stack
readings, in data/index/rules2_backtest_frozen.csv: the headline estimate and side check (checked
against the estimates file), each quarter's status, the impaired-quarter alternatives, and the
estimate from the rows published by the day before each release (rules2.md point 6, using each row's
published_at time). src/rule2_estimate.py gained only an extra output (the daily values); its printed
numbers are unchanged. Two reviewers checked the script before it was committed. They found that the
"whole quarter on the platform" flag looked only at the last hour, that the as-of estimate had no
impaired check, and that the impaired alternatives filled other missing days with the wrong mean.
All three were fixed before the commit.
Result, before any figure is read: all 20 quarters are clean on the full readings (longest gap 4 days,
2023 Q4). As of the day before the release, 8 quarters were not estimable (the platform published
2019 to 2021 rows in batches weeks later), 2022 Q3 was impaired, and 11 were clean.
Fixed now, before opening: **the judged estimate is the headline from the full readings**, as
rules2_backtest.md names it. The as-of estimate is reported beside it for the 11 quarters where it is
clean. It is not the test, because the platform's publishing delay in 2019 to 2021 is a separate
question from whether the rule tracks output. Also reported beside the main measure: the same scores
on the 15 quarters 2019 Q1 to 2022 Q3, whose figures have never been read (2022 Q4 to 2023 Q4 were
seen in Phase 5).

**A99. Backward test scored (21 November 2026); corrections and reading choices made after opening.**
The releases were opened only after commit 4c7a05f (numbered 45d7674 before A100). src/score_backtest.py reads the Gansu
coal-fired row by word position (pdfplumber), checks each table's layout, unit and value range, and
stops if any check fails. Two independent re-readings, one from text positions and one from page
images, agreed with all 20 figures. The year-on-year changes chain consistently across all 17 links
(within 0.04%), so no figure was restated. 2023 Q4 comes from the Phase 5 table. Results are in
rules2_backtest_result.md. Choices and corrections made after the releases were opened, none of
which changes any estimate:
(1) The win count applies rules2.md's rule that a miss of 10% or more is a loss. rules2_backtest.md's
judging section does not repeat it, but it says the rule is applied "exactly" as rules2.md. A
reviewer pointed this out after a first run that counted 16 wins. The stricter count, 15 of 20, is
the headline; 16 is reported beside it. Both are "supported", the first exactly at the line.
(2) A98 says 8 quarters were not estimable as of the day before the release and 11 were clean.
The frozen file has 7 not estimable, 1 impaired (2022 Q3) and 12 clean; A98 miscounted. The
as-of figures use the 12. 2022 Q4 is among them, though 144 of its 11,736 stack-rows (22 December
2022) arrived after the cutoff. Its estimate is from the rows there by then (30.99 against 31.02),
but no lead is claimed for it.
(3) The parser's first unit check looked for the unit anywhere on the table page and failed for
January 2022, whose unit is stated on the page before. It now reads the bracketed unit in the
sentence that introduces the table, e.g. "(in 100 million kWh)". The figures did not change.
(4) "The rule's year-on-year change" (rules2_backtest.md) is read as the rule's estimate against its
own estimate a year earlier, so it exists from 2020 Q1 (16 quarters).

**A100. readings.csv is kept in git compressed (21 November 2026).** With 2019 to 2026 in it,
readings.csv grew to 146 MB, and GitHub refuses files over 100 MB, so the push was refused and
nothing was uploaded. git now keeps readings.csv.gz (13.8 MB). The plain file stays on disk,
ignored by git, and src/readings_file.py unpacks it whenever it is missing or older than the
archive. build_readings.py writes both. The four commits not yet pushed were rewritten so that
they hold readings.csv.gz in place of readings.csv. Nothing else in them changed, and their dates
and order are kept. Old and new numbers: 45d7674 is now 4c7a05f (estimates frozen), f801421 is
3555cdd (scored), 1cb6153 is 956f33f, and ba61870 is d30082a. The two references to 45d7674 (A99,
rules2_backtest_result.md) were updated. The originals stay on the local branch
backup/before-compress. Checked: the unpacked file is byte-for-byte the plain file, and
`python src/rule2_estimate.py 2026-10-31 2019-01-01` run from the archive alone prints the
committed estimates exactly.
