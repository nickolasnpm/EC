# FrontendAngular (Angular 22)

## Commands

Run these from `FrontendAngular/`:

```bash
npm install
npm start            # ng serve on http://localhost:4200
npm run build        # production build; must pass before a task is done
npm test             # ng test (Vitest + jsdom); must pass before a task is done
npx prettier --write <files>
```

## Conventions

- Use standalone components only, no NgModules. Register providers in `src/app/app.config.ts`.
- Use `inject()` for dependencies, not constructor injection.
- Use signals for component state. Use RxJS for HTTP and streams.
- Routes go in `src/app/app.routes.ts`. Lazy-load each feature area with `loadComponent` or `loadChildren`.
- Use the built-in control flow (`@if`, `@for`), not `*ngIf` or `*ngFor`.
- Formatting follows `.prettierrc`: single quotes, 100-column print width.
- Put tests next to the file they test, as `*.spec.ts`.

## Talking to the API

- All HTTP calls go through services in `src/app/core/`, starting with `api.service.ts`. Components never call `HttpClient` directly.
- The base URL comes from `public/config.json`, which `RuntimeConfigService` loads at startup. Never hard-code it. Each environment supplies its own `config.json`. It is public, so never put a secret in it.
- Endpoints and the roles allowed to call them are listed in `../Docs/2. API Endpoints.md`. Match request and response shapes to the backend's Contracts DTOs.

## Structure (as it grows)

- `core/`: app-wide singletons (API client, auth, interceptors, guards).
- `features/<area>/`: one folder per backend module or feature area, e.g. `features/attendance/`.
- `shared/`: reusable presentational components, with no feature logic.
