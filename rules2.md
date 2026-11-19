# rules2.md — a second rule, frozen for quarters that have not happened yet

Status: FROZEN on 19 November 2026 at the owner's instruction. It applies from 2026 Q4 onward.
Amended once, the same day, after an independent check found points that two people could read
differently (ASSUMPTIONS.md A89). The formula and the coefficient did not change. No reading for
November or December 2026 and no 2026 Q4 company figure existed at either commit. Nothing in this file
changes from here on.

This file does not replace rules.md and does not change the Phase 6 result. The first rule was tested
on 2026 Q2 and Q3 and was not confirmed (one loss, one win). This second rule was found afterwards,
with those two quarters already seen, so its figures for them are not a test. It can only be tested on
later quarters.

## What is estimated

The same figure as rules.md: Huaneng Power International's coal-fired electricity sold in Gansu 甘肃
for one quarter, in 100 million kWh (row "Coal-fired" under "Gansu Province" in the company's
electricity-sold release). One plant: Pingliang 华能平凉.

## The rule

    estimate = 0.008398 x load-GWh

- **Cleaning**: unchanged from Phase 4 (src/build_plant_index.py, version `outage_zero`): flue gas
  flow corrected to 6% oxygen, shut-down hours counted as zero, flagged hours left out.
- **Full-load level** of a stack in a quarter = the 98th percentile of its hourly flow over the hours
  it was running in that calendar quarter. "Running" = above 20% of the stack's fixed scale (listed in
  src/rule2_estimate.py). At least 200 running hours are needed; otherwise the previous quarter's
  level is used.
- **Load** of a stack in an hour = flow / full-load level, capped at 1.05.
- **load-GWh** = load x the unit's size (330 MW for stacks 1 to 4, 600 MW for stacks 5 and 6), added
  over the six stacks for hours when all six are usable. Day = mean of those hours x 24 (at least 20
  hours). Quarter = mean of the counted days x days in the quarter.
- **0.008398** = total sold / total load-GWh over the nine quarters 2024 Q1 to 2026 Q1. Not refitted.
  In plain terms: electricity sold is taken to be 84% of rated size x estimated load x hours.
- Only readings dated up to the quarter's last hour are used.
- The code is src/rule2_estimate.py. It fits nothing when it runs. It covers the formula, the side
  check and the 78-day minimum; points 3, 5 and 6 below are worked out beside it at test time.
- Before it is run, readings.csv is rebuilt from the collected pages, and the date given to the script
  is the quarter's last day.
- **The estimate that is judged** is the one made from the rows on the platform on the day before the
  company's release, committed before the release is opened. An estimate from rows that arrive later
  is reported beside it as extra information and is not the test.

## Fixed in advance for awkward quarters (the same as rules.md)

1. Days without a value take the mean of the quarter's counted days.
2. Fewer than 78 counted days: "not estimable".
3. A block of more than 4 missing days in a row: "impaired". The headline is still point 1; two
   alternatives are reported beside it, both applied to daily load-GWh, with other missing days still
   taking the mean of the counted days: the block filled with the mean of the last 7 counted days
   before it; and the block filled by a straight line from that mean to the mean of the first 7 counted
   days after it (this one uses readings dated after the quarter if the block is at its end, and is
   labelled so).
4. Side check, not an alternative to switch to: the same rule with each stack's full-load level taken
   from the 90 days up to and including each day, re-worked every day, instead of one level for the
   calendar quarter (same coefficient). A gap above 5% between the two is flagged.
5. The first rule (rules.md, 0.4095 x index-days) is reported beside it for every quarter.
6. Timing: one estimate from all the quarter's rows, and one from rows the platform had published by
   the day before the company's release. A lead is reported only if the whole quarter was on the
   platform by then.

## How it will be judged

- A quarter counts as a win only if the error is smaller than both simple forecasts: the same quarter
  a year earlier, and that figure x the previous quarter's year-on-year growth.
- For 2026 Q4 the simple forecasts are already known: 27.70, and 27.70 x 27.76 / 20.77 = 37.02.
- One quarter proves nothing. The rule is called useful only after four wins in four clean quarters,
  or six wins in seven. A method with no skill reaches either about 6% of the time.
- A clean quarter is one that is estimable and not impaired, with its estimate committed before the
  release was opened. Impaired quarters are reported but count neither for nor against.
- A miss of 10% or more in a clean quarter counts as a loss whatever the simple forecasts did.
- Nothing is adjusted after a figure is seen. Misses are reported as misses.

## What is known about it today (not a test)

| | Back-test, nine training quarters | 2026 Q2 | 2026 Q3 |
|---|---|---|---|
| This rule | 2.6% (worst 5.9%) | 18.16, error -3.6% | 27.43, error -1.2% |
| Side check, trailing 90 days | 2.5% (worst 6.5%) | 18.20, -3.4% | 27.65, -0.4% |
| First rule (rules.md) | 2.3% (worst 4.5%) | 16.95, -10.1% | 26.16, -5.8% |
| Same quarter last year | 7.7% | 17.46, -7.4% | 20.77, -25.2% |
| Last year x last quarter's growth | 7.2% | 18.48, -2.0% | 22.42, -19.2% |

The back-test leaves each quarter out of the fit (for the side check, with its own coefficient).
Weak points, recorded in ASSUMPTIONS.md A85 to A89:

- It was chosen because of 2026 Q2 and Q3. On the training quarters alone it is no better than the
  first rule.
- It still loses 2026 Q2 to the better simple forecast (-3.6% against -2.0%).
- 2026 Q3 was an impaired quarter; with the two alternative fills its error is about -3% and -5%
  (two reviewers got -3.0% and -5.3%, and -2.9% and -5.2%).
- It cannot tell a meter that reads lower from a unit that never reached full load in the quarter.
  In a quarter of heavy part-load running the estimate would be too high.
- A meter that changes level inside a quarter is only partly handled.
- Its errors on training are not centred: fitted on earlier quarters only, it was too low in seven
  quarters of seven (by 0.7 to 4.9%).

## What the 2026 Q4 test needs

- The readings for 1 November to 31 December 2026, collected by the owner from the Gansu platform
  (October is already collected: 31 counted days).
- Then: `python src/rule2_estimate.py 2026-12-31`, and the estimate is written down and committed
  before Huaneng's release (expected mid-January 2027) is opened.
