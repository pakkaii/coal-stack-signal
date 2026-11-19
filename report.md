# Coal stack signal: final report

19 November 2026. Every choice and gap behind this report is numbered in [ASSUMPTIONS.md](ASSUMPTIONS.md) (A1 to A90).

## The answer

**Not confirmed.** The idea was to turn hourly chimney-monitoring data from Chinese coal plants into an
estimate of thermal output for China Resources Power 华润电力 (836.HK) and Huaneng Power International
华能国际 (902.HK / 600011.SS) before the companies publish it.

- It could be tested for **one plant of one company**: Huaneng's Pingliang 华能平凉 power station in
  Gansu 甘肃, against Huaneng's coal-fired electricity sold in Gansu.
- The rule fixed in advance ([rules.md](rules.md)) **lost one hold-out quarter and won the other**.
  The brief's standard was to beat two simple forecasts, and it did that only once in two.
- For China Resources Power, and for Huaneng as a whole, **nothing could be tested**. Usable
  monitoring data for their other plants could not be collected from Singapore (details below).
- The one win was large: the index estimated a 26% rise where the published rise was 33.6%, and
  neither simple forecast could see it. It is one quarter, with ten days of readings missing.
- A second rule, found afterwards and chosen with those two quarters in view, has smaller errors on
  them. It is frozen in [rules2.md](rules2.md) and untested.

## The hold-out test (Phase 6)

Huaneng's coal-fired electricity sold in Gansu, in 100 million kWh. The estimates were committed before
the published figures were opened. Percentages are errors against the published figure.

| | 2026 Q2 | 2026 Q3 |
|---|---|---|
| Published by Huaneng | 18.85 | 27.76 |
| Index rule | 16.95 (-10.1%) | 26.16 (-5.8%) |
| Simple forecast 1: same quarter last year | 17.46 (-7.4%) | 20.77 (-25.2%) |
| Simple forecast 2: last year x last quarter's growth | 18.48 (-2.0%) | 22.42 (-19.2%) |
| Did the index beat both? | No | Yes |
| Days from quarter-end to the company's release | 15 | 14 |
| Days the full quarter was on the platform before the release | 2.1 | never complete |

![Hold-out test](charts/phase6_holdout_test.png)

- **Sample size: two quarters, one plant.** That is too few to call the index useful or useless.
- **2026 Q2** was a clear miss. The index fell 6.7% on a year earlier while the company's figure rose
  8.0%. rules.md had said in advance that a miss of 10% or more counts against the rule; this one was 10.1%.
- **2026 Q3** was a clear win, but the estimate is flattered. The platform has no readings for
  21 to 30 September, and the way those days were filled pushed the estimate up. The two other fills
  fixed in advance give -7.6% and -9.8%, which still win by a wide margin.
- **The check with three stacks disagreed in both quarters:** -13.5% in Q2 and +10.0% in Q3, where it
  differed from the main estimate by 17% and was flagged before the figure was opened.
- **The rule read low in both quarters.** Its expected error of about ±5%, taken from the back-test,
  was too optimistic.

**Revenue.** Huaneng publishes no revenue for coal plants in Gansu, so the reference is published
volume times the company-wide average tariff. Estimated revenue was RMB 781 million against 873 million
in Q2 (-10.5%: volume -10.1%, price -0.5%) and RMB 1,211 million against 1,298 million in Q3 (-6.7%:
volume -5.8%, price -1.0%). Nearly all the error is volume. The price side is not a real test, because
the tariff covers all fuels and provinces.

## How the rule was built (Phases 4 and 5)

- **Index.** Each hour's flue gas flow is corrected to 6% oxygen, hours when a unit is shut down count
  as zero, and faulty hours are left out. The six stacks are added up into a daily plant index.
- **Rule.** Estimate = 0.4095 x index-days, where index-days is the quarter's average daily index times
  the days in the quarter. The 0.4095 comes from nine training quarters (2024 Q1 to 2026 Q1).
- **Back-test.** With each quarter left out of the fit in turn, the error was 2.3% (worst 4.5%), against
  7.7% and 7.2% for the simple forecasts.
