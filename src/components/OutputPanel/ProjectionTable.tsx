import { useDCF, formatValue } from '../../context/DCFContext.js';

export function ProjectionTable() {
  const { inputs, output } = useDCF();
  const r = output.result;
  if (!r) return null;

  const isEBIT = inputs.cashConversionMode === 'ebitBased';
  const fmt = (v: number) => formatValue(v, inputs.currency, inputs.units);
  const unitLabel = inputs.units === 'thousands' ? 'K' : inputs.units === 'millions' ? 'M' : 'B';

  const zeroRevenueYears = new Set(
    output.warnings
      .filter(w => w.field?.startsWith('revenue_') && w.message.includes('zero'))
      .map(w => Number(w.field!.split('_')[1]))
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6 overflow-x-auto">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">
        Projection Table ({inputs.currency} {unitLabel})
      </h3>
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="text-left py-2 px-2 text-slate-500 font-medium">Year</th>
            {r.projections.map(p => (
              <th key={p.year} className={`text-right py-2 px-2 font-medium ${zeroRevenueYears.has(p.year) ? 'text-amber-600' : 'text-slate-500'}`}>
                {p.year}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          <Row label="Revenue" values={r.projections.map(p => fmt(p.revenue))} highlight={zeroRevenueYears} projections={r.projections} />
          <Row label="Growth %" values={r.projections.map(p => p.growthRate.toFixed(1) + '%')} highlight={zeroRevenueYears} projections={r.projections} />
          <Row label={isEBIT ? 'EBIT Margin %' : 'FCF Margin %'} values={r.projections.map(p => p.margin.toFixed(1) + '%')} highlight={zeroRevenueYears} projections={r.projections} />
          {isEBIT && (
            <>
              <Row label="EBIT" values={r.projections.map(p => fmt(p.ebit ?? 0))} highlight={zeroRevenueYears} projections={r.projections} />
              <Row label="NOPAT" values={r.projections.map(p => fmt(p.nopat ?? 0))} highlight={zeroRevenueYears} projections={r.projections} />
              <Row label="D&A" values={r.projections.map(p => fmt(p.da ?? 0))} highlight={zeroRevenueYears} projections={r.projections} />
              <Row label="CapEx" values={r.projections.map(p => fmt(p.capex ?? 0))} highlight={zeroRevenueYears} projections={r.projections} />
              <Row label="NWC" values={r.projections.map(p => fmt(p.nwc ?? 0))} highlight={zeroRevenueYears} projections={r.projections} />
              <Row label="ΔNWC" values={r.projections.map(p => fmt(p.deltaNWC ?? 0))} highlight={zeroRevenueYears} projections={r.projections} />
            </>
          )}
          <Row label="FCF" values={r.projections.map(p => fmt(p.fcf))} bold highlight={zeroRevenueYears} projections={r.projections} />
          <Row label="PV(FCF)" values={r.projections.map(p => fmt(p.pvFCF))} bold highlight={zeroRevenueYears} projections={r.projections} />
        </tbody>
      </table>
    </div>
  );
}

function Row({ label, values, bold, highlight, projections }: {
  label: string;
  values: string[];
  bold?: boolean;
  highlight: Set<number>;
  projections: { year: number }[];
}) {
  return (
    <tr>
      <td className={`py-1.5 px-2 text-slate-600 ${bold ? 'font-semibold' : ''}`}>{label}</td>
      {values.map((v, i) => (
        <td
          key={i}
          className={`text-right py-1.5 px-2 font-mono ${bold ? 'font-semibold text-slate-800' : 'text-slate-600'}
            ${highlight.has(projections[i].year) ? 'bg-amber-50' : ''}`}
        >
          {v}
        </td>
      ))}
    </tr>
  );
}
