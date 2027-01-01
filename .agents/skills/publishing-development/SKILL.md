---
name: publishing-development
description: Develop and test changes in this publishing project, including accessibility, dependencies, build output and documentation.
---

# Develop in this checkout

Read AGENTS.md, the relevant product skills, package scripts and local development and testing guides. Use the checked-out project directly. A request spanning repositories needs a separate scope and checkout for each. Confirm the exact origin and branch before writing. Resolve ambiguous project names first.

- Install the locked toolchain and dependencies as documented here. Respect lifecycle script restrictions. Keep dependency updates and lock changes intentional. Pin reusable workflows and actions to reviewed full commits.
- Keep changes in the owning module. Preserve URLs, attribution, locale behavior and the distinction between public build inputs and operator data. Review generated routes, assets and real missing-page behavior when changing static output.
- Test changed behavior and a failure case. For UI work check keyboard access and focus, labels, language, contrast, reduced motion and narrow screens. Follow local brand and authoring skills. For service work use test doubles and verify error handling without live credentials.
- Update the relevant guide when behavior, commands or recovery change. Run the documented checks and `npm run validate` before handoff. Report skipped checks and prerequisites accurately. Keep screenshots and scratch files in ignored locations.
- Use the installed publishing-git practice to submit changes and publishing-release to verify delivery. Work from the committed skills offline. Refresh shared practices upstream and review the installed files, agent links and skills-lock.json together.
