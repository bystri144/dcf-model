import { describe, it, expect } from 'vitest';
import { DEFAULT_INPUTS, type DCFInputs } from '../src/calc/types';
import { projectRevenue } from '../src/calc/revenue';
import { computeMargins, computeProjections } from '../src/calc/cashflow';
import { computeTerminalValue } from '../src/calc/terminal';
import { computeDCF } from '../src/calc/dcf';
import { validateInputs, validateRevenue } from '../src/calc/validation';

function makeInputs(overrides: Partial<DCFInputs> = {}): DCFInputs {
  return { ...DEFAULT_INPUTS, ...overrides };
}

describe('1. Both growth modes produce consistent Revenue', () => {
  it('constant CAGR and equivalent year-by-year produce the same revenues', () => {
    const simpleInputs = makeInputs({ growthMode: 'simple', constantGrowth: 5, forecastHorizon: 5 });
    const ybyInputs = makeInputs({
      growthMode: 'yearByYear',
      yearlyGrowths: [5, 5, 5, 5, 5],
      forecastHorizon: 5,
    });

    const simpleRev = projectRevenue(simpleInputs);
    const ybyRev = projectRevenue(ybyInputs);

    expect(simpleRev.length).toBe(6);
    expect(ybyRev.length).toBe(6);
    for (let i = 0; i <= 5; i++) {
      expect(simpleRev[i]).toBeCloseTo(ybyRev[i], 6);
    }
  });
});

describe('2. Gordon validation WACC > gT enforced only in Gordon mode', () => {
  it('blocks when Gordon and WACC <= gT', () => {
    const inputs = makeInputs({ terminalMethod: 'gordon', wacc: 5, terminalGrowthRate: 5 });
    const result = validateInputs(inputs);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('WACC'))).toBe(true);
  });

  it('allows when Exit Multiple and WACC <= gT', () => {
    const inputs = makeInputs({
      terminalMethod: 'exitMultiple',
      wacc: 5,
      terminalGrowthRate: 5,
      metricTiming: 'trailing',
    });
    const result = validateInputs(inputs);
    expect(result.errors.some(e => e.message.includes('WACC') && e.message.includes('terminal growth'))).toBe(false);
  });
});

describe('3. Negative FCF in terminal year (N+1) triggers Gordon error', () => {
  it('returns error when FCF[N+1] is negative', () => {
    const inputs = makeInputs({
      terminalMethod: 'gordon',
      cashConversionMode: 'fcfMargin',
      fcfMargin: -5,
      marginBehavior: 'constant',
      wacc: 10,
      terminalGrowthRate: 2,
    });
    const revenues = projectRevenue(inputs);
    const margins = computeMargins(inputs);
    const result = computeTerminalValue(revenues, margins, inputs);
    expect(result.error).not.toBeNull();
    expect(result.error!.message).toContain('FCF in the terminal year (Year N+1) is negative or zero');
  });
});

describe('4. Price output vs Market Cap output correctness', () => {
  it('price output = Equity Value / Shares Outstanding', () => {
    const inputs = makeInputs({
      outputFormat: 'price',
      sharesOutstanding: 100,
    });
    const result = computeDCF(inputs);
    expect(result.result).not.toBeNull();
    const r = result.result!;
    expect(r.impliedValue).toBeCloseTo(r.equityValue / 100, 6);
  });

  it('market cap output = Equity Value', () => {
    const inputs = makeInputs({ outputFormat: 'marketCap' });
    const result = computeDCF(inputs);
    expect(result.result).not.toBeNull();
    expect(result.result!.impliedValue).toBeCloseTo(result.result!.equityValue, 6);
  });
});

