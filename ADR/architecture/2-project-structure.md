# Project structure

This note explains how the solution is laid out, why each part sits where it does, and the alternatives I tried along the way before settling on it.

## The big picture

```
EducationCentre/
 ├── src/
 │    ├── Host/        EducationCentre.Api, EducationCentre.Workers
 │    ├── Modules/     ten business modules
 │    └── Shared/      technical building blocks
 └── tests/
      ├── Unit/
      ├── Integration/
      └── Architecture/
```

The Host is the application that actually runs. The modules are where the business lives. Shared contains the delivery the modules plug into. Tests are split by the kind of test, not by module, because the three kinds have very different needs.

## Modules

Every module project is named `Module.<Name>.<Part>`, for example `Module.Attendance.Domain`. The prefix makes it obvious at a glance that a project belongs to a business module.

### One modular monolith, three internal styles

Since this is a learning project, I decided not to build every module the same way. A modular monolith lets each module choose its own internals, as long as the outside stays the same, so I'm using that to practise three styles side by side. I picked the style for each module based on how complex its domain is, which is how I'd want to make the choice in a real system.

| Style | Modules | Projects |
|---|---|---|
| DDD | Examination, Academic | Api, Application, Domain, Infrastructure, Contracts |
| Clean Architecture | Identity, Learning, Content, Platform | Api, Application, Domain, Infrastructure, Contracts |
| Vertical Slice | Attendance, Discussion, Notification, Audit | Features, Domain, Infrastructure, Contracts |


## Shared

Shared projects are technical building blocks only. The rule I settled on:

> Shared contains no business logic and owns no data, and it never references a module.

### Layout

```
src/Shared/
 ├── Kernel/       Shared.Kernel
 ├── Persistence/  Shared.Persistence
 ├── Messaging/    Shared.Messaging.Abstractions  +  Shared.Messaging.Implementations
 ├── Storage/      Shared.Storage.Abstractions    +  Shared.Storage.Implementations
 └── Workflow/     Shared.Workflow.Abstractions   +  Shared.Workflow.Implementations
```

### Who references what

| Project | Referenced by |
|---|---|
| Kernel | Module Domain projects (everything else gets it transitively) |
| Persistence | Module Infrastructure projects (and VSA Features through Infrastructure) |
| `*.Abstractions` | Module Application (Clean/DDD) or Features (VSA) |
| `*.Implementations` | Host and Workers only |

Each layer references the lightest project it needs and can't see anything heavier. That's why I won't add these references automatically with a `Directory.Build.props`: doing so would give every Domain project EF Core.

## Tests

```
tests/
 ├── Unit/            <Module>.UnitTests, one per module
 ├── Integration/     <Module>.IntegrationTests, one per module
 └── Architecture/    Architecture.Tests
```