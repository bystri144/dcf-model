import type { DCFInputs, ValidationMessage } from './types.js';

export interface TerminalResult {
  terminalValue: number;
  pvTerminalValue: number;
  error: ValidationMessage | null;
  warning: ValidationMessage | null;
}

export function computeTerminalValue(
  revenues: number[],
  margins: number[],
  inputs: DCFInputs
): TerminalResult {
  const N = inputs.forecastHorizon;
  const wacc = inputs.wacc / 100;
  const gT = inputs.terminalGrowthRate / 100;
  const discountFactor = Math.pow(1 + wacc, N);

  if (inputs.terminalMethod === 'gordon') {
    return computeGordon(revenues, margins, inputs, N, wacc, gT, discountFactor);
  } else {
    return computeExitMultiple(revenues, margins, inputs, N, wacc, gT, discountFactor);
  }
}

function computeGordon(
  revenues: number[],
  margins: number[],
  inputs: DCFInputs,
  N: number,
  wacc: number,
  gT: number,
  discountFactor: number
): TerminalResult {
  const revenueN1 = revenues[N] * (1 + gT);
  let fcfN1: number;

  if (inputs.cashConversionMode === 'fcfMargin') {
    fcfN1 = revenueN1 * margins[N];
  } else {
    const ebitMarginN = margins[N];
    const taxRate = inputs.taxRate / 100;
    const ebitN1 = revenueN1 * ebitMarginN;
    const nopatN1 = ebitN1 * (1 - taxRate);
    const daN1 = revenueN1 * (inputs.daPct / 100);
    const capexN1 = daN1 * (1 + gT);
    const nwcN1 = revenueN1 * (inputs.nwcPct / 100);
    const nwcN = revenues[N] * (inputs.nwcPct / 100);
    const deltaNWC = nwcN1 - nwcN;
    fcfN1 = nopatN1 + daN1 - capexN1 - deltaNWC;
  }

  if (fcfN1 <= 0) {
    return {
      terminalValue: 0,
      pvTerminalValue: 0,
      error: {
        type: 'error',
        message: 'FCF in the terminal year (Year N+1) is negative or zero, therefore Gordon terminal value cannot be used.',
        field: 'terminalMethod',
      },
      warning: null,
    };
  }

  const tv = fcfN1 / (wacc - gT);
  return {
    terminalValue: tv,
    pvTerminalValue: tv / discountFactor,
    error: null,
    warning: null,
  };
}

function computeExitMultiple(
  revenues: number[],
  margins: number[],
  inputs: DCFInputs,
  N: number,
  _wacc: number,
  gT: number,
  discountFactor: number
): TerminalResult {
  const multiple = inputs.multipleValue;
  let metric: number;

  if (inputs.metricTiming === 'trailing') {
    metric = getTrailingMetric(revenues, margins, inputs, N);
  } else {
    metric = getForwardMetric(revenues, margins, inputs, N, gT);
  }

  let warning: ValidationMessage | null = null;
  if (metric <= 0) {
    warning = {
      type: 'warning',
      message: `The selected metric for exit multiple is non-positive (${metric.toFixed(2)}). Terminal value may be misleading.`,
      field: 'multipleType',
    };
  }

  const tv = multiple * metric;
  return {
    terminalValue: tv,
    pvTerminalValue: tv / discountFactor,
    error: null,
    warning,
  };
}

function getTrailingMetric(
  revenues: number[],
  margins: number[],
  inputs: DCFInputs,
  N: number
): number {
  const revenueN = revenues[N];

  switch (inputs.multipleType) {
    case 'EV/Revenue':
      return revenueN;
    case 'EV/EBIT': {
      return revenueN * margins[N];
    }
    case 'EV/FCF': {
      if (inputs.cashConversionMode === 'fcfMargin') {
        return revenueN * margins[N];
      }
      const ebit = revenueN * margins[N];
      const taxRate = inputs.taxRate / 100;
      const nopat = ebit * (1 - taxRate);
      const da = revenueN * (inputs.daPct / 100);
      const capex = revenueN * (inputs.capexPct / 100);
      const prevNWC = revenues[N - 1] * (inputs.nwcPct / 100);
      const nwc = revenueN * (inputs.nwcPct / 100);
      const deltaNWC = nwc - prevNWC;
      return nopat + da - capex - deltaNWC;
    }
  }
}

function getForwardMetric(
  revenues: number[],
  margins: number[],
  inputs: DCFInputs,
  N: number,
  gT: number
): number {
  const revenueN1 = revenues[N] * (1 + gT);

  switch (inputs.multipleType) {
    case 'EV/Revenue':
      return revenueN1;
    case 'EV/EBIT': {
      return revenueN1 * margins[N];
    }
    case 'EV/FCF': {
      if (inputs.cashConversionMode === 'fcfMargin') {
        return revenueN1 * margins[N];
      }
      const ebit = revenueN1 * margins[N];
      const taxRate = inputs.taxRate / 100;
      const nopat = ebit * (1 - taxRate);
      const da = revenueN1 * (inputs.daPct / 100);
      const capex = da * (1 + gT);
      const deltaNWC = (revenueN1 - revenues[N]) * (inputs.nwcPct / 100);
      return nopat + da - capex - deltaNWC;
    }
  }
}
