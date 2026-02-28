import type { DCFInputs, SensitivityGrid, SensitivityCell } from './types.js';
import { computeDCFForSensitivity } from './dcf.js';

export function computeSensitivityGrid(inputs: DCFInputs): SensitivityGrid {
  const steps = 7;
  const halfSteps = 3;

  const baseWACC = inputs.wacc;
  const xValues: number[] = [];
  for (let i = -halfSteps; i <= halfSteps; i++) {
    xValues.push(baseWACC + i);
  }

  let yValues: number[];
  let yLabel: string;

  if (inputs.terminalMethod === 'gordon') {
    const baseGT = inputs.terminalGrowthRate;
    yValues = [];
    for (let i = -halfSteps; i <= halfSteps; i++) {
      yValues.push(baseGT + i);
    }
    yLabel = 'Terminal Growth (%)';
  } else {
    const baseMult = inputs.multipleValue;
    yValues = [];
    for (let i = -halfSteps; i <= halfSteps; i++) {
      yValues.push(baseMult + i);
    }
    yLabel = `Multiple (x)`;
  }

  const cells: SensitivityCell[][] = [];

  for (let row = 0; row < steps; row++) {
    const rowCells: SensitivityCell[] = [];
    for (let col = 0; col < steps; col++) {
      const overrides: Partial<DCFInputs> = { wacc: xValues[col] };
      if (inputs.terminalMethod === 'gordon') {
        overrides.terminalGrowthRate = yValues[row];
      } else {
        overrides.multipleValue = yValues[row];
      }

      const value = computeDCFForSensitivity(inputs, overrides);

      const isCurrentInput = xValues[col] === baseWACC &&
        (inputs.terminalMethod === 'gordon'
          ? yValues[row] === inputs.terminalGrowthRate
          : yValues[row] === inputs.multipleValue);

      rowCells.push({ value, isCurrentInput });
    }
    cells.push(rowCells);
  }

  return {
    xLabel: 'WACC (%)',
    yLabel,
    xValues,
    yValues,
    cells,
  };
}
