#!/usr/bin/env python
"""Phase 3 test: chart one week of hourly flue gas flow per stack from readings.csv.

  python src/chart_test_week.py 2026-10-25 2026-10-31
"""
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
SURFACE, INK, INK2, GRID, BLUE, ORANGE = "#fcfcfb", "#0b0b0b", "#52514e", "#e4e3df", "#2a78d6", "#eb6834"
REMARK_EN = {"机组停运": "unit shut down", "机组启动": "unit starting up"}


def main():
    d0, d1 = sys.argv[1], sys.argv[2]
    rows = [r for r in csv.DictReader(open(readings_file.path(), encoding="utf-8-sig"))
            if d0 <= r["timestamp_china"][:10] <= d1]
    stacks = sorted({r["stack_id"] for r in rows})
    t0 = datetime.datetime.fromisoformat(d0)
    hours = [t0 + datetime.timedelta(hours=h) for h in
             range(int((datetime.datetime.fromisoformat(d1) - t0).days + 1) * 24)]
    plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "DejaVu Sans"]
    plt.rcParams["font.family"] = "sans-serif"
    fig, axes = plt.subplots(len(stacks), 1, figsize=(11, 1.25 * len(stacks) + 1.5), dpi=160, sharex=True, sharey=True)
    fig.patch.set_facecolor(SURFACE)
    for ax, s in zip(axes, stacks):
        got = {r["timestamp_china"]: r for r in rows if r["stack_id"] == s}
        ys, marks = [], []
        for h in hours:
            r = got.get(h.strftime("%Y-%m-%d %H:%M"))
            ys.append(float(r["flue_gas_flow"]) / 1e6 if r and r["flue_gas_flow"] != "" else float("nan"))
            if r and r["remark"]:
                marks.append((h, float(r["flue_gas_flow"]) / 1e6))
        ax.set_facecolor(SURFACE)
        ax.plot(hours, ys, color=BLUE, linewidth=1.6, solid_capstyle="round")
        if marks:
            ax.scatter([m[0] for m in marks], [m[1] for m in marks], s=22, color=ORANGE, zorder=3,
                       edgecolors=SURFACE, linewidths=0.8)
        n = sum(1 for y in ys if y == y)
        ax.text(0.0, 1.04, f"Stack {s.split(':')[1]}", transform=ax.transAxes, fontsize=10, color=INK, fontweight="bold")
        ax.text(0.075, 1.04, f"{n} of {len(hours)} hours published"
                + ("" if n == len(hours) else f"  ·  {len(hours) - n} hours with no row at all"),
                transform=ax.transAxes, fontsize=9, color=INK2)
        ax.yaxis.grid(True, color=GRID, linewidth=0.8)
        ax.set_axisbelow(True)
        for sp in ax.spines.values():
            sp.set_visible(False)
        ax.tick_params(length=0, labelsize=8.5, labelcolor=INK2)
        ax.set_ylim(0, 2.0)
        ax.set_yticks([0, 1, 2])
    axes[-1].xaxis.set_major_locator(mdates.DayLocator())
    axes[-1].xaxis.set_major_formatter(mdates.DateFormatter("%d %b"))
    axes[-1].set_xlim(hours[0], hours[-1])
    fig.suptitle("Huaneng Pingliang 华能平凉: hourly flue gas flow by stack, 25-31 October 2026 (million m³ per hour, as published)",
                 x=0.05, ha="left", fontsize=11.5, color=INK, fontweight="bold")
    fig.text(0.05, 0.012, "Orange dots: hours the plant marked 机组停运 (unit shut down) or 机组启动 (unit starting up). "
             "Gaps: the platform has no row for those hours.", fontsize=9, color=INK2)
    fig.subplots_adjust(left=0.05, right=0.985, top=0.9, bottom=0.085, hspace=0.55)
    out = os.path.join(ROOT, "charts", "phase3_test_week_pingliang.png")
    fig.savefig(out, facecolor=SURFACE)
    print("wrote", os.path.relpath(out, ROOT))


if __name__ == "__main__":
    main()
