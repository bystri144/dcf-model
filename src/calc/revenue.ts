import type { DCFInputs } from './types.js';

export function projectRevenue(inputs: DCFInputs): number[] {
  const N = inputs.forecastHorizon;
  const revenues: number[] = [inputs.revenue0];

  for (let t = 1; t <= N; t++) {
    const g = inputs.growthMode === 'simple'
      ? inputs.constantGrowth / 100
      : (inputs.yearlyGrowths[t - 1] ?? 0) / 100;
    revenues.push(revenues[t - 1] * (1 + g));
  }

  return revenues;
}
