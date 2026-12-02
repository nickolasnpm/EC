# Modular monolith

## What a modular monolith is

A modular monolith is still a single application. There's one codebase, one build, one process and one thing to deploy. The difference from a traditional monolith is how the inside is organised. Instead of grouping code by technical layer (all the controllers together, all the services together, all the repositories together), I group it by business capability. Each capability becomes a module: Identity, Academic, Learning, Examination, Attendance and so on.

Each module is meant to behave like a small application living inside the bigger one. It has its own domain logic, its own data access and its own API endpoints. What makes it a *module*, rather than just a folder, is that it keeps almost all of that private. The only part other modules are allowed to see is its contract: a small set of interfaces, DTOs and events in the `*.Contracts` project. If Examination needs to know something about a student, it doesn't go into Identity's classes or tables. It asks through Identity's contract, or it listens to an event Identity publishes.

The way I think about it: the code is organised as if it were microservices, but it ships as a monolith. The boundaries are real, but they're enforced by project references, access modifiers and database schemas, not by putting a network between the pieces.

## Why I prefer it to a traditional monolith

### Boundaries that actually hold

The main problem with a traditional monolith isn't that it's one deployable. It's that nothing stops any part of the code from reaching into any other part. Everything lives in the same project, so everything is visible. On day one the structure looks clean. Then one day you need the student's name on an exam result, `UserRepository` is right there, and you inject it into `ExamService` because it's quicker. Nothing breaks, the code review passes, and the boundary between exams and users is gone. Repeat that a few hundred times over a couple of years and you have what people call a big ball of mud: every change risks breaking something unrelated, and nobody is quite sure what depends on what.

In a modular monolith that shortcut isn't available, because the compiler refuses it. `Examination.Application` has no project reference to `Identity.Infrastructure`, so `UserRepository` simply doesn't exist from Examination's point of view. To get the data, I have to go through Identity's public contract. That's more deliberate and slightly slower in the moment, but the boundary survives deadlines, tiredness and future-me forgetting why it was there. I can go further by marking a module's internals as `internal` and adding architecture tests that fail the build if one module depends on another module's internals. Either way, the rules live in the tooling rather than in my memory.

### Keeping each module's implementation to itself

Because each module hides its internals, I can change them freely. If I rewrite how Examination calculates grades, the only thing that can break is Examination itself, as long as the contract stays the same. In a traditional monolith I'd have to search the whole solution to find out who else is calling that grading method.

It also means each module can be built in whatever way suits it. Identity is mostly simple CRUD and doesn't need much ceremony. Examination has real business rules (attempts, time limits, grading, moderation) and benefits from a richer domain model. A layered monolith tends to push the same pattern onto every feature, whether it needs it or not.

And everything about one capability lives in one place. If I want to understand attendance, I open the Attendance module. I don't have to piece it together from five different layer folders.

### Data ownership

I think this is where traditional monoliths go wrong most quietly. Usually there's one big schema, and any piece of code can query or join any table. That feels convenient, but a shared table is coupling in disguise. If Examination and Identity both read the `users` table directly, they're tightly coupled even if their code never calls each other. When I want to change the shape of that table, I have no easy way of knowing who'll break.

In a modular monolith, each module owns its own tables, ideally in its own PostgreSQL schema (`identity`, `examination`, `learning`…) with its own `DbContext`. No other module is allowed to touch them. When Examination needs to refer to a student, it stores a `StudentId` and nothing more: no foreign key into another module's schema, and no cross-module joins. If it needs more than the ID, it asks Identity through the contract, or keeps its own small read copy that's updated from Identity's events. This takes a bit more thought up front, but it means I can change a module's tables knowing that only that module is affected. It's also what makes it possible to pull a module out into its own service later, because its data is already separate.

### Cleaner code overall

Put those together and you get the things clean-code advice keeps asking for, but at the scale of the whole system rather than a single class: high cohesion inside each module, low coupling between them, and dependencies that are explicit rather than accidental. The folder structure tells you what the system *does* (exams, attendance, learning) rather than just that it's an ASP.NET app. Testing is easier too, because I can test a module on its own and replace the other modules with simple fakes of their contracts.

## Why I prefer it to microservices (for this project)

### Development and deployment

Microservices take each of those modules and make it a separate application, with its own process, deployment and usually its own repository and pipeline. That makes sense when you have several teams who need to ship independently without waiting on each other. That's really the problem microservices were invented to solve, and it's an organisational problem more than a technical one.

