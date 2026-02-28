import { useDCF, formatValue } from '../../context/DCFContext.js';

export function ValueBridge() {
  const { inputs, output } = useDCF();
  const r = output.result;
  if (!r) return null;

  const unitLabel = inputs.units === 'thousands' ? 'K' : inputs.units === 'millions' ? 'M' : 'B';
  const fmt = (v: number) => formatValue(v, inputs.currency, inputs.units);

  const pvFCFSum = r.projections.reduce((sum, p) => sum + p.pvFCF, 0);

  const items = [
    { label: 'PV of FCFs', value: pvFCFSum, color: 'bg-blue-100 text-blue-700' },
    { label: 'PV of Terminal Value', value: r.pvTerminalValue, color: 'bg-indigo-100 text-indigo-700' },
    { label: 'Enterprise Value', value: r.enterpriseValue, color: 'bg-slate-100 text-slate-700 font-bold' },
    { label: `(–) Net Debt`, value: inputs.netDebt, color: 'bg-orange-100 text-orange-700' },
    { label: 'Equity Value', value: r.equityValue, color: 'bg-emerald-100 text-emerald-700 font-bold' },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">Valuation Bridge ({inputs.currency} {unitLabel})</h3>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className={`flex justify-between items-center px-3 py-2 rounded-lg text-sm ${item.color}`}>
            <span>{item.label}</span>
            <span className="font-mono">{fmt(item.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
