# Working agreements

- Explain what you understand about the given task. Identify any decision to be made, impact or blocker that might be missed in the task.
- If you have a different implementation plan, discuss it with the developer. Always wait for their verification before proceed with the code change.
- Before saying a task is done, run the build and test commands for every app you touched, and report the real output. Make sure the changes does not introduce runtime errors (DI wiring, configuration, routing, CORS, serialization) and regressions in endpoints that already worked:
  1. Start what the change touches: `docker compose -f infra/docker-compose.yml up -d` if the API needs its dependencies, then the API, then each frontend you changed.
  2. Send every request in `EducationCentre/src/Host/EducationCentre.Api/EducationCentre.Api.http`, not only the ones for your change. Each must return the expected status code and response shape.
  3. Check the API's console output for exceptions or error logs during those requests.
  4. For a frontend change, open the affected page and confirm its API calls succeed, with no CORS or console errors.
  5. Stop every process you started.
  6. If the change affects Docker, configuration or how services connect, also run `./infra/stack.sh up` after stopping the apps (both use the same ports). Check that every container is up and healthy (Workers has no health check yet) and that both frontends show "API status: ok". Then run `stack.sh down`, unless the developer already had the stack running.
  7. Report each request with its real status code. If any step can't run (a dependency is down, no token), say so, and don't report the task as done.
