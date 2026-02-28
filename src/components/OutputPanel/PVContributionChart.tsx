import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useDCF } from '../../context/DCFContext.js';

export function PVContributionChart() {
  const { inputs, output } = useDCF();
  const r = output.result;
  if (!r) return null;

  const unitLabel = inputs.units === 'thousands' ? 'K' : inputs.units === 'millions' ? 'M' : 'B';

  const data = [
    ...r.projections.map(p => ({
      name: `Yr ${p.year}`,
      value: p.pvFCF,
      isTV: false,
    })),
    { name: 'PV(TV)', value: r.pvTerminalValue, isTV: true },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">
        PV Contribution ({inputs.currency} {unitLabel})
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip formatter={(val) => Number(val).toFixed(2)} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.isTV ? '#6366f1' : '#3b82f6'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
