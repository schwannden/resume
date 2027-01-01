# Repository guidance

- Keep the Next.js App Router site statically exportable to `out/`. Use the domain root, trailing slashes and unoptimized images. Preserve existing links, structured data, generated text, analytics and accessibility behavior when changing hosts.
- Edit typed résumé content in `src/data/resume.ts` and site settings in `resume.config.ts`. Follow the existing interfaces and keep shared fields consistent. Reuse shadcn-style controls in `src/components/ui/` and section components in `src/components/sections/`.
- Use responsive Tailwind utilities and the existing HSL theme variables. Preserve readable typography, keyboard access and the light, dark and system preferences. See [theme guidance](docs/theme.md).
- Use the pinned Node.js and npm versions, `npm ci` and Playwright Chromium. Run `npm run validate` before committing. Use `npm run format` for formatting fixes and review the diff. Keep Husky and lint-staged checks intact.
- Keep generated files, credentials and local paths out of source control. Test with local Wrangler. Publishing and domain binding require the owner's rollout decision. Follow [publishing](docs/publishing.md).

See [architecture](docs/architecture.md), [development](docs/development.md) and [testing](docs/testing.md) for details.

## Shared practices

Work directly in `schwannden/resume`. Use [development](.agents/skills/publishing-development/SKILL.md) for implementation and tests, [Git](.agents/skills/publishing-git/SKILL.md) for commits and PRs, [release](.agents/skills/publishing-release/SKILL.md) for CI and recovery, and [analytics](.agents/skills/publishing-analytics/SKILL.md) for Search Console, GA4 and consent verification. Local product rules take precedence. The committed skills work offline. Review upgrades with their links and `skills-lock.json`. `npm run validate` checks them locally before the project checks.
