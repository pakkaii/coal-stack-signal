#!/usr/bin/env python
"""Phase 4: clean the hourly stack readings and build the daily and monthly plant index.

Reads readings.csv (one row per stack and hour, exactly as published) and writes, under data/index/:

  stack_hours_flags.csv          every stack-hour of the window, published or not, with its flags and state
  plant_index_daily.csv          one row per plant and day
  plant_index_monthly.csv        one row per plant and month, with the sparse marker
  phase4_quality_counts.csv      flag counts per stack and month
  phase4_sensitivity_monthly.csv the monthly index under other reasonable choices, for comparison
  phase4_no_flow_runs.csv        every run of hours with no row or no flow, and how it was classed

Nothing is filled in. A flagged hour is left out; it is never replaced by an estimate.

THE VALUE USED FOR AN HOUR
  flow at reference oxygen = published flow x (21 - measured oxygen %) / (21 - 6)
  6% is the reference oxygen content for coal-fired boilers in GB 13223-2011 (Emission standard of air
  pollutants for thermal power plants), Table 4. The platform's own corrected concentrations use the same 6%.
  Whether the published flow is already "standard dry" is not stated by the platform (ASSUMPTIONS A38); the
  sensitivity file shows the index with the published temperature and moisture applied as well.

FLAGS (a stack-hour can carry several)
  missing                 no row was published for the hour
  flow_missing            a row exists but the flow cell is empty or not a number
  flow_zero_or_negative   published flow <= 0
  flow_stuck              the same flow value for 6 or more hours in a row
  flow_over_capacity      published or corrected flow above what the unit could produce (see CAP below)
  oxygen_unusable         oxygen empty, not a number, <= 0 or >= 21 (air is 20.9% oxygen)
  oxygen_stuck            the same oxygen value for 6 or more hours in a row
  copied_from_earlier_day flow and oxygen both identical to the same stack's row 1 to 8 days earlier at the same
                          clock hour (the platform holds whole days that are copies of an earlier day)
  copied_across_stacks    flow identical to another stack's flow in the same or the neighbouring hour (one stack
                          showing another's readings; both stacks are flagged because the original cannot be told)
A copied row is treated like an hour with no row when the no-flow runs below are built, so a copied day that
sits inside a shut-down joins it.
The brief's fallback "if oxygen is not published, use the uncorrected flow" is read as applying to a platform
that publishes no oxygen at all. Here oxygen is published, so an hour with an empty oxygen cell is left out.
A stack-hour with no flag is VALID.

TWO VERSIONS OF THE INDEX
  as_written    the brief's rule taken literally: only valid hours count; everything else is left out.
  outage_zero   as above, but an hour counts as zero volume when the evidence says the unit was shut down.
                The hours of each stack with no row, or with a row whose flow is zero or empty, are grouped
                into runs. A run is classed by how many of these three signs it has:
                  before    in the six published hours with flow just before the run, the unit looks like it
                            is shutting down (flow below 20% of the stack's usual peak, oxygen 17% or more,
                            or a shut-down / start-up remark);
                  after     the same in the six published hours just after the run;
                  inside    a row inside the run shows oxygen of 19% or more (the stack holds air, nothing is
                            burning) or carries a shut-down remark.
                Two or three signs: outage_two_signs. One: outage_one_sign. None: unexplained.
                Hours in a run with at least one sign count as zero, except hours when no stack at all has a
                row (a plant-wide gap: the platform lost the data, the plant did not stop).
                A row with normal flow whose only fault is oxygen between 21 and 22 (the analyser is reading
                air) also counts as zero.

A plant-hour is valid when every stack is valid (or, in outage_zero, counted as zero). A day counts when it
has at least 20 valid plant-hours; its volume is the mean valid plant-hourly flow x 24. The daily index is that
volume divided by the 98th percentile of daily volume over the training window (days up to TRAIN_END), so the
scale uses no hold-out data. A month with fewer than 80% valid days is marked sparse.

  python src/build_plant_index.py
"""
import collections
import csv
import datetime
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import readings_file  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "index")
H = datetime.timedelta(hours=1)

