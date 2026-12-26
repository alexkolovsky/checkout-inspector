# Contributing

Use synthetic JSON only. Remove personal data, tracking cookies, real order keys and payment or API credentials from issues, fixtures and screenshots.

1. Use Node 22.13+ or 24 and run `npm ci`.
2. Reproduce the case with a minimal input in `tests/inspection.test.ts`. Include a clean counterexample that must pass.
3. Normalize new fields in `src/input.ts`. Implement an independent `Rule` under `src/rules` and register it in `src/index.ts`. Keep IDs stable and avoid putting raw values in messages.
4. Update [rules](docs/rules.md) and [input formats](docs/input.md). Link platform claims to primary documentation and label project assumptions.
5. Run `npm run format`, `npm run lint`, `npm run typecheck` and `npm test`. Tests build the CLI and demo. Open `dist/demo/index.html` and try a narrow viewport.

For the optional offline browser test, run `npm install --no-save playwright@1.62.1`, `npx playwright install chromium` and `node scripts/browser.mjs` after building. CI runs this separately.

Open a focused PR with a conventional commit and describe the before and after behavior. For issues, include the command, runtime version, expected finding and a synthetic example.
