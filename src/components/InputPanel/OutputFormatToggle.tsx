import { useDCF } from '../../context/DCFContext.js';
import { Toggle } from '../ui/Toggle.js';

export function OutputFormatToggle() {
  const { inputs, setInput } = useDCF();

  return (
    <Toggle
      label="Output Format"
      options={[
        { value: 'price', label: 'Price / Share' },
        { value: 'marketCap', label: 'Market Cap' },
      ]}
      value={inputs.outputFormat}
      onChange={v => setInput('outputFormat', v)}
    />
  );
}
