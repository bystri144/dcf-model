import { useDCF } from '../../context/DCFContext.js';
import { Select } from '../ui/Select.js';
import { CURRENCIES } from '../../calc/types.js';

const currencyOptions = CURRENCIES.map(c => ({ value: c, label: c }));
const unitOptions = [
  { value: 'thousands', label: 'Thousands' },
  { value: 'millions', label: 'Millions' },
  { value: 'billions', label: 'Billions' },
];
const basisOptions = [
  { value: 'LTM', label: 'LTM' },
  { value: 'LastFY', label: 'Last FY' },
];

export function GlobalSettings() {
  const { inputs, setInput } = useDCF();

  return (
    <div className="grid grid-cols-3 gap-2">
      <Select
        label="Currency"
        value={inputs.currency}
        onChange={v => setInput('currency', v)}
        options={currencyOptions}
      />
      <Select
        label="Units"
        value={inputs.units}
        onChange={v => setInput('units', v)}
        options={unitOptions}
      />
      <Select
        label="Rev. Basis"
        value={inputs.revenueBasis}
        onChange={v => setInput('revenueBasis', v)}
        options={basisOptions}
      />
    </div>
  );
}
