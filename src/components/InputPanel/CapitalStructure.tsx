import { useDCF } from '../../context/DCFContext.js';
import { NumberInput } from '../ui/NumberInput.js';
import { SectionHeader } from '../ui/SectionHeader.js';

export function CapitalStructure() {
  const { inputs, setInput } = useDCF();
  const unitLabel = inputs.units === 'thousands' ? 'K' : inputs.units === 'millions' ? 'M' : 'B';

  return (
    <>
      <SectionHeader title="Capital Structure" />
      <NumberInput
        label="Net Debt"
        value={inputs.netDebt}
        onChange={v => setInput('netDebt', v)}
        suffix={`${inputs.currency} ${unitLabel}`}
        tooltip="Net Debt = Total Debt - Cash & Equivalents. Negative value means net cash, which increases Equity Value."
        step={1}
      />
      {inputs.outputFormat === 'price' && (
        <NumberInput
          label="Shares Outstanding"
          value={inputs.sharesOutstanding}
          onChange={v => setInput('sharesOutstanding', v)}
          suffix="shares"
          tooltip="Number of shares outstanding (not in currency units). Required for Price per Share output."
          min={0}
          step={1}
          error={inputs.sharesOutstanding <= 0 ? 'Must be greater than zero.' : undefined}
        />
      )}
    </>
  );
}
