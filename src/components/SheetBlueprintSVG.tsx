import React, { useState } from 'react';
import { type PackedSheet, type PlacedRect } from '../utils/packingEngine';

interface SheetBlueprintSVGProps {
  sheet: PackedSheet;
  sheetW: number;
  sheetH: number;
}

export const SheetBlueprintSVG: React.FC<SheetBlueprintSVGProps> = ({
  sheet,
  sheetW,
  sheetH,
}) => {
  const [hoveredPart, setHoveredPart] = useState<PlacedRect | null>(null);

  const viewW = 760;
  const viewH = Math.round((sheetH / sheetW) * viewW);

  const sx = (mm: number) => (mm / sheetW) * viewW;
  const sy = (mm: number) => (mm / sheetH) * viewH;

  return (
    <div
      style={{
        border: '1px solid var(--hairline-strong)',
        borderRadius: '10px',
        padding: '14px',
        background: '#ffffff',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '10px',
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
        }}
      >
        <div style={{ fontWeight: 600, color: '#0a0a0c' }}>
          SHEET #{sheet.sheetIndex} · {sheetW} × {sheetH} mm
        </div>
        <div style={{ color: '#52555e' }}>
          {hoveredPart ? (
            <span style={{ color: '#0a0a0c', fontWeight: 600 }}>
              {hoveredPart.name}: {Math.round(hoveredPart.w)}×{Math.round(hoveredPart.h)}mm @ (
              {Math.round(hoveredPart.x)}, {Math.round(hoveredPart.y)})
              {hoveredPart.rotated ? ' [ROTATED 90°]' : ''}
            </span>
          ) : (
            <span>
              {sheet.placed.length} cuts · {sheet.utilizationPct}% used
            </span>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${viewW} ${viewH}`}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          background: '#eceef1',
          border: '1.5px solid #0a0a0c',
        }}
      >
        <defs>
          <pattern id={`hatch-${sheet.sheetIndex}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(10,10,12,0.12)" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Usable Offcuts */}
        {sheet.offcuts
          .filter((o) => o.w >= 180 && o.h >= 180)
          .map((o, idx) => (
            <g key={`off-${idx}`}>
              <rect
                x={sx(o.x)}
                y={sy(o.y)}
                width={sx(o.w)}
                height={sy(o.h)}
                fill={`url(#hatch-${sheet.sheetIndex})`}
                stroke="rgba(10,10,12,0.22)"
                strokeDasharray="3 3"
              />
              {sx(o.w) > 64 && sy(o.h) > 26 && (
                <text
                  x={sx(o.x) + sx(o.w) / 2}
                  y={sy(o.y) + sy(o.h) / 2 + 3}
                  textAnchor="middle"
                  fill="#767880"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  OFFCUT {Math.round(o.w)}×{Math.round(o.h)}
                </text>
              )}
            </g>
          ))}

        {/* Placed Parts */}
        {sheet.placed.map((p, idx) => {
          const rx = sx(p.x);
          const ry = sy(p.y);
          const rw = sx(p.w);
          const rh = sy(p.h);
          const isHover = hoveredPart?.id === p.id;
          const shade = idx % 3 === 0 ? '#ffffff' : idx % 3 === 1 ? '#f8f9fa' : '#f1f3f5';

          return (
            <g
              key={p.id}
              onMouseEnter={() => setHoveredPart(p)}
              onMouseLeave={() => setHoveredPart(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={rx}
                y={ry}
                width={Math.max(1, rw)}
                height={Math.max(1, rh)}
                fill={isHover ? '#0a0a0c' : shade}
                stroke="#0a0a0c"
                strokeWidth={isHover ? '1.8' : '1'}
              />

              {rw > 46 && rh > 22 && (
                <text
                  x={rx + rw / 2}
                  y={ry + rh / 2 - (rh > 34 ? 4 : -3)}
                  textAnchor="middle"
                  fill={isHover ? '#ffffff' : '#0a0a0c'}
                  fontSize={rw > 90 ? '9.5' : '8'}
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {p.name.length > 18 ? `${p.name.slice(0, 16)}..` : p.name}
                </text>
              )}

              {rw > 54 && rh > 34 && (
                <text
                  x={rx + rw / 2}
                  y={ry + rh / 2 + 10}
                  textAnchor="middle"
                  fill={isHover ? '#d0d3db' : '#6e7179'}
                  fontSize="8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {Math.round(p.w)}×{Math.round(p.h)}
                  {p.rotated ? ' (R)' : ''}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
