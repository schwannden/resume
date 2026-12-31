# Publishing and recovery

[Résumé checks and publishing](../.github/workflows/ci.yml) is the only release workflow for [resume.schwannden.com](https://resume.schwannden.com/). It calls [publishing-workflows](https://github.com/schwannden/publishing-workflows) by full commit SHA. Update all five references together after reviewing the workflow and its fixtures.

## Release

- Pull requests run read-only validation with no deployment credentials. Inspect the browser evidence in the run. Review dependency updates before merging them.
- A push to `main` validates the merged commit and builds `out/` once with the public GA4 ID from the `ga-id` input. Only this run's sealed artifact is eligible for deployment to `schwannden-resume`. Never ship output from a failed build.
- Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as Actions secrets. Use an account-owned Editor token restricted to this existing Worker. Only release and recovery receive them. Routine releases do not manage DNS or domains. Leave workers.dev and preview URLs disabled.
- The release job checks the current main revision and serving deployment under the Worker lock. Inspect its summary for the source, workflow, manifest digest, previous and requested versions, deployment, HTTPS result and any recovery. Verify [the extra route checks](../checks.json) alongside the homepage, asset, missing page and `/_release.json`. Keep the run ID and verified version together.
- After a verified release or restore, a separate caller job records a GitHub deployment in the `production` environment through the shared record workflow. Its deployment link opens [resume.schwannden.com](https://resume.schwannden.com/) and its log link opens the Actions run. The job has `deployments: write` and no Cloudflare secrets.

## Restore a verified Worker version

1. Pause merges. Confirm the current deployment ID and select an available version with a verification receipt from a successful main release. A previous upload alone is insufficient. Receipts are retained for up to 90 days.
2. On the Actions page run **Résumé checks and publishing** on **main**. Enter `schwannden-resume` as **worker**, the active deployment ID as **deployment**, the desired version ID as **version** and the successful main run ID holding its receipt as **run**.
3. Check the newly created deployment and repeat the [browser checks](testing.md) against the public site. Stop on conflicting changes or failed recovery. Repair the source in a PR before resuming publication.

## Hosting history

On 2026-12-31 the Worker took over the original hostname. The [first release](https://github.com/schwannden/resume/actions/runs/52908165865), [rollback](https://github.com/schwannden/resume/actions/runs/52908538149) and [restoration](https://github.com/schwannden/resume/actions/runs/52908641361) all passed. GitHub Pages was retired after the binding, TLS, DNS convergence, decoded HTML and browser checks succeeded. Verification records remain in place.

Recover the site through Worker versions. A future move to another provider requires a separate rollout and verification of domain ownership before changing DNS.
