"""
2D Guillotine Cutting-Stock Benchmark Suite
Author: Gaurav Pathak (github.com/gpathak729)

Compares three 2D rectangular sheet packing strategies with saw-kerf allowance
and grain-lock constraints across 200 synthetic furniture manufacturing cut-lists:
  1. FFDH (First-Fit Decreasing Height shelf baseline)
  2. Guillotine_BSSF (Best-Short-Side-Fit single-pass guillotine with split)
  3. MultiHeuristic_Search (Multi-order BSSF / BAF / BL portfolio selector)

Exports reproducible benchmark metrics to python/benchmarks.json and
src/data/packerBenchmarks.json.
"""

from __future__ import annotations

import json
import random
import time
from dataclasses import dataclass
from pathlib import Path


@dataclass
class Part:
    w: float
    h: float
    grain_locked: bool


@dataclass
class Rect:
    x: float
    y: float
    w: float
    h: float


def pack_ffdh(parts: list[Part], sheet_w: float, sheet_h: float, kerf: float) -> int:
    ordered = sorted(parts, key=lambda p: max(p.h, p.w), reverse=True)
    sheets: list[list[dict]] = []  # each sheet is list of shelves {y, h, x_cursor}

    for part in ordered:
        candidates = [(part.w, part.h)]
        if not part.grain_locked and part.w != part.h:
            candidates.append((part.h, part.w))

        placed = False
        # Try existing shelves across sheets
        for shelves in sheets:
            for pw, ph in candidates:
                for shelf in shelves:
                    if pw <= sheet_w - shelf["x"] + 1e-6 and ph <= shelf["h"] + 1e-6:
                        shelf["x"] += pw + kerf
                        placed = True
                        break
                if placed:
                    break
            if placed:
                break

        if not placed:
            # Open new shelf on existing sheet or new sheet
            pw, ph = candidates[0]
            if not part.grain_locked and part.w > part.h and part.w <= sheet_h and part.h <= sheet_w:
                pw, ph = part.h, part.w  # prefer shorter shelf height
            for shelves in sheets:
                used_h = sum(s["h"] + kerf for s in shelves)
                if ph <= sheet_h - used_h + 1e-6 and pw <= sheet_w + 1e-6:
                    shelves.append({"y": used_h, "h": ph, "x": pw + kerf})
                    placed = True
                    break
            if not placed:
                sheets.append([{"y": 0.0, "h": ph, "x": pw + kerf}])

    return len(sheets)


def pack_guillotine(
    parts: list[Part],
    sheet_w: float,
    sheet_h: float,
    kerf: float,
    heuristic: str = "bssf",
    sort_mode: str = "area",
) -> int:
    if sort_mode == "area":
        ordered = sorted(parts, key=lambda p: p.w * p.h, reverse=True)
    elif sort_mode == "max_side":
        ordered = sorted(parts, key=lambda p: max(p.w, p.h), reverse=True)
    elif sort_mode == "perimeter":
        ordered = sorted(parts, key=lambda p: 2 * (p.w + p.h), reverse=True)
    else:
        ordered = sorted(parts, key=lambda p: p.h, reverse=True)

    sheets: list[list[Rect]] = [[Rect(0.0, 0.0, sheet_w, sheet_h)]]

    def score_fit(free_r: Rect, pw: float, ph: float) -> tuple[float, float]:
        leftover_x = free_r.w - pw
        leftover_y = free_r.h - ph
        if heuristic == "baf":
            return (free_r.w * free_r.h - pw * ph, min(leftover_x, leftover_y))
        if heuristic == "blsf":
            return (max(leftover_x, leftover_y), min(leftover_x, leftover_y))
        return (min(leftover_x, leftover_y), max(leftover_x, leftover_y))

    def split_free_rect(free_r: Rect, pw: float, ph: float) -> list[Rect]:
        rem_w = free_r.w - pw - kerf
        rem_h = free_r.h - ph - kerf
        out: list[Rect] = []
        # Guillotine split along shorter leftover axis (maximizes large usable offcut)
        if rem_w * free_r.h >= free_r.w * rem_h:
            if rem_w > 1.0:
                out.append(Rect(free_r.x + pw + kerf, free_r.y, rem_w, free_r.h))
            if rem_h > 1.0:
                out.append(Rect(free_r.x, free_r.y + ph + kerf, pw, rem_h))
        else:
            if rem_h > 1.0:
                out.append(Rect(free_r.x, free_r.y + ph + kerf, free_r.w, rem_h))
            if rem_w > 1.0:
                out.append(Rect(free_r.x + pw + kerf, free_r.y, rem_w, ph))
        return out

    for part in ordered:
        orientations = [(part.w, part.h)]
        if not part.grain_locked and part.w != part.h:
            orientations.append((part.h, part.w))

        best_sheet_idx = -1
        best_rect_idx = -1
        best_orient = orientations[0]
        best_score = (float("inf"), float("inf"))

        for s_idx, free_list in enumerate(sheets):
            for r_idx, free_r in enumerate(free_list):
                for pw, ph in orientations:
                    if pw <= free_r.w + 1e-6 and ph <= free_r.h + 1e-6:
                        sc = score_fit(free_r, pw, ph)
                        if sc < best_score:
                            best_score = sc
                            best_sheet_idx = s_idx
                            best_rect_idx = r_idx
                            best_orient = (pw, ph)
            if best_sheet_idx != -1:
                break

        if best_sheet_idx == -1:
            sheets.append([Rect(0.0, 0.0, sheet_w, sheet_h)])
            best_sheet_idx = len(sheets) - 1
            best_rect_idx = 0
            # Choose orientation that fits on empty sheet
            best_orient = next(
                (o for o in orientations if o[0] <= sheet_w + 1e-6 and o[1] <= sheet_h + 1e-6),
                orientations[0],
            )

        target_list = sheets[best_sheet_idx]
        chosen = target_list.pop(best_rect_idx)
        target_list.extend(split_free_rect(chosen, best_orient[0], best_orient[1]))

    return len(sheets)