PLANT = "huaneng_pingliang"
WINDOW_START = datetime.datetime(2023, 11, 1, 0)      # the 36 months collected in Phase 3
WINDOW_END = datetime.datetime(2026, 10, 31, 23)
TRAIN_END = datetime.date(2026, 3, 31)                # Huaneng's hold-out is Q2 and Q3 2026; the scale uses days up to here

REF_O2 = 6.0                                          # GB 13223-2011 Table 4, coal-fired boilers
STUCK_HOURS = 6
MIN_VALID_HOURS = 20
SPARSE_BELOW = 0.80
SCALE_PERCENTILE = 98

# Which generating unit each monitoring point serves is not stated by the platform (ASSUMPTIONS A38).
# Points 5 and 6 carry the tighter NOx limit and the larger flows, which fits the two 600 MW units.
STACK_UNIT_MW = {"1": 330, "2": 330, "3": 330, "4": 330, "5": 600, "6": 600}

# CAP: the most flue gas a unit could produce at full load, with a wide margin.
#   heat input      = MW x HEAT_RATE (MJ per kWh)                   9.5 is about 324 g of standard coal per kWh
#   dry gas at 0% oxygen = 245 m3 per GJ at 0 C  (US EPA Method 19, Table 19-2, bituminous coal:
#                          2.63e-7 dscm per J at 20 C, x 273/293)
#   at 6% oxygen    = x 20.9 / (20.9 - 6)
#   CAP_MARGIN 2.0  because the published flow may be at stack conditions (hot, wet, thin air at 1,350 m),
#                   which alone is about 1.6 times the standard dry figure, and meters differ.
HEAT_RATE_MJ_PER_KWH = 9.5
DRY_GAS_M3_PER_GJ_0O2 = 245.0
CAP_MARGIN = 2.0

OFF_O2 = 19.0            # oxygen at or above this inside a no-flow run: nothing is burning
EVIDENCE_HOURS = 6       # how many published hours beside a run are searched for shut-down / start-up signs
EVIDENCE_LOW = 0.20      # corrected flow below this share of the stack's own 98th percentile counts as a sign
EVIDENCE_O2 = 17.0       # oxygen at or above this counts as a sign
SHUTDOWN_WORDS = ("停运", "停机", "未开机", "备用")       # shut down / stopped / not started / standby
STARTUP_WORDS = ("启动", "开机", "启机", "启停")          # starting up; 启停 = stop and start within the day

FLAG_NAMES = ["missing", "flow_missing", "flow_zero_or_negative", "flow_stuck", "flow_over_capacity",
              "oxygen_unusable", "oxygen_stuck", "copied_from_earlier_day", "copied_across_stacks"]
COPY_DAYS_BACK = 8
STATES = ["valid", "off_published", "off_gap", "flagged"]
RUN_CLASSES = ["outage_two_signs", "outage_one_sign", "unexplained", "plant_wide_gap"]


def cap_for(stack_no):
    gj_per_hour = STACK_UNIT_MW[stack_no] * HEAT_RATE_MJ_PER_KWH      # MW x MJ/kWh = GJ/h
    return gj_per_hour * DRY_GAS_M3_PER_GJ_0O2 * 20.9 / (20.9 - REF_O2) * CAP_MARGIN


def num(x):
    try:
        v = float(x)
    except (TypeError, ValueError):
        return None
    return v if v == v and abs(v) != float("inf") else None


def percentile(values, p):
    """Linear interpolation between the two nearest ranks (the usual spreadsheet / numpy definition)."""
    v = sorted(values)
    if not v:
        return None
    k = (len(v) - 1) * p / 100.0
    lo = int(k)
    hi = min(lo + 1, len(v) - 1)
    return v[lo] + (v[hi] - v[lo]) * (k - lo)


