import { useDCF, formatValue } from '../../context/DCFContext.js';
import { useMemo } from 'react';

function interpolateColor(ratio: number): string {
  // ratio 0 = red, 0.5 = white, 1 = green
  const clamped = Math.max(0, Math.min(1, ratio));
  if (clamped <= 0.5) {
    const t = clamped / 0.5;
    const r = 239;
    const g = Math.round(68 + (255 - 68) * t);
    const b = Math.round(68 + (255 - 68) * t);
    return `rgb(${r},${g},${b})`;
  } else {
    const t = (clamped - 0.5) / 0.5;
    const r = Math.round(255 - (255 - 34) * t);
    const g = Math.round(255 - (255 - 197) * t);
    const b = Math.round(255 - (255 - 94) * t);
    return `rgb(${r},${g},${b})`;
  }
}

export function SensitivityHeatmap() {
  const { inputs, output, sensitivityGrid: grid } = useDCF();
  if (!output.result || grid.cells.length === 0) return null;

  const { minVal, maxVal } = useMemo(() => {
    let min = Infinity, max = -Infinity;
    for (const row of grid.cells) {
      for (const cell of row) {
        if (cell.value !== null) {
          if (cell.value < min) min = cell.value;
          if (cell.value > max) max = cell.value;
        }
      }
    }
    return { minVal: min, maxVal: max };
  }, [grid]);

  const range = maxVal - minVal;
  const isPrice = inputs.outputFormat === 'price';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
      <h3 className="text-sm font-semibold text-slate-700 mb-1">Sensitivity Analysis</h3>
      <p className="text-xs text-slate-400 mb-3">
        {isPrice ? 'Implied Price / Share' : 'Implied Market Cap'} &mdash; {grid.xLabel} vs {grid.yLabel}
      </p>
      <div className="overflow-x-auto">
        <table className="text-xs border-collapse w-full">
          <thead>
            <tr>
              <th className="p-2 text-left text-slate-500 border border-slate-200 bg-slate-50">
                {grid.yLabel} \ {grid.xLabel}
              </th>
              {grid.xValues.map((x, i) => (
                <th key={i} className="p-2 text-center text-slate-600 border border-slate-200 bg-slate-50 font-mono whitespace-nowrap">
                  {inputs.terminalMethod === 'gordon' || true
                    ? x.toFixed(1) + '%'
                    : x.toFixed(1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.cells.map((row, ri) => (
              <tr key={ri}>
                <td className="p-2 text-slate-600 font-mono border border-slate-200 bg-slate-50 whitespace-nowrap font-medium">
                  {inputs.terminalMethod === 'gordon'
                    ? grid.yValues[ri].toFixed(1) + '%'
                    : grid.yValues[ri].toFixed(1) + 'x'}
                </td>
                {row.map((cell, ci) => {
                  const bg = cell.value === null
                    ? '#e2e8f0'
                    : range > 0
                      ? interpolateColor((cell.value - minVal) / range)
                      : '#ffffff';

                  const textColor = cell.value === null ? '#94a3b8' : '#1e293b';

                  return (
                    <td
                      key={ci}
                      className={`p-2 text-center font-mono border border-slate-200 whitespace-nowrap
                        ${cell.isCurrentInput ? 'ring-2 ring-blue-500 ring-inset font-bold' : ''}`}
                      style={{ backgroundColor: bg, color: textColor }}
                    >
                      {cell.value === null
                        ? 'N/A'
                        : formatValue(cell.value, inputs.currency, inputs.units)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
