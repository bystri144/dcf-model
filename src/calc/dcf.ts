import type { DCFInputs, DCFResult, ValidationMessage } from './types.js';
import { validateInputs, validateRevenue } from './validation.js';
import { projectRevenue } from './revenue.js';
import { computeMargins, computeProjections } from './cashflow.js';
import { computeTerminalValue } from './terminal.js';

export interface DCFOutput {
  result: DCFResult | null;
  errors: ValidationMessage[];
  warnings: ValidationMessage[];
}

export function computeDCF(inputs: DCFInputs): DCFOutput {
  const validation = validateInputs(inputs);
  if (!validation.valid) {
    return { result: null, errors: validation.errors, warnings: validation.warnings };
  }

  const revenues = projectRevenue(inputs);
  const revValidation = validateRevenue(revenues.slice(1), 1);
  if (!revValidation.valid) {
    return {
      result: null,
      errors: [...validation.errors, ...revValidation.errors],
      warnings: [...validation.warnings, ...revValidation.warnings],
    };
  }

  const margins = computeMargins(inputs);
  const projections = computeProjections(revenues, margins, inputs);

  const terminalResult = computeTerminalValue(revenues, margins, inputs);
  if (terminalResult.error) {
    return {
      result: null,
      errors: [terminalResult.error],
      warnings: [...validation.warnings, ...revValidation.warnings],
    };
  }

  const allWarnings = [...validation.warnings, ...revValidation.warnings];
  if (terminalResult.warning) allWarnings.push(terminalResult.warning);

  const sumPVFCF = projections.reduce((sum, p) => sum + p.pvFCF, 0);
  const enterpriseValue = sumPVFCF + terminalResult.pvTerminalValue;
  const equityValue = enterpriseValue - inputs.netDebt;

  let impliedValue: number;
  if (inputs.outputFormat === 'price') {
    impliedValue = equityValue / inputs.sharesOutstanding;
  } else {
    impliedValue = equityValue;
  }

  let upside: number | null = null;
  if (inputs.outputFormat === 'price' && inputs.marketPrice != null && inputs.marketPrice > 0) {
    upside = impliedValue / inputs.marketPrice - 1;
  } else if (inputs.outputFormat === 'marketCap' && inputs.marketCap != null && inputs.marketCap > 0) {
    upside = impliedValue / inputs.marketCap - 1;
  }

  const revenueData = revenues.map((r, i) => ({ year: i, revenue: r }));

  return {
    result: {
      projections,
      terminalValue: terminalResult.terminalValue,
      pvTerminalValue: terminalResult.pvTerminalValue,
      enterpriseValue,
      equityValue,
      impliedValue,
      upside,
      warnings: allWarnings,
      revenueData,
    },
    errors: [],
    warnings: allWarnings,
  };
}

export function computeDCFForSensitivity(
  baseInputs: DCFInputs,
  overrides: Partial<DCFInputs>
): number | null {
  const inputs = { ...baseInputs, ...overrides };

  if (inputs.wacc <= 0) return null;
  if (inputs.terminalMethod === 'gordon' && inputs.wacc <= inputs.terminalGrowthRate) return null;
  if (inputs.terminalMethod === 'exitMultiple' && inputs.multipleValue <= 0) return null;

  const revenues = projectRevenue(inputs);
  for (let i = 1; i < revenues.length; i++) {
    if (revenues[i] < 0) return null;
  }

  const margins = computeMargins(inputs);
  const projections = computeProjections(revenues, margins, inputs);
  const terminalResult = computeTerminalValue(revenues, margins, inputs);

  if (terminalResult.error) return null;

  const sumPVFCF = projections.reduce((sum, p) => sum + p.pvFCF, 0);
  const ev = sumPVFCF + terminalResult.pvTerminalValue;
  const equity = ev - inputs.netDebt;

  let value: number;
  if (inputs.outputFormat === 'price') {
    if (inputs.sharesOutstanding <= 0) return null;
    value = equity / inputs.sharesOutstanding;
  } else {
    value = equity;
  }

  if (!isFinite(value) || isNaN(value)) return null;
  return value;
}
