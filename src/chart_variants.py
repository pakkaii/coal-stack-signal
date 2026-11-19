#!/usr/bin/env python
"""Exploratory (after the hold-out was opened): chart each variant's error in the two hold-out quarters,
with its back-test error on the training quarters written beside it.

  python src/chart_variants.py     # reads data/index/exploratory_variants.csv, writes charts/exploratory_variants.png
"""
import csv
import os
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SURFACE, INK, INK2, GRID, BLUE, GRAY = "#fcfcfb", "#0b0b0b", "#52514e", "#e4e3df", "#2a78d6", "#8d8c86"
NAMES = [("frozen_rule", "Frozen rule (rules.md)"),
         ("load_per_stack", "Each stack scaled to its own full-load level"),
         ("two_unit_sizes", "Separate coefficients for 330 and 600 MW units"),
         ("running_hours", "Running hours only, flow size ignored"),
         ("rolling_coefficient", "Coefficient from the previous four quarters"),
         ("heating_split", "Separate coefficient for heating quarters"),
         ("dry_standard_basis", "Flow also corrected for temperature, moisture"),
         ("last_year_x_index", "Last year's figure × change in the index"),
         ("growth_carried", "Simple: last year × last quarter's growth"),
         ("same_last_year", "Simple: same quarter last year")]


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    d = {r["variant"]: r for r in csv.DictReader(open(os.path.join(ROOT, "data", "index", "exploratory_variants.csv"), encoding="utf-8-sig"))}
    plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "DejaVu Sans"]
    plt.rcParams["font.family"] = "sans-serif"
    fig, ax = plt.subplots(figsize=(11, 5.6), dpi=160)
    fig.patch.set_facecolor(SURFACE)
    ax.set_facecolor(SURFACE)
    for i, (k, label) in enumerate(NAMES):
        q2, q3 = float(d[k]["error_2026Q2_pct"]), float(d[k]["error_2026Q3_pct"])
        ax.plot([q2, q3], [i, i], color=GRID, linewidth=2, zorder=1)
        ax.plot(q2, i, marker="o", markersize=9, markerfacecolor=BLUE, markeredgecolor=SURFACE, markeredgewidth=1.5, zorder=3)
        ax.plot(q3, i, marker="s", markersize=8.5, markerfacecolor=INK2, markeredgecolor=SURFACE, markeredgewidth=1.5, zorder=3)
        ax.text(-27.6, i, label, ha="right", va="center", fontsize=9.5, color=INK, fontweight="bold" if i < 2 else "normal")
        ax.text(3.2, i, f"{float(d[k]['backtest_mean_abs_error_pct']):.1f}%  ({d[k]['training_quarters']} quarters)", ha="left",
                va="center", fontsize=9, color=INK2)
    ax.axvline(0, color=INK, linewidth=1.2, zorder=2)
    ax.text(-0.5, -0.75, "published figure", ha="right", va="bottom", fontsize=8.5, color=INK2)
    ax.text(3.2, -0.75, "Back-test error", ha="left", va="bottom", fontsize=8.5, color=INK2)
    ax.plot(-26.0, -0.62, marker="o", markersize=9, markerfacecolor=BLUE, markeredgecolor=SURFACE, clip_on=False)
    ax.text(-25.3, -0.62, "2026 Q2", va="center", fontsize=9, color=INK2)
    ax.plot(-21.5, -0.62, marker="s", markersize=8.5, markerfacecolor=INK2, markeredgecolor=SURFACE, clip_on=False)
    ax.text(-20.8, -0.62, "2026 Q3", va="center", fontsize=9, color=INK2)
    ax.set_xlim(-27, 10)
    ax.set_ylim(len(NAMES) - 0.4, -1.1)
    ax.set_yticks([])
    ax.set_xticks([-25, -20, -15, -10, -5, 0])
    ax.set_xticklabels(["−25%", "−20%", "−15%", "−10%", "−5%", "0"])
    ax.grid(True, axis="x", color=GRID, linewidth=0.8)
    ax.set_axisbelow(True)
    for sp in ax.spines.values():
        sp.set_visible(False)
    ax.tick_params(length=0, labelsize=8.5, labelcolor=INK2)
    ax.set_xlabel("Error against the published figure in the two hold-out quarters", fontsize=9, color=INK2, x=0.37)
    fig.suptitle("Exploratory, after the hold-out was seen: which change to the method would have helped", x=0.02, ha="left",
                 fontsize=12, color=INK, fontweight="bold")
    fig.text(0.02, 0.012, "Huaneng's coal-fired electricity sold in Gansu 甘肃. Every variant was fitted on the nine training quarters only. "
             "This is not a test:\nthe hold-out figures were known when the variants were tried. Sources: Gansu public monitoring platform; "
             "Huaneng releases (hkexnews.hk).", fontsize=8.5, color=INK2, va="bottom")
    fig.subplots_adjust(left=0.34, right=0.985, top=0.9, bottom=0.2)
    out = os.path.join(ROOT, "charts", "exploratory_variants.png")
    fig.savefig(out, facecolor=SURFACE)
    print("wrote", os.path.relpath(out, ROOT))


if __name__ == "__main__":
    main()
