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
