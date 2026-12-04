import packerBenchmarks from '../data/packerBenchmarks.json';

export interface CutPartInput {
  id: string;
  name: string;
  lengthMm: number;
  widthMm: number;
  qty: number;
  grainLocked: boolean;
  edgeBandSides: number; // 0..4 edges to band
}

export interface PlacedRect {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  origW: number;
  origH: number;
  rotated: boolean;
  grainLocked: boolean;
}

export interface FreeRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PackedSheet {
  sheetIndex: number;
  placed: PlacedRect[];
  offcuts: FreeRect[];
  usedAreaMm2: number;
  utilizationPct: number;
}

export interface PackResult {
  algorithmName: string;
  sheets: PackedSheet[];
  sheetCount: number;
  baselineSheetCount: number;
  sheetsSaved: number;
  totalUtilizationPct: number;
  wastePct: number;
  edgeBandingMeters: number;
  oversizedParts: string[];
}

export interface MaterialPreset {
  id: string;
  name: string;
  thicknessMm: number;
  priceInrPerSheet: number;
  priceUsdPerSheet: number;
}

export interface JobPreset {
  id: string;
  name: string;
  hardwareCostInr: number;
  hardwareCostUsd: number;
  laborHours: number;
  parts: CutPartInput[];
}

export const SHEET_SIZES = [
  { id: '8x4', label: '2440 × 1220 mm (8×4 ft)', w: 2440, h: 1220 },
  { id: '8x6', label: '2440 × 1830 mm (8×6 ft)', w: 2440, h: 1830 },
  { id: '10x4', label: '3050 × 1220 mm (10×4 ft)', w: 3050, h: 1220 },
];

export const MATERIAL_PRESETS: MaterialPreset[] = [
  { id: 'birch_ply', name: '18mm Birch Plywood', thicknessMm: 18, priceInrPerSheet: 3200, priceUsdPerSheet: 68 },
  { id: 'mr_mdf', name: '18mm HDHMR / MDF', thicknessMm: 18, priceInrPerSheet: 2450, priceUsdPerSheet: 46 },
  { id: 'melamine', name: '18mm Melamine Board', thicknessMm: 18, priceInrPerSheet: 1950, priceUsdPerSheet: 38 },
  { id: 'blockboard', name: '19mm Blockboard', thicknessMm: 19, priceInrPerSheet: 2700, priceUsdPerSheet: 52 },
];

