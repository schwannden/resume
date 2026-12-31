# Publishing and recovery

[Résumé checks and publishing](../.github/workflows/ci.yml) is the only release workflow for [resume.schwannden.com](https://resume.schwannden.com/). It calls [publishing-workflows](https://github.com/schwannden/publishing-workflows) by full commit SHA. Update all three references together after reviewing the workflow and its fixtures.

## Release

- Pull requests run read-only validation with no deployment credentials. Inspect the browser evidence in the run. Review dependency updates before merging them.
- A push to `main` validates the merged commit and builds `out/` once with the public GA4 ID. Only this run's sealed artifact is eligible for deployment to `schwannden-resume`. Never ship output from a failed build.
- Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as Actions secrets. Use an account-owned Editor token restricted to this existing Worker. Only release and recovery receive them. Routine releases do not manage DNS, domains or Pages. Leave workers.dev and preview URLs disabled.
- The release job checks the current main revision and serving deployment under the Worker lock. Inspect its summary for the source, workflow, manifest digest, previous and requested versions, deployment, HTTPS result and any recovery. Verify [the extra route checks](../checks.json) alongside the homepage, asset, missing page and `/_release.json`. Keep the run ID and verified version together.

## Restore a verified Worker version

1. Pause merges. Confirm the current deployment ID and select an available version with a verification receipt from a successful main release. A previous upload alone is insufficient. Receipts can expire.
2. On the Actions page run **Résumé checks and publishing** on **main**. Enter `schwannden-resume` as **worker**, the active deployment ID as **deployment**, the desired version ID as **version** and the successful main run ID holding its receipt as **run**.
3. Check the newly created deployment and repeat the [public tests](testing.md). Stop on conflicting changes or failed recovery. Repair the source in a PR before resuming publication.

## Initial migration and Pages recovery

The owner or delegated operator controls the exact hostname. Preserve the last Pages deployment and verification records while testing the unbound Worker. Compare local validation, the deployed version and the prior site before switching DNS. Check TLS, decoded HTML, the contact address, redirects, analytics, static files and both browser sizes on the new origin. Retire Pages only after DNS convergence and healthy responses.

If the first binding fails, pause releases and confirm that Pages still serves the saved revision and claims the hostname. Remove just the new Worker binding and restore the previous DNS mapping. Never point a record at an unclaimed site. Verify HTTPS and content again. After retirement recover via Worker versions. Re-establishing Pages would require separate provisioning and a new domain check.
