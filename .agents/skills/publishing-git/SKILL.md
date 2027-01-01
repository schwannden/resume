---
name: publishing-git
description: Prepare a branch, Conventional Commit, pull request or review for this publishing repository.
---

# Submit a scoped change

1. Check the Git top level, fetch and push identity, branch, HEAD, upstream, status and linked worktrees. Preserve local edits and unpublished commits. Resolve any mismatch before writing. Work in the owning checkout or a dedicated worktree.
2. Use a short branch such as `fix/reader-focus` from the verified default branch. Follow explicit local exceptions for tested direct pushes only where documented and authorized. Preserve hooks. Never force a shared branch.
3. Run local validation. Stage specific paths. Review `git diff --cached --check`, the full staged diff, file modes and symlink targets. Exclude generated output, unrelated changes, credentials, operator records, machine paths and private material even from branch history. Check redistribution rights.
4. Use Conventional Commits, for example `fix(reader): restore focus on close`. Verify the resulting commit after hooks. Push only within the requested scope to the verified origin.
5. Describe scope, exclusions, checks, user-visible effects, URL changes and recovery in the PR. Include relevant visual evidence for UI changes. Keep the description safe for the repository audience. Address review on the latest head and rerun affected checks. Leave merging to the owner unless delegated. Use publishing-release for the release handoff.
