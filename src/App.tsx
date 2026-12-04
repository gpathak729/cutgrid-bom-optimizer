import { Suspense, lazy, useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  Layers,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  JOB_PRESETS,
  MATERIAL_PRESETS,
  PACKER_BENCHMARKS,
  SHEET_SIZES,
  solveCutList,
  type CutPartInput,
} from './utils/packingEngine';
import { SheetBlueprintSVG } from './components/SheetBlueprintSVG';
const SheetStack3D = lazy(() =>
  import('./components/SheetStack3D').then((m) => ({ default: m.SheetStack3D }))
);

export function App() {
  const [presetId, setPresetId] = useState<string>('desk');
  const [parts, setParts] = useState<CutPartInput[]>(JOB_PRESETS.desk.parts);
  const [sheetSizeId, setSheetSizeId] = useState<string>('8x4');
  const [materialId, setMaterialId] = useState<string>('birch_ply');
  const [kerfMm, setKerfMm] = useState<number>(3.2);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [batchQty, setBatchQty] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');

  const sheetSpec = SHEET_SIZES.find((s) => s.id === sheetSizeId) ?? SHEET_SIZES[0];
  const material = MATERIAL_PRESETS.find((m) => m.id === materialId) ?? MATERIAL_PRESETS[0];
  const jobMeta = JOB_PRESETS[presetId] ?? JOB_PRESETS.desk;

  // Expand parts by batch quantity so bulk B2B runs pack across shared sheets!
  const batchedParts = useMemo(
    () =>
      parts.map((p) => ({
        ...p,
        qty: Math.max(0, Math.round(p.qty)) * batchQty,
      })),
    [parts, batchQty]
  );

  const packResult = useMemo(
    () => solveCutList(batchedParts, sheetSpec.w, sheetSpec.h, kerfMm),
    [batchedParts, sheetSpec.w, sheetSpec.h, kerfMm]
  );

  // Unit Economics Calculation
  const sym = currency === 'INR' ? '₹' : '$';
  const sheetPrice = currency === 'INR' ? material.priceInrPerSheet : material.priceUsdPerSheet;
  const edgePricePerMeter = currency === 'INR' ? 28 : 0.65;
  const hardwarePerUnit = currency === 'INR' ? jobMeta.hardwareCostInr : jobMeta.hardwareCostUsd;
  const laborRatePerHr = currency === 'INR' ? 350 : 28;
  const laborPerUnit = jobMeta.laborHours * laborRatePerHr * (batchQty >= 10 ? 0.82 : 1);

  const totalBoardCost = packResult.sheetCount * sheetPrice;
  const totalEdgeCost = packResult.edgeBandingMeters * edgePricePerMeter;
  const totalBatchCogs =
    totalBoardCost + totalEdgeCost + (hardwarePerUnit + laborPerUnit) * batchQty;
  const unitCogs = totalBatchCogs / Math.max(1, batchQty);
  const b2bPrice = unitCogs * 1.28;
  const b2cPrice = unitCogs * 1.58;

  const fmtMoney = (n: number) =>
    `${sym}${Math.round(n).toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US')}`;

  const handleSelectPreset = (id: string) => {
    setPresetId(id);
    setParts(JOB_PRESETS[id].parts);
  };

  const handleAddPart = () => {
    setParts((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: 'Custom Panel',
        lengthMm: 600,
        widthMm: 400,
        qty: 1,
        grainLocked: false,
        edgeBandSides: 2,
      },
    ]);
  };

  const handleUpdatePart = (id: string, patch: Partial<CutPartInput>) => {
    setParts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleDeletePart = (id: string) => {
    setParts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleExportCsv = () => {
    const header = 'Part Name,Length (mm),Width (mm),Unit Qty,Batch Qty,Grain Locked,Edge Band Sides\n';
    const rows = parts
      .map(
        (p) =>
          `"${p.name.replace(/"/g, '""')}",${p.lengthMm},${p.widthMm},${p.qty},${p.qty * batchQty},${p.grainLocked},${p.edgeBandSides}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cutlist-${presetId}-x${batchQty}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '48px' }}>
      {/* Top Studio Header */}
      <header
        className="no-print"
        style={{
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--hairline)',
          position: 'sticky',
          top: 0,
          zIndex: 30,
        }}
      >
        <div
          style={{
            maxWidth: '1360px',
            margin: '0 auto',
            padding: '12px clamp(16px, 3vw, 32px)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                background: '#0a0a0c',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              CG
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 600, letterSpacing: '-0.02em' }}>
                CutGrid Studio{' '}
                <span className="mono" style={{ fontSize: '11px', color: '#6e7179', fontWeight: 400 }}>
                  v1.0
                </span>
              </div>
              <div className="mono" style={{ fontSize: '10.5px', color: '#6e7179' }}>
                2D Cut-List &amp; Furniture BOM Optimizer · by{' '}
                <a
                  href="https://github.com/gpathak729"
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: 'underline', color: '#0a0a0c' }}
                >
                  @gpathak729
                </a>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            {/* Currency Switcher */}
            <div style={{ display: 'inline-flex', background: '#eceef1', borderRadius: '6px', padding: '2px' }}>
              {(['INR', 'USD'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className="mono"
                  style={{
                    border: 'none',
                    borderRadius: '4px',
                    padding: '5px 10px',
                    fontSize: '11px',
                    fontWeight: 600,
                    background: currency === c ? '#0a0a0c' : 'transparent',
                    color: currency === c ? '#ffffff' : '#52555e',
                    cursor: 'pointer',
                  }}
                >
                  {c === 'INR' ? '₹ INR' : '$ USD'}
                </button>
              ))}
            </div>

            <button type="button" className="btn-secondary" onClick={handleExportCsv}>
              <Download size={14} />
              <span>Export CSV</span>
            </button>

            <button type="button" className="btn-primary" onClick={() => window.print()}>
              <Printer size={14} />
              <span>Print Cut-Sheet</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        style={{
          maxWidth: '1360px',
          margin: '0 auto',
          padding: '22px clamp(16px, 3vw, 32px) 0',
        }}
      >
        {/* Presets & Batch Bar */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '18px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <span className="eyebrow" style={{ marginRight: '4px' }}>
              FURNITURE PRESETS:
            </span>
            {Object.values(JOB_PRESETS).map((preset) => {
              const active = preset.id === presetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  style={{
                    background: active ? '#0a0a0c' : '#ffffff',
                    color: active ? '#ffffff' : '#3f4147',
                    border: `1px solid ${active ? '#0a0a0c' : 'var(--hairline-strong)'}`,
                    borderRadius: '999px',
                    padding: '6px 13px',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>

          {/* Batch Size Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="eyebrow">PRODUCTION RUN:</span>
            {[1, 10, 50].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setBatchQty(q)}
                className="mono"
                style={{
                  background: batchQty === q ? '#0a0a0c' : '#ffffff',
                  color: batchQty === q ? '#ffffff' : '#0a0a0c',
                  border: `1px solid ${batchQty === q ? '#0a0a0c' : 'var(--hairline-strong)'}`,
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {q === 1 ? '1 Unit' : `${q} Units`}
              </button>
            ))}
          </div>
        </div>

        {/* Studio 2-Column Workbench */}
        <div className="studio-grid">
          {/* Left Rail: Sheet Config + Editable Cut-List */}
          <aside className="panel-card no-print" style={{ padding: '18px', display: 'grid', gap: '18px' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '10px' }}>
                01 · STOCK SHEET &amp; MATERIAL
              </div>

              <div style={{ display: 'grid', gap: '10px' }}>
                <label style={{ fontSize: '12px' }}>
                  <div style={{ marginBottom: '4px', fontWeight: 500 }}>Raw Sheet Size</div>
                  <select
                    value={sheetSizeId}
                    onChange={(e) => setSheetSizeId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      border: '1px solid var(--hairline-strong)',
                      background: '#ffffff',
                    }}
                  >
                    {SHEET_SIZES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ fontSize: '12px' }}>
                  <div style={{ marginBottom: '4px', fontWeight: 500 }}>Board Material</div>
                  <select
                    value={materialId}
                    onChange={(e) => setMaterialId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      border: '1px solid var(--hairline-strong)',
                      background: '#ffffff',
                    }}
                  >
                    {MATERIAL_PRESETS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({sym}
                        {currency === 'INR' ? m.priceInrPerSheet : m.priceUsdPerSheet}/sheet)
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ fontSize: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 500 }}>Saw Blade Kerf</span>
                    <span className="mono" style={{ fontWeight: 600 }}>
                      {kerfMm.toFixed(1)} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={8}
                    step={0.2}
                    value={kerfMm}
                    onChange={(e) => setKerfMm(parseFloat(e.target.value))}
                    style={{ width: '100%', accentColor: '#0a0a0c' }}
                  />
                </label>
              </div>
            </div>

            {/* Editable Cut-List Table */}
            <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px',
                }}
              >
                <span className="eyebrow">02 · CUT-LIST PARTS ({parts.length})</span>
                <button
                  type="button"
                  onClick={handleAddPart}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: '#0a0a0c',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '5px',
                    padding: '4px 9px',
                    fontSize: '11px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={12} />
                  <span>Add Part</span>
                </button>
              </div>

              <div style={{ display: 'grid', gap: '8px', maxHeight: '440px', overflowY: 'auto', paddingRight: '2px' }}>
                {parts.map((part) => (
                  <div
                    key={part.id}
                    style={{
                      border: '1px solid var(--hairline)',
                      borderRadius: '8px',
                      padding: '10px',
                      background: '#f8f9fa',
                      display: 'grid',
                      gap: '7px',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input
                        type="text"
                        value={part.name}
                        aria-label="Part name"
                        onChange={(e) => handleUpdatePart(part.id, { name: e.target.value })}
                        style={{
                          flex: 1,
                          padding: '5px 8px',
                          fontSize: '12px',
                          fontWeight: 600,
                          borderRadius: '5px',
                          border: '1px solid var(--hairline-strong)',
                          background: '#ffffff',
                        }}
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${part.name}`}
                        onClick={() => handleDeletePart(part.id)}
                        style={{
                          background: '#ffffff',
                          border: '1px solid var(--hairline-strong)',
                          borderRadius: '5px',
                          padding: '5px',
                          color: '#6e7179',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 0.7fr', gap: '6px' }}>
                      <label className="mono" style={{ fontSize: '10px', color: '#6e7179' }}>
                        L (mm)
                        <input
                          type="number"
                          min={30}
                          max={3050}
                          value={part.lengthMm}
                          onChange={(e) =>
                            handleUpdatePart(part.id, {
                              lengthMm: Math.max(20, parseInt(e.target.value || '0', 10)),
                            })
                          }
                          style={{
                            width: '100%',
                            marginTop: '2px',
                            padding: '4px 6px',
                            borderRadius: '4px',
                            border: '1px solid var(--hairline-strong)',
                            fontSize: '11.5px',
                          }}
                        />
                      </label>

                      <label className="mono" style={{ fontSize: '10px', color: '#6e7179' }}>
                        W (mm)
                        <input
                          type="number"
                          min={30}
                          max={1830}
                          value={part.widthMm}
                          onChange={(e) =>
                            handleUpdatePart(part.id, {
                              widthMm: Math.max(20, parseInt(e.target.value || '0', 10)),
                            })
                          }
                          style={{
                            width: '100%',
                            marginTop: '2px',
                            padding: '4px 6px',
                            borderRadius: '4px',
                            border: '1px solid var(--hairline-strong)',
                            fontSize: '11.5px',
                          }}
                        />
                      </label>

                      <label className="mono" style={{ fontSize: '10px', color: '#6e7179' }}>
                        Qty
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={part.qty}
                          onChange={(e) =>
                            handleUpdatePart(part.id, {
                              qty: Math.max(1, parseInt(e.target.value || '1', 10)),
                            })
                          }
                          style={{
                            width: '100%',
                            marginTop: '2px',
                            padding: '4px 6px',
                            borderRadius: '4px',
                            border: '1px solid var(--hairline-strong)',
                            fontSize: '11.5px',
                          }}
                        />
                      </label>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '11px',
                      }}
                    >
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={part.grainLocked}
                          onChange={(e) =>
                            handleUpdatePart(part.id, { grainLocked: e.target.checked })
                          }
                        />
                        <span>Grain Lock (No 90° rotate)</span>
                      </label>

                      <label className="mono" style={{ fontSize: '10px', color: '#52555e' }}>
                        Edge:{' '}
                        <select
                          value={part.edgeBandSides}
                          onChange={(e) =>
                            handleUpdatePart(part.id, { edgeBandSides: parseInt(e.target.value, 10) })
                          }
                          style={{
                            border: '1px solid var(--hairline-strong)',
                            borderRadius: '4px',
                            padding: '1px 4px',
                            fontSize: '10.5px',
                          }}
                        >
                          {[0, 1, 2, 3, 4].map((s) => (
                            <option key={s} value={s}>
                              {s} sides
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Stage */}
          <div style={{ display: 'grid', gap: '18px', minWidth: 0 }}>
            {/* Oversized Part Warning */}
            {packResult.oversizedParts.length > 0 && (
              <div
                style={{
                  background: '#0a0a0c',
                  color: '#ffffff',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11.5px',
                }}
              >
                WARNING: Exceeds sheet size ({sheetSpec.w}×{sheetSpec.h}mm):{' '}
                {packResult.oversizedParts.join(', ')}
              </div>
            )}

            {/* 4 KPI Strip */}
            <div className="kpi-grid">
              <div className="panel-card" style={{ padding: '16px' }}>
                <div className="eyebrow">SHEETS REQUIRED</div>
                <div style={{ fontSize: '30px', fontWeight: 600, letterSpacing: '-0.03em', marginTop: '6px' }}>
                  {packResult.sheetCount}
                </div>
                <div className="mono" style={{ fontSize: '10.5px', marginTop: '4px', color: '#52555e' }}>
                  {packResult.sheetsSaved > 0
                    ? `Saves ${packResult.sheetsSaved} vs FFDH (${packResult.baselineSheetCount})`
                    : `Matches FFDH (${packResult.baselineSheetCount})`}
                </div>
              </div>

              <div className="panel-card" style={{ padding: '16px' }}>
                <div className="eyebrow">UTILIZATION</div>
                <div style={{ fontSize: '30px', fontWeight: 600, letterSpacing: '-0.03em', marginTop: '6px' }}>
                  {packResult.totalUtilizationPct}%
                </div>
                <div className="mono" style={{ fontSize: '10.5px', marginTop: '4px', color: '#6e7179' }}>
                  {packResult.wastePct}% kerf &amp; offcuts
                </div>
              </div>

              <div className="panel-card" style={{ padding: '16px' }}>
                <div className="eyebrow">EDGE BANDING</div>
                <div style={{ fontSize: '30px', fontWeight: 600, letterSpacing: '-0.03em', marginTop: '6px' }}>
                  {packResult.edgeBandingMeters} m
                </div>
                <div className="mono" style={{ fontSize: '10.5px', marginTop: '4px', color: '#6e7179' }}>
                  PVC tape for {batchQty} unit{batchQty > 1 ? 's' : ''}
                </div>
              </div>

              <div className="panel-card" style={{ padding: '16px', background: '#0a0a0c', color: '#ffffff' }}>
                <div className="eyebrow" style={{ color: '#9ca0a9' }}>
                  UNIT COGS ({batchQty}× RUN)
                </div>
                <div style={{ fontSize: '30px', fontWeight: 600, letterSpacing: '-0.03em', marginTop: '6px' }}>
                  {fmtMoney(unitCogs)}
                </div>
                <div className="mono" style={{ fontSize: '10.5px', marginTop: '4px', color: '#b0b4bd' }}>
                  B2B {fmtMoney(b2bPrice)} · B2C {fmtMoney(b2cPrice)}
                </div>
              </div>
            </div>

            {/* Viewport Card: 2D Cut-Sheets vs 3D Stack */}
            <div className="panel-card" style={{ padding: '18px' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '14px',
                }}
              >
                <div>
                  <span className="eyebrow">OPTIMIZED CUTTING LAYOUT</span>
                  <div className="mono" style={{ fontSize: '11.5px', color: '#52555e', marginTop: '3px' }}>
                    Solver: {packResult.algorithmName} · Kerf {kerfMm.toFixed(1)}mm
                  </div>
                </div>

                <div
                  className="no-print"
                  style={{
                    display: 'inline-flex',
                    background: '#eceef1',
                    borderRadius: '6px',
                    padding: '2px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('2d')}
                    className="mono"
                    style={{
                      border: 'none',
                      borderRadius: '4px',
                      padding: '6px 11px',
                      fontSize: '11px',
                      fontWeight: 600,
                      background: viewMode === '2d' ? '#0a0a0c' : 'transparent',
                      color: viewMode === '2d' ? '#ffffff' : '#52555e',
                      cursor: 'pointer',
                    }}
                  >
                    2D BLUEPRINTS ({packResult.sheetCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className="mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '6px 11px',
                      fontSize: '11px',
                      fontWeight: 600,
                      background: viewMode === '3d' ? '#0a0a0c' : 'transparent',
                      color: viewMode === '3d' ? '#ffffff' : '#52555e',
                      cursor: 'pointer',
                    }}
                  >
                    <Layers size={12} />
                    <span>3D STACK</span>
                  </button>
                </div>
              </div>

              {viewMode === '2d' ? (
                <div style={{ display: 'grid', gap: '16px' }}>
                  {packResult.sheets.map((sheet) => (
                    <SheetBlueprintSVG
                      key={sheet.sheetIndex}
                      sheet={sheet}
                      sheetW={sheetSpec.w}
                      sheetH={sheetSpec.h}
                    />
                  ))}
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div
                      className="mono"
                      style={{
                        height: '360px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        color: '#6e7179',
                      }}
                    >
                      Loading 3D sheet preview…
                    </div>
                  }
                >
                  <SheetStack3D
                    sheets={packResult.sheets}
                    sheetW={sheetSpec.w}
                    sheetH={sheetSpec.h}
                    thicknessMm={material.thicknessMm}
                  />
                </Suspense>
              )}
            </div>

            {/* Bottom Row: BOM Economics + Python OR Benchmark Table */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                gap: '16px',
              }}
            >
              {/* Unit Economics */}
              <div className="panel-card" style={{ padding: '20px' }}>
                <div className="eyebrow">BILL OF MATERIALS &amp; PRICING</div>
                <h3 style={{ fontSize: '17px', fontWeight: 600, margin: '6px 0 12px 0' }}>
                  Batch Economics ({batchQty} Unit{batchQty > 1 ? 's' : ''})
                </h3>
                <div style={{ borderTop: '1px solid var(--hairline)' }}>
                  {[
                    ['Raw Board Sheets', `${packResult.sheetCount} × ${fmtMoney(sheetPrice)} = ${fmtMoney(totalBoardCost)}`],
                    ['PVC Edge Banding', `${packResult.edgeBandingMeters}m = ${fmtMoney(totalEdgeCost)}`],
                    ['Hardware & Fasteners', `${fmtMoney(hardwarePerUnit * batchQty)} (${fmtMoney(hardwarePerUnit)}/unit)`],
                    ['Fabrication & Assembly', `${fmtMoney(laborPerUnit * batchQty)} (${jobMeta.laborHours}h/unit)`],
                    ['B2B Wholesale (28% margin)', `${fmtMoney(b2bPrice)} / unit`],
                    ['B2C Retail (58% margin)', `${fmtMoney(b2cPrice)} / unit`],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      className="mono"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '8px 0',
                        borderBottom: '1px solid var(--hairline)',
                        fontSize: '11.5px',
                      }}
                    >
                      <span style={{ color: '#6e7179' }}>{k}</span>
                      <span style={{ fontWeight: 600, textAlign: 'right' }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Python OR Benchmarks */}
              <div className="panel-card" style={{ padding: '20px' }}>
                <div className="eyebrow">
                  PYTHON OR BENCHMARKS (N={PACKER_BENCHMARKS.trials} JOBS)
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: 600, margin: '6px 0 12px 0' }}>
                  2D Guillotine Packing Evaluation
                </h3>
                <div style={{ borderTop: '1px solid var(--hairline)' }}>
                  {Object.entries(PACKER_BENCHMARKS.algorithms).map(([algo, stat]) => (
                    <div
                      key={algo}
                      className="mono"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '10px',
                        padding: '9px 0',
                        borderBottom: '1px solid var(--hairline)',
                        fontSize: '11px',
                        fontWeight: algo === 'MultiHeuristic_Portfolio' ? 600 : 400,
                        color: algo === 'MultiHeuristic_Portfolio' ? '#0a0a0c' : '#6e7179',
                      }}
                    >
                      <span>{algo}</span>
                      <span>
                        {stat.avg_utilization_pct}% util · {stat.sheets_saved_vs_baseline_pct}% saved
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: '14px' }} className="no-print">
                  <a
                    href="https://github.com/gpathak729/cutgrid-bom-optimizer"
                    target="_blank"
                    rel="noreferrer"
                    className="mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11.5px',
                      color: '#0a0a0c',
                      textDecoration: 'underline',
                    }}
                  >
                    <span>github.com/gpathak729/cutgrid-bom-optimizer</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
