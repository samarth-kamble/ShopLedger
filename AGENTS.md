# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express point-of-sale and Khata ledger app. `server.js` mounts the API and serves the browser app. Keep HTTP handlers in `routes/` and business logic in `lib/` (for example, checkout pricing in `lib/pricing.js`). App settings, shop details, tax slabs, and coupons live in `config.js`. The frontend is plain HTML, CSS, and JavaScript under `public/`. `data/db.json` is the local persistent store; `docs/architecture.svg` maps the current modules and order flow. There is no test directory in the repository.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and serves the app at the configured port (default `3000`).
- `npm test` is currently a placeholder that prints “no test specified” and exits with an error; it does not run a test suite.
- There is no build, lint, or formatting command configured. Do not treat a successful install or server start as test coverage.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require`, `module.exports`), two-space indentation, single-quoted strings, semicolons, and `var` declarations used throughout this older codebase. Use lower-case filenames such as `pricing.js`; name exported functions for their action, such as `computeTotals` or `recordSettlement`. Keep routes thin and put reusable calculations or state changes in `lib/`. Preserve the existing response shapes and two-decimal currency rounding conventions when changing checkout behavior.

## Testing Guidelines

No test framework or coverage requirement is configured. For a behavior change, add focused tests if introducing a test framework is in scope; otherwise document manual verification steps in the pull request. Pay special attention to order totals, GST slabs, coupon rules, inventory updates, and invoice reconciliation, which are calculated in more than one module.

## Commits & Pull Requests

Recent commits use short, lower-case descriptive subjects (for example, `support hsn gst slabs and coupon maxDiscount caps`), not a strict Conventional Commits format. Keep subjects concise and focused. Pull requests should explain the behavior change, note affected routes/data, include verification steps, and add screenshots for visible UI changes. Call out any changes to `data/db.json` or coupon/tax configuration.

## Security & Data Handling

Do not commit real customer or sales data. Treat `config.js` secrets and `data/db.json` as sensitive: avoid exposing them in logs, examples, screenshots, or exports. Validate request values at route boundaries and preserve data integrity when changing the JSON persistence flow.
