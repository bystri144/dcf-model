import { useDCF } from '../../context/DCFContext.js';
import { NumberInput } from '../ui/NumberInput.js';
import { Toggle } from '../ui/Toggle.js';
import { SectionHeader } from '../ui/SectionHeader.js';

export function CashConversion() {
  const { inputs, setInput } = useDCF();
  const isEBIT = inputs.cashConversionMode === 'ebitBased';

  return (
    <>
      <SectionHeader title="Cash Conversion" />
      <Toggle
        label="Mode"
        options={[
          { value: 'fcfMargin', label: 'FCF Margin' },
          { value: 'ebitBased', label: 'EBIT Based' },
        ]}
        value={inputs.cashConversionMode}
        onChange={v => {
          setInput('cashConversionMode', v);
          if (v === 'fcfMargin' && inputs.multipleType === 'EV/EBIT') {
            setInput('multipleType', 'EV/FCF');
          }
        }}
      />
      <Toggle
        label="Margin Behavior"
        options={[
          { value: 'constant', label: 'Constant' },
          { value: 'ramp', label: 'Ramp to Final' },
        ]}
        value={inputs.marginBehavior}
        onChange={v => setInput('marginBehavior', v)}
      />

      {!isEBIT ? (
        inputs.marginBehavior === 'constant' ? (
          <NumberInput
            label="FCF Margin"
            value={inputs.fcfMargin}
            onChange={v => setInput('fcfMargin', v)}
            suffix="%"
          />
        ) : (
          <>
            <NumberInput
              label="Base FCF Margin (Year 0)"
              value={inputs.baseFCFMargin}
              onChange={v => setInput('baseFCFMargin', v)}
              suffix="%"
            />
            <NumberInput
              label="Target FCF Margin (Year N)"
              value={inputs.targetFCFMargin}
              onChange={v => setInput('targetFCFMargin', v)}
              suffix="%"
            />
          </>
        )
      ) : (
        <>
          {inputs.marginBehavior === 'constant' ? (
            <NumberInput
              label="EBIT Margin"
              value={inputs.ebitMargin}
              onChange={v => setInput('ebitMargin', v)}
              suffix="%"
            />
          ) : (
            <>
              <NumberInput
                label="Base EBIT Margin (Year 0)"
                value={inputs.baseEBITMargin}
                onChange={v => setInput('baseEBITMargin', v)}
                suffix="%"
              />
              <NumberInput
                label="Target EBIT Margin (Year N)"
                value={inputs.targetEBITMargin}
                onChange={v => setInput('targetEBITMargin', v)}
                suffix="%"
              />
            </>
          )}
          <NumberInput
            label="Tax Rate"
            value={inputs.taxRate}
            onChange={v => setInput('taxRate', v)}
            suffix="%"
          />
          <NumberInput
            label="D&A (% of Revenue)"
            value={inputs.daPct}
            onChange={v => setInput('daPct', v)}
            suffix="%"
          />
          <NumberInput
            label="CapEx (% of Revenue)"
            value={inputs.capexPct}
            onChange={v => setInput('capexPct', v)}
            suffix="%"
          />
          <NumberInput
            label="NWC (% of Revenue)"
            value={inputs.nwcPct}
            onChange={v => setInput('nwcPct', v)}
            suffix="%"
            tooltip="Net Working Capital as % of Revenue. Increase in NWC reduces FCF."
          />
        </>
      )}
    </>
  );
}
