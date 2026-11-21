# Coal stack signal

Tests whether hourly stack-monitoring data from Chinese coal plants can estimate the thermal
output of China Resources Power (836.HK) and Huaneng Power International (902.HK / 600011.SS)
before the companies publish it.

**Status (21 November 2026): all seven phases done. Result: not confirmed.** The full write-up is
[report.md](report.md); every choice and gap is numbered in [ASSUMPTIONS.md](ASSUMPTIONS.md).
**Since then, the second rule passed a backward test on 2019 to 2023, only just** (finding 7,
[rules2_backtest_result.md](rules2_backtest_result.md)). The forward test on 2026 Q4 is still to come.

## Findings

**1. Only one plant could be tested.** Of 23 provincial monitoring platforms, 4 loaded from Singapore
and only Gansu 甘肃 gave usable hourly history. That is one plant: Huaneng's Pingliang 华能平凉 power
station, 2.8% of Huaneng's coal capacity and none of China Resources Power's. The test target is
Huaneng's coal-fired electricity sold in Gansu, which this one plant fully explains.

![Which provincial platforms loaded](charts/phase2_platform_check.png)

**2. The readings needed heavy cleaning.** 36 months were collected (November 2023 to October 2026):
129,413 stack-hours, 82% of those possible. The platform publishes nothing while a unit is shut down,
so gaps mostly mean "off" and are counted as zero. The flow meters also change level over time, which
turned out to matter most.

![Monthly plant index](charts/phase4_plant_index_pingliang.png)

**3. The rule fitted the past well, mostly because of the season.** The rule fixed in
[rules.md](rules.md) is estimate = 0.4095 x index-days. On nine training quarters its error was 2.3%,
against 7.7% and 7.2% for two simple forecasts. But winter is high and spring is low in both series:
with the season removed, the correlation fell from 0.993 to 0.69.

![Back-test on training quarters](charts/phase5_rule_backtest.png)

**4. On unseen quarters it lost one and won one.** The estimates were committed before the published
figures were opened. Figures are in 100 million kWh; percentages are errors.

| | 2026 Q2 | 2026 Q3 |
|---|---|---|
| Published by Huaneng | 18.85 | 27.76 |
| Index rule | 16.95 (-10.1%) | 26.16 (-5.8%) |
| Same quarter last year | 17.46 (-7.4%) | 20.77 (-25.2%) |
| Last year x last quarter's growth | 18.48 (-2.0%) | 22.42 (-19.2%) |
| Index beat both simple forecasts? | No | Yes |

The Q3 win was large: output rose 33.6% on a year earlier, the index estimated a 26% rise, and neither
simple forecast could see it. But Q3 was missing ten days of readings, and two quarters from one plant
cannot show the index is useful or useless.

![Hold-out test](charts/phase6_holdout_test.png)

**5. The likely cause of the miss is the flow meters, and a second rule is waiting for a clean test.**
After the test, seven other methods were tried on the same readings. Scaling each stack to its own
full-load level cuts the errors to -3.6% and -1.2%. This is not a test, because the method was chosen
with those two quarters already seen, and it still loses 2026 Q2 to the better simple forecast. It is
frozen in [rules2.md](rules2.md) and will be tested on 2026 Q4, which Huaneng should publish in
mid-January 2027.

![Variants compared after the test](charts/exploratory_variants.png)

**6. The lead time is thin.** The plant uploads readings in batches, a median of 11 days late, and
Huaneng publishes its volume about two weeks after the quarter ends. In the one hold-out quarter where
the full quarter reached the platform first, it did so 2.1 days before the release.

**7. Run backwards over 2019 to 2023, the second rule passed, but only just.** The Gansu platform
holds Pingliang's readings back to January 2019, which the second rule had never seen. The estimates
for all 20 quarters were committed before any of Huaneng's releases for those years was opened. The
rule won 15 of the 20, exactly the "supported" line fixed in advance (three in four; about a 2%
chance with no skill). Its average error was 3.2%, against 15.7% and 26.5% for the two simple
forecasts. It followed the big swings (down 36% in 2019 Q2, up 92% in 2020 Q2, up 57% in 2021 Q3)
and lost mostly in flat quarters. On the 15 quarters never read before, it won 11, just under the
line. In 8 of the 20 quarters the readings reached the platform after the release, so the method
would have given no estimate in time. It is still one plant, and the forward test on 2026 Q4 is the
one that matters.

![Backward test](charts/rules2_backtest.png)

## Folder layout

