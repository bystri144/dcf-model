import { useDCF } from '../../context/DCFContext.js';
import { NumberInput } from '../ui/NumberInput.js';
import { Toggle } from '../ui/Toggle.js';
import { Select } from '../ui/Select.js';
import { SectionHeader } from '../ui/SectionHeader.js';
import { SECTOR_WACC, SECTOR_OPTIONS } from '../../data/sectorWacc.js';

export function ForecastSettings() {
  const { inputs, setInput, setHorizon, setSector } = useDCF();

  const sectorEntry = inputs.sector ? SECTOR_WACC[inputs.sector] : null;
  const regionKey = inputs.sectorRegion === 'EU' ? 'eu' : 'us';
  const sectorWacc = sectorEntry?.[regionKey];
  const euUnavailable = inputs.sector && inputs.sectorRegion === 'EU' && sectorEntry?.eu == null;

  const handleSectorChange = (sector: string) => {
    setSector(sector, inputs.sectorRegion);
  };

  const handleRegionChange = (region: string) => {
    setSector(inputs.sector, region as 'US' | 'EU');
  };

  return (
    <>
      <SectionHeader title="Forecast Settings" />
      <NumberInput
        label={`Revenue (${inputs.revenueBasis === 'LTM' ? 'LTM' : 'Last FY'})`}
        value={inputs.revenue0}
        onChange={v => setInput('revenue0', v)}
        suffix={`${inputs.currency} ${inputs.units === 'thousands' ? 'K' : inputs.units === 'millions' ? 'M' : 'B'}`}
        step={1}
      />
      <Toggle
        label="Forecast Horizon"
        options={[
          { value: '5', label: '5 Years' },
          { value: '10', label: '10 Years' },
        ]}
        value={String(inputs.forecastHorizon)}
        onChange={v => setHorizon(Number(v) as 5 | 10)}
      />

      <Select
        label="Industry Sector"
        value={inputs.sector}
        onChange={handleSectorChange}
        options={SECTOR_OPTIONS}
      />

      {inputs.sector && (
        <Toggle
          label="Region"
          options={[
            { value: 'US', label: 'US' },
            { value: 'EU', label: 'Europe' },
          ]}
          value={inputs.sectorRegion}
          onChange={handleRegionChange}
        />
      )}

      <NumberInput
        label="WACC"
        value={inputs.wacc}
        onChange={v => setInput('wacc', v)}
        suffix="%"
        tooltip="Weighted Average Cost of Capital. Must be greater than 0%."
        error={inputs.wacc <= 0 ? 'WACC must be greater than 0%.' : undefined}
        warning={euUnavailable ? 'EU data not available for this sector.' : undefined}
      />
      {inputs.sector && sectorWacc != null && (
        <p className="text-xs text-slate-500 -mt-2 mb-3">
          Damodaran (Jan 2026) &middot; {inputs.sector}, {inputs.sectorRegion}: {sectorWacc}%
        </p>
      )}
    </>
  );
}
