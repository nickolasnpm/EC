# Git

- Three kinds of branch:
  - `main`: production. Deployed to `prod`.
  - `develop`: integration. Deployed to `dev`.
  - `feature/<work-item-id>/<short-name>`, e.g. `feature/123/keycloak-docs`: one per work item, created from `develop`.
- Work happens on a feature branch. If the session isn't on one, create it locally from `develop` before changing any files.
- Never make any commits or push. Let the developer do it. The developer opens the pull requests: feature branch → `develop`, then `develop` → `main`.
- Merge rules: history is linear, with no merge commits. Use `rebase and merge` for feature branch → `develop`, and fast-forward only for `develop` → `main`.