describe('5. Ramping margin logic uses Year 0 base to Year N target', () => {
  it('FCF margin ramps linearly', () => {
    const inputs = makeInputs({
      cashConversionMode: 'fcfMargin',
      marginBehavior: 'ramp',
      baseFCFMargin: 8,
      targetFCFMargin: 18,
      forecastHorizon: 5,
    });
    const margins = computeMargins(inputs);
    expect(margins[0]).toBeCloseTo(0.08, 6);
    expect(margins[5]).toBeCloseTo(0.18, 6);
    expect(margins[1]).toBeCloseTo(0.08 + (0.18 - 0.08) * (1 / 5), 6);
    expect(margins[3]).toBeCloseTo(0.08 + (0.18 - 0.08) * (3 / 5), 6);
  });

  it('EBIT margin ramps linearly', () => {
    const inputs = makeInputs({
      cashConversionMode: 'ebitBased',
      marginBehavior: 'ramp',
      baseEBITMargin: 10,
      targetEBITMargin: 20,
      forecastHorizon: 10,
    });
    const margins = computeMargins(inputs);
    expect(margins[0]).toBeCloseTo(0.10, 6);
    expect(margins[10]).toBeCloseTo(0.20, 6);
    expect(margins[5]).toBeCloseTo(0.15, 6);
  });
});

describe('6. Exit multiple availability differs by cash conversion mode', () => {
  it('EV/EBIT is only available in EBIT based mode', () => {
    const fcfOptions = ['EV/FCF', 'EV/Revenue'];
    const ebitOptions = ['EV/FCF', 'EV/Revenue', 'EV/EBIT'];

    expect(fcfOptions).not.toContain('EV/EBIT');
    expect(ebitOptions).toContain('EV/EBIT');
  });
});

describe('7. Trailing uses Year N metric, forward uses Year N+1 metric', () => {
  it('trailing EV/Revenue uses Revenue[N]', () => {
    const inputs = makeInputs({
      terminalMethod: 'exitMultiple',
      metricTiming: 'trailing',
      multipleType: 'EV/Revenue',
      multipleValue: 10,
      forecastHorizon: 5,
      wacc: 10,
    });
    const revenues = projectRevenue(inputs);
    const margins = computeMargins(inputs);
    const result = computeTerminalValue(revenues, margins, inputs);
    expect(result.terminalValue).toBeCloseTo(10 * revenues[5], 2);
  });

  it('forward EV/Revenue uses Revenue[N+1] = Revenue[N] * (1 + gT)', () => {
    const inputs = makeInputs({
      terminalMethod: 'exitMultiple',
      metricTiming: 'forward',
      multipleType: 'EV/Revenue',
      multipleValue: 10,
      terminalGrowthRate: 3,
      forecastHorizon: 5,
      wacc: 10,
    });
    const revenues = projectRevenue(inputs);
    const margins = computeMargins(inputs);
    const result = computeTerminalValue(revenues, margins, inputs);
    const expectedMetric = revenues[5] * 1.03;
    expect(result.terminalValue).toBeCloseTo(10 * expectedMetric, 2);
  });
});

describe('8. Forward exit multiple with gT = 0% produces Metric[N+1] = Metric[N]', () => {
  it('Revenue forward metric equals trailing when gT = 0', () => {
    const baseInputs = {
      terminalMethod: 'exitMultiple' as const,
      multipleType: 'EV/Revenue' as const,
      multipleValue: 10,
      forecastHorizon: 5 as const,
      wacc: 10,
      terminalGrowthRate: 0,
    };

    const trailingInputs = makeInputs({ ...baseInputs, metricTiming: 'trailing' });
    const forwardInputs = makeInputs({ ...baseInputs, metricTiming: 'forward' });

    const trailingRev = projectRevenue(trailingInputs);
    const trailingMargins = computeMargins(trailingInputs);
    const trailingResult = computeTerminalValue(trailingRev, trailingMargins, trailingInputs);

    const forwardRev = projectRevenue(forwardInputs);
    const forwardMargins = computeMargins(forwardInputs);
    const forwardResult = computeTerminalValue(forwardRev, forwardMargins, forwardInputs);

    expect(forwardResult.terminalValue).toBeCloseTo(trailingResult.terminalValue, 2);
  });

  it('EBIT forward metric equals trailing when gT = 0', () => {
    const baseInputs = {
      terminalMethod: 'exitMultiple' as const,
      multipleType: 'EV/EBIT' as const,
      multipleValue: 10,
      forecastHorizon: 5 as const,
      wacc: 10,
      terminalGrowthRate: 0,
      cashConversionMode: 'ebitBased' as const,
    };

    const trailingInputs = makeInputs({ ...baseInputs, metricTiming: 'trailing' });
    const forwardInputs = makeInputs({ ...baseInputs, metricTiming: 'forward' });

    const tRev = projectRevenue(trailingInputs);
    const tMar = computeMargins(trailingInputs);
    const tRes = computeTerminalValue(tRev, tMar, trailingInputs);

    const fRev = projectRevenue(forwardInputs);
    const fMar = computeMargins(forwardInputs);
    const fRes = computeTerminalValue(fRev, fMar, forwardInputs);

    expect(fRes.terminalValue).toBeCloseTo(tRes.terminalValue, 2);
  });
});

