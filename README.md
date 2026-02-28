# DCF Valuation Model

A client-side Discounted Cash Flow (DCF) valuation web application. Projects explicit-period cash flows and computes Enterprise Value, Equity Value, and implied value per share or market capitalization.

## Quick Start

```bash
npm install
npm run dev        # Start dev server at http://localhost:5173
npm test           # Run unit tests
npm run build      # Production build
```

## Modeling Assumptions

### Revenue Projection
- Revenue is projected from a user-supplied base (LTM or Last FY) using either a constant CAGR or year-by-year growth rates.
- Explicit forecast horizon: 5 or 10 years.

### Cash Conversion
Two modes are available:

**FCF Margin Mode** -- FCF is computed directly as `Revenue * FCF_Margin`. The margin can be constant or linearly ramped from a base to a target over the forecast period.

**EBIT Based Mode** -- FCF is derived from EBIT through:
```
EBIT = Revenue * EBIT_Margin
NOPAT = EBIT * (1 - Tax_Rate)
FCF = NOPAT + D&A - CapEx - ΔNWC
```
D&A, CapEx, and NWC are expressed as fixed percentages of revenue. EBIT margin can be constant or linearly ramped.

### Discounting
End-of-year convention: `PV(FCF_t) = FCF_t / (1 + WACC)^t`.

### Terminal Value
Two methods:

**Gordon Growth Model** -- `TV = FCF_{N+1} / (WACC - gT)` where `FCF_{N+1}` is explicitly computed using the terminal growth rate. In EBIT mode, terminal year CapEx uses the normalization rule `CapEx_{N+1} = D&A_{N+1} * (1 + gT)` instead of the percentage assumption.

**Exit Multiple** -- `TV = Multiple * Metric` where the metric can be trailing (Year N) or forward (Year N+1). Available multiples: EV/FCF and EV/Revenue always; EV/EBIT in EBIT mode only.

### Valuation
```
Enterprise Value = Σ PV(FCF_t) + PV(Terminal Value)
Equity Value = Enterprise Value - Net Debt
Implied Price = Equity Value / Shares Outstanding  (price mode)
Implied Market Cap = Equity Value                  (market cap mode)
```

Net Debt can be negative (net cash position), which increases Equity Value.

### Key Validations
- WACC must be > 0% (always)
- WACC must be > gT (Gordon mode only)
- Terminal growth rate must be > -100%
- Exit multiple must be > 0
- Negative projected revenue blocks calculation
- Negative or zero FCF in terminal year blocks Gordon model
- Shares outstanding must be > 0 in price mode

## Tech Stack

- React + TypeScript
- Tailwind CSS
- Recharts (line and bar charts)
- Vite (build tool)
- Vitest (unit testing)

All calculations run entirely in the browser. No backend required.

## Project Structure

```
src/
├── calc/           Pure calculation engine (no React dependencies)
│   ├── types.ts    Interfaces, defaults, currency list
│   ├── revenue.ts  Revenue projection
│   ├── cashflow.ts Margin computation and FCF projections
│   ├── terminal.ts Gordon and Exit Multiple terminal value
│   ├── dcf.ts      Main orchestrator and sensitivity helper
│   ├── validation.ts  Input and revenue validation
│   └── sensitivity.ts Sensitivity grid computation
├── context/        React context and state management
├── components/
│   ├── InputPanel/ Left sidebar input components
│   ├── OutputPanel/ Main area output and visualization
│   └── ui/         Reusable form primitives
└── tests/          Unit tests covering all calc modules
```
