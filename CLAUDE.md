# EducationCentre

Multi-tenant academic management platform: each school is a tenant. One repository with three independently deployable apps:

| Folder | What | Dev URL |
|---|---|---|
| `EducationCentre/` | .NET 10 modular-monolith API | http://localhost:5042 (Scalar at `/scalar/v1`) |
| `FrontendAngular/` | Angular 22 frontend | http://localhost:4200 |
| `FrontendReact/` | React 19 + Vite frontend | http://localhost:5173 |

`infra/` holds the Docker setup that all three share.

Each app has its own `CLAUDE.md` with its rules and commands. Read it before changing code in that app.

## Rules that always apply

The full rules are in `.claude/rules/` and load with this file every session. These matter most:

- Work only on a work item the developer names, and run the assignment and state checks first.
- Explain your understanding and wait for the developer's approval before changing code.
- Never commit or push. The developer does that.
- Don't say a task is done until it's built, tested and run, with the real results reported.

| File | Read it for |
|---|---|
| `.claude/rules/azure-boards.md` | Where work items live, when to start, the checks before starting, and the workflow |
| `.claude/rules/working-agreements.md` | How to work with the developer, and how to verify a change |
| `.claude/rules/git.md` | Branches, who commits, and merge rules |

`.claude/guides/` holds setup guides for developers. They aren't rules for Claude.

## Where requirements come from

There are two levels, and they do different jobs:

| Source | Level | Use it for |
| --- | --- | --- |
| `Docs/` | High-level application structure | The guideline for the whole project: which modules exist, how the system is architected (modular monolith, project layout), what endpoints and tables are planned, and who can do what. Every implementation should fit it. |
| Azure Boards work items | Implementation details | What to build in one task: Description of the task, backend implementation plan, frontend implementation plan, and acceptance criteria. |

Don't invent implementation details that `Docs/` doesn't cover. Take them from the work item, or ask.

If code and `Docs/` disagree, point out the difference instead of silently following one.

## What's in Docs

Read the documents that match the task before planning a change.

| Document | Read it when |
|---|---|
| `1. Project Management.md` | Planning work: the order of steps, and when a story is ready or done |
| `2. API Endpoints.md` | Adding or changing an endpoint, or checking which roles may use it |
| `3. Basic DB Design.md` | Adding or changing a table, or checking which module owns the data |
| `4. User Hierarchy.md` | Working on roles, sign-in or approvals |
| `5. Modular Monolith.md` | Crossing a module boundary, or sending an event or job |
| `6. Project Structure.md` | Adding a project, or deciding where code goes |
| `7. DevOps.md` | Working on Docker, pipelines, hosting, secrets or public routes |
| `8. Networking.md` | Connecting to a service, or fixing a connection, address or CORS problem |
| `9. App Structure.md` | Finding what a file is for, or deciding where a new one goes |

## How the apps connect

- The frontends talk to the API over HTTP only. They never share code with the backend or with each other.
  There are two exceptions:
  - Sign-in: the frontends redirect to Keycloak (OIDC Authorization Code + PKCE) and send the resulting token to the API.
  - Files: the browser uploads and downloads files straight to and from SeaweedFS, using presigned links it gets from the API.
- Keycloak's redirect URIs and web origins must list each frontend origin, the same way `Cors:AllowedOrigins` does.
- CORS origins are set in `Cors:AllowedOrigins` in the API's `appsettings*.json`. A new frontend origin must be added there.
- The two frontends are parallel implementations of the same product. A feature built in one has to be built in the other in the same change.

## How to run it

| Way | Command, from the repository root | Use it for |
|---|---|---|
| Each app directly | See each app's `CLAUDE.md` | Daily coding |
| Only the services the apps need | `docker compose -f infra/docker-compose.yml up -d` | Supporting apps that run directly |
| Everything in Docker | `./infra/stack.sh up` and `down` | Checking the whole system |

Running directly and running everything in Docker use the same ports, so stop one before starting the other. Addresses and local sign-in details are in `README.md`.
