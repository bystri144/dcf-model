import { useDCF } from '../../context/DCFContext.js';
import { NumberInput } from '../ui/NumberInput.js';
import { Toggle } from '../ui/Toggle.js';
import { Select } from '../ui/Select.js';
import { SectionHeader } from '../ui/SectionHeader.js';

export function TerminalValue() {
  const { inputs, setInput } = useDCF();
  const isGordon = inputs.terminalMethod === 'gordon';
  const isForward = inputs.metricTiming === 'forward';
  const showGT = isGordon || (!isGordon && isForward);

  const multipleTypeOptions = inputs.cashConversionMode === 'ebitBased'
    ? [
        { value: 'EV/FCF', label: 'EV / FCF' },
        { value: 'EV/Revenue', label: 'EV / Revenue' },
        { value: 'EV/EBIT', label: 'EV / EBIT' },
      ]
    : [
        { value: 'EV/FCF', label: 'EV / FCF' },
        { value: 'EV/Revenue', label: 'EV / Revenue' },
      ];

  let gTWarning: string | undefined;
  let gTError: string | undefined;
  if (showGT) {
    if (inputs.terminalGrowthRate <= -100) {
      gTError = 'Terminal growth rate must be greater than -100%.';
    } else if (isGordon && inputs.wacc > 0 && inputs.wacc <= inputs.terminalGrowthRate) {
      gTError = `WACC (${inputs.wacc}%) must exceed gT (${inputs.terminalGrowthRate}%).`;
    } else if (inputs.terminalGrowthRate > 20) {
      gTWarning = `Terminal growth rate of ${inputs.terminalGrowthRate}% is unusually high.`;
    } else if (inputs.terminalGrowthRate < -20) {
      gTWarning = `Terminal growth rate of ${inputs.terminalGrowthRate}% is unusually low.`;
    }
  }

  return (
    <>
      <SectionHeader title="Terminal Value" />
      <Toggle
        label="Method"
        options={[
          { value: 'gordon', label: 'Gordon Growth' },
          { value: 'exitMultiple', label: 'Exit Multiple' },
        ]}
        value={inputs.terminalMethod}
        onChange={v => setInput('terminalMethod', v)}
      />

      {showGT && (
        <NumberInput
          label="Terminal Growth Rate (gT)"
          value={inputs.terminalGrowthRate}
          onChange={v => setInput('terminalGrowthRate', v)}
          suffix="%"
          tooltip="Long-term sustainable growth rate used in Gordon Growth Model and forward exit multiple."
          error={gTError}
          warning={gTWarning}
        />
      )}

      {!isGordon && (
        <>
          <Toggle
            label="Metric Timing"
            options={[
              { value: 'trailing', label: `Trailing (Year ${inputs.forecastHorizon})` },
              { value: 'forward', label: `Forward (Year ${inputs.forecastHorizon + 1})` },
            ]}
            value={inputs.metricTiming}
            onChange={v => setInput('metricTiming', v)}
          />
          <Select
            label="Multiple Type"
            value={inputs.multipleType}
            onChange={v => setInput('multipleType', v)}
            options={multipleTypeOptions}
          />
          <NumberInput
            label="Multiple"
            value={inputs.multipleValue}
            onChange={v => setInput('multipleValue', v)}
            suffix="x"
            error={inputs.multipleValue <= 0 ? 'Exit multiple must be greater than zero.' : undefined}
          />
        </>
      )}
    </>
  );
}