def pack_multi_portfolio(parts: list[Part], sheet_w: float, sheet_h: float, kerf: float) -> int:
    best = float("inf")
    for heuristic in ("bssf", "baf", "blsf"):
        for sort_mode in ("area", "max_side", "perimeter", "height"):
            cnt = pack_guillotine(parts, sheet_w, sheet_h, kerf, heuristic=heuristic, sort_mode=sort_mode)
            if cnt < best:
                best = cnt
    return int(best)


def generate_cut_list(rng: random.Random) -> list[Part]:
    n_groups = rng.randint(6, 14)
    parts: list[Part] = []
    for _ in range(n_groups):
        w = float(rng.choice([300, 400, 450, 550, 600, 750, 800, 900, 1100, 1200, 1400, 1800]))
        h = float(rng.choice([120, 180, 280, 350, 450, 550, 600, 720, 800, 950]))
        qty = rng.randint(1, 5)
        grain = rng.random() < 0.35
        for _ in range(qty):
            parts.append(Part(w=w, h=h, grain_locked=grain))
    return parts


def main() -> None:
    rng = random.Random(42)
    sheet_w, sheet_h, kerf = 2440.0, 1220.0, 3.2
    sheet_area = sheet_w * sheet_h
    n_trials = 200

    stats = {
        "FFDH_Baseline": {"sheets": 0, "util_sum": 0.0, "time_ms": 0.0},
        "Guillotine_BSSF": {"sheets": 0, "util_sum": 0.0, "time_ms": 0.0},
        "MultiHeuristic_Portfolio": {"sheets": 0, "util_sum": 0.0, "time_ms": 0.0},
    }

    for _ in range(n_trials):
        parts = generate_cut_list(rng)
        part_area = sum(p.w * p.h for p in parts)

        t0 = time.perf_counter()
        s_ffdh = pack_ffdh(parts, sheet_w, sheet_h, kerf)
        t1 = time.perf_counter()
        stats["FFDH_Baseline"]["sheets"] += s_ffdh
        stats["FFDH_Baseline"]["util_sum"] += part_area / (s_ffdh * sheet_area)
        stats["FFDH_Baseline"]["time_ms"] += (t1 - t0) * 1000.0

        t0 = time.perf_counter()
        s_bssf = pack_guillotine(parts, sheet_w, sheet_h, kerf, "bssf", "area")
        t1 = time.perf_counter()
        stats["Guillotine_BSSF"]["sheets"] += s_bssf
        stats["Guillotine_BSSF"]["util_sum"] += part_area / (s_bssf * sheet_area)
        stats["Guillotine_BSSF"]["time_ms"] += (t1 - t0) * 1000.0

        t0 = time.perf_counter()
        s_multi = pack_multi_portfolio(parts, sheet_w, sheet_h, kerf)
        t1 = time.perf_counter()
        stats["MultiHeuristic_Portfolio"]["sheets"] += s_multi
        stats["MultiHeuristic_Portfolio"]["util_sum"] += part_area / (s_multi * sheet_area)
        stats["MultiHeuristic_Portfolio"]["time_ms"] += (t1 - t0) * 1000.0

    baseline_sheets = stats["FFDH_Baseline"]["sheets"]
    summary = {
        "trials": n_trials,
        "sheet_mm": [int(sheet_w), int(sheet_h)],
        "kerf_mm": kerf,
        "algorithms": {},
    }

    for name, d in stats.items():
        avg_sheets = d["sheets"] / n_trials
        avg_util_pct = (d["util_sum"] / n_trials) * 100.0
        avg_waste_pct = 100.0 - avg_util_pct
        avg_ms = d["time_ms"] / n_trials
        sheets_saved_pct = ((baseline_sheets - d["sheets"]) / baseline_sheets) * 100.0

        summary["algorithms"][name] = {
            "total_sheets": d["sheets"],
            "avg_sheets_per_job": round(avg_sheets, 2),
            "avg_utilization_pct": round(avg_util_pct, 2),
            "avg_waste_pct": round(avg_waste_pct, 2),
            "sheets_saved_vs_baseline_pct": round(sheets_saved_pct, 2),
            "avg_solve_ms": round(avg_ms, 3),
        }
        print(
            f"{name:25s} | Sheets: {d['sheets']:4d} | Util: {avg_util_pct:5.2f}% | "
            f"Saved vs FFDH: {sheets_saved_pct:5.2f}% | {avg_ms:.3f} ms"
        )

    root = Path(__file__).resolve().parent.parent
    out_py = root / "python" / "benchmarks.json"
    out_py.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    out_src = root / "src" / "data" / "packerBenchmarks.json"
    out_src.parent.mkdir(parents=True, exist_ok=True)
    out_src.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(f"Exported benchmarks to {out_src}")


if __name__ == "__main__":
    main()
