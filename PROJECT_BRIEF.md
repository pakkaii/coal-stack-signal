Build a research pipeline that turns hourly stack-monitoring data from Chinese coal power plants into a monthly activity index for two listed power companies, and test whether that index estimates each company's thermal generation before the company publishes it. Work in the phases below and stop after each one for my go-ahead.

## Context

China requires key polluting firms to publish hourly readings from their Continuous Emissions Monitoring Systems (CEMS). The volume of flue gas leaving a stack tracks the fuel burned, so it should track how hard a plant is running. I want one real case that shows whether this is useful for forecasting a company's output and revenue, or not. A clear "it doesn't work, and here is why" is a good result.

The two companies are China Resources Power (836.HK) and Huaneng Power International (902.HK / 600011.SS). Both publish their own output soon after each period ends: China Resources Power monthly, as one total for all its subsidiary thermal plants, and Huaneng quarterly, as electricity sold by province. Those releases are the answer key, and they are also what the index has to beat on timing.

I will run this myself from Singapore. I am new to this field and I don't read Chinese, so explain your choices in plain language and keep every Chinese name beside an English one.

I have a Claude Max plan. All Claude work runs on that plan through Claude Code. Check that no ANTHROPIC_API_KEY is set in the environment and stop to tell me if one is, because Claude Code would then bill that key instead of my plan. The pipeline itself uses free sources only; ask me before anything that costs money.

## Data sources

- Stack readings, in this order: the provincial environmental agencies' self-monitoring disclosure platforms; the IPE Blue Map database; published research datasets built from the same data. These sites are mostly in Chinese and have no bulk download, so working out how to collect from them is part of the job.
- Plant lists: each company's latest annual report, checked against Global Energy Monitor's Global Coal Plant Tracker.
- Company figures: output releases and results announcements on hkexnews.hk, and the Shanghai exchange filings for Huaneng.

## Phases

0. **Setup.** For each company, list every output release and results announcement of the last 36 months with its publication date and link. Confirm what each release contains, how often each company reports revenue, and whether it discloses revenue and average tariff for thermal power separately. Note any change in how a figure is defined; China Resources Power changed its net generation basis in October 2025. Show the folder layout you plan to use.

1. **Plant list.** Write plants.csv with company, operating subsidiary, plant name in Chinese and English, province, city, coordinates, coal capacity in MW, number of units, any unit that started or retired in the last 36 months, whether the plant also supplies heat, and a source link for the ownership. Include only coal plants that are consolidated subsidiaries, because that is the basis the companies report on. List separately the plants you left out and why.

2. **Source check.** For each province that holds these plants, test its platform and report in one table: whether it loads from my connection, whether it needs registration, which fields it publishes (flue gas flow, oxygen, SO2, NOx, PM, emission limits), the time resolution, how far back the history goes, and how the data is requested. Then propose the sample: the largest plants in provinces with usable data, at least five per company, aiming for 30% or more of each company's coal capacity. If a platform is blocked or needs a mainland phone number, move to the next source in the order above; make no attempt to get around the block. If the usable history is shorter than 24 months, tell me how far back it goes and how many test months that leaves, and wait.

3. **Collection.** Test on two plants for one week of data and show me the result before collecting the rest. Collect hourly readings for as far back as the platform allows, up to 36 months. Send one request at a time with a 2 to 5 second pause. If a site shows a CAPTCHA, a sign-in wall or a block page, save progress, stop and tell me. Save every raw response so nothing has to be fetched twice. Write readings.csv with plant, stack ID, timestamp in China time, SO2, NOx, PM, flue gas flow, oxygen, emission limits, and the source. Keep the hourly rows, because I plan to add outage counts, peak-to-overnight ratios and violation rates later.

4. **Cleaning and plant index.** Flag missing hours, zero or negative flow, readings that stay identical for six or more hours in a row, and values beyond what the plant's capacity could produce. Keep flagged rows out of the calculations and count them in the report; fill nothing in.
   - Use standardised dry flue gas flow, corrected to the reference oxygen level in China's emission standard for coal-fired boilers (confirm the figure and cite it). This matters because a boiler at low load runs with more spare air, so raw flow overstates the coal burned. If oxygen is not published, use the uncorrected flow and say so. If flow is not published, fall back to operating hours, meaning hours with non-zero readings.
   - Sum the stacks of each plant. A day counts when it has at least 20 valid hours; its volume is the mean valid hourly flow times 24.
   - The plant index for a day is that volume divided by the plant's 98th percentile of daily volume, so one faulty spike cannot set the scale.
   - Compare each plant only with its own history. Flow meters differ too much between plants for levels to be compared across them.
   - Mark any plant-month with fewer than 80% valid days as sparse.

5. **Company index and forecasting rule.** For each company, combine the plant indices weighted by capacity and work in month-on-month changes. Show the index with and without the heat-supplying plants, because in winter they burn coal for heating as well as power; keep them in the main index, since they are the company's plants and heat is sold. Hold out the most recent six months and leave their company figures unloaded. Using earlier months only, propose a rule that turns the index into an estimate of the company's thermal generation for a month (China Resources Power) or a quarter (Huaneng, in total and for each sampled province), using only readings dated up to the last day of that period. Write the rule in rules.md and wait for my approval.

6. **Test.** Commit rules.md, then load the held-out figures. For each held-out period report the estimate, the published figure, the error, and the number of days between the period's end and the company's release. Show the same for two simple forecasts that use no stack data: last period's year-on-year growth carried forward, and the same period one year earlier. The index is useful only if it beats both. Then estimate revenue for each reporting period as estimated volume times the company's most recently disclosed average tariff, and report the volume error and the price error separately. State the sample size and say plainly what this many periods can and cannot show.

7. **Report.** Write report.md with the results, one chart of each company's index over time, one chart of estimates against published figures, the share of each company's coal capacity covered, the data-quality counts, and a section listing everything that could not be obtained.

## Output format

A git repository with plants.csv, readings.csv, the daily and monthly index files, rules.md, the charts as PNG files, report.md, and a README with setup steps and measured run times. At each stop, give me the key numbers, one chart or a 10-row sample, and what you need from me, in under 300 words.

## What done looks like

- Every plant in plants.csv has a company, a subsidiary, a capacity and an ownership source link.
- Running the collection twice in a row adds no rows the second time.
- rules.md was committed before the held-out figures were loaded, and the results table shows every held-out period, misses included, beside the two simple forecasts.
- report.md states the share of each company's coal capacity the sample covers and lists what could not be obtained.

## If information is missing

When a source can't be reached, a field is absent or a choice is mine to make, say what is missing and what you would assume, record it in ASSUMPTIONS.md, and wait at the next stop.

## What a beginner would miss

End report.md with a section answering "What would most people miss here that an expert would not?", limited to three points, each with why it matters.