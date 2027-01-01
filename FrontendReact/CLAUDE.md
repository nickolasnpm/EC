# FrontendReact (React 19 + Vite)

## Commands

Run these from `FrontendReact/`:

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # tsc -b && vite build; must pass before a task is done
npm run lint         # oxlint; must pass before a task is done
```

There is no test runner yet. When tests are needed, add Vitest and a `test` script rather than another framework.

## Conventions

- Use function components and hooks only. Follow the rules of hooks (oxlint enforces them).
- Each component file exports only components. Put helpers and constants in their own modules, as the `only-export-components` lint rule expects.
- Use TypeScript strictly. No `any`, and no `as` casts to silence errors.

## Talking to the API

- All HTTP calls go through `src/api.ts`, or `src/api/` once it grows. Components never call `fetch` directly.
- The base URL comes from `public/config.json`, which `src/config.ts` loads at startup. Never hard-code it. Each environment supplies its own `config.json`. It is public, so never put a secret in it.
- Endpoints and the roles allowed to call them are listed in `../Docs/2. API Endpoints.md`. Match request and response types to the backend's Contracts DTOs.

## Structure (as it grows)

- `src/api/`: API client and typed request functions.
- `src/features/<area>/`: one folder per backend module or feature area, e.g. `features/attendance/`.
- `src/components/`: reusable presentational components, with no feature logic.
