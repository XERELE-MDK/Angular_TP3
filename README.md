# Investment calculator — Angular TP 03

This is Angular lab 03 (TP 03): a savings simulator for a microfinance agency. The user enters an
initial investment, an annual contribution, an expected return (%) and a duration (years), and gets
a year-by-year table of the investment value, the interest earned and the amount invested. Amounts
are shown in Mauritanian ouguiya (MRU).

## What the lab covers

- Splitting a mockup into components: `Header`, `UserInput`, `InvestmentResults`
- A template-driven form with `FormsModule`, `[(ngModel)]` bound to signals, and `(ngSubmit)`
- Typed data with the `InvestmentInputData` and `InvestmentResultData` interfaces
- Child-to-parent and parent-to-child communication with a typed `output()` and `input()`
- Conditional and tabular display with `@if … as` / `@else` and `@for … track`
- The `currency` pipe (currency code, display, number of decimals)
- Refactoring the shared state into a `@Service()` that exposes a read-only signal
- Simple validation with `computed()` and `[disabled]`, plus a reset button

The app was built in two steps, with one commit per exercise: first `App` relays the data
(`output()` → parent → `input()`), then the calculation and the results move into
`InvestmentService`.

## Project structure

```
src/app
├── app.ts / app.html               root component App (layout only)
├── investment.model.ts             InvestmentInputData, InvestmentResultData
├── investment.service.ts           shared state: calculate(), reset(), read-only results
├── header/                         Header (logo and title)
├── user-input/                     UserInput (form, validation, reset)
└── investment-results/             InvestmentResults (results table in MRU)
```

The answers to the lab questions are in [REPONSES.md](REPONSES.md) (in French).

## Getting started

Requirements: Node.js LTS and the Angular CLI 22.

```bash
npm install
npm start
```

Then open `http://localhost:4200/`.

To build for production:

```bash
npm run build
```

The output goes to `dist/invest-calc/browser/`.

## Notes

`public/investment-calculator-logo.png` is a placeholder. Replace it with the logo from the lab
resources.
