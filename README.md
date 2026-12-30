# Galactic Gaucho

Use Node.js 26 and npm. Run `npm ci` at the repository root, then `npm run dev`. The page follows the browser language and remembers a choice of ES or EN. The match currently runs in Node tests.

## Checks

- `npm test` runs the Node suite, including a 600-tick match with two clients. The test primes the host with eight ticks of input lead for a six-tick one-way delay and two redundant commands. It compares positions at matching simulation ticks before the corresponding snapshots arrive.
- `npm run check` runs ESLint, strict type checks, Node tests and the production build. The simulation and protocol have their own DOM-free TypeScript configurations.
- `npm run build` produces the Netlify site in `dist/`. Use `npm run preview` to serve it locally.
- With Chromium installed via `npx playwright install chromium`, use `npm run e2e` to test the built site and `npm run render-preview` to regenerate the landscape and portrait JPEGs from the scene. These browser tasks run separately from the offline checks.

## Assets

The Vite configuration prepares `public/assets/` from the approved models and bundled fonts. Each file needs an entry in [the licence list](docs/assets.md). Keep the two rendered stills in `public/` so a clean build needs no GPU or browser.
