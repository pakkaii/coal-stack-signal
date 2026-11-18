# Coal stack signal

Tests whether hourly stack-monitoring data from Chinese coal plants can estimate the thermal
output of China Resources Power (836.HK) and Huaneng Power International (902.HK / 600011.SS)
before the companies publish it.

Status: Phase 0 (setup) done; Phase 1 (plant list) drafted, Huaneng part provisional. See ASSUMPTIONS.md for open choices.

## Folder layout

```
README.md  ASSUMPTIONS.md  rules.md (Phase 5)  report.md (Phase 7)
plants.csv            Phase 1: one row per consolidated coal plant
readings.csv          Phase 3: hourly stack readings
src/                  one script per step, run in order
data/reference/       releases.csv (filing catalogue), plants_excluded.csv
data/raw/hkex|sse|cninfo/      saved filing indexes and PDFs
data/raw/platforms/<province>/ saved monitoring-platform responses (Phase 3)
data/company/         company output figures, training months only
data/company/holdout/ held-out figures; stays empty until rules.md is committed
data/index/           daily and monthly plant and company index files
charts/               PNG charts
logs/                 collection logs and stop reasons
```

## Setup

Needs Python 3.10+, curl and pdftotext (poppler-utils). `pip install pdfplumber` for Chinese PDFs.

```
python3 src/fetch_filings.py            # filing indexes; reuses saved responses
python3 src/build_release_catalogue.py  # writes data/reference/releases.csv
python3 src/build_plants.py             # writes plants.csv and data/reference/plants_excluded.csv
                                        # needs data/raw/wri/global_power_plant_database_v1.3.csv
                                        # (github.com/wri/global-power-plant-database)
```

## Measured run times

| Step | Requests | Time |
|---|---|---|
| fetch_filings.py, first run | 5 | about 25 s including pauses |
| fetch_filings.py, second run | 0 | under 1 s |
| build_release_catalogue.py | 0 | under 1 s |
| build_plants.py | 0 | under 1 s |
