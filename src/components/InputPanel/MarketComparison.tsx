import { useDCF } from '../../context/DCFContext.js';
import { NumberInput } from '../ui/NumberInput.js';
import { SectionHeader } from '../ui/SectionHeader.js';

export function MarketComparison() {
  const { inputs, setInput } = useDCF();
  const unitLabel = inputs.units === 'thousands' ? 'K' : inputs.units === 'millions' ? 'M' : 'B';

  return (
    <>
      <SectionHeader title="Market Comparison (Optional)" />
      {inputs.outputFormat === 'price' ? (
        <NumberInput
          label="Market Price / Share"
          value={inputs.marketPrice}
          onChange={v => setInput('marketPrice', v || null)}
          suffix={inputs.currency}
          tooltip="Optional. Enter current market price to see upside/downside."
          step={0.01}
        />
      ) : (
        <NumberInput
          label="Market Cap"
          value={inputs.marketCap}
          onChange={v => setInput('marketCap', v || null)}
          suffix={`${inputs.currency} ${unitLabel}`}
          tooltip="Optional. Enter current market cap to see upside/downside."
          step={1}
        />
      )}
    </>
  );
}
