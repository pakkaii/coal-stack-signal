# Result of the backward test of the second rule (2019 to 2023)

Scored on 21 November 2026 under the protocol in [rules2_backtest.md](rules2_backtest.md), which was
committed before any 2019 to 2023 reading existed. Every number that comes from the stack readings was
committed in data/index/rules2_backtest_frozen.csv (commit 4c7a05f; see A100) before any release was opened
(ASSUMPTIONS.md A98). Gaps and corrections are in A99.

## Verdict: supported, but only just

| | Rule (headline) | Side check, trailing 90 days | Same quarter last year | Last year x last quarter's growth |
|---|---|---|---|---|
| Wins out of 20 (beat both simple forecasts and missed by under 10%) | **15** | 16 | | |
| Chance of that many wins with no skill | 2.1% | 0.6% | | |
| Mean absolute error | **3.2%** | 3.4% | 15.7% | 26.5% |
| Mean error with sign (bias) | -1.8% | -1.5% | | |
| Misses of 10% or more | 1 (2020 Q2, -10.6%) | 1 (2020 Q2, -10.1%) | | |

15 of 20 is exactly the "supported" line that rules2_backtest.md fixed in advance (three in four).
Without rules2.md's 10% rule the rule beat both simple forecasts in 16 quarters. The stricter count is
the headline because rules2_backtest.md says the rule is applied "exactly" as rules2.md.

![Backward test](charts/rules2_backtest.png)

## Quarter by quarter (100 million kWh; percentages are errors against the published figure)

| Quarter | Published | Rule | Error | Same quarter last year | Last year x growth | Win |
|---|---|---|---|---|---|---|
| 2019 Q1 | 32.13 | 32.40 | +0.8% | -0.8% | +8.8% | no |
| 2019 Q2 | 13.12 | 13.86 | +5.6% | +55.8% | +57.1% | yes |
| 2019 Q3 | 15.20 | 14.88 | -2.1% | +7.0% | -31.3% | yes |
| 2019 Q4 | 28.14 | 27.37 | -2.7% | -14.2% | -19.8% | yes |
| 2020 Q1 | 32.59 | 31.54 | -3.2% | -1.4% | +14.9% | no |
| 2020 Q2 | 25.16 | 22.49 | -10.6% | -47.9% | -47.1% | no (missed by 10% or more) |
| 2020 Q3 | 14.83 | 15.05 | +1.5% | +2.5% | +96.7% | yes |
| 2020 Q4 | 29.41 | 27.06 | -8.0% | -4.3% | -6.7% | no |
| 2021 Q1 | 37.54 | 37.47 | -0.2% | -13.2% | -9.3% | yes |
| 2021 Q2 | 25.85 | 25.80 | -0.2% | -2.6% | +12.1% | yes |
| 2021 Q3 | 23.35 | 22.48 | -3.7% | -36.5% | -34.8% | yes |
| 2021 Q4 | 32.38 | 30.65 | -5.3% | -9.2% | +43.0% | yes |
| 2022 Q1 | 32.44 | 33.47 | +3.2% | +15.7% | +27.4% | yes |
| 2022 Q2 | 28.04 | 27.11 | -3.3% | -7.8% | -20.3% | yes |
| 2022 Q3 | 30.51 | 30.18 | -1.1% | -23.5% | -17.0% | yes |
| 2022 Q4 | 30.72 | 31.02 | +1.0% | +5.4% | +37.7% | yes |
| 2023 Q1 | 31.90 | 30.33 | -4.9% | +1.7% | -3.5% | no |
| 2023 Q2 | 21.49 | 20.38 | -5.2% | +30.5% | +28.3% | yes |
| 2023 Q3 | 25.02 | 25.29 | +1.1% | +22.0% | -6.5% | yes |
| 2023 Q4 | 27.49 | 27.68 | +0.7% | +11.7% | -8.4% | yes |

All 20 quarters were clean on the full readings: none had fewer than 78 counted days, and none had a
gap of more than 4 days.

## What it shows, in plain terms

- **The rule tracks big swings well.** Gansu's coal output moved a lot: it fell 36% in 2019 Q2,
  rose 92% in 2020 Q2 and rose 57% in 2021 Q3. The rule followed every one of those within about 11%,
  while forecasts built from last year's figures missed by 35% to 57%. The correlation between the
  rule's year-on-year change and the published one is 0.96.
- **It loses when nothing much changes.** Four of the five losses are quarters where a simple
  forecast was already within about 5%. The fifth is 2020 Q2: the rule missed by 10.6%, which counts
  as a loss, though both simple forecasts missed by about 48%. When output was flat on a year earlier, the rule's own year-on-year
  direction was often wrong: it got the direction right in only 2 of the 6 quarters where the
  published change was under about 5%.
- **The expected bias did not appear.** rules2_backtest.md expected the fixed 0.008398 to
  over-estimate the early years. The mean error is -1.8% (a slight under-estimate). By year: 2019
  +0.4%, 2020 -5.1%, 2021 -2.4%, 2022 -0.1%, 2023 -2.1%. 2020 is the weakest year.
- **On the 15 quarters never read before (2019 Q1 to 2022 Q3), it won 11.** That is 73%, just
  under the three-in-four line, with a 5.9% chance with no skill. The four 2022 Q4 to 2023 Q4 figures
  had been seen in Phase 5, though never used to fit the rule. So the verdict rests partly on them.
- **As of the day before each release,** the platform had enough readings for 12 of the 20 quarters.
  In those 12 the rule won 10, with the same 3.4% average error. In the other 8 the rows reached the
  platform weeks after the release, mostly in 2019 to 2021. For those years the method would have
  given no estimate in time.

## What it does not show

- It is one plant, Huaneng Pingliang 华能平凉, about 2.8% of Huaneng's coal capacity. It says the
  method can follow this plant's output across five years and several meter changes. It says nothing
  yet about other plants or about the company as a whole.
- It is a backward test. The coefficient was fitted on 2024 Q1 to 2026 Q1 and applied to earlier
  years. The forward test on 2026 Q4, due with Huaneng's release in mid-January 2027, is still the
  one that matters for use.
- It does not show the method gives a lead. In most of these years the readings arrived too late.

## How to reproduce

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; python src/backtest_freeze.py; python src/score_backtest.py; python src/chart_backtest.py
```

The figures read from the releases are in data/company/backtest/huaneng_gansu_coal_2018_2023.csv.
Two independent re-readings, one from the text positions and one from images of the pages, agreed
with all 20.
