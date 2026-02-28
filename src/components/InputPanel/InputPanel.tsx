import { useDCF } from '../../context/DCFContext.js';
import { GlobalSettings } from './GlobalSettings.js';
import { OutputFormatToggle } from './OutputFormatToggle.js';
import { CapitalStructure } from './CapitalStructure.js';
import { MarketComparison } from './MarketComparison.js';
import { ForecastSettings } from './ForecastSettings.js';
import { GrowthAssumptions } from './GrowthAssumptions.js';
import { CashConversion } from './CashConversion.js';
import { TerminalValue } from './TerminalValue.js';

export function InputPanel() {
  const { output } = useDCF();

  return (
    <aside className="w-[380px] min-w-[380px] h-screen overflow-y-auto bg-white border-r border-slate-200 p-4">
      <h2 className="text-lg font-bold text-slate-800 mb-4">DCF Model Inputs</h2>

      <GlobalSettings />
      <OutputFormatToggle />
      <CapitalStructure />
      <MarketComparison />
      <ForecastSettings />
      <GrowthAssumptions />
      <CashConversion />
      <TerminalValue />

      {output.errors.length > 0 && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <h4 className="text-xs font-semibold text-red-700 mb-1">Errors</h4>
          {output.errors.map((e, i) => (
            <p key={i} className="text-xs text-red-600">{e.message}</p>
          ))}
        </div>
      )}

      {output.warnings.length > 0 && (
        <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-md">
          <h4 className="text-xs font-semibold text-amber-700 mb-1">Warnings</h4>
          {output.warnings.map((w, i) => (
            <p key={i} className="text-xs text-amber-600">{w.message}</p>
          ))}
        </div>
      )}
    </aside>
  );
}
