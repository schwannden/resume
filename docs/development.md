# Local development

Use Node.js 24.18.0 and npm 11.16.0 as pinned in `.nvmrc` and `package.json`. With nvm, run `nvm install` and `nvm use`. Confirm the versions with `node -v` and `npm -v`.

```sh
npm ci
npx playwright install chromium
npm run dev
```

Open [the development server](http://localhost:3000). Next.js uses Turbopack by default. Use `npm run dev -- -p 3001` if needed. A cold build may need network access for Inter. The site expects empty base path and asset prefix settings at the domain root.

`npm run build` exports to `out/`. After a successful build, `npm run preview` starts the pinned Wrangler locally at [127.0.0.1:8787](http://127.0.0.1:8787). Rebuild after source changes. Stop preview before running browser tests. Neither command requires a Cloudflare account.

The public GA4 measurement ID is a build input. Leave `NEXT_PUBLIC_GA_ID` unset for ordinary development. A value must be available to both the build and Playwright to validate analytics. Never put credentials in public variables.

Production loads Google Analytics only after a visitor accepts the notice. The gate respects Global Privacy Control and Do Not Track, removes query strings and fragments from reported URLs, and stores the decision in `localStorage` under `site-analytics-consent`. The Analytics settings control reopens the notice so a visitor can change the decision.

ESLint uses flat configuration, typed TypeScript rules, React Hooks, accessibility and Next.js checks. Prettier handles formatting. Husky runs lint-staged on commit. `npm run prepare` reinstalls hooks. The older `type-check` and `start` scripts delegate to `typecheck` and `preview`.
