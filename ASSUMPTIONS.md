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
