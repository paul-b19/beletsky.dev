# beletsky.dev

Pavel Beletsky’s bilingual resume, built as static HTML with Astro and TypeScript. English is served at `/` and Spanish at `/es/`. Both pages use the approved JSON in `content/`; the interactive terminal runs entirely in the browser. The experience total uses a baseline of 15 years in 2026. Static HTML contains the build-year value, and the browser updates it for the current UTC year.

## Local review

Use Node 24 LTS and npm.

```sh
npm ci
npm run dev
```

For a static build and a production-style local server:

```sh
SITE_PREVIEW=true npm run build
npm run preview
```

Open the URL Astro prints. Use the language switch or enter `help` in the simulated terminal. Boot runs on page load, refresh, language switch, and `reboot`. Skip Boot ends the current sequence, and reduced-motion mode shows the content immediately. Use the profile’s Resume control, the footer’s print control, or the browser’s Print command to print the full resume, including collapsed sections.

## Checks

```sh
npm run check
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to a compatible installed Chromium if needed. Set `ASTRO_TELEMETRY_DISABLED=1` in sandboxed or CI environments.

CI also checks project-path compatibility. To reproduce that check, keep these settings in the shell for both the build and browser tests:

```sh
export SITE_ORIGIN=https://paul-b19.github.io SITE_BASE=/beletsky.dev SITE_PREVIEW=true
npm run build
npm run test:e2e
```

The default production settings are `SITE_ORIGIN=https://beletsky.dev` and `SITE_BASE=/`. Set `SITE_PREVIEW=true` to add noindex metadata to a root preview. Project-path builds also emit noindex automatically.

## Release

The `Deploy beletsky.dev` workflow runs only when manually dispatched from `main` in `paul-b19/beletsky.dev`. It uses Node 24 and `npm ci`, runs Astro checks and both test suites, then publishes the verified `dist/` through the `github-pages` environment. The production build uses `https://beletsky.dev`, base `/`, and preview mode disabled. See the [deployment runbook](docs/DEPLOYMENT.md) for the GitHub settings and cutover steps required before the first dispatch.
