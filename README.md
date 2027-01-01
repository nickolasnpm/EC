# EducationCentre

One repository, three independently deployable apps. This is a personal learning project, so I build the same frontend twice, in Angular and in React, with the same design, features and flow.

| Folder | What | Dev URL |
|---|---|---|
| [EducationCentre/](./EducationCentre) | .NET 10 modular-monolith API (10 modules, Scalar docs at `/scalar/v1`) | http://localhost:5042 |
| [FrontendAngular/](./FrontendAngular) | Angular frontend | http://localhost:4200 |
| [FrontendReact/](./FrontendReact) | React + Vite frontend | http://localhost:5173 |

The Docker setup that runs all three together is in [infra/](./infra).

Both frontends talk to the API over HTTP only. CORS origins are configured in `Cors:AllowedOrigins`.

## Documentation

 The [Docs/](./Docs) folder covers the whole project, so you can understand how it works, and why, without reading the code first.

| Document | What it answers |
|---|---|
| [1. Project Management](./Docs/1.%20Project%20Management.md) | In what order should a project like this be built, and why? |
| [2. API Endpoints](./Docs/2.%20API%20Endpoints.md) | What can the system do, and which roles can use each endpoint? |
| [3. Basic DB Design](./Docs/3.%20Basic%20DB%20Design.md) | What data does each module own, and how is each school's data kept separate? |
| [4. User Hierarchy](./Docs/4.%20User%20Hierarchy.md) | Who uses the system, and who approves what? |
| [5. Modular Monolith](./Docs/5.%20Modular%20Monolith.md) | Why this architecture instead of a traditional monolith or microservices? |
| [6. Project Structure](./Docs/6.%20Project%20Structure.md) | How is the code organised, and what may depend on what? |
| [7. DevOps](./Docs/7.%20DevOps.md) | How is it built, deployed, secured and monitored, at no cost? |
| [8. Networking](./Docs/8.%20Networking.md) | How do the apps and services reach each other, and at which addresses? |
| [9. App Structure](./Docs/9.%20App%20Structure.md) | What is each file and folder for, in .NET, Angular and React? |


## Run

**Quick start**, from the `infra` folder. Docker must be running:

```bash
cd infra
docker compose --profile full up -d --build    # start everything
docker compose --profile full down             # stop everything and keep the data
```

Then open http://localhost:4200 (Angular) or http://localhost:5173 (React).

There are two ways to run the project. They use the same ports, so stop one before starting the other.

| Way | Use it for |
|---|---|
| [Each app directly](#run-each-app-directly) | Daily coding, with hot reload |
| [Everything in Docker](#run-everything-in-docker) | Checking that the whole system works together |

### Run each app directly

Needs the .NET 10 SDK and Node.js 24. Run each app in its own terminal, from the repository root:

```bash
# Backend
cd EducationCentre && dotnet run --project src/Host/EducationCentre.Api --launch-profile http

# Workers (background jobs and events; it has none yet, so you can skip it for now)
cd EducationCentre && dotnet run --project src/Host/EducationCentre.Workers

# Angular
cd FrontendAngular && npm install && npm start

# React
cd FrontendReact && npm install && npm run dev
```

To start only the services the apps depend on, such as PostgreSQL and Keycloak, leave out `--profile full`:

```bash
docker compose -f infra/docker-compose.yml up -d
```

### Run everything in Docker

Needs only Docker, such as Docker Desktop, with about 8 GB of memory available to it. From the `infra` folder:

```bash
# Build and start everything. Run it again after changing code.
docker compose --profile full up -d --build

# See what is running and whether it is healthy
docker compose --profile full ps

# Follow the API's logs (Ctrl+C to leave). Use "workers" for the Workers' logs.
docker compose --profile full logs -f api

# Stop everything and keep the data
docker compose --profile full down
```

The first start takes a few minutes, because it downloads and builds the images. To delete all local data as well, run `docker compose --profile full down -v`.

Optional: `./infra/stack.sh up` and `./infra/stack.sh down`, from the repository root, do the same and also wait until everything is healthy, remove old images and build cache, and open both frontends. On Windows, run the script from Git Bash or WSL.

| Open | URL | Sign in |
|---|---|---|
| Angular | http://localhost:4200 | |
| React | http://localhost:5173 | |
| API docs (Scalar) | http://localhost:5042/scalar/v1 | |
| Keycloak admin | http://localhost:8080 | `admin` / `local-development-only` |
| Mailpit (catches all local email) | http://localhost:8025 | |
| RabbitMQ dashboard | http://localhost:15672 | `guest` / `guest` |

These services have no web page. Apps connect to them at:

| Service | Address | Sign in |
|---|---|---|
| PostgreSQL | `localhost:5432`, database `education_centre` | `education_centre` / `local-development-only` |
| SeaweedFS (file storage, S3 API) | `http://localhost:8333` | `education_centre` / `local-development-only` |
| Elasticsearch | `http://localhost:9200` | |
| Kafka | `localhost:9092` | |

These passwords are for local development only. Every port is reachable only from your own machine.

### Claude Code and Azure Boards

To let Claude Code read Azure Boards work items, follow [the setup guide](./.claude/guides/azure-boards-mcp-setup.md).

## Deploy separately

Each app builds from its own folder, so they can be deployed independently:

- Backend: `dotnet publish EducationCentre/src/Host/EducationCentre.Api -c Release`
- Angular: `npm run build` in `FrontendAngular/`
- React: `npm run build` in `FrontendReact/`

Each folder has its own `.gitignore`. Self-hosted infrastructure (PostgreSQL, Keycloak, RabbitMQ, Kafka, Elasticsearch, SeaweedFS and, for local use only, Mailpit) is defined in `infra/docker-compose.yml`.