def has(remark, words):
    return any(w in remark for w in words)


def stuck_hours(series, field):
    """Timestamps that sit in a run of STUCK_HOURS or more consecutive hours with an identical published value."""
    out = set()
    ts = sorted(series)
    i = 0
    while i < len(ts):
        j = i
        while j + 1 < len(ts) and ts[j + 1] - ts[j] == H and series[ts[j + 1]][field] == series[ts[i]][field]:
            j += 1
        if j - i + 1 >= STUCK_HOURS and series[ts[i]][field] != "":
            out.update(ts[i:j + 1])
        i = j + 1
    return out


def load():
    by = collections.defaultdict(dict)
    meta = {}
    with open(readings_file.path(), encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            if not r["stack_id"].startswith(PLANT + ":"):
                continue
            t = datetime.datetime.strptime(r["timestamp_china"], "%Y-%m-%d %H:%M")
            if WINDOW_START <= t <= WINDOW_END:
                by[r["stack_id"]][t] = r
                meta = {"company": r["company"], "plant": r["plant"], "plant_cn": r["plant_cn"]}
    return by, meta


def classify(by, hours):
    """Flags, the corrected flow and a first state for every stack-hour. Returns {stack: {t: cell}}."""
    cells = {}
    flows_at = collections.defaultdict(collections.Counter)      # hour -> how many stacks publish each flow text
    for series in by.values():
        for t, r in series.items():
            f = num(r["flue_gas_flow"])
            if f is not None and f > 0:
                flows_at[t][r["flue_gas_flow"]] += 1
    for stack in sorted(by):
        series = by[stack]
        cap = cap_for(stack.split(":")[1])
        f_stuck = stuck_hours(series, "flue_gas_flow")
        o_stuck = stuck_hours(series, "oxygen_pct")
        cs = cells[stack] = {}
        for t in hours:
            r = series.get(t)
            c = cs[t] = {"row": r, "flags": [], "flow": None, "o2": None, "corrected": None,
                         "temp": None, "moist": None, "remark": "", "state": "flagged", "run": ""}
            if r is None:
                c["flags"].append("missing")
                continue
            flow, o2 = num(r["flue_gas_flow"]), num(r["oxygen_pct"])
            c.update(flow=flow, o2=o2, remark=r["remark"], temp=num(r["temperature_c"]), moist=num(r["moisture_pct"]))
            o2_ok = o2 is not None and 0 < o2 < 21
            if flow is None:
                c["flags"].append("flow_missing")
            elif flow <= 0:
                c["flags"].append("flow_zero_or_negative")
            if t in f_stuck:
                c["flags"].append("flow_stuck")
            if not o2_ok:
                c["flags"].append("oxygen_unusable")
            if t in o_stuck:
                c["flags"].append("oxygen_stuck")
            if flow is not None and flow > 0:
                key = (r["flue_gas_flow"], r["oxygen_pct"])
                for k in range(1, COPY_DAYS_BACK + 1):
                    e = series.get(t - k * 24 * H)
                    if e is not None and (e["flue_gas_flow"], e["oxygen_pct"]) == key:
                        c["flags"].append("copied_from_earlier_day")
                        break
                # same flow text on another stack: this hour (count above 1) or a neighbouring hour
                if (flows_at[t][r["flue_gas_flow"]] > 1
                        or any(o is not series and o.get(u) is not None and o[u]["flue_gas_flow"] == r["flue_gas_flow"]
                               for o in by.values() for u in (t - H, t + H))):
                    c["flags"].append("copied_across_stacks")
            if flow is not None and flow > 0:
                corrected = flow * (21 - o2) / (21 - REF_O2) if o2_ok else None
                if flow > cap or (corrected is not None and corrected > cap):
                    c["flags"].append("flow_over_capacity")
                elif corrected is not None:
                    c["corrected"] = corrected
            if not c["flags"]:
                c["state"] = "valid"
            elif c["flags"] == ["oxygen_unusable"] and o2 is not None and 21 <= o2 <= 22 and flow is not None and flow > 0:
                c["state"] = "off_published"      # fans running, analyser reading air
            # everything else stays "flagged" unless classify_runs() finds it inside a shut-down
    return cells


def stack_scales(cells):
    """Each stack's own 98th percentile of valid corrected hourly flow in the training window."""
    out = {}
    for stack, cs in cells.items():
        v = [c["corrected"] for t, c in cs.items() if c["state"] == "valid" and t.date() <= TRAIN_END]
        out[stack] = percentile(v, SCALE_PERCENTILE)
    return out


def copied(c):
    return "copied_from_earlier_day" in c["flags"] or "copied_across_stacks" in c["flags"]


def no_flow(c):
    return c["row"] is None or c["flow"] is None or c["flow"] <= 0 or copied(c)


def off_like(c, scale):
    """Does this published hour (with flow) look like a unit that is shutting down or starting up?"""
    if c["o2"] is not None and EVIDENCE_O2 <= c["o2"] <= 22:
        return True
    if has(c["remark"], SHUTDOWN_WORDS) or has(c["remark"], STARTUP_WORDS):
        return True
    return c["state"] == "valid" and c["corrected"] < EVIDENCE_LOW * scale


def classify_runs(cells, hours, scales):
    """Class every run of hours with no row or no flow, and mark the plant-wide gap hours. Returns the runs."""
    plant_wide = {t for t in hours if all(cells[s][t]["row"] is None for s in cells)}
    runs = []
    for stack, cs in cells.items():
        i = 0
        while i < len(hours):
            if not no_flow(cs[hours[i]]):
                i += 1
                continue
            j = i
            while j < len(hours) and no_flow(cs[hours[j]]):
                j += 1
            # the published hours with flow that touch the run, up to EVIDENCE_HOURS on each side
            before = [cs[hours[k]] for k in range(max(0, i - EVIDENCE_HOURS), i)]
            while any(no_flow(c) for c in before):
                before.pop(0)
            after = []
            for k in range(j, min(len(hours), j + EVIDENCE_HOURS)):
                if no_flow(cs[hours[k]]):
                    break
                after.append(cs[hours[k]])
            inside = [cs[hours[k]] for k in range(i, j) if cs[hours[k]]["row"] is not None and not copied(cs[hours[k]])]
            n_rows = sum(1 for k in range(i, j) if cs[hours[k]]["row"] is not None)
            sign_b = any(off_like(c, scales[stack]) for c in before)
            sign_a = any(off_like(c, scales[stack]) for c in after)
            sign_in = any((c["o2"] is not None and OFF_O2 <= c["o2"] <= 22) or has(c["remark"], SHUTDOWN_WORDS)
                          for c in inside)
            signs = sign_b + sign_a + sign_in
            cls = "outage_two_signs" if signs >= 2 else "outage_one_sign" if signs == 1 else "unexplained"
            n_wide = 0
            for k in range(i, j):
                c = cs[hours[k]]
                if hours[k] in plant_wide:
                    c["run"], c["state"] = "plant_wide_gap", "flagged"
                    n_wide += 1
                else:
                    c["run"] = cls
                    if cls != "unexplained":
                        c["state"] = "off_gap" if c["row"] is None else "off_published"
            runs.append({"stack_id": stack, "first_hour": hours[i].strftime("%Y-%m-%d %H:%M"),
                         "last_hour": hours[j - 1].strftime("%Y-%m-%d %H:%M"), "hours": j - i,
                         "hours_no_row": j - i - n_rows, "hours_row_without_usable_flow": n_rows,
                         "class": cls, "sign_before": int(sign_b), "sign_after": int(sign_a), "sign_inside": int(sign_in),
                         "hours_in_plant_wide_gap": n_wide, "touches_window_edge": int(i == 0 or j == len(hours))})
            i = j
    return runs


def contrib(c, version, basis="o2"):
    """What a stack-hour adds to the plant-hour under a version: a number, or None when it cannot be used."""
    st = c["state"]
    if st == "valid":
        if basis == "o2":
            return c["corrected"]
        if basis == "published":
            return c["flow"]
        if basis == "standard_dry":       # also apply published temperature and moisture (pressure is not published)
            if c["temp"] is None or c["moist"] is None or not (0 < c["temp"] < 200) or not (0 <= c["moist"] < 40):
                return None
            return c["corrected"] * 273.15 / (273.15 + c["temp"]) * (1 - c["moist"] / 100.0)
        raise ValueError(basis)
    if version == "as_written":
        return None
    if version == "copies_kept" and copied(c) and c["flags"] and all(f.startswith("copied") for f in c["flags"]):
        return c["flow"] * (21 - c["o2"]) / (21 - REF_O2)
    if st in ("off_published", "off_gap"):
        if version == "two_signs_only" and c["run"] == "outage_one_sign":
            return None
        return 0.0
    if version == "unexplained_runs_zero" and c["run"] == "unexplained":
        return 0.0
    return None


def daily_volumes(cells, hours, version, basis="o2"):
    """{date: (valid plant-hours, volume or None)}."""
    acc = collections.defaultdict(list)
    stacks = sorted(cells)
    for t in hours:
        vals = [contrib(cells[s][t], version, basis) for s in stacks]
        if all(v is not None for v in vals):
            acc[t.date()].append(sum(vals))
    out = {}
    d = WINDOW_START.date()
    while d <= WINDOW_END.date():
        v = acc.get(d, [])
        out[d] = (len(v), sum(v) / len(v) * 24 if len(v) >= MIN_VALID_HOURS else None)
        d += datetime.timedelta(days=1)
    return out


def to_index(daily):
    train = [vol for d, (n, vol) in daily.items() if vol is not None and d <= TRAIN_END]
    scale = percentile(train, SCALE_PERCENTILE)
    return scale, {d: (n, vol, (vol / scale if vol is not None else None)) for d, (n, vol) in daily.items()}


def monthly(index):
    out = collections.OrderedDict()
    for d in sorted(index):
        m = out.setdefault(d.strftime("%Y-%m"), {"days": 0, "valid": 0, "sum": 0.0})
        m["days"] += 1
        if index[d][2] is not None:
            m["valid"] += 1
            m["sum"] += index[d][2]
    for m in out.values():
        m["share"] = m["valid"] / m["days"]
        m["sparse"] = m["share"] < SPARSE_BELOW
        m["index"] = m["sum"] / m["valid"] if m["valid"] else None
    return out


def fmt(x, nd=4):
    return "" if x is None else f"{x:.{nd}f}"


def write(name, header, rows):
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name)
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    return os.path.relpath(path, ROOT)


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    by, meta = load()
    hours = [WINDOW_START + i * H for i in range(int((WINDOW_END - WINDOW_START) / H) + 1)]
    cells = classify(by, hours)
    scales = stack_scales(cells)
    runs = classify_runs(cells, hours, scales)
    stacks = sorted(cells)

    # ---- stack-hour file
    rows = []
    for s in stacks:
        for t in hours:
            c = cells[s][t]
            rows.append([s, t.strftime("%Y-%m-%d %H:%M"), int(c["row"] is not None),
                         "" if c["row"] is None else c["row"]["flue_gas_flow"],
                         "" if c["row"] is None else c["row"]["oxygen_pct"],
                         fmt(c["corrected"], 1), " ".join(c["flags"]), c["state"], c["run"],
                         "valid" if c["state"] == "valid" else "left_out",
                         {"valid": "valid", "off_published": "zero", "off_gap": "zero"}.get(c["state"], "left_out")])
    print("wrote", write("stack_hours_flags.csv",
                         ["stack_id", "timestamp_china", "published", "flow_published", "oxygen_pct",
                          "flow_at_6pct_oxygen", "flags", "state", "no_flow_run_class", "use_as_written", "use_outage_zero"],
                         rows), f"({len(rows)} stack-hours)")
    print("wrote", write("phase4_no_flow_runs.csv", list(runs[0].keys()), [list(g.values()) for g in runs]),
          f"({len(runs)} runs)")

    # ---- daily and monthly index, both versions
    idx, mon, scale = {}, {}, {}
    for v in ("outage_zero", "as_written"):
        scale[v], idx[v] = to_index(daily_volumes(cells, hours, v))
        mon[v] = monthly(idx[v])
    day_counts = collections.defaultdict(collections.Counter)
    for s in stacks:
        for t in hours:
            c = cells[s][t]
            k = day_counts[t.date()]
            k["published"] += c["row"] is not None
            k[c["state"]] += 1
    rows = []
    for d in sorted(idx["outage_zero"]):
        k = day_counts[d]
        a, b = idx["outage_zero"][d], idx["as_written"][d]
        rows.append([meta["company"], meta["plant"], meta["plant_cn"], d.isoformat(), len(stacks) * 24, k["published"],
                     k["valid"], k["off_published"] + k["off_gap"], k["flagged"],
                     a[0], fmt(a[1], 0), fmt(a[2]), b[0], fmt(b[1], 0), fmt(b[2])])
    print("wrote", write("plant_index_daily.csv",
                         ["company", "plant", "plant_cn", "date", "stack_hours_possible", "stack_hours_published",
                          "stack_hours_valid", "stack_hours_counted_as_zero", "stack_hours_left_out",
                          "valid_hours_outage_zero", "volume_outage_zero", "index_outage_zero",
                          "valid_hours_as_written", "volume_as_written", "index_as_written"], rows), f"({len(rows)} days)")

    mon_counts = collections.defaultdict(collections.Counter)
    for d, k in day_counts.items():
        mon_counts[d.strftime("%Y-%m")].update(k)
    rows = []
    for m in mon["outage_zero"]:
        a, b, k = mon["outage_zero"][m], mon["as_written"][m], mon_counts[m]
        rows.append([meta["company"], meta["plant"], meta["plant_cn"], m, a["days"],
                     a["valid"], fmt(a["share"], 3), "sparse" if a["sparse"] else "", fmt(a["index"]),
                     b["valid"], fmt(b["share"], 3), "sparse" if b["sparse"] else "", fmt(b["index"]),
                     a["days"] * len(stacks) * 24, k["published"], k["valid"], k["off_published"], k["off_gap"], k["flagged"]])
    print("wrote", write("plant_index_monthly.csv",
                         ["company", "plant", "plant_cn", "month", "days",
                          "valid_days_outage_zero", "valid_day_share_outage_zero", "sparse_outage_zero", "index_outage_zero",
                          "valid_days_as_written", "valid_day_share_as_written", "sparse_as_written", "index_as_written",
                          "stack_hours_possible", "stack_hours_published", "stack_hours_valid",
                          "stack_hours_off_published", "stack_hours_off_gap", "stack_hours_left_out"], rows),
          f"({len(rows)} months)")

    # ---- quality counts per stack and month
    qc = collections.defaultdict(collections.Counter)
    for s in stacks:
        for t in hours:
            c = cells[s][t]
            for key in ((s, t.strftime("%Y-%m")), (s, "all"), ("all stacks", "all")):
                k = qc[key]
                k["possible"] += 1
                k["published"] += c["row"] is not None
                k["state_" + c["state"]] += 1
                for fl in c["flags"]:
                    k[fl] += 1
                if c["run"]:
                    k["run_" + c["run"]] += 1
                if "flow_stuck" in c["flags"] and c["flow"]:
                    k["flow_stuck_not_zero"] += 1
                if c["row"] is not None and c["row"]["exceeded"]:
                    k["over_limit_flag"] += 1
                    if (c["state"] != "valid" or (c["o2"] is not None and c["o2"] >= 12)
                            or has(c["remark"], SHUTDOWN_WORDS) or has(c["remark"], STARTUP_WORDS)):
                        k["over_limit_flag_startup_or_shutdown"] += 1
    extra = ["flow_stuck_not_zero", "over_limit_flag", "over_limit_flag_startup_or_shutdown"]
    rows = [[s, m, k["possible"], k["published"]] + [k["state_" + x] for x in STATES] + [k[x] for x in FLAG_NAMES]
            + [k["run_" + x] for x in RUN_CLASSES] + [k[x] for x in extra] for (s, m), k in sorted(qc.items())]
    print("wrote", write("phase4_quality_counts.csv",
                         ["stack_id", "month", "stack_hours_possible", "stack_hours_published"]
                         + ["state_" + x for x in STATES] + ["flag_" + x for x in FLAG_NAMES]
                         + ["no_flow_run_" + x for x in RUN_CLASSES] + extra, rows))

    # ---- sensitivity: the monthly index under other choices
    alts = [("outage_zero", "o2"), ("as_written", "o2"), ("two_signs_only", "o2"), ("unexplained_runs_zero", "o2"),
            ("outage_zero", "published"), ("outage_zero", "standard_dry"), ("copies_kept", "o2")]
    names = ["outage_zero", "as_written", "outage_two_signs_only", "unexplained_runs_zero",
             "outage_zero_no_oxygen_correction", "outage_zero_standard_dry", "outage_zero_copied_rows_kept"]
    alt = [monthly(to_index(daily_volumes(cells, hours, v, b))[1]) for v, b in alts]
    rows = []
    for m in alt[0]:
        row = [m]
        for a in alt:
            row += [a[m]["valid"], fmt(a[m]["index"])]
        rows.append(row)
    head = ["month"]
    for n in names:
        head += ["valid_days_" + n, "index_" + n]
    print("wrote", write("phase4_sensitivity_monthly.csv", head, rows))

    # ---- console summary
    tot = qc[("all stacks", "all")]
    print(f"\nwindow {WINDOW_START:%Y-%m-%d} .. {WINDOW_END:%Y-%m-%d}: {tot['possible']} stack-hours possible, "
          f"{tot['published']} published ({tot['published'] / tot['possible']:.1%})")
    print("states:", {x: tot["state_" + x] for x in STATES})
    print("flags :", {x: tot[x] for x in FLAG_NAMES})
    print("flow stuck at a value other than zero:", tot["flow_stuck_not_zero"])
    print("no-flow runs (hours):", {x: tot["run_" + x] for x in RUN_CLASSES}, f"in {len(runs)} runs")
    print("over-limit flags:", tot["over_limit_flag"], "of which start-up / shut-down:", tot["over_limit_flag_startup_or_shutdown"])
    print("caps (m3/h):", {s[-1]: round(cap_for(s.split(':')[1])) for s in stacks})
    print("stack scales (p98 corrected flow, m3/h):", {s[-1]: round(x) for s, x in scales.items()})
    for v in ("outage_zero", "as_written"):
        vd = sum(1 for d in idx[v] if idx[v][d][2] is not None)
        sp = sum(1 for m in mon[v].values() if m["sparse"])
        print(f"{v:12s}: scale (p98 daily volume to {TRAIN_END}) {scale[v]:,.0f}; valid days {vd} of {len(idx[v])} "
              f"({vd / len(idx[v]):.1%}); sparse months {sp} of {len(mon[v])}")
    print("\nmonth    outage_zero            as_written")
    for m in mon["outage_zero"]:
        a, b = mon["outage_zero"][m], mon["as_written"][m]
        print(f"{m}  {fmt(a['index'], 3):>6} {a['valid']:>2}/{a['days']} {'sparse' if a['sparse'] else '      '}   "
              f"{fmt(b['index'], 3):>6} {b['valid']:>2}/{b['days']} {'sparse' if b['sparse'] else ''}")


if __name__ == "__main__":
    main()
