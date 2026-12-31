# Architecture

Next.js 16 renders the React 19 App Router pages at build time. TypeScript interfaces in `src/data/resume.ts` describe the résumé, talks, publications and community work. The layout uses `resume.config.ts` for the site identity, metadata base and analytics. Shared JSON-LD identities live in `src/lib/structured-data.ts`.

| URL                                  | Behavior                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------ |
| `/`, `/speaking/`, `/contributions/` | Static HTML with route-specific canonical links                          |
| `/resume/`                           | Static Next.js redirect page that takes browsers to `/`                  |
| `/resume.md`, `/llms-full.txt`       | The same Markdown from `src/lib/llms-full.ts`                            |
| `/llms.txt`                          | Generated index of links, separate from the repository's developer notes |
| `/robots.txt`, `/sitemap.xml`        | Generated crawler guidance and original sitemap URLs                     |
| `/preview.png`                       | Social image copied from `public/`                                       |

The three canonical links are an addition to the original Pages HTML. They use the public site origin and trailing slashes. The shortcut icon now points to the existing `/favicon.png`. The Open Graph URLs and sitemap spellings stay unchanged. The export omits the Pages-only `.nojekyll` file.

The header switches between desktop links and a mobile sheet. Client components handle navigation, theme and font size. Inter is bundled at build time. Tailwind CSS 4 and PostCSS produce the styles. See [theme details](theme.md).

`next.config.js` keeps static export, trailing slashes and unoptimized images. `wrangler.json` serves `out/` directly, without a Worker script. Unknown pages use `404.html`. The config contains no domain routes and disables both workers.dev and preview URLs.

`public/_redirects` preserves the Pages 301 redirects for `/resume`, `/speaking` and `/contributions`, including query strings. `public/_headers` sets `Cache-Control: no-transform` on the homepage alone to keep the contact address intact.
