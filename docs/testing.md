# Testing

After [setup](development.md), run `npm run validate`. It runs ESLint, the Prettier check, TypeScript, Vitest, one static build and Playwright, stopping at the first failure. The publishing workflow installs Chromium before validation. Never publish an export if the build exits nonzero, even if `out/` contains files. Check security advisories and update affected dependencies.

| Command                | Purpose                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `npm run lint`         | Lint source, configuration and tests                                                     |
| `npm run format:check` | Check formatting without rewriting files                                                 |
| `npm run typecheck`    | Check types without emitting JavaScript                                                  |
| `npm test`             | Check Worker settings, crawler data and structured data with Vitest                      |
| `npm run test:e2e`     | Start local Wrangler against an existing successful build and run both Chromium projects |

Playwright checks 301 slash redirects with and without queries, the résumé alias, a real 404, static file bodies and MIME types, styles and scripts, canonical links, navigation, keyboard controls and saved settings. It verifies the homepage's `no-transform` header and plain email address. Local Wrangler does not simulate zone email obfuscation. Check the header and plain email on the public response after a domain or DNS change.

Full-page captures for each route and viewport go to `test-results/*/page.png`. Copy any evidence you need before rerunning. Playwright clears its output directory on each run.

Browser requests outside the local origin are blocked. With no measurement ID, tests expect no consent notice and no GA4 scripts. To exercise the gate and loader locally, run `NEXT_PUBLIC_GA_ID=G-TEST000000 npm run validate` with a synthetic value. In that mode the browser tests accept or decline consent, check GPC and DNT refusal, reopen settings, and verify sanitized page views and the absence of duplicate route tracking. Rebuild without the test ID before using the export elsewhere.
