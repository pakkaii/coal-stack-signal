# Coal stack signal

Can hourly smokestack readings from a Chinese coal plant estimate how much electricity its owner sold,
before the company publishes the figure? Tested on Huaneng Power International (902.HK / 600011.SS)
and its Pingliang 华能平凉 plant in Gansu 甘肃 province. China Resources Power (836.HK) was in scope,
but none of its plants could be tested.

## Results at a glance

| Test | Quarters | Rule's error | Simple forecasts' error | Outcome |
|---|---|---|---|---|
| First rule, fitted (training) | 2024 Q1 – 2026 Q1 | 2.3% average | 7.7% / 7.2% | A fit, not a test |
| First rule, hold-out | 2026 Q2, Q3 | −10.1%, −5.8% | −7.4% / −2.0%; −25.2% / −19.2% | 1 win of 2: **not confirmed** |
| Second rule, after seeing the hold-out | 2026 Q2, Q3 | −3.6%, −1.2% | as above | Exploratory only |
| Second rule, backward test | 2019 Q1 – 2023 Q4 | 3.2% average | 15.7% / 26.5% | 15 wins of 20: **supported, only just** |
| Second rule, forward test | 2026 Q4 | due mid-January 2027 | 27.70 / 37.02 fixed in advance | Pending |

**Bottom line.** At this one plant the stack readings carry a real signal. Over five years they tracked
output much better than forecasts built from last year's figures. The signal is not usable yet. It
covers 2.8% of Huaneng's coal capacity, and the readings often reach the platform after the company
has published. The next milestone is the forward test on 2026 Q4.

## How it works

```mermaid
flowchart LR
    A["6 stacks at Pingliang<br/>hourly gas flow and oxygen"] --> B["Clean<br/>correct to 6% oxygen,<br/>gap = unit off"]
    B --> C["Load per stack<br/>flow ÷ that stack's<br/>full-load level × MW"]
    C --> D["Quarter's load-GWh<br/>× 0.008398"]
    D --> E["Estimate"]
    E -. compared with .-> F["Huaneng's release:<br/>coal-fired electricity<br/>sold in Gansu"]
```

- **The data.** Chinese coal plants must publish hourly stack readings on provincial websites. More
  coal burned means more flue gas up the stack. Pingliang has four 330 MW units and two 600 MW units,
  one stack each.
- **Why this plant.** Of 23 provincial platforms, only Gansu's gave usable hourly history. Pingliang
  is Huaneng's only coal plant in Gansu, so it fully explains the figure being tested.
- **The simple forecasts.** Each estimate is compared with two forecasts that use no stack data: the
  same quarter a year earlier, and that figure times last quarter's year-on-year growth.
- **What counts as a win.** The estimate beats both simple forecasts and misses by under 10%.

Figures are in 100 million kWh, as Huaneng reports them. Percentages are errors against the
published figure.

## What we found

**1. Only one plant could be tested.** Of 23 provincial monitoring platforms, 4 loaded from abroad,
and only Gansu gave usable hourly history. A later try at Hunan 湖南 stopped at a CAPTCHA. Hubei 湖北
keeps only the previous day and Shanghai 上海 one to three months, so both were shelved. Published
research datasets hold yearly totals only.

![Which provincial platforms loaded](charts/phase2_platform_check.png)

**2. The readings needed heavy cleaning.** The platform publishes nothing while a unit is shut down,
so gaps mostly mean "off". The flow meters also change level over time, which turned out to matter
most. The collection now covers January 2019 to October 2026: 334,253 stack-hours from 1,047 saved
pages.

![Monthly plant index](charts/phase4_plant_index_pingliang.png)

**3. The first rule fitted the past well, mostly because of the season.** The rule in
[rules.md](rules.md) is estimate = 0.4095 × index-days. Its error on nine training quarters was 2.3%.
But winter is high and spring is low in both series: with the season removed, the correlation fell
from 0.993 to 0.69.

![Back-test on training quarters](charts/phase5_rule_backtest.png)

