# EducationCentre API (.NET 10 modular monolith)

One process and one deployable, organised into 10 business modules with hard boundaries between them. The boundaries are the most important rule in this codebase.

The reasoning and full layout are in `../Docs/5. Modular Monolith.md` and `../Docs/6. Project Structure.md`. This file summarises their rules. If this file and Docs disagree, point it out.

## Commands

Run these from `EducationCentre/`:

```bash
dotnet build EducationCentre.slnx
dotnet test EducationCentre.slnx                                   # all tests
dotnet test tests/Architecture/Architecture.Tests                  # boundary rules only
dotnet run --project src/Host/EducationCentre.Api --launch-profile http
docker compose -f ../infra/docker-compose.yml up -d                # postgres, rabbitmq, kafka, elasticsearch, object-storage
```

A change is done only when `dotnet build` and `dotnet test` both pass.

Current state: the test projects are scaffolds, with no test framework and no tests yet. Until that's fixed, `dotnet test` passing proves nothing, so say so when you report results.

## Layout

```
src/
  Host/      EducationCentre.Api (the only web host), EducationCentre.Workers
  Modules/   <Name>/Module.<Name>.<Part>
  Shared/    Kernel, Persistence, Messaging, Storage, Workflow
tests/
  Unit/<Module>.UnitTests
  Integration/<Module>.IntegrationTests
  Architecture/Architecture.Tests
```

## Modules and their internal style

Each module uses one of three internal styles. Follow the module's own style and never mix styles inside a module.

| Style | Modules | Projects | Endpoints |
|---|---|---|---|
| DDD | Examination, Academic | Presentation, Application, Domain, Infrastructure, Contracts | Controllers |
| Clean Architecture | Identity, Learning, Content, Platform | Presentation, Application, Domain, Infrastructure, Contracts | Controllers |
| Vertical Slice | Attendance, Discussion, Notification, Audit | Features, Domain, Infrastructure, Contracts | Minimal API |

- **DDD:** rich aggregates, value objects and domain events in Domain. Business rules live in the domain model, not in handlers.
- **Clean Architecture:** use cases in Application. Domain stays simple.
- **Vertical Slice:** one folder per feature in Features, holding the endpoint, request, handler and response together.

Endpoints go in `Module.<Name>.Presentation` (DDD and Clean) or `Module.<Name>.Features` (Vertical Slice).

The API host references those projects. For DDD and Clean modules it also references `Module.<Name>.Infrastructure`, only to register the module's services in dependency injection. Never use a module's `DbContext`, repositories or other Infrastructure types in the Host. Vertical Slice modules need no extra reference, because Features already references Infrastructure.

- **DDD and Clean:** use controllers (`ControllerBase` with `[ApiController]`) in `Module.<Name>.Presentation`. Don't use minimal APIs in these modules.
- **Vertical Slice:** use minimal API endpoints (`MapGet`, `MapPost`, …), each in its own feature folder in `Module.<Name>.Features`. Don't use controllers in these modules.

## Boundary rules (never break these)

1. **Modules talk only through `Contracts`.** A module may reference another module's `Module.<Other>.Contracts` project and nothing else from that module. Never reference another module's Domain, Application, Features, Infrastructure or Presentation.
2. **Contracts hold interfaces, DTOs and integration events only.** No logic and no EF entities.
3. **Each module owns its data.** Each module has its own PostgreSQL schema (`identity`, `academic`, …) and its own `DbContext`. Never query, join or add a foreign key to another module's tables. To refer to something another module owns, store only its ID (e.g. `StudentId`). If you need more than the ID, ask through that module's contract or keep a read copy updated from its events.
4. **Everything is tenant-scoped.** Every school-level table has `tenant_id`, and every query must filter by the current tenant. Only Platform data (schools, platform admins) is outside a tenant.
5. **Keep module internals `internal`.** Only Contracts and the registration entry points (endpoints and dependency injection) are `public`.

If a task seems to need breaking one of these rules, stop and explain why instead of working around it.

## Reference direction inside a module

- Domain → `Shared.Kernel` only.
- Application or Features → Domain, own Contracts, other modules' Contracts, `Shared.*.Abstractions`.
- Infrastructure → Application or Domain, `Shared.Persistence`, EF Core.
- Presentation → Application. Never Infrastructure.
- API host → Presentation and Infrastructure (DDD and Clean), or Features (Vertical Slice).
- `Shared.*.Implementations` → referenced only by Host and Workers.

## Shared

Shared contains technical building blocks only. It holds no business logic, owns no data and never references a module. If something feels like it belongs in Shared but mentions a business concept (student, exam, school), it belongs in a module instead.

Don't add references through `Directory.Build.props`. Each project references only the lightest projects it needs.

## Adding things

- **New endpoint:** take the route, method and allowed roles from `Docs/2. API Endpoints.md`, and enforce those roles. Take the behaviour, validation and acceptance criteria from the work item. Add its success-case request to `src/Host/EducationCentre.Api/EducationCentre.Api.http` and run the request flow described in the root `CLAUDE.md`.
- **New table:** `Docs/3. Basic DB Design.md` decides which module owns it, so put it in that module's schema. Take the exact columns and constraints from the work item.
- **New test project or module:** add it to `EducationCentre.slnx`.
- **Tests:** domain rules get unit tests in `tests/Unit/<Module>.UnitTests`. Endpoints and persistence get integration tests in `tests/Integration/<Module>.IntegrationTests`. A new cross-module rule gets an assertion in `Architecture.Tests`.

## Conventions

- Nullable reference types and implicit usings are on everywhere. Don't disable them.
- Use async all the way down, and pass `CancellationToken` through.
- Configuration goes in `appsettings*.json`. Never hard-code connection strings or secrets.
