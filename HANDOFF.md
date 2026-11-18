# Handoff: where the project stands (18 Nov 2026)

Read this with PROJECT_BRIEF.md (the full task), ASSUMPTIONS.md (every open choice) and README.md.

## Done

- **Phase 0 (setup).** data/reference/releases.csv lists 109 output releases and results documents
  with publication times and links. No ANTHROPIC_API_KEY was set in the cloud workspace; the check
  has to be repeated on the machine that runs the rest.
- **Phase 1 (plant list).** plants.csv: 32 China Resources Power plants (42,450 MW) and 62 Huaneng
  plant rows (88,491 MW, 96% of reported coal capacity). data/reference/plants_excluded.csv lists
  what was left out and why.

Phases 0 and 1 ran in Anthropic's cloud. Phase 2 onward runs on the owner's machine in Singapore,
because the platform tests only mean something from that connection and collection takes many hours.

## Next: Phase 2 (source check), then stop

Follow PROJECT_BRIEF.md from Phase 2. Stop after each phase for the owner's go-ahead.

## Decisions carried forward (owner has not objected; confirm at the Phase 2 stop)

1. Hold-out: China Resources Power May to October 2026; Huaneng Q2 and Q3 2026. October 2026 for
   China Resources Power was seen during setup and stays in the test, marked as seen.
2. Jiaxiang 嘉祥 and Qufu 曲阜 (Huaneng) are left out: control not confirmed.
3. Sites that appear as two rows in plants.csv (same tracker_page) count as one plant for sampling.
4. cninfo.com.cn is used as a mirror for Shanghai exchange filings.

## Rules that must not be broken

- Do not open anything in sources/company_filings/holdout/, and do not load any company figure for
  the hold-out periods, until rules.md is committed (Phase 6).
- If a site shows a CAPTCHA, a sign-in wall, a block page or asks for a mainland phone number:
  save progress, stop, tell the owner. Make no attempt to get around it.
- One request at a time, 2 to 5 second pause, every raw response saved.
- Free sources only; ask before anything that costs money.
- The owner is new to the field and does not read Chinese: plain language, and an English name
  beside every Chinese one.

## Not in git

sources/gem/Global-Energy-Ownership-Tracker-November-2026-V1.xlsx (64 MB). Only needed to re-run
src/extract_gem.py; its output is already in data/reference/gem/.
