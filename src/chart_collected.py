#!/usr/bin/env python
"""Phase 3: chart everything collected so far for one plant, by day, from readings.csv.

Top panel: flue gas volume published per day (sum over stacks and hours, as published, unit unconfirmed).
Bottom panel: how many stack-hours the plant published per day (six stacks x 24 hours = 144 possible).
Nothing is filled in: a day with no rows shows as zero published hours and no volume.
Only months whose every page has been saved are drawn. Flow values above FLOW_CAP are left out of the top panel
and listed on the console; readings.csv keeps them as published.

  python src/chart_collected.py            # writes charts/phase3_collected_pingliang.png
"""
import collections
import csv
import datetime
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import readings_file  # noqa: E402

import matplotlib
matplotlib.use("Agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLOW_CAP = 1e7   # m3 per hour for one stack; the largest ordinary reading is about 3.2 million
SURFACE, INK, INK2, GRID, BLUE, GRAY = "#fcfcfb", "#0b0b0b", "#52514e", "#e4e3df", "#2a78d6", "#b9b8b2"


def num(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return None


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    vol = collections.Counter()
    hrs = collections.Counter()
    stacks = set()
    dropped = []
    for r in csv.DictReader(open(readings_file.path(), encoding="utf-8-sig")):
        d = r["timestamp_china"][:10]
        hrs[d] += 1
        stacks.add(r["stack_id"])
        f = num(r["flue_gas_flow"])
        if f is not None and f > FLOW_CAP:   # an impossible value as published; kept in readings.csv, not drawn
            dropped.append((r["timestamp_china"], r["stack_id"], f))
        elif f is not None:
            vol[d] += f
    # the longest run of months without a gap, ending at the newest day (single stray pages are left out)
    # only months whose every page is saved (per the manifest), so an uncollected stretch is not drawn as a gap
    import json, math
    pages = collections.defaultdict(dict)
    for line in open(os.path.join(ROOT, "data", "raw", "platforms", "gansu", "hourly", "manifest.jsonl"), encoding="utf-8"):
        if line.strip():
            p = json.loads(line)
            pages[f"{p['year']}-{p['month']:02d}"][p["page"]] = p["total"]
    complete = {m for m, pg in pages.items() if len(pg) >= math.ceil(max(pg.values()) / 1000)}
    months = sorted({d[:7] for d in hrs} & complete)
    hrs = collections.Counter({d: n for d, n in hrs.items() if d[:7] in complete})
    keep = [months[-1]]
    for m in reversed(months[:-1]):
        y, mo = int(keep[0][:4]), int(keep[0][5:])
        prev = f"{y - 1}-12" if mo == 1 else f"{y}-{mo - 1:02d}"
        if m != prev:
            break
        keep.insert(0, m)
    first = min(d for d in hrs if d[:7] == keep[0])
    last = max(hrs)
    d0, d1 = datetime.date.fromisoformat(first), datetime.date.fromisoformat(last)
    days = [d0 + datetime.timedelta(days=i) for i in range((d1 - d0).days + 1)]
    possible = len(stacks) * 24

    plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "DejaVu Sans"]
    plt.rcParams["font.family"] = "sans-serif"
    fig, (a1, a2) = plt.subplots(2, 1, figsize=(11, 5.6), dpi=160, sharex=True,
                                 gridspec_kw={"height_ratios": [2.2, 1], "hspace": 0.32})
    fig.patch.set_facecolor(SURFACE)
    v = [vol.get(d.isoformat(), 0) / 1e6 if d.isoformat() in hrs else float("nan") for d in days]
    h = [hrs.get(d.isoformat(), 0) for d in days]
    a1.plot(days, v, color=BLUE, linewidth=1.3, solid_capstyle="round")
    a2.fill_between(days, h, step="mid", color=GRAY, linewidth=0)
    for ax, title in ((a1, "Flue gas volume published per day (million m³, as published; unit unconfirmed)"),
                      (a2, f"Stack-hours published per day (of {possible} possible)")):
        ax.set_facecolor(SURFACE)
        ax.yaxis.grid(True, color=GRID, linewidth=0.8)
        ax.set_axisbelow(True)
        for sp in ax.spines.values():
            sp.set_visible(False)
        ax.tick_params(length=0, labelsize=8.5, labelcolor=INK2)
        ax.set_ylim(bottom=0)
        ax.text(0, 1.05, title, transform=ax.transAxes, fontsize=9.5, color=INK2)
    a2.set_ylim(0, possible)
    a2.set_yticks([0, possible // 2, possible])
    span = (d1 - d0).days
    a2.xaxis.set_major_locator(mdates.MonthLocator(interval=1 if span < 400 else 3))
    a2.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
    a2.set_xlim(days[0], days[-1])
    fig.suptitle(f"Huaneng Pingliang 华能平凉: what was collected, {d0:%d %b %Y} to {d1:%d %b %Y}",
                 x=0.06, ha="left", fontsize=12, color=INK, fontweight="bold")
    fig.text(0.06, 0.042, "Source: Gansu public monitoring platform, hourly rows as published. Days with no rows show "
             "zero published hours; nothing is filled in. Complete months only.", fontsize=8.5, color=INK2)
    if dropped:
        fig.text(0.06, 0.012, f"{len(dropped)} impossible hourly flow reading(s) above {FLOW_CAP / 1e6:.0f} million m³ left out "
                 "of the top panel: " + "; ".join(f"{t}, stack {s.split(':')[-1]}" for t, s, _ in dropped[:3]) + ".",
                 fontsize=8.5, color=INK2)
    fig.subplots_adjust(left=0.06, right=0.985, top=0.87, bottom=0.135)
    out = os.path.join(ROOT, "charts", "phase3_collected_pingliang.png")
    fig.savefig(out, facecolor=SURFACE)
    print("wrote", os.path.relpath(out, ROOT), f"({first} .. {last}, {len(days)} days, {len(stacks)} stacks)")
    for d in dropped:
        print("  left out of the volume panel:", d)


if __name__ == "__main__":
    main()