export const JOB_PRESETS: Record<string, JobPreset> = {
  desk: {
    id: 'desk',
    name: 'Modular Office Desk',
    hardwareCostInr: 1450,
    hardwareCostUsd: 24,
    laborHours: 3.5,
    parts: [
      { id: 'd1', name: 'Desktop Main Slab', lengthMm: 1500, widthMm: 750, qty: 1, grainLocked: true, edgeBandSides: 4 },
      { id: 'd2', name: 'Left/Right Side Legs', lengthMm: 720, widthMm: 680, qty: 2, grainLocked: true, edgeBandSides: 3 },
      { id: 'd3', name: 'Modesty Back Panel', lengthMm: 1420, widthMm: 380, qty: 1, grainLocked: true, edgeBandSides: 2 },
      { id: 'd4', name: 'Drawer Fronts', lengthMm: 420, widthMm: 180, qty: 3, grainLocked: true, edgeBandSides: 4 },
      { id: 'd5', name: 'Drawer Sides', lengthMm: 500, widthMm: 140, qty: 6, grainLocked: false, edgeBandSides: 1 },
      { id: 'd6', name: 'Cable Tray Shelf', lengthMm: 1100, widthMm: 180, qty: 1, grainLocked: false, edgeBandSides: 2 },
    ],
  },
  wardrobe: {
    id: 'wardrobe',
    name: '2-Door Wardrobe',
    hardwareCostInr: 2900,
    hardwareCostUsd: 45,
    laborHours: 6.0,
    parts: [
      { id: 'w1', name: 'Side Carcass Panels', lengthMm: 2100, widthMm: 580, qty: 2, grainLocked: true, edgeBandSides: 1 },
      { id: 'w2', name: 'Shutter Doors', lengthMm: 2040, widthMm: 495, qty: 2, grainLocked: true, edgeBandSides: 4 },
      { id: 'w3', name: 'Top & Bottom Base', lengthMm: 964, widthMm: 580, qty: 2, grainLocked: false, edgeBandSides: 1 },
      { id: 'w4', name: 'Internal Shelves', lengthMm: 962, widthMm: 540, qty: 4, grainLocked: false, edgeBandSides: 1 },
      { id: 'w5', name: 'Center Partition', lengthMm: 1350, widthMm: 540, qty: 1, grainLocked: true, edgeBandSides: 1 },
      { id: 'w6', name: 'Plinth Skirting', lengthMm: 964, widthMm: 100, qty: 2, grainLocked: false, edgeBandSides: 1 },
    ],
  },
  bookshelf: {
    id: 'bookshelf',
    name: 'Acoustic Bookshelf',
    hardwareCostInr: 950,
    hardwareCostUsd: 16,
    laborHours: 2.5,
    parts: [
      { id: 'b1', name: 'Outer Vertical Sides', lengthMm: 1800, widthMm: 340, qty: 2, grainLocked: true, edgeBandSides: 2 },
      { id: 'b2', name: 'Horizontal Shelves', lengthMm: 864, widthMm: 335, qty: 5, grainLocked: true, edgeBandSides: 1 },
      { id: 'b3', name: 'Vertical Dividers', lengthMm: 340, widthMm: 320, qty: 6, grainLocked: false, edgeBandSides: 1 },
      { id: 'b4', name: 'Slatted Acoustic Back', lengthMm: 1760, widthMm: 140, qty: 5, grainLocked: true, edgeBandSides: 2 },
    ],
  },
  cabinet: {
    id: 'cabinet',
    name: 'Kitchen Base Cabinet',
    hardwareCostInr: 2200,
    hardwareCostUsd: 36,
    laborHours: 3.0,
    parts: [
      { id: 'k1', name: 'Carcass Sides', lengthMm: 720, widthMm: 560, qty: 2, grainLocked: false, edgeBandSides: 1 },
      { id: 'k2', name: 'Bottom Deck', lengthMm: 764, widthMm: 560, qty: 1, grainLocked: false, edgeBandSides: 1 },
      { id: 'k3', name: 'Top Stretchers', lengthMm: 764, widthMm: 110, qty: 2, grainLocked: false, edgeBandSides: 1 },
      { id: 'k4', name: 'Adjustable Shelf', lengthMm: 762, widthMm: 520, qty: 1, grainLocked: false, edgeBandSides: 1 },
      { id: 'k5', name: 'Door Shutters', lengthMm: 714, widthMm: 396, qty: 2, grainLocked: true, edgeBandSides: 4 },
      { id: 'k6', name: 'Kickplate Toe-Kick', lengthMm: 798, widthMm: 120, qty: 1, grainLocked: true, edgeBandSides: 1 },
    ],
  },
};

interface ExpandedPart {
  id: string;
  name: string;
  w: number;
  h: number;
  grainLocked: boolean;
  edgeBandSides: number;
}

function expandParts(parts: CutPartInput[]): ExpandedPart[] {
  const out: ExpandedPart[] = [];
  parts.forEach((p) => {
    const count = Math.max(0, Math.round(p.qty));
    for (let i = 0; i < count; i++) {
      out.push({
        id: `${p.id}-${i + 1}`,
        name: count > 1 ? `${p.name} #${i + 1}` : p.name,
        w: Math.max(20, p.lengthMm),
        h: Math.max(20, p.widthMm),
        grainLocked: p.grainLocked,
        edgeBandSides: p.edgeBandSides,
      });
    }
  });
  return out;
}