- **The back-test looked better than it was.** The correlation of 0.993 was mostly the season: winter is
  high and spring is low in both series. With the season removed it was 0.69, and the index got the
  direction of the year-on-year change right in only 3 of 5 quarters.

![Back-test](charts/phase5_rule_backtest.png)

## Why it missed, and the second rule (exploratory)

After the test I tried seven other ways to use the same readings. This is not a test, because the two
hold-out quarters had been seen.

![Variants](charts/exploratory_variants.png)

- **Most likely cause: the flow meters change level.** When a meter starts reading lower, the unit looks
  less busy than it is. Scaling each stack to its own full-load reading for the quarter cuts the
  hold-out errors from -10.1% and -5.8% to -3.6% and -1.2% (about -3% and -5% for Q3 with the other
  two fills). The data cannot prove this cause: it cannot tell a meter that was re-set from a unit that
  was run differently.
- **Partly: the mix of units.** In 2026 Q2 the two 600 MW units carried 60% of the gas, against 36 to
  46% in training. This explains about 3 of the 10 points.
- **Not supported:** heat supply, the measurement basis, and a slow drift.
- **Why the second rule is only a candidate.** It was chosen because of the two quarters it is being
  judged on; on the training quarters alone it is no better than the first rule (2.6% against 2.3%).
  It still loses 2026 Q2 to the better simple forecast, and so did every one of 312 combinations of its
  settings that a reviewer tried. It cannot tell a meter reading low from a unit that never reached
  full load, and it only partly handles a meter that changes level inside a quarter. Fitted on earlier
  quarters only, it read low in seven quarters of seven. The Q2 improvement comes mostly from stacks 5
  and 6, not from the stacks first suspected (3, 4 and 6).
- **Next clean test:** 2026 Q4, which Huaneng should publish in mid-January 2027. It needs the November
  and December readings. It will be called useful only after four wins in four clean quarters, or six
  in seven; a method with no skill does that about 6% of the time.

## Capacity covered

| | Coal capacity in the plant list | Covered by the index | Share |
|---|---|---|---|
| Huaneng Power International | 88,491 MW (62 plant rows) | 2,520 MW (Pingliang) | 2.8% |
| China Resources Power | 42,450 MW (32 plants) | 0 MW | 0% |
| Huaneng's coal capacity in Gansu | 2,520 MW | 2,520 MW | 100% |

The brief asked for five plants and 30% of capacity per company. That could not be met (A28). The test
works only because Huaneng reports coal-fired electricity sold province by province, and Pingliang is
all of its coal capacity in Gansu.

## Data quality (Pingliang, November 2023 to October 2026)

![Plant index](charts/phase4_plant_index_pingliang.png)

| Count | Stack-hours | Share of possible |
|---|---|---|
| Possible (6 stacks x 24 hours x 1,096 days) | 157,824 | 100% |
| Published by the platform | 129,413 | 82% |
| Valid and used | 124,232 | 79% |
| Counted as shut down (zero) | 28,692 | 18% |
| Left out as faulty or unexplained | 4,900 | 3% |

- **The cleaning rule in the brief did not work as written (A61).** The platform publishes no rows when
  a unit is off, so treating every gap as missing left only 362 usable days of 1,096 and 31 sparse
  months of 36. Counting shut-down hours as zero gives 1,021 usable days and 3 sparse months. You chose
  this version (A70).
- **Flags** (an hour can carry more than one): flow copied from an earlier day 2,510; flow copied from
  another stack 861; zero or negative flow 1,127; flow stuck at one value 1,050; oxygen unusable 680;
  flow missing 315; flow above what the unit could produce 22.
- **Over-limit hours:** 1,456, of which 1,452 fall in start-up or shut-down hours.
- **Meter level changes (A63):** the full-load reading of stacks 3, 4 and 6 steps by 11% to 31% on
  particular dates (stack 6 rose by about 45% from mid-2024). Nothing was corrected in the first rule.
- **Late uploads:** the plant uploads in batches. A row appears a median of 11 days after its hour;
  one in ten takes more than 24 days.