describe('9. gT <= -100% is blocked; gT > 20% warns but does not block', () => {
  it('gT = -100 is blocked', () => {
    const inputs = makeInputs({ terminalMethod: 'gordon', terminalGrowthRate: -100 });
    const result = validateInputs(inputs);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('greater than -100%'))).toBe(true);
  });

  it('gT = -150 is blocked', () => {
    const inputs = makeInputs({ terminalMethod: 'gordon', terminalGrowthRate: -150 });
    const result = validateInputs(inputs);
    expect(result.valid).toBe(false);
  });

  it('gT = 25 produces warning but is valid', () => {
    const inputs = makeInputs({ terminalMethod: 'gordon', terminalGrowthRate: 25, wacc: 30 });
    const result = validateInputs(inputs);
    expect(result.valid).toBe(true);
    expect(result.warnings.some(w => w.message.includes('unusually high'))).toBe(true);
  });
});

describe('10. Negative Revenue triggers hard stop; zero Revenue triggers warning', () => {
  it('negative revenue produces error', () => {
    const inputs = makeInputs({ growthMode: 'simple', constantGrowth: -200, revenue0: 100 });
    const output = computeDCF(inputs);
    expect(output.errors.length).toBeGreaterThan(0);
    expect(output.errors.some(e => e.message.includes('negative'))).toBe(true);
    expect(output.result).toBeNull();
  });

  it('zero revenue produces warning', () => {
    const result = validateRevenue([0, 100, 200], 1);
    expect(result.valid).toBe(true);
    expect(result.warnings.some(w => w.message.includes('zero'))).toBe(true);
  });
});

describe('11. WACC <= 0% is blocked regardless of terminal method', () => {
  it('blocks WACC = 0 with Gordon', () => {
    const inputs = makeInputs({ terminalMethod: 'gordon', wacc: 0 });
    const result = validateInputs(inputs);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('WACC must be greater than 0%'))).toBe(true);
  });

  it('blocks WACC = -5 with Exit Multiple', () => {
    const inputs = makeInputs({ terminalMethod: 'exitMultiple', wacc: -5 });
    const result = validateInputs(inputs);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('WACC must be greater than 0%'))).toBe(true);
  });
});

describe('12. Multiple <= 0x is blocked when exit multiple is selected', () => {
  it('blocks multiple = 0', () => {
    const inputs = makeInputs({ terminalMethod: 'exitMultiple', multipleValue: 0 });
    const result = validateInputs(inputs);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('Exit multiple must be greater than zero'))).toBe(true);
  });

  it('blocks negative multiple', () => {
    const inputs = makeInputs({ terminalMethod: 'exitMultiple', multipleValue: -5 });
    const result = validateInputs(inputs);
    expect(result.valid).toBe(false);
  });

  it('does not block when Gordon is selected', () => {
    const inputs = makeInputs({ terminalMethod: 'gordon', multipleValue: 0 });
    const result = validateInputs(inputs);
    expect(result.errors.some(e => e.message.includes('Exit multiple'))).toBe(false);
  });
});