function packFFDHCount(parts: ExpandedPart[], sheetW: number, sheetH: number, kerf: number): number {
  const ordered = [...parts].sort((a, b) => Math.max(b.h, b.w) - Math.max(a.h, a.w));
  const sheets: { y: number; h: number; x: number }[][] = [];

  for (const part of ordered) {
    const candidates: [number, number][] = [[part.w, part.h]];
    if (!part.grainLocked && part.w !== part.h) candidates.push([part.h, part.w]);

    let placed = false;
    for (const shelves of sheets) {
      for (const [pw, ph] of candidates) {
        for (const shelf of shelves) {
          if (pw <= sheetW - shelf.x + 1e-4 && ph <= shelf.h + 1e-4) {
            shelf.x += pw + kerf;
            placed = true;
            break;
          }
        }
        if (placed) break;
      }
      if (placed) break;
    }

    if (!placed) {
      let [pw, ph] = candidates[0];
      if (!part.grainLocked && part.w > part.h && part.w <= sheetH && part.h <= sheetW) {
        pw = part.h;
        ph = part.w;
      }
      for (const shelves of sheets) {
        const usedH = shelves.reduce((acc, s) => acc + s.h + kerf, 0);
        if (ph <= sheetH - usedH + 1e-4 && pw <= sheetW + 1e-4) {
          shelves.push({ y: usedH, h: ph, x: pw + kerf });
          placed = true;
          break;
        }
      }
      if (!placed) {
        sheets.push([{ y: 0, h: ph, x: pw + kerf }]);
      }
    }
  }
  return Math.max(1, sheets.length);
}

type Heuristic = 'bssf' | 'baf' | 'blsf';
type SortMode = 'area' | 'max_side' | 'perimeter' | 'height';

function runGuillotine(
  parts: ExpandedPart[],
  sheetW: number,
  sheetH: number,
  kerf: number,
  heuristic: Heuristic,
  sortMode: SortMode
): { sheets: PackedSheet[]; oversized: string[] } {
  const ordered = [...parts].sort((a, b) => {
    if (sortMode === 'area') return b.w * b.h - a.w * a.h;
    if (sortMode === 'max_side') return Math.max(b.w, b.h) - Math.max(a.w, a.h);
    if (sortMode === 'perimeter') return 2 * (b.w + b.h) - 2 * (a.w + a.h);
    return b.h - a.h;
  });

  const oversized: string[] = [];
  const rawSheets: { placed: PlacedRect[]; free: FreeRect[] }[] = [
    { placed: [], free: [{ x: 0, y: 0, w: sheetW, h: sheetH }] },
  ];

  const scoreFit = (r: FreeRect, pw: number, ph: number): [number, number] => {
    const lx = r.w - pw;
    const ly = r.h - ph;
    if (heuristic === 'baf') return [r.w * r.h - pw * ph, Math.min(lx, ly)];
    if (heuristic === 'blsf') return [Math.max(lx, ly), Math.min(lx, ly)];
    return [Math.min(lx, ly), Math.max(lx, ly)];
  };

  const splitRect = (r: FreeRect, pw: number, ph: number): FreeRect[] => {
    const remW = r.w - pw - kerf;
    const remH = r.h - ph - kerf;
    const out: FreeRect[] = [];
    if (remW * r.h >= r.w * remH) {
      if (remW > 4) out.push({ x: r.x + pw + kerf, y: r.y, w: remW, h: r.h });
      if (remH > 4) out.push({ x: r.x, y: r.y + ph + kerf, w: pw, h: remH });
    } else {
      if (remH > 4) out.push({ x: r.x, y: r.y + ph + kerf, w: r.w, h: remH });
      if (remW > 4) out.push({ x: r.x + pw + kerf, y: r.y, w: remW, h: ph });
    }
    return out;
  };

  for (const part of ordered) {
    const orientations: { pw: number; ph: number; rotated: boolean }[] = [
      { pw: part.w, ph: part.h, rotated: false },
    ];
    if (!part.grainLocked && part.w !== part.h) {
      orientations.push({ pw: part.h, ph: part.w, rotated: true });
    }

    const validOrientations = orientations.filter(
      (o) => o.pw <= sheetW + 1e-4 && o.ph <= sheetH + 1e-4
    );
    if (validOrientations.length === 0) {
      oversized.push(part.name);
      continue;
    }

    let bestS = -1;
    let bestR = -1;
    let bestO = validOrientations[0];
    let bestScore: [number, number] = [Infinity, Infinity];

    for (let s = 0; s < rawSheets.length; s++) {
      const freeList = rawSheets[s].free;
      for (let r = 0; r < freeList.length; r++) {
        const freeR = freeList[r];
        for (const o of validOrientations) {
          if (o.pw <= freeR.w + 1e-4 && o.ph <= freeR.h + 1e-4) {
            const sc = scoreFit(freeR, o.pw, o.ph);
            if (sc[0] < bestScore[0] || (sc[0] === bestScore[0] && sc[1] < bestScore[1])) {
              bestScore = sc;
              bestS = s;
              bestR = r;
              bestO = o;
            }
          }
        }
      }
      if (bestS !== -1) break;
    }

    if (bestS === -1) {
      rawSheets.push({ placed: [], free: [{ x: 0, y: 0, w: sheetW, h: sheetH }] });
      bestS = rawSheets.length - 1;
      bestR = 0;
      bestO = validOrientations[0];
    }

    const sheet = rawSheets[bestS];
    const chosen = sheet.free.splice(bestR, 1)[0];
    sheet.placed.push({
      id: part.id,
      name: part.name,
      x: chosen.x,
      y: chosen.y,
      w: bestO.pw,
      h: bestO.ph,
      origW: part.w,
      origH: part.h,
      rotated: bestO.rotated,
      grainLocked: part.grainLocked,
    });
    sheet.free.push(...splitRect(chosen, bestO.pw, bestO.ph));
  }

  const sheetArea = sheetW * sheetH;
  const packed: PackedSheet[] = rawSheets
    .filter((s) => s.placed.length > 0)
    .map((s, idx) => {
      const usedAreaMm2 = s.placed.reduce((acc, p) => acc + p.w * p.h, 0);
      return {
        sheetIndex: idx + 1,
        placed: s.placed,
        offcuts: s.free,
        usedAreaMm2,
        utilizationPct: Number(((usedAreaMm2 / sheetArea) * 100).toFixed(1)),
      };
    });

  return { sheets: packed, oversized };
}