- **One quarter is impaired:** no stack has a row for 21 to 30 September 2026.

## What could not be obtained

- **Most provincial platforms.** Of 23 provinces with target plants, 14 did not load from Singapore, 5
  loaded only partly and stopped at a CAPTCHA (2) or at the national platform's signed-request wall (3),
  and 4 loaded
  ([chart](charts/phase2_platform_check.png), data/reference/platform_check.csv). I did not try to get
  around any wall.
- **Of the four that loaded,** only Gansu gave usable hourly history. Hunan 湖南 has hourly history for one
  Huaneng plant and three China Resources Power plants, but it encrypts every response and publishes no
  flow figure; it was not collected (A26). Hubei 湖北 shows the previous day only. Shanghai 上海 keeps one to three
  months.
- **The national platform and IPE's Blue Map** 蔚蓝地图 both stopped at a wall. A paid archive (Qingyue
  Data 青悦数据) was not bought or signed in to; whether it holds flow data for these plants is unknown.
- **Gansu itself** asks for a CAPTCHA after about 50 to 70 pages. I stopped each time. There were six
  sittings; you ran the collector yourself for the last four (A57, A58).
- **Any test or index for China Resources Power,** and so the brief's chart of its index. It has no
  plant in Gansu. Its hold-out releases stay unopened,
  except October 2026, which was seen once during setup (A5).
- **A rule for Huaneng in total or in any other province,** and the brief's comparison with and without
  heat-supplying plants, which needs more than one plant (A73).
- **Unknowns about the readings:** the flow unit and basis are not stated (A38). The monitoring plans
  confirm that points 5 and 6 are the two 600 MW units and that flow is measured by Pitot tube, but not
  which of points 1 to 4 serves which 330 MW unit, the meter model, or any date a meter was replaced or
  re-set (A64, A71).
- **Revenue or tariff for Gansu coal** by quarter. Only a company-wide tariff is published.

## Weak points in how the work was done

- The Phase 6 test script was not committed before the hold-out was opened, and I edited it twice after
  figures had been read: once to fix a crash, once to correct how the Q3 lead time was reported. Every
  value that decides the result was already in the committed rules.md (A84).
- The two alternative Q3 fills (25.66 and 25.04) are typed in from rules.md; no script produces them,
  and a reviewer's recomputation puts the second error at -9.7% to -9.8%.
- Release times were taken from the Phase 1 list and not re-checked. Whether the platform's upload time
  is the first upload or a later revision is unknown, which bears on every lead-time figure.
- rules2.md was amended once on the day it was frozen, after an independent check and before any
  November or December reading existed (A89).
- The rules for awkward quarters were written with the hold-out quarters' index visible, though never
  their company figures.
- An old background run sent 21 unplanned requests during collection, two of them to the Gansu site
  (A54, A55).
- Nothing has been pushed to GitHub since commit 47bded0.

## What would most people miss here that an expert would not?

1. **The measuring instrument is probably the weak link, not the model.** A stack flow meter is
   installed to check pollution limits, not to measure output, and its level can change. On this
   evidence a fixed scale then turns a change in the meter into a fake change in output. An expert would
   check each meter against its own recent readings before fitting anything (the untested idea behind
   rules2.md), and would not have trusted a 0.993 correlation that the calendar alone nearly reproduces.

2. **Missing data here is a signal, and it arrives late.** The platform publishes nothing while a
   unit is off, so gaps mostly mean "shut down", and treating them as unknown throws away most of the
   information. The same gaps arrive in batches about eleven days late, while the company publishes its
   volume two weeks after quarter-end. The index's lead over the release it predicts was about two
   days in the one hold-out quarter where it existed.

3. **What can be tested is set by access and by how the company reports, not by the method.** One
   plant is 2.8% of Huaneng's coal capacity. The test was possible only because Huaneng prints a
   province line that one plant fully explains. Volume in one small province also says little about
   profit, which turns on tariffs and coal cost that this data cannot see. An expert would start from
   the reporting lines the data can fully cover, and would treat a single large hit (2026 Q3) as a
   reason to keep testing, not as proof.
