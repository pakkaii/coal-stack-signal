# rules.md — the forecasting rule, fixed before the hold-out is opened

Status: APPROVED by the owner on 19 November 2026, as proposed the same day, with no change to the rule,
the frozen estimates or the judging criteria. Nothing in this file changes after this commit. No hold-out
figure had been loaded when it was approved.

## What is estimated

Huaneng Power International's coal-fired electricity sold in Gansu 甘肃 for one quarter, in 100 million
kWh, as printed in the company's electricity-sold release (row "Coal-fired" under "Gansu Province").
Huaneng's only coal plant in Gansu is Pingliang 华能平凉, so the Gansu index is the Pingliang plant index.

Not covered, because no other plant's readings could be collected: Huaneng in total, Huaneng in any
other province, and China Resources Power. There is one plant, so the brief's "with and without
heat-supplying plants" comparison cannot be made; Pingliang supplies heat and is kept in.

## The rule

    estimate = 0.4095 x index-days

- **index-days** = (mean of the daily plant index over the days of the quarter that count) x (number of
  days in the quarter).
- **daily plant index** = the `outage_zero` version from Phase 4, all six stacks: flue gas flow corrected
  to 6% oxygen, shut-down hours counted as zero, flagged hours left out, divided by the 98th percentile
  of daily volume for 1 November 2023 to 31 March 2026 (src/build_plant_index.py, unchanged).
- **0.4095** = total sold / total index-days over the nine training quarters 2024 Q1 to 2026 Q1. It is
  not refitted.
- Only readings dated up to the quarter's last hour are used.

## Fixed in advance for awkward quarters

1. **Missing days.** Days without an index take the mean of the quarter's counted days. This is what
   the training quarters did; their gaps were 1 to 4 days long.
2. **Minimum coverage.** A quarter with fewer than 78 counted days (the lowest in training) is reported
   as "not estimable".
3. **A block of more than 4 missing days in a row** makes the quarter "impaired". The headline estimate
   is still rule 1, and two fixed alternatives are reported beside it: the block filled with the mean
   of the last 7 counted days before it, and the block filled by a straight line between that and the
   first 7 counted days after it (the second uses readings dated after the quarter, and is labelled so).
4. **Check with three stacks.** The same rule with stacks 1, 2 and 5 only (coefficient 0.4366) is
   reported beside the main estimate, because the meters on stacks 3, 4 and 6 change level (A63). It is
   a check, not an alternative to switch to. A gap above 10% between the two is flagged.
5. **Timing.** Phase 6 reports two estimates per quarter: one from all the quarter's rows, and one
   from rows the platform had published by the day before the company's release, with the lead in days.

## The estimates for the hold-out quarters (frozen)

These come from stack readings only. No company figure for these quarters has been opened.

| Quarter | Counted days | Index-days | Estimate | Three-stack check | Same quarter last year | Last year x last quarter's growth |
|---|---|---|---|---|---|---|
| 2026 Q2 | 90 of 91 | 41.39 | **16.95** | 16.30 | 17.46 | 18.48 |
| 2026 Q3 | 79 of 92 | 63.88 | **26.16** (impaired) | 30.53 | 20.77 | 20.77 x (2026 Q2 published / 17.46) |

2026 Q3 is impaired: no stack has a row for 21 to 30 September. Its two alternatives are 25.66 (last 7
days' mean) and 25.04 (straight line). The three-stack check differs from the main estimate by 17%,
so the quarter is also flagged under point 4.

I must be plain about one thing: the rules for awkward quarters were written with the hold-out
quarters' index already visible (never their company figures). The Q3 estimate implies a rise of 26%
on a year earlier, larger than any change in the company's record for Gansu (-16.7% to +5.9%). Either
the index has caught a real jump, or a meter step or the September gap has inflated it.

## How the result will be judged

- The index is useful for a quarter only if its error is smaller than both simple forecasts.
- Expected error for one new quarter if the rule holds: about ±5%. This is a judgement from the
  training errors (-2.6% to +4.5%), not a confidence interval.
- 2026 Q2 can barely separate the methods: the three forecasts are within 9% of each other.
  2026 Q3 decides the test.
- A method with no skill would beat both simple forecasts in both quarters about one time in four.
  Two quarters can refute the rule (a miss of 10% or more) more convincingly than they can confirm it.
- Nothing is adjusted after the figures are seen: not the coefficient, the stack set, or the
  missing-day treatment. Misses are reported as misses.

## How the rule did on the training quarters

Each quarter was estimated with that quarter left out of the fit.

| | 9 quarters, 2024 Q1 to 2026 Q1 | 5 quarters, 2025 Q1 to 2026 Q1 |
|---|---|---|
| The rule, mean absolute error | 2.3% (worst 4.5%) | 2.8% |
| Same quarter last year | 7.7% (worst 20.1%) | 5.1% |
| Last year x last quarter's growth | 7.2% (worst 12.9%) | 6.3% |
| Quarters where the rule beat both | 7 of 9 | 3 of 5 |

What these numbers do not show:
- **Most of the fit is the season.** The correlation between index-days and sold is 0.993, but winter
  is high and spring is low in both. With each calendar quarter's own average removed it is 0.69, and
  the index got the direction of the year-on-year change right in 3 of 5 quarters.
- **The result holds for one version only.** With stacks 1, 2 and 5 the error is 5.3% (worst 22.4%),
  and with the brief's cleaning rule as written it is 5.7% on the 7 quarters that have a value. Neither
  reliably beats the simple forecasts.
- **Other forms tried:** a straight line with an intercept (2.7%) and last year's sold times the index
  ratio (3.3% on 5 quarters). The one-number ratio was at least as good, so it was kept.
- **One training quarter used later readings.** 2024 Q3's shut-down classification used October 2024
  rows; without them the back-test error is 2.27% instead of 2.29%.
- **The lead time is thin.** The platform uploads rows 1 to 4 weeks late. The full quarter was on the
  platform before the company's release in 6 of 9 training quarters, by 0.2 to 6.4 days, and after it
  in 3.

## Revenue (for Phase 6)

Revenue estimate = estimated volume x the average settlement tariff in the company's most recent
release before the quarter's own. Huaneng prints one company-wide tariff, not one for Gansu coal, so the
price error will be reported separately from the volume error and labelled as a company-wide price.

## Where the numbers come from

- Company figures, training quarters only: data/company/huaneng_gansu_coal_quarterly.csv
  (src/build_company_figures.py; ten releases, each read from the PDF and checked by a second reader).
- Index and back-test: data/index/company_index_quarterly.csv, company_index_monthly.csv (with
  month-on-month changes), phase5_backtest.csv (src/build_rule.py). Chart: charts/phase5_rule_backtest.png.