export function solveCutList(
  partsInput: CutPartInput[],
  sheetW: number,
  sheetH: number,
  kerf: number
): PackResult {
  const expanded = expandParts(partsInput);
  const baselineSheetCount = packFFDHCount(expanded, sheetW, sheetH, kerf);

  const heuristics: Heuristic[] = ['bssf', 'baf', 'blsf'];
  const sortModes: SortMode[] = ['area', 'max_side', 'perimeter', 'height'];

  let bestResult: { sheets: PackedSheet[]; oversized: string[] } | null = null;
  let bestAlgo = 'MultiHeuristic (BSSF · Area)';

  for (const h of heuristics) {
    for (const s of sortModes) {
      const res = runGuillotine(expanded, sheetW, sheetH, kerf, h, s);
      if (
        !bestResult ||
        res.sheets.length < bestResult.sheets.length ||
        (res.sheets.length === bestResult.sheets.length &&
          (res.sheets[res.sheets.length - 1]?.utilizationPct ?? 0) >
            (bestResult.sheets[bestResult.sheets.length - 1]?.utilizationPct ?? 0))
      ) {
        bestResult = res;
        bestAlgo = `MultiHeuristic (${h.toUpperCase()} · ${s})`;
      }
    }
  }

  const sheets = bestResult?.sheets ?? [];
  const totalPartArea = sheets.reduce((acc, s) => acc + s.usedAreaMm2, 0);
  const totalSheetArea = Math.max(1, sheets.length * sheetW * sheetH);
  const totalUtilizationPct = Number(((totalPartArea / totalSheetArea) * 100).toFixed(1));
  const wastePct = Number(Math.max(0, 100 - totalUtilizationPct).toFixed(1));

  // Edge banding length in meters
  let edgeMm = 0;
  partsInput.forEach((p) => {
    const q = Math.max(0, Math.round(p.qty));
    const perPart =
      p.edgeBandSides === 4
        ? 2 * (p.lengthMm + p.widthMm)
        : p.edgeBandSides === 3
          ? 2 * p.lengthMm + p.widthMm
          : p.edgeBandSides === 2
            ? p.lengthMm + p.widthMm
            : p.edgeBandSides === 1
              ? p.lengthMm
              : 0;
    edgeMm += perPart * q;
  });

  return {
    algorithmName: bestAlgo,
    sheets,
    sheetCount: sheets.length,
    baselineSheetCount,
    sheetsSaved: Math.max(0, baselineSheetCount - sheets.length),
    totalUtilizationPct,
    wastePct,
    edgeBandingMeters: Number((edgeMm / 1000).toFixed(1)),
    oversizedParts: bestResult?.oversized ?? [],
  };
}

export const PACKER_BENCHMARKS = packerBenchmarks;
