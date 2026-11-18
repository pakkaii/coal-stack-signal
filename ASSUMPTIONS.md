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

**A12. Global Coal Plant Tracker not reachable from here — OPEN, needs you.**
Global Energy Monitor's wiki and download page returned an automated-visitor check from this
workspace; I did not try to get past it. The cross-check against the tracker has therefore not
been done. Stand-in: the WRI Global Power Plant Database v1.3 (2021), which took its Chinese coal
plants from the same tracker at that time. It gives coordinates and old capacities only; it has
no unit list and nothing after about 2020. Needed: the current tracker file (free, behind a short
form at globalenergymonitor.org), saved into data/raw/gem/.

**A13. Huaneng publishes no plant list — OPEN.**
Neither the 2025 H-share annual report, the 2025 A-share annual report, nor a 2026 debt
prospectus contains a plant table. The subsidiary note names about 30 coal plant companies; the
rest sit inside provincial holding companies or are branches of the listed company and are not
itemised. plants.csv therefore holds 28 Huaneng rows, 21 with a capacity, adding up to 36,705 MW
against the 91,953 MW of coal capacity the company reports (40%). Sixteen of those capacities are
2021 figures. The Huaneng list is provisional until A12 is resolved.

**A14. China Resources Power: consolidated means "not listed as an associate or joint venture".**
The annual report's plant table does not mark which plants are consolidated. I treated a coal
plant as consolidated unless its company appears in the lists of principal associates (note 22)
or joint ventures (note 23). Every plant with a stake of 50% or less appears in those lists.
Result: 32 consolidated coal plants, 42,450 MW; 12 excluded as associates or joint ventures.

**A15. Gas share of "thermal" (closes A6).** China Resources Power's four gas plants total
368 MW, 0.9% of consolidated thermal capacity. The coal-only index is a fair match for the
company's thermal line on this point.

**A16. Fields left blank in plants.csv.** Coordinates for 11 China Resources Power and 7 Huaneng
plants; unit counts for 27 and 23; subsidiary legal names for 15 China Resources Power plants
(the annual report names only "principal" subsidiaries); heat supply for all plants whose company
name does not contain 热电 (heat and power). Each row's open_items column lists what is missing.
Nothing was filled in from memory.

**A17. Unit changes in the last 36 months** are taken only from company reports: annual results
for 2023, 2024 and 2025. Changes in 2026 are not yet covered (interim results fall in the
hold-out window and have not been opened).

**A18. Large PDFs stay out of git.** Annual reports (10 to 25 MB each) are kept on disk and
listed in .gitignore; the scripts re-download them. The WRI file (12 MB) is also left out.
