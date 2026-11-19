#!/usr/bin/env python
"""Phase 4: chart the monthly plant index, both versions, from data/index/plant_index_monthly.csv.

Top panel: the monthly index (mean of the daily index over the days that count).
Bottom panel: the share of days in each month that count; under 80% a month is marked sparse (hollow marker).
Nothing is filled in: a month with no counted day has no point.

  python src/chart_plant_index.py            # writes charts/phase4_plant_index_pingliang.png
"""
import csv
import datetime
import os
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SURFACE, INK, INK2, GRID, BLUE, GRAY = "#fcfcfb", "#0b0b0b", "#52514e", "#e4e3df", "#2a78d6", "#8d8c86"
SERIES = [("outage_zero", "Shut-downs counted as zero", BLUE), ("as_written", "Brief as written (valid hours only)", GRAY)]


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    rows = list(csv.DictReader(open(os.path.join(ROOT, "data", "index", "plant_index_monthly.csv"), encoding="utf-8-sig")))
    months = [datetime.date(int(r["month"][:4]), int(r["month"][5:]), 15) for r in rows]

    plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "DejaVu Sans"]
    plt.rcParams["font.family"] = "sans-serif"
    fig, (a1, a2) = plt.subplots(2, 1, figsize=(11, 6.2), dpi=160, sharex=True,
                                 gridspec_kw={"height_ratios": [2.1, 1], "hspace": 0.34})
    fig.patch.set_facecolor(SURFACE)
    for key, label, color in SERIES:
        y = [float(r["index_" + key]) if r["index_" + key] else float("nan") for r in rows]
        sparse = [r["sparse_" + key] == "sparse" for r in rows]
        a1.plot(months, y, color=color, linewidth=2 if key == "outage_zero" else 1.4, solid_capstyle="round", zorder=3)
        for m, v, s in zip(months, y, sparse):
            if v == v:
                a1.plot([m], [v], marker="o", markersize=5.5, markerfacecolor=SURFACE if s else color,
                        markeredgecolor=color, markeredgewidth=1.4, linestyle="none", zorder=4)
        share = [100 * float(r["valid_day_share_" + key]) for r in rows]
        off = -6 if key == "outage_zero" else 6
        a2.bar([m + datetime.timedelta(days=off) for m in months], share, width=11, color=color, linewidth=0, zorder=3)
    a2.axhline(80, color=INK2, linewidth=0.9, linestyle=(0, (4, 3)), zorder=2)
    a2.text(months[-1] + datetime.timedelta(days=22), 80, "80%", va="center", fontsize=8.5, color=INK2)
    for ax, title in ((a1, "Monthly plant index (1.0 = the plant's 98th-percentile day, November 2023 to March 2026)"),
                      (a2, "Days that count, % of the month (under 80% the month is sparse)")):
        ax.set_facecolor(SURFACE)
        ax.yaxis.grid(True, color=GRID, linewidth=0.8)
        ax.set_axisbelow(True)
        for sp in ax.spines.values():
            sp.set_visible(False)
        ax.tick_params(length=0, labelsize=8.5, labelcolor=INK2)
        ax.text(0, 1.06, title, transform=ax.transAxes, fontsize=9.5, color=INK2)
    a1.set_ylim(0, 1.0)
    a2.set_ylim(0, 100)
    a2.set_yticks([0, 50, 100])
    a2.xaxis.set_major_locator(mdates.MonthLocator(bymonth=(2, 5, 8, 11)))
    a2.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
    a2.set_xlim(months[0] - datetime.timedelta(days=20), months[-1] + datetime.timedelta(days=20))
    handles = [plt.Line2D([], [], color=c, linewidth=2, marker="o", markersize=5, label=l) for _, l, c in SERIES]
    handles.append(plt.Line2D([], [], color=INK2, linestyle="none", marker="o", markersize=5, markerfacecolor=SURFACE,
                              markeredgewidth=1.3, label="Sparse month (hollow)"))
    fig.legend(handles=handles, loc="upper right", bbox_to_anchor=(0.985, 0.955), ncol=3, frameon=False, fontsize=8.5,
               labelcolor=INK2, handlelength=1.8, columnspacing=1.6)
    fig.suptitle("Huaneng Pingliang 华能平凉: plant index from flue gas volume", x=0.06, y=0.975, ha="left",
                 fontsize=12, color=INK, fontweight="bold")
    fig.text(0.06, 0.04, "Source: Gansu public monitoring platform, hourly flow corrected to 6% oxygen. Flagged hours are left out; "
             "nothing is filled in.", fontsize=8.5, color=INK2)
    fig.text(0.06, 0.012, "The gray version has no point in months where the six stacks never all reported on the same day.",
             fontsize=8.5, color=INK2)
    fig.subplots_adjust(left=0.06, right=0.965, top=0.85, bottom=0.125)
    out = os.path.join(ROOT, "charts", "phase4_plant_index_pingliang.png")
    fig.savefig(out, facecolor=SURFACE)
    print("wrote", os.path.relpath(out, ROOT))


if __name__ == "__main__":
    main()
