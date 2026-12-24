# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js/Express POS app. `server.js` wires the app and serves the browser UI from `public/` (`index.html`, `css/`, and `js/`). API routers live in `routes/`; reusable pricing, inventory, ledger, order, reporting, date, and persistence logic lives in `lib/`. `config.js` holds shop and application settings. `data/db.json` is the local JSON datastore. Architecture reference: `docs/architecture.svg`. No test directory or test suite is currently present.

## Build, Test, and Development Commands

- `npm start` — starts the Express app at the configured port (3000 by default).
- `npm test` — currently a placeholder that exits with “no test specified”; it does not run tests.

Dependencies are declared in `package.json`. Install them with `npm install` when setting up a development environment. Do not use production data for local experiments; the app writes directly to `data/db.json`.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require`, `module.exports`) and use two spaces for indentation. Keep route handlers in the relevant router and move shared business rules into `lib/`. Use descriptive camelCase names for functions and variables, and lowercase filenames such as `pricing.js` and `customers.js`. Keep calculations rounded consistently with the existing `round2` helpers. There is no configured formatter or linter, so match nearby code and keep changes focused.

## Testing Guidelines

There is no established test framework, test naming scheme, or coverage target. For behavior changes, add focused automated tests if introducing a test setup; cover pricing and tax boundaries, coupon validation, inventory limits, Khata balance updates, and invoice reconciliation. Until tests exist, describe manual verification steps in the pull request. Do not treat `npm test` as validation in its current form.

## Commit & Pull Request Guidelines

Recent history uses short, lowercase, imperative-style summaries, for example `support hsn gst slabs and coupon maxDiscount caps` and `invoice page for accountant`. Keep commit subjects concise and explain the user-visible change. Pull requests should include a clear summary, relevant issue link when available, behavior or data-format impacts, and screenshots for browser UI changes. Call out any changes to `data/db.json`, GST calculations, or persisted order fields.

## Security & Configuration

Do not commit secrets or real customer data. `config.js` currently contains an admin key and shop details; move secrets to environment configuration before deploying. Treat `data/db.json` as sensitive and make a backup before any operation that writes or migrates it.