I don't have that problem. I'm one person. If I split EducationCentre into ten services, I'd get ten Dockerfiles, ten pipelines, ten things to version and ten things to keep running, and in return I'd get independence from a team that doesn't exist. Day-to-day development would also get noticeably worse. Right now I run one project and can put a breakpoint anywhere and follow a request from start to finish. With microservices, running the system locally means bringing up every service plus a gateway and a broker, and following a single request means tracing it across several processes and log streams. A refactor that touches two modules is currently a rename and a recompile. Across services, it becomes a contract change, a versioning question and a careful order of deployments so that the old and new versions can talk to each other in the meantime.

### Cost

Every service has a baseline cost even when it's doing nothing: its own compute, health checks, scaling configuration and often its own database. Ten small services almost always cost more than one reasonably sized application. On top of that comes the platform you need to run them sensibly: an API gateway, service discovery, centralised logging, distributed tracing, secret management per service, and usually Kubernetes or something like it, which is a whole skill set and a running cost of its own. For a project like this, most of the money and most of the effort would go into plumbing rather than features.

### The shared-database shortcut

Done properly, each microservice owns its own database and no other service touches it. That's what gives them real independence, but it comes with hard problems. You lose transactions across services: "submit the exam, record the grade, notify the student" can no longer be one atomic operation, so you need sagas, compensating actions and patterns like the transactional outbox to keep things consistent. You lose joins, so a report that combines students, exams and attendance has to be assembled from several APIs or from read models you build and keep in sync yourself. And you have to accept eventual consistency, where data in one service is briefly out of date compared with another.

Because that's expensive and difficult, a lot of real-world "microservice" systems quietly let several services share one database. It saves money and avoids the consistency problems, but it defeats the purpose. The services are coupled again through their tables, so a schema change in one can break the others. Migrations have to be coordinated, so they can't really be deployed independently. And they still pay the full cost of the network, the extra infrastructure and the operational overhead. That's what people mean by a distributed monolith: all the complexity of microservices and none of the main benefit.

A modular monolith is, to me, the honest version of that compromise. I run one database instance, so there's one thing to pay for, back up and manage connections to. But inside it each module still owns its own schema, and the rule against touching another module's tables is still there. If I ever do need a transaction that spans two modules, I can use one, as a conscious exception rather than a habit. And if a module eventually needs to become its own service, its schema can move with it cleanly, because nobody else was depending on it.

### Performance

When one module calls another inside a modular monolith, it's an ordinary method call in the same process, measured in nanoseconds or microseconds. In microservices, the same call becomes a network request: the data is serialised, sent over HTTP or gRPC (usually with TLS), received, deserialised, processed, and the response makes the same trip back. That's milliseconds per hop. That doesn't sound like much until a single page needs data from five or six services and the latencies add up. Problems like N+1 queries also get much worse when each "query" is a network call to another service rather than a database round trip.

The usual counter-argument is that microservices let you scale each service on its own. That's true, and it matters when one part of a system gets dramatically more load than the rest. But a modular monolith can still scale horizontally: I can run several instances of the whole application behind a load balancer. For a system of this size, that's more than enough.

### Networking

The moment modules talk over a network, I take on a whole class of problems that simply don't exist in-process. A service I depend on might be down, slow or only half working, so I need timeouts, retries with backoff and circuit breakers. Retries can cause the same request to be processed twice, so operations need to be idempotent. Slowness in one service can cascade through everything that calls it. Services have to find each other through service discovery, authenticate each other, and pass user identity along. And because each service deploys separately, every API between them has to stay backward compatible. When something goes wrong, I need distributed tracing just to find out which hop failed. In a modular monolith a call to another module either works or throws an exception, in the same process and the same log.

### The boundaries aren't settled yet

This might be the most important reason of all. I'm still working out where the lines between my modules should be. Academic, Learning and Examination in particular overlap in ways I haven't fully resolved. In a modular monolith, moving a responsibility from one module to another is a refactor I can do in an afternoon. In microservices, it means migrating data between databases, changing APIs that other services rely on, and coordinating deployments. Getting a service boundary wrong is expensive; getting a module boundary wrong is cheap. So it makes sense to keep the boundaries cheap to change until they've proven themselves, and to split something out into a service only when there's a concrete reason to.
