---
name: publishing-release
description: Check CI, monitor an authorized merge, verify a publishing release and plan recovery for the current project.
---

# Verify delivery

Read AGENTS.md, the local publishing guide and actual workflow files. Identify the repository, default branch, trigger, checks, artifact, production target and recovery path. Determine whether a merge can release. Workflow library tests prove library behavior only. Consumers update their workflow pins separately.

1. Check the PR head and required checks against the reviewed commit. Report failures or pending checks. Merge only with explicit authority for this PR and a passing current head. Respect the repository merge method and pass a matching head constraint.
2. After an authorized merge, identify the resulting default-branch commit. Follow its own workflow run through validation, release and any verification and recording jobs. Check conditions and skipped jobs. Never start a second deployment to compensate for a delay.
3. Compare the serving version and verification receipt with the intended commit where available. Check documented public smoke probes, changed routes and expected failures without private data. Report the commit, run, observed result, evidence and any unresolved production gap. Pass provider changes to the authorized operator for private audit.
4. For failures distinguish validation, deployment, verification and recording. Verify the active deployment and previous known-good version before recommending recovery. Check automatic recovery first. Preserve stateful data and migration compatibility. Use only the documented recovery path with separate authorization, then recheck the affected service. Avoid changing other services, credentials, bindings or DNS.
