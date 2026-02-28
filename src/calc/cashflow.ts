import type { DCFInputs, YearProjection } from './types.js';

export function computeMargins(inputs: DCFInputs): number[] {
  const N = inputs.forecastHorizon;
  const margins: number[] = [];

  if (inputs.cashConversionMode === 'fcfMargin') {
    if (inputs.marginBehavior === 'constant') {
      for (let t = 0; t <= N; t++) margins.push(inputs.fcfMargin / 100);
    } else {
      const base = inputs.baseFCFMargin / 100;
      const target = inputs.targetFCFMargin / 100;
      margins.push(base);
      for (let t = 1; t <= N; t++) {
        margins.push(base + (target - base) * (t / N));
      }
    }
  } else {
    if (inputs.marginBehavior === 'constant') {
      for (let t = 0; t <= N; t++) margins.push(inputs.ebitMargin / 100);
    } else {
      const base = inputs.baseEBITMargin / 100;
      const target = inputs.targetEBITMargin / 100;
      margins.push(base);
      for (let t = 1; t <= N; t++) {
        margins.push(base + (target - base) * (t / N));
      }
    }
  }

  return margins;
}

export function computeProjections(
  revenues: number[],
  margins: number[],
  inputs: DCFInputs
): YearProjection[] {
  const N = inputs.forecastHorizon;
  const wacc = inputs.wacc / 100;
  const projections: YearProjection[] = [];

  const nwcPct = inputs.nwcPct / 100;
  const nwc0 = revenues[0] * nwcPct;

  for (let t = 1; t <= N; t++) {
    const revenue = revenues[t];
    const margin = margins[t];
    const growthRate = inputs.growthMode === 'simple'
      ? inputs.constantGrowth
      : (inputs.yearlyGrowths[t - 1] ?? 0);
    const discountFactor = Math.pow(1 + wacc, t);

    if (inputs.cashConversionMode === 'fcfMargin') {
      const fcf = revenue * margin;
      projections.push({
        year: t,
        revenue,
        growthRate,
        margin: margin * 100,
        fcf,
        pvFCF: fcf / discountFactor,
      });
    } else {
      const ebitMargin = margin;
      const ebit = revenue * ebitMargin;
      const taxRate = inputs.taxRate / 100;
      const nopat = ebit * (1 - taxRate);
      const da = revenue * (inputs.daPct / 100);
      const capex = revenue * (inputs.capexPct / 100);
      const prevNWC = t === 1 ? nwc0 : revenues[t - 1] * nwcPct;
      const nwc = revenue * nwcPct;
      const deltaNWC = nwc - prevNWC;
      const fcf = nopat + da - capex - deltaNWC;

      projections.push({
        year: t,
        revenue,
        growthRate,
        margin: ebitMargin * 100,
        ebit,
        nopat,
        da,
        capex,
        nwc,
        deltaNWC,
        fcf,
        pvFCF: fcf / discountFactor,
      });
    }
  }

  return projections;
}