**4. On unseen quarters it lost one and won one.** The estimates were committed before the published
figures were opened.

| | 2026 Q2 | 2026 Q3 |
|---|---|---|
| Published by Huaneng | 18.85 | 27.76 |
| First rule | 16.95 (−10.1%) | 26.16 (−5.8%) |
| Same quarter last year | 17.46 (−7.4%) | 20.77 (−25.2%) |
| Last year × last quarter's growth | 18.48 (−2.0%) | 22.42 (−19.2%) |
| Beat both simple forecasts? | No | Yes |

The Q3 win was large: output rose 33.6% on a year earlier, which neither simple forecast could see.
But Q3 was missing ten days of readings.

![Hold-out test](charts/phase6_holdout_test.png)

**5. The meters explained the miss, which led to a second rule.** Seven other methods were tried on
the same readings after the test. Dividing each stack's flow by its own full-load level cut the
errors to −3.6% and −1.2%. Those two quarters had already been seen, so this is not a test. The
method was frozen in [rules2.md](rules2.md) and kept for data it has not seen.

![Variants compared after the test](charts/exploratory_variants.png)

**6. Run backwards over 2019 to 2023, the second rule passed, but only just.** The rule had never
seen these years. All 20 estimates were committed before any of Huaneng's releases for them was
opened. The bar was fixed in advance in [rules2_backtest.md](rules2_backtest.md).

| | Rule | Same quarter last year | Last year × growth |
|---|---|---|---|
| Wins out of 20 | **15** (the "supported" line is 15) | | |
| Average error | **3.2%** | 15.7% | 26.5% |
| Chance of 15+ wins with no skill | about 2% | | |
| Wins on the 15 quarters never read before | 11 (just under the line) | | |

It followed the big swings: down 36% in 2019 Q2, up 92% in 2020 Q2, up 57% in 2021 Q3. It lost
mostly in flat quarters, where last year's figure was already close. Details are in
[rules2_backtest_result.md](rules2_backtest_result.md).

![Backward test](charts/rules2_backtest.png)

**7. The lead time is thin.** The plant uploads readings in batches, a median of 11 days late, and
Huaneng publishes about two weeks after the quarter ends. In the one recent quarter where the full
quarter reached the platform first, it did so 2.1 days before the release. In 8 of the 20 backward-test
quarters the readings arrived after the release.

## Limits

- **One plant.** Pingliang is about 2.8% of Huaneng's coal capacity and none of China Resources
  Power's. Nothing here says the method works for the whole company.
- **Timing.** The readings often reach the platform after the company has published, so an estimate
  is often too late to give an edge.
- **Backward is not forward.** The 2019 to 2023 test used years before the rule's training period.
  Only a forward test shows how it does on quarters that have not happened yet.
- **Access.** Of 23 provincial platforms, 14 did not load from abroad and 5 stopped at a CAPTCHA or a
  signed-request wall. Of the 4 that loaded, only Gansu keeps usable hourly history.

## What's next

1. **Forward test on 2026 Q4.** Collect November and December 2026 readings, rebuild readings.csv,
   run `python src/rule2_estimate.py 2026-12-31`, and commit the estimate before Huaneng's release in
   mid-January 2027. The simple forecasts to beat are already fixed: 27.70 and 37.02.
2. **Wider coverage.** The method only becomes useful for the company as a whole with more plants. That
   needs more platforms that publish hourly history and can be reached, which so far has been the
   hardest part.

## Possible improvements

Ideas for anyone with more time, money or access. None has been tried. Costs are given only where
this project saw a price.

**With more time (free)**

- **Keep the forward record going.** One quarter at a time, each estimate committed before the release.
  Four to eight forward quarters would say far more than any backward test.
- **Collect continuously instead of in catch-up sittings.** A small daily run would pick up each batch
  of readings as soon as it is posted, and would show exactly how late the platform runs.
