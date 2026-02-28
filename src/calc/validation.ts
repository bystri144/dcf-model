import type { DCFInputs, ValidationResult, ValidationMessage } from './types.js';

export function validateInputs(inputs: DCFInputs): ValidationResult {
  const errors: ValidationMessage[] = [];
  const warnings: ValidationMessage[] = [];

  if (inputs.wacc <= 0) {
    errors.push({ type: 'error', message: 'WACC must be greater than 0%.', field: 'wacc' });
  }

  if (inputs.terminalMethod === 'gordon' && inputs.wacc > 0 && inputs.wacc <= inputs.terminalGrowthRate) {
    errors.push({
      type: 'error',
      message: `WACC (${inputs.wacc}%) must be greater than terminal growth rate (${inputs.terminalGrowthRate}%) for Gordon Growth Model.`,
      field: 'wacc',
    });
  }

  const gTVisible = inputs.terminalMethod === 'gordon' ||
    (inputs.terminalMethod === 'exitMultiple' && inputs.metricTiming === 'forward');

  if (gTVisible) {
    if (inputs.terminalGrowthRate <= -100) {
      errors.push({
        type: 'error',
        message: 'Terminal growth rate must be greater than -100%.',
        field: 'terminalGrowthRate',
      });
    }
    if (inputs.terminalGrowthRate > 20) {
      warnings.push({
        type: 'warning',
        message: `Terminal growth rate of ${inputs.terminalGrowthRate}% is unusually high. Verify this is intentional.`,
        field: 'terminalGrowthRate',
      });
    }
    if (inputs.terminalGrowthRate < -20 && inputs.terminalGrowthRate > -100) {
      warnings.push({
        type: 'warning',
        message: `Terminal growth rate of ${inputs.terminalGrowthRate}% is unusually low. Verify this is intentional.`,
        field: 'terminalGrowthRate',
      });
    }
  }

  if (inputs.terminalMethod === 'exitMultiple' && inputs.multipleValue <= 0) {
    errors.push({
      type: 'error',
      message: 'Exit multiple must be greater than zero.',
      field: 'multipleValue',
    });
  }

  if (inputs.outputFormat === 'price' && inputs.sharesOutstanding <= 0) {
    errors.push({
      type: 'error',
      message: 'Shares Outstanding must be greater than zero for price output.',
      field: 'sharesOutstanding',
    });
  }

  return { errors, warnings, valid: errors.length === 0 };
}

export function validateRevenue(revenues: number[], startYear: number): ValidationResult {
  const errors: ValidationMessage[] = [];
  const warnings: ValidationMessage[] = [];

  for (let i = 0; i < revenues.length; i++) {
    const year = startYear + i;
    if (revenues[i] < 0) {
      errors.push({
        type: 'error',
        message: `Revenue in year ${year} is negative. Adjust your growth assumptions before proceeding.`,
        field: `revenue_${year}`,
      });
    } else if (revenues[i] === 0) {
      warnings.push({
        type: 'warning',
        message: `Revenue in year ${year} is zero. Results may be economically nonsensical.`,
        field: `revenue_${year}`,
      });
    }
  }

  return { errors, warnings, valid: errors.length === 0 };
}
