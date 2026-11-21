# Next steps, by date

Written 21 November 2026. Every command starts by moving into the project folder, so it works from any
PowerShell window.

## Nothing to do until January 2027

The next test needs the readings for November and December 2026. The platform posts them in batches, a
median of 11 days late, so there is no point collecting before early January.

**Do not collect November or December early.** The collector never re-fetches a page it has already
saved. A month collected before it is fully posted stays incomplete. Collect both months once, in one
sitting, as late as possible before Huaneng's release.

## Around 12 to 13 January 2027: the forward test of the second rule

Huaneng's full-year release usually comes out 14 to 16 January (2024: 15 Jan, 2025: 14 Jan). It is
announced on hkexnews.hk under 902. **Do not read it, or news about it, until step 5 is committed.**

**1. Collect November and December 2026** (one sitting, about 25 pages; clear the stop marker first
with RUNBOOK.md step 1b if the last sitting ended on a verification code)

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; python src/collect_gansu.py --from 2026-11-01 --to 2026-12-31 --max-requests 100
```

If it prints "total changed between pages", stop and tell Claude: the month was still being posted.

**2. Back up the raw pages**

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; robocopy data\raw\platforms\gansu\hourly data\backup\gansu_hourly /E
```

**3. Rebuild the readings table**

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; python src/build_readings.py
```

**4. Compute the 2026 Q4 estimate and save it**

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; python src/rule2_estimate.py 2026-12-31 | Out-File -Encoding utf8 data\index\rules2_2026Q4_estimate.txt
```

Look at the last line, for 2026 Q4. It needs at least 78 counted days of 92. If it says "not estimable",
that is the result for this quarter: commit it anyway.

**5. Commit before the release is opened** (two commands)

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; git add readings.csv.gz data\index\rules2_2026Q4_estimate.txt data\raw\platforms\gansu\hourly\manifest.jsonl logs
```

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; git commit -m "2026 Q4: second-rule estimate frozen before Huaneng's release"
```

## After Huaneng's release (mid-January 2027)

**6. Ask Claude to score 2026 Q4.** There is no script for this yet. It reads the Gansu coal-fired row
from the release and compares the estimate with the two forecasts fixed in rules2.md: 27.70 (same
quarter last year) and 37.02 (last year × last quarter's growth). A win means beating both and missing
by under 10%. One quarter proves nothing on its own; rules2.md calls the rule useful only after 4 wins
in 4 clean quarters, or 6 in 7.

**7. Push to GitHub** (optional)

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; git push origin main
```

## Then every quarter, the same steps

| Quarter | Collect and commit around | Huaneng release, roughly |
|---|---|---|
| 2026 Q4 | 12–13 January 2027 | 14–16 January 2027 |
| 2027 Q1 | 12–13 April 2027 | 14–16 April 2027 |
| 2027 Q2 | 12–13 July 2027 | mid-July 2027 |
| 2027 Q3 | 12–13 October 2027 | mid-October 2027 |

For each one, change the dates in steps 1 and 4 to the quarter's months and last day.

## Rules that still apply

- Do not open `sources/company_filings/holdout/836_2026-10_monthly_output_SEEN.pdf` or
  `data/raw/hkex/holdout_unread/` (China Resources Power hold-out files).
- If the Gansu site shows a verification code, the collector stops by itself. Clear the marker
  (RUNBOOK.md step 1b) only at the next sitting, and never try to get round it.

## Optional, no deadline

- Delete the local backup branch from the compression change, once you are happy:
  `git branch -D backup/before-compress`
- Decide whether to send the drafted enquiry to Qingyue Data 青悦数据 about whether their archive keeps
  gas flow (data/raw/platforms/qingyue/enquiry_draft.md; A48). Nothing is spent by asking.
