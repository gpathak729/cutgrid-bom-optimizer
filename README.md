# CutGrid Studio — 2D Sheet Cut-List & BOM Cost Optimizer

Interactive 2D guillotine cutting-stock optimizer, edge-banding calculator, and B2B/B2C furniture BOM costing workbench built by **Gaurav Pathak** ([github.com/gpathak729](https://github.com/gpathak729)).

Anyone — furniture manufacturers, carpenters, interior contractors, or DIY builders — can enter part dimensions, quantities, saw kerf, and grain-direction constraints to:
- Pack rectangular cuts onto standard sheet sizes (`2440×1220mm`, `2440×1830mm`, `3050×1220mm`) using a **12-configuration Multi-Heuristic 2D Guillotine Portfolio (`BSSF / BAF / BLSF`)**
- Inspect every sheet as a workshop-ready **2D SVG Cut-Sheet Blueprint** with `(x, y)` coordinates, rotation indicators, and reusable offcut areas
- Preview packed sheet layers in interactive **3D (Three.js)**
- Compute exact **Edge Banding length (meters)**, **Unit COGS**, **B2B Bulk Pricing**, and **B2C Retail Quotes**
- Export **Cut-List CSV** or **Print / Save PDF** workshop sheets

---

## Python 2D Cutting-Stock Benchmarks (`200` Furniture Jobs)

Benchmark suite: [`python/benchmark_packer.py`](python/benchmark_packer.py) (`2440×1220 mm` sheet, `3.2 mm` saw kerf, `35%` grain-locked parts).

| Algorithm | Total Sheets (200 Jobs) | Avg Utilization | Sheets Saved vs. FFDH | Avg Solve Time |
|---|---:|---:|---:|---:|
| `FFDH_Baseline` (Shelf) | `1,530` | `58.41%` | `0.00%` | `0.055 ms` |
| `Guillotine_BSSF` | `1,298` | `69.36%` | `15.16%` | `0.114 ms` |
| **`MultiHeuristic_Portfolio`** | **`1,267`** | **`71.13%`** | **`17.19%`** | **`1.320 ms`** |

---

## Local Setup

```bash
npm install
npm run dev
```

Re-run the Python benchmark suite:
```bash
uv run python python/benchmark_packer.py
```
