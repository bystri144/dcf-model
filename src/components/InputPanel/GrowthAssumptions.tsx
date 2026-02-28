import { useDCF } from '../../context/DCFContext.js';
import { NumberInput } from '../ui/NumberInput.js';
import { Toggle } from '../ui/Toggle.js';
import { SectionHeader } from '../ui/SectionHeader.js';

export function GrowthAssumptions() {
  const { inputs, setInput, setYearlyGrowth } = useDCF();

  return (
    <>
      <SectionHeader title="Revenue Growth" />
      <Toggle
        label="Growth Mode"
        options={[
          { value: 'simple', label: 'Constant CAGR' },
          { value: 'yearByYear', label: 'Year by Year' },
        ]}
        value={inputs.growthMode}
        onChange={v => setInput('growthMode', v)}
      />
      {inputs.growthMode === 'simple' ? (
        <NumberInput
          label="Revenue CAGR"
          value={inputs.constantGrowth}
          onChange={v => setInput('constantGrowth', v)}
          suffix="%"
        />
      ) : (
        <div className="space-y-1">
          {Array.from({ length: inputs.forecastHorizon }, (_, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-slate-500 w-12">Yr {i + 1}</span>
              <input
                type="number"
                value={inputs.yearlyGrowths[i] ?? 0}
                onChange={e => setYearlyGrowth(i, parseFloat(e.target.value) || 0)}
                step={0.1}
                className="flex-1 px-2 py-1 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-xs text-slate-400">%</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
