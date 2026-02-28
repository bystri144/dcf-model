import { createContext, useContext, useReducer, useMemo, type ReactNode } from 'react';
import type { DCFInputs, DCFResult, ValidationMessage } from '../calc/types.js';
import { DEFAULT_INPUTS } from '../calc/types.js';
import { computeDCF, type DCFOutput } from '../calc/dcf.js';
import { computeSensitivityGrid } from '../calc/sensitivity.js';
import type { SensitivityGrid } from '../calc/types.js';
import { SECTOR_WACC } from '../data/sectorWacc.js';

interface DCFState {
  inputs: DCFInputs;
  savedGrowths: number[];
}

type DCFAction =
  | { type: 'SET_INPUT'; field: keyof DCFInputs; value: unknown }
  | { type: 'SET_YEARLY_GROWTH'; index: number; value: number }
  | { type: 'SET_HORIZON'; value: 5 | 10 }
  | { type: 'SET_SECTOR'; sector: string; region: 'US' | 'EU' };

function dcfReducer(state: DCFState, action: DCFAction): DCFState {
  switch (action.type) {
    case 'SET_INPUT':
      return { ...state, inputs: { ...state.inputs, [action.field]: action.value } };

    case 'SET_YEARLY_GROWTH': {
      const newGrowths = [...state.inputs.yearlyGrowths];
      newGrowths[action.index] = action.value;
      return { ...state, inputs: { ...state.inputs, yearlyGrowths: newGrowths } };
    }

    case 'SET_SECTOR': {
      const entry = SECTOR_WACC[action.sector];
      const wacc = entry?.[action.region === 'EU' ? 'eu' : 'us'];
      return {
        ...state,
        inputs: {
          ...state.inputs,
          sector: action.sector,
          sectorRegion: action.region,
          ...(wacc != null ? { wacc } : {}),
        },
      };
    }

    case 'SET_HORIZON': {
      const oldHorizon = state.inputs.forecastHorizon;
      const newHorizon = action.value;

      if (oldHorizon === 10 && newHorizon === 5) {
        const saved = state.inputs.yearlyGrowths.slice(5, 10);
        return {
          savedGrowths: saved,
          inputs: { ...state.inputs, forecastHorizon: 5 },
        };
      }

      if (oldHorizon === 5 && newHorizon === 10) {
        const currentGrowths = [...state.inputs.yearlyGrowths];
        const restored = state.savedGrowths.length === 5
          ? state.savedGrowths
          : [0, 0, 0, 0, 0];
        const fullGrowths = [...currentGrowths.slice(0, 5), ...restored];
        while (fullGrowths.length < 10) fullGrowths.push(0);
        return {
          ...state,
          inputs: { ...state.inputs, forecastHorizon: 10, yearlyGrowths: fullGrowths },
        };
      }

      return { ...state, inputs: { ...state.inputs, forecastHorizon: newHorizon } };
    }

    default:
      return state;
  }
}

interface DCFContextValue {
  inputs: DCFInputs;
  output: DCFOutput;
  sensitivityGrid: SensitivityGrid;
  dispatch: React.Dispatch<DCFAction>;
  setInput: (field: keyof DCFInputs, value: unknown) => void;
  setYearlyGrowth: (index: number, value: number) => void;
  setHorizon: (value: 5 | 10) => void;
  setSector: (sector: string, region: 'US' | 'EU') => void;
}

const DCFCtx = createContext<DCFContextValue | null>(null);

export function DCFProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(dcfReducer, {
    inputs: DEFAULT_INPUTS,
    savedGrowths: [],
  });

  const output = useMemo(() => computeDCF(state.inputs), [state.inputs]);
  const sensitivityGrid = useMemo(
    () => (output.result ? computeSensitivityGrid(state.inputs) : {
      xLabel: '', yLabel: '', xValues: [], yValues: [], cells: [],
    }),
    [state.inputs, output.result]
  );

  const setInput = (field: keyof DCFInputs, value: unknown) =>
    dispatch({ type: 'SET_INPUT', field, value });
  const setYearlyGrowth = (index: number, value: number) =>
    dispatch({ type: 'SET_YEARLY_GROWTH', index, value });
  const setHorizon = (value: 5 | 10) =>
    dispatch({ type: 'SET_HORIZON', value });
  const setSector = (sector: string, region: 'US' | 'EU') =>
    dispatch({ type: 'SET_SECTOR', sector, region });

  const value: DCFContextValue = {
    inputs: state.inputs,
    output,
    sensitivityGrid,
    dispatch,
    setInput,
    setYearlyGrowth,
    setHorizon,
    setSector,
  };

  return <DCFCtx.Provider value={value}>{children}</DCFCtx.Provider>;
}

export function useDCF(): DCFContextValue {
  const ctx = useContext(DCFCtx);
  if (!ctx) throw new Error('useDCF must be used within DCFProvider');
  return ctx;
}

export function formatValue(
  value: number,
  currency: string,
  _units: string
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