```
README.md  ASSUMPTIONS.md  rules.md (Phase 5)  rules2.md (second rule, untested)  report.md (Phase 7)
plants.csv            Phase 1: one row per consolidated coal plant
readings.csv          Phase 3: hourly stack readings
src/                  one script per step, run in order
sources/              original documents: company filings and Global Energy Monitor files (see sources/README.md)
data/reference/       releases.csv (filing catalogue), plants_excluded.csv, platform_check.csv (Phase 2), gem/ (ownership rows used)
data/raw/hkex|sse|cninfo/      saved filing indexes and text extracted from filings
data/raw/platforms/<source>/   saved platform responses; phase2/ holds the source-check requests, notes and records
data/company/         company output figures, training months only
data/company/holdout/ held-out figures; stays empty until rules.md is committed
data/index/           daily and monthly plant and company index files
charts/               PNG charts
data/raw/platforms/qingyue/    paid archive check: notes, saved pages, unsent enquiry draft
logs/                 probe_index.jsonl (every request sent), stops/ (hosts not to be contacted again, with the reason), stops_lifted/ (stops lifted on the owner's instruction)
```

## Setup

Needs Python 3.10+, curl, git and pdftotext. `python -m pip install pdfplumber openpyxl matplotlib`.
On Windows the interpreter is `python`; on Linux or macOS use `python3` in the commands below.

```
python3 src/fetch_filings.py            # filing indexes; reuses saved responses
python3 src/build_release_catalogue.py  # writes data/reference/releases.csv
python3 src/extract_gem.py              # only if data/reference/gem/ is missing; needs the 64 MB ownership file
python3 src/build_plants.py             # writes plants.csv and data/reference/plants_excluded.csv
python3 src/probe.py -h                 # Phase 2 onward: the only way requests are sent (one at a time, 2-5 s pause, saved, never repeated)
python3 src/phase2_overview.py          # prints the saved Phase 2 test records
python3 src/build_platform_check.py     # writes data/reference/platform_check.csv and charts/phase2_platform_check.png
python3 src/collect_gansu.py --from 2026-10-25 --to 2026-10-31   # Phase 3: hourly readings, Huaneng Pingliang; skips what is saved
python3 src/build_readings.py           # writes readings.csv from the saved pages
python3 src/chart_test_week.py 2026-10-25 2026-10-31             # charts/phase3_test_week_pingliang.png
python3 src/chart_collected.py           # charts/phase3_collected_pingliang.png (complete months only)
python3 src/build_plant_index.py         # Phase 4: flags, daily and monthly plant index in data/index/
python3 src/chart_plant_index.py         # charts/phase4_plant_index_pingliang.png
python3 src/build_company_figures.py     # Phase 5: Huaneng Gansu coal sales, training quarters only (downloads missing releases)
python3 src/build_rule.py                # Phase 5: quarterly index and back-test of the rule
python3 src/chart_rule.py                # charts/phase5_rule_backtest.png
python3 src/run_holdout_test.py          # Phase 6: hold-out test; refuses to run unless rules.md is committed
python3 src/chart_holdout.py             # charts/phase6_holdout_test.png
python3 src/explore_variants.py          # exploratory, after the test: seven other methods compared
python3 src/chart_variants.py            # charts/exploratory_variants.png
python3 src/rule2_estimate.py 2026-12-31 # second rule (rules2.md); run after collecting new months and rebuilding readings.csv
python3 src/page_text.py <saved .html>   # prints the readable text of a saved page; sends nothing
```

## Measured run times

| Step | Requests | Time |
|---|---|---|
| fetch_filings.py, first run | 5 | about 25 s including pauses |
| fetch_filings.py, second run | 0 | under 1 s |
| build_release_catalogue.py | 0 | under 1 s |
| extract_gem.py | 0 | about 2 min (reads a 64 MB workbook) |
| build_plants.py | 0 | about 5 s |
| Phase 2 source check (probe.py) | 464 | about 1 h 25 min of requests over two sittings on 18 Nov 2026 |
| build_platform_check.py | 0 | about 2 s |
| collect_gansu.py, test week, first run | 3 | 40 s |
| collect_gansu.py, test week, second run | 0 | under 1 s (no rows added) |
| build_readings.py | 0 | under 1 s |
| collect_gansu.py, 36-month run (stopped by a verification code at page 70) | 69 | 16 min 28 s |
| collect_gansu.py over the saved months, second run | 0 | under 1 s (no rows added) |
| build_readings.py, 75 saved pages | 0 | about 3 s |
| Paid archive check (probe.py, tag qingyue) | 12 | about 4 min |
| collect_gansu.py, retry (stopped by a verification code at November 2025 page 6) | 55 | about 8 min |
| build_readings.py, 127 saved pages | 0 | about 5 s |
| chart_collected.py | 0 | about 3 s |
| build_plant_index.py, 36 months, one plant | 0 | about 5 s |
| chart_plant_index.py | 0 | about 3 s |
| build_company_figures.py, first run | 7 | about 1 min |
| build_rule.py | 0 | about 12 s |
| run_holdout_test.py, first run | 1 | about 2 min |
| explore_variants.py | 0 | about 2 min |
| rule2_estimate.py | 0 | about 2 min |
