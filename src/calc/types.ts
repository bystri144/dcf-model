export type Units = 'thousands' | 'millions' | 'billions';
export type RevenueBasis = 'LTM' | 'LastFY';
export type OutputFormat = 'price' | 'marketCap';
export type GrowthMode = 'simple' | 'yearByYear';
export type CashConversionMode = 'fcfMargin' | 'ebitBased';
export type MarginBehavior = 'constant' | 'ramp';
export type TerminalMethod = 'gordon' | 'exitMultiple';
export type MetricTiming = 'trailing' | 'forward';
export type MultipleType = 'EV/FCF' | 'EV/Revenue' | 'EV/EBIT';

export interface DCFInputs {
  currency: string;
  units: Units;
  revenueBasis: RevenueBasis;
  outputFormat: OutputFormat;

  revenue0: number;
  netDebt: number;
  sharesOutstanding: number;

  forecastHorizon: 5 | 10;
  sector: string;
  sectorRegion: 'US' | 'EU';
  wacc: number;

  growthMode: GrowthMode;
  constantGrowth: number;
  yearlyGrowths: number[];

  cashConversionMode: CashConversionMode;
  marginBehavior: MarginBehavior;

  fcfMargin: number;
  baseFCFMargin: number;
  targetFCFMargin: number;

  ebitMargin: number;
  baseEBITMargin: number;
  targetEBITMargin: number;

  taxRate: number;
  daPct: number;
  capexPct: number;
  nwcPct: number;

  terminalMethod: TerminalMethod;
  terminalGrowthRate: number;

  metricTiming: MetricTiming;
  multipleType: MultipleType;
  multipleValue: number;

  marketPrice: number | null;
  marketCap: number | null;
}

export interface YearProjection {
  year: number;
  revenue: number;
  growthRate: number;
  margin: number;
  ebit?: number;
  nopat?: number;
  da?: number;
  capex?: number;
  nwc?: number;
  deltaNWC?: number;
  fcf: number;
  pvFCF: number;
}

export interface DCFResult {
  projections: YearProjection[];
  terminalValue: number;
  pvTerminalValue: number;
  enterpriseValue: number;
  equityValue: number;
  impliedValue: number;
  upside: number | null;
  warnings: ValidationMessage[];
  revenueData: { year: number; revenue: number }[];
}

export interface ValidationMessage {
  type: 'error' | 'warning';
  message: string;
  field?: string;
}

export interface ValidationResult {
  errors: ValidationMessage[];
  warnings: ValidationMessage[];
  valid: boolean;
}

export interface SensitivityCell {
  value: number | null;
  isCurrentInput: boolean;
}

export interface SensitivityGrid {
  xLabel: string;
  yLabel: string;
  xValues: number[];
  yValues: number[];
  cells: SensitivityCell[][];
}

export const CURRENCIES = [
  'CZK', 'USD', 'EUR',
  'AED', 'ARS', 'AUD', 'BRL', 'CAD', 'CHF', 'CNY', 'DKK',
  'GBP', 'HKD', 'HUF', 'IDR', 'ILS', 'INR', 'JPY', 'KRW',
  'MXN', 'MYR', 'NOK', 'NZD', 'PHP', 'PLN', 'RON', 'RUB',
  'SAR', 'SEK', 'SGD', 'THB', 'TRY', 'TWD', 'ZAR',
] as const;

export const DEFAULT_INPUTS: DCFInputs = {
  currency: 'CZK',
  units: 'millions',
  revenueBasis: 'LTM',
  outputFormat: 'price',

  revenue0: 1000,
  netDebt: 200,
  sharesOutstanding: 100,

  forecastHorizon: 5,
  sector: '',
  sectorRegion: 'US',
  wacc: 10,

  growthMode: 'simple',
  constantGrowth: 5,
  yearlyGrowths: [5, 5, 5, 5, 5, 4, 4, 3, 3, 2],

  cashConversionMode: 'fcfMargin',
  marginBehavior: 'constant',

  fcfMargin: 10,
  baseFCFMargin: 8,
  targetFCFMargin: 12,

  ebitMargin: 15,
  baseEBITMargin: 12,
  targetEBITMargin: 18,

  taxRate: 21,
  daPct: 5,
  capexPct: 6,
  nwcPct: 10,

  terminalMethod: 'gordon',
  terminalGrowthRate: 2,

  metricTiming: 'trailing',
  multipleType: 'EV/FCF',
  multipleValue: 12,

  marketPrice: null,
  marketCap: null,
};
