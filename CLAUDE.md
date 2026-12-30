# EducationCentre

Multi-tenant academic management platform: each school is a tenant. One repository with three independently deployable apps:

| Folder | What | Dev URL |
|---|---|---|
| `EducationCentre/` | .NET 10 modular-monolith API | http://localhost:5042 (Scalar at `/scalar/v1`) |
| `FrontendAngular/` | Angular 22 frontend | http://localhost:4200 |
| `FrontendReact/` | React 19 + Vite frontend | http://localhost:5173 |

Each app has its own `CLAUDE.md` with its rules and commands. Read it before changing code in that app.

## How the apps connect

- The frontends talk to the API over HTTP only. They never share code with the backend or with each other.
  The one exception is sign-in: the frontends redirect to Keycloak (OIDC Authorization Code + PKCE) and send the resulting token to the API.
- Keycloak's redirect URIs and web origins must list each frontend origin, the same way `Cors:AllowedOrigins` does.
- CORS origins are set in `Cors:AllowedOrigins` in the API's `appsettings*.json`. A new frontend origin must be added there.
- The two frontends are parallel implementations of the same product. A feature built in one has to be built in the other in the same change.

## Where requirements come from

There are two levels, and they do different jobs:

| Source | Level | Use it for |
| --- | --- | --- |
| `Docs/` | High-level application structure | The guideline for the whole project: which modules exist, how the system is architected (modular monolith, project layout), what endpoints and tables are planned, and who can do what. Every implementation should fit it. |
| Azure Boards work items | Implementation details | What to build in one task: behaviour, validation, edge cases and acceptance criteria. Also includes decision making, potential impact, blocker (if any), and implementation plan |

Don't invent implementation details that `Docs/` doesn't cover. Take them from the work item, or ask.

If code and `Docs/` disagree, point out the difference instead of silently following one.

## Azure Boards

Implementation details live in Azure Boards work items. Each `<PLACEHOLDER>` is a name to fill in.

**Setup:**

- Organisation: `<AZURE_DEVOPS_ORG>` (`https://dev.azure.com/<AZURE_DEVOPS_ORG>`)
- Project: `<AZURE_DEVOPS_PROJECT>`
- Team or board: `<AZURE_BOARD_TEAM>`
- Process template: `<PROCESS_TEMPLATE>`. Work items are `<WORK_ITEM_TYPE>`, broken down into Tasks.
- Area paths: `<AREA_PATH_ROOT>\<Module>`, one per backend module and frontend, e.g. `<AREA_PATH_ROOT>\Attendance`
- Access: read work items through `<AZURE_DEVOPS_MCP_SERVER>`.

**Trigger: manual only.**

- Work on a work item only when the developer starts a session and names it (e.g. "work on AB#123").
- Never pick up work items on your own: no browsing the board for something to do, and no scheduled or event-driven runs.
- One work item per session unless the developer says otherwise.

**Workflow:**

1. Each task starts from a work item ID the developer gives. If none is given, ask for one before writing code.
2. Read the work item, including its description, acceptance criteria, child tasks and linked items. Treat the acceptance criteria as the definition of done.
3. Check that the work item fits `Docs/`. A work item may add detail to `Docs/`. If it contradicts the high-level structure (a different module, module boundary, route, table owner or role), point out the difference instead of picking one.
4. If the work item is missing details needed to implement it, ask instead of guessing.
5. When finished, report against each acceptance criterion: met, not met, or not testable yet.
6. Read work items only. Don't create, edit, comment on or change the state of work items unless asked.

## Working agreements

- Explain what you understand about the given task. Identify any decision to be made, impact or blocker that might be missed in the task.
- If you have a different implementation plan, discuss it with the developer. Always wait for their verification before proceed with the code change.
- Before saying a task is done, run the build and test commands for every app you touched, and report the real output.
- After any change, also run the request flow before saying a task is done. Build and tests passing isn't enough, because they miss runtime errors (DI wiring, configuration, routing, CORS, serialization) and regressions in endpoints that already worked:
  1. Start what the change touches: `docker compose -f EducationCentre/infra/docker-compose.yml up -d` if the API needs its dependencies, then the API, then each frontend you changed.
  2. Send every request in `EducationCentre/src/Host/EducationCentre.Api/EducationCentre.Api.http`, not only the ones for your change. Each must return the expected status code and response shape.
  3. Check the API's console output for exceptions or error logs during those requests.
  4. For a frontend change, open the affected page and confirm its API calls succeed, with no CORS or console errors.
  5. Stop every process you started.
  6. Report each request with its real status code. If any step can't run (a dependency is down, no token), say so, and don't report the task as done.
- Every new endpoint adds at least one request (its success case) to `EducationCentre.Api.http`, so the request flow grows into a regression check.
- Don't touch more than one app in a change unless the task needs it (for example, a new endpoint plus the UI that calls it).

## Git

- Three kinds of branch:
  - `main`: production. Deployed to `prod`.
  - `develop`: integration. Deployed to `dev`.
  - `feature/<work-item-id>-<short-name>`, e.g. `feature/AB123-keycloak-docs`: one per work item, created from `develop`.
- Work happens on a feature branch. If the session isn't on one, create it locally from `develop` before changing any files.
- Never make any commits or push. Let the developer do it. The developer opens the pull requests: feature branch → `develop`, then `develop` → `main`.
- Merge rules: history is linear, with no merge commits. Use `rebase and merge` for feature branch → `develop`, and fast-forward only for `develop` → `main`.
