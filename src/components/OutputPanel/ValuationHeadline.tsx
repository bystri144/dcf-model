import { useDCF, formatValue } from '../../context/DCFContext.js';

export function ValuationHeadline() {
  const { inputs, output } = useDCF();
  const r = output.result;
  if (!r) return null;

  const unitLabel = inputs.units === 'thousands' ? 'K' : inputs.units === 'millions' ? 'M' : 'B';
  const isPrice = inputs.outputFormat === 'price';
  const label = isPrice ? 'Implied Price / Share' : 'Implied Market Cap';
  const suffix = isPrice ? inputs.currency : `${inputs.currency} ${unitLabel}`;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 mb-1">{label}</p>
          <p className="text-4xl font-bold text-slate-900">
            {formatValue(r.impliedValue, inputs.currency, inputs.units)}
            <span className="text-lg font-normal text-slate-400 ml-2">{suffix}</span>
          </p>
        </div>
        {r.upside !== null && (
          <div className={`px-4 py-2 rounded-lg text-right ${r.upside >= 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
            <p className="text-xs text-slate-500 mb-0.5">
              vs. Market {isPrice ? 'Price' : 'Cap'}
            </p>
            <p className={`text-2xl font-bold ${r.upside >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {r.upside >= 0 ? '+' : ''}{(r.upside * 100).toFixed(1)}%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