- **Mark meter changes automatically.** The meters on stacks 3, 4 and 6 stepped by 11% to 31% and never
  stepped back (A63). A check that flags a lasting step on the day it happens would warn before it
  spoils a quarter, instead of the quarterly level quietly absorbing it.
- **Add an official monthly benchmark.** If China's statistics bureau publishes thermal generation by
  province each month (not yet checked), it could serve as a third simple forecast, and its first two
  months as an early read on the quarter.
- **Report a range, not a point.** The errors in the backward test give a natural band (about ±5% in
  most quarters). A range would show when an estimate is too uncertain to act on.

**With a budget**

- **Buy archive data.** Qingyue Data 青悦数据 sells an archive of the provincial platforms' hourly
  records. For Pingliang, 2024 to early 2026, a rough estimate was 100 to 140 yuan (not a quote, A47).
  Its published record layout shows no gas-flow field, so the first step is the unsent enquiry asking
  whether flow is kept (A48). If it is, the archive could cover more provinces without any scraping.
- **Partner with someone based in mainland China.** 14 of 23 platforms did not load from abroad. A
  researcher or data firm working there, with proper access, could reach them. This project did not
  try any way round the block (A31).
- **Ask the data holders directly.** IPE (the Institute of Public and Environmental Affairs, which runs
  the Blue Map 蔚蓝地图 app) and the national platform hold the same records. A paid data service or a
  research agreement might give clean, complete history. Terms and cost are unknown.
- **Commercial plant data.** Data vendors sell unit-level generation and coal-burn estimates for
  Chinese plants. Useful mainly as a check on whether stack data adds anything they don't already have.
  Prices not checked.

**Changes to the method**

- **Cover the company, not one plant.** Huaneng's figure covers plants in many provinces. A useful
  company-level estimate needs a sample of plants that matches its mix of provinces and unit sizes,
  with each plant scaled to its province's published figure.
- **Use satellite data as a second signal.** Free satellite measurements of nitrogen dioxide over
  large plants (Sentinel-5P) are coarse and affected by weather and clean-up equipment, but they don't
  depend on any website.
- **Combine signals instead of choosing one.** The stack rule did best in quarters with big swings and
  worst in flat ones, where last year's figure was already close. A blend that leans on the stack
  readings when they show a large change might beat both.
- **Model each unit, not each stack.** Fitting each unit's flow to its own output, with its heat rate
  and season, would cope better with part-load running, which the current rule cannot tell from a
  meter reading low.

## How the tests were kept honest

- Each rule was written down and committed before the figures it was tested on were opened (rules.md,
  rules2.md, rules2_backtest.md).
- Hold-out releases were kept in folders marked unread until the estimates were committed. The git
  history shows the order.
- Before anything was opened, independent reviewers checked the scripts that froze the estimates.
  After opening, two independent re-readings of the releases checked every figure.
- Misses are reported as misses. Every choice, gap and correction is numbered in
  [ASSUMPTIONS.md](ASSUMPTIONS.md) (A1 to A100).

## Documents in this repository

| Document | What it is |
|---|---|
| [report.md](report.md) | Full write-up of the seven phases |
| [rules.md](rules.md) | The first rule, frozen before the hold-out test |
| [rules2.md](rules2.md) | The second rule, frozen for quarters from 2026 Q4 on |
| [rules2_backtest.md](rules2_backtest.md) | Protocol for the 2019 to 2023 test, written before any reading existed |
| [rules2_backtest_result.md](rules2_backtest_result.md) | Its result, quarter by quarter |
| [ASSUMPTIONS.md](ASSUMPTIONS.md) | Every choice, gap and correction, numbered |
| [RUNBOOK.md](RUNBOOK.md) | Step-by-step commands for collecting readings and running the tests |

## Reproduce

Needs Python 3.10+, curl, git and pdftotext. `python -m pip install pdfplumber openpyxl matplotlib`.
On Windows the interpreter is `python`; on Linux or macOS use `python3`.

