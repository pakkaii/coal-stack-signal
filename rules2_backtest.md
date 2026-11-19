# rules2_backtest.md — testing the second rule on older quarters (2019 to 2023)

Written and committed on 19 November 2026, before any reading for January 2019 to October 2023 has been
collected and before the company figures for most of those quarters have been read.

## Why

The second rule ([rules2.md](rules2.md)) was built on readings from November 2023 to October 2026 and is
frozen. The Gansu 甘肃 platform also holds the Pingliang 华能平凉 plant's hourly readings back to January 2019.
The rule has never seen them. Running it on those years is a test on unseen data, only backwards in time.
It does not replace the forward test on 2026 Q4.

## What is tested

- **Quarters:** 2019 Q1 to 2023 Q4, twenty quarters, as far as each can be estimated.
- **Target:** Huaneng Power International's coal-fired electricity sold in Gansu, in 100 million kWh, from
  the row "Coal-fired" under "Gansu Province" in the company's quarterly release. The 2019 and 2020
  releases print both power generation and electricity sold; electricity sold is used.
- **Rule:** exactly rules2.md. Estimate = 0.008398 x load-GWh, computed by
  `python src/rule2_estimate.py 2026-10-31 2019-01-01`. Nothing is fitted or changed: not the
  coefficient, the settings, the fixed stack scales, the cleaning, or the unit sizes.
- **Awkward quarters:** as rules2.md. Fewer than 78 counted days is "not estimable". A block of more
  than 4 missing days in a row is "impaired"; it is reported but counts neither for nor against.

## Order of work

1. The owner collects the readings for January 2019 to October 2023.
2. readings.csv is rebuilt and the estimates for all twenty quarters are written to a file and committed.
3. Only then are the company figures read from the releases in
   `sources/company_filings/huaneng_backtest_unread/` (downloaded on 19 November 2026; so far only checked,
   with every digit masked, to confirm each prints a Gansu coal-fired row).

**What has already been seen.** The company figures for 2022 Q4 to 2023 Q4 are in
data/company/huaneng_gansu_coal_quarterly.csv (four of them worked back from year-on-year changes) and
were used as "last year" figures in Phase 5. They were never used to fit the second rule. The figures for
2019 Q1 to 2022 Q3 have not been read.

## How it is judged (fixed now)

For each clean quarter the rule's error is compared with two simple forecasts: the same quarter a year
earlier, and that figure times the previous quarter's year-on-year growth. The earlier years' figures
they need come from the year-on-year changes printed in the releases.

- **Main measure:** the share of clean quarters in which the rule beats both simple forecasts. With 20
  clean quarters, a method with no skill reaches 15 wins about 2% of the time. The rule is called
  **supported** by this test at 15 of 20 or the same share of fewer quarters (three in four), and
  **not supported** below half.
- **Beside it:** mean absolute error of the rule and of each simple forecast; the mean error with its
  sign (bias); the number of quarters missed by 10% or more; and, because a bias can hide real skill,
  whether the rule's year-on-year change has the same direction as the published one, and the
  correlation between the two.
- Everything is reported for the calendar-quarter rule (the headline) and the trailing 90-day side
  check.

## What I expect, written before seeing anything

- **A bias towards over-estimating the early years is likely.** In 2024 to 2026 the electricity sold per
  load-GWh drifted upwards (0.0080 to 0.0087). If that drift was already under way, the fixed 0.008398
  is too high for 2019 to 2021. A steady bias would be reported as a calibration failure, not hidden.
- **The plant may have been different.** Meters, clean-up equipment and the way rows were published may
  have changed since 2019. The fixed stack scales are only used to decide whether a stack is running,
  but a meter that read under a fifth of its present level would wrongly count as shut down.
- **Missing months.** If the platform lacks rows for long stretches, quarters drop out. The count of
  clean quarters is reported whatever it is.

A clear failure here is a result too: it would say the method does not travel across years for this
plant, which matters more than the two quarters it was chosen on.
