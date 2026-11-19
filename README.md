# Coal stack signal

Tests whether hourly stack-monitoring data from Chinese coal plants can estimate the thermal
output of China Resources Power (836.HK) and Huaneng Power International (902.HK / 600011.SS)
before the companies publish it.

Status: all seven phases done for one plant, Huaneng Pingliang (Gansu). Read report.md first. rules.md fixes estimate = 0.4095 x index-days for Huaneng's coal-fired electricity sold in Gansu (back-test error 2.3% on nine training quarters). Hold-out test (`python src/run_holdout_test.py`, then `python src/chart_holdout.py`; about 2 minutes): 2026 Q2 missed by 10.1% and lost to both simple forecasts; 2026 Q3 missed by 5.8% and beat both (25.2% and 19.2%). One win, one loss: not confirmed. Exploratory comparison of seven variants after the test (`python src/explore_variants.py`, `python src/chart_variants.py`; about 2 minutes). A second rule is frozen in rules2.md for 2026 Q4 onward (rebuild readings.csv after collecting new months, then `python src/rule2_estimate.py 2026-12-31`; about 2 minutes). See ASSUMPTIONS.md A80 to A90.

## Folder layout

```
README.md  ASSUMPTIONS.md  rules.md (Phase 5)  report.md (Phase 7)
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
