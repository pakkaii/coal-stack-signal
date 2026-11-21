# Runbook: collecting 2019 to 2023 and running the backward test

Every command for the whole process, in order. Run them in PowerShell. Each step can be repeated safely:
nothing is fetched twice and nothing is overwritten with less.

## 0. Open the project folder

Every command below already starts by moving into the project folder, so it works from any window.
This one only moves there:

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"
```


## 1. Collect (repeat until finished)

**1a. Run a sitting.**

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; python src/collect_gansu.py --from 2019-01-01 --to 2023-10-31 --max-requests 100
```

It saves each page as it arrives and stops by itself when the site asks for a verification code.

**1b. Before each later sitting, move the stop marker aside if there is one,** then run 1a again.
It is safe to run when there is no marker: it then just says so.

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; if (Test-Path logs\stops\zwfw.sthj.gansu.gov.cn.txt) { Move-Item logs\stops\zwfw.sthj.gansu.gov.cn.txt ("logs\stops_lifted\zwfw.sthj.gansu.gov.cn." + (Get-Date -Format "yyyyMMddTHHmmss") + ".txt"); "Stop marker moved." } else { "No stop marker: run step 1a." }
```

**1c. Check progress** (sends nothing to the site). It shows 405 before the first sitting and should end
near 1,000 to 1,050.

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; (Get-Content data\raw\platforms\gansu\hourly\manifest.jsonl | Measure-Object -Line).Lines
```

**Finished** when a sitting ends without a verification-code message and says there is nothing left to fetch.

## 2. Back up the raw pages (they are not in git)

Do this after any sitting. It copies the pages into `data\backup\gansu_hourly` inside the project folder
(left out of git, like the pages themselves). Only new or changed pages are copied, so it is quick after
the first time.

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; robocopy data\raw\platforms\gansu\hourly data\backup\gansu_hourly /E
```

## 3. Rebuild the readings table

Reads every saved page, old and new, and writes `readings.csv` again from scratch. Sends nothing.

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; python src/build_readings.py
```

## 4. Compute the estimates and save them to a file

Runs the frozen second rule over 2019 to 2026. Takes a few minutes. Sends nothing.

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; python src/rule2_estimate.py 2026-10-31 2019-01-01 | Out-File -Encoding utf8 data\index\rules2_backtest_estimates.txt
```

Look at the result:

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; Get-Content data\index\rules2_backtest_estimates.txt
```

## 5. Commit the estimates BEFORE any company figure is opened

This order is the point of the test (rules2_backtest.md). Do not open anything in
`sources\company_filings\huaneng_backtest_unread\` before this commit.

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; git add readings.csv data\index\rules2_backtest_estimates.txt data\raw\platforms\gansu\hourly\manifest.jsonl logs
```

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; git commit -m "Backward test: readings for 2019-2023 collected and estimates frozen"
```

## 6. Read the company figures and score the test

Done on 21 November 2026; the result is in rules2_backtest_result.md. To run it again (the first
script refuses nothing, the second refuses to run unless the frozen estimates are committed):

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; python src/backtest_freeze.py; python src/score_backtest.py; python src/chart_backtest.py
```

## 7. Push to GitHub (optional, any time after a commit)

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; git push origin main
```

## If the PC crashes or a window is closed

- **Nothing collected is lost.** Pages are written to disk one at a time. Open PowerShell, do step 0,
  and carry on with 1a (after 1b if the last sitting ended on a verification code).
- **"request queue busy" message:** a lock file was left behind. It clears itself after 90 seconds;
  wait two minutes and run the command again.
- **"host is marked stopped" message:** the stop marker is in place. Run 1b, then 1a.
- **Not sure where things stand:** run 1c for the page count, and this to see what git has not saved:

```powershell
cd "C:\Users\kaiji\Desktop\Fun Projects\Gas and Coal Indicator\coal-stack-signal"; git status --short
```

- **Steps 3 and 4 can always be run again.** They rebuild from the saved pages and give the same result.

## What not to do

- Do not change the dates, the pause, or the page size in the collect command.
- Do not solve the verification code inside the script or point the script at a different address.
  If the site's behaviour changes, stop and say so.
- Do not open the releases in `huaneng_backtest_unread` before step 5 is committed.