The hourly readings are in git as `readings.csv.gz` (13.8 MB). Scripts unpack it to `readings.csv`
when they need it. The raw platform pages (about 560 MB) are not in git.

```
python src/rule2_estimate.py 2026-10-31 2019-01-01   # second rule, every quarter 2019 to 2026
python src/backtest_freeze.py                        # backward test, part 1: stack-side numbers
python src/score_backtest.py                         # backward test, part 2: read releases and score
python src/chart_backtest.py                         # charts/rules2_backtest.png
```

<details>
<summary>All commands, phase by phase</summary>

```
python3 src/fetch_filings.py            # filing indexes; reuses saved responses
python3 src/build_release_catalogue.py  # writes data/reference/releases.csv
python3 src/extract_gem.py              # only if data/reference/gem/ is missing; needs the 64 MB ownership file
python3 src/build_plants.py             # writes plants.csv and data/reference/plants_excluded.csv
python3 src/probe.py -h                 # Phase 2 onward: the only way requests are sent (one at a time, 2-5 s pause, saved, never repeated)
python3 src/phase2_overview.py          # prints the saved Phase 2 test records
python3 src/build_platform_check.py     # writes data/reference/platform_check.csv and charts/phase2_platform_check.png
python3 src/collect_gansu.py --from 2026-10-25 --to 2026-10-31   # Phase 3: hourly readings, Huaneng Pingliang; skips what is saved
python3 src/build_readings.py           # writes readings.csv and readings.csv.gz from the saved pages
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
python3 src/backtest_freeze.py           # backward test part 1 (rules2_backtest.md); commit its output before part 2
python3 src/score_backtest.py            # backward test part 2; refuses to run unless part 1 is committed
python3 src/chart_backtest.py            # charts/rules2_backtest.png
python3 src/page_text.py <saved .html>   # prints the readable text of a saved page; sends nothing
```

</details>

<details>
<summary>Folder layout</summary>

```
README.md  ASSUMPTIONS.md  RUNBOOK.md  report.md  rules.md  rules2.md  rules2_backtest.md  rules2_backtest_result.md
plants.csv            Phase 1: one row per consolidated coal plant
readings.csv.gz       hourly stack readings, 2019 to 2026 (unpacked to readings.csv, which git ignores)
src/                  one script per step, run in order
sources/              original documents: company filings and Global Energy Monitor files (see sources/README.md)
data/reference/       releases.csv (filing catalogue), plants_excluded.csv, platform_check.csv (Phase 2), gem/ (ownership rows used)
data/raw/hkex|sse|cninfo/      saved filing indexes and text extracted from filings
data/raw/platforms/<source>/   saved platform responses; phase2/ holds the source-check requests, notes and records
data/readings/        readings from the Hunan, Hubei and Shanghai trials
data/company/         company output figures; holdout/ and backtest/ hold the tested quarters
data/index/           plant and company index files, frozen estimates and scores
charts/               PNG charts
logs/                 probe_index.jsonl (every request sent), stops/ (hosts not to be contacted again, with the reason), stops_lifted/
```

</details>

<details>
<summary>Measured run times</summary>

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
| collect_gansu.py, 36-month run (stopped by a verification code at page 70) | 69 | 16 min 28 s |
| collect_gansu.py, retry (stopped by a verification code at November 2025 page 6) | 55 | about 8 min |
| Paid archive check (probe.py, tag qingyue) | 12 | about 4 min |
| build_readings.py, 127 saved pages | 0 | about 5 s |
| chart_collected.py | 0 | about 3 s |
| build_plant_index.py, 36 months, one plant | 0 | about 5 s |
| chart_plant_index.py | 0 | about 3 s |
| build_company_figures.py, first run | 7 | about 1 min |
| build_rule.py | 0 | about 12 s |
| run_holdout_test.py, first run | 1 | about 2 min |
| explore_variants.py | 0 | about 2 min |
| rule2_estimate.py, 2019 to 2026 | 0 | about 12 s |
| backtest_freeze.py | 0 | about 3 min 40 s |

</details>
