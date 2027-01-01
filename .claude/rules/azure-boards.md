# Azure Boards

Implementation details live in Azure Boards work items.

**Setup:**

- Organisation: `nickolasnpmdev2` (`https://dev.azure.com/nickolasnpmdev2`)
- Project: `School Management Portal`
- Team or board: `School Management Portal Team`
- Process template: Agile. The hierarchy is Epic → Feature → User Story → Task or Bug.
  - User Story: the work item to implement. It holds the description, backend implementation plan, frontend implementation plan and acceptance criteria. "Work item ID" means the User Story's ID.
  - Task: only tracks progress. Developer will give a User Story's ID and Task ID when instructing agent to work.
  - Bug: to register the bug comes from the task under the same User Story. Developer will give User Story's ID and Bug ID when instructing agent to work.
- Area paths: `School Management Portal\<Module>`, one per backend module and frontend, e.g. `School Management Portal\Attendance`
- Access: read work items through the `azure-devops` MCP server, configured in `.mcp.json`. Each developer uses their own token (setup guide: `.claude/guides/azure-boards-mcp-setup.md`). If the server isn't connected, say so instead of guessing the work item's content.

**Trigger: manual only.**

- Work on a work item only when the developer starts a session and names it (e.g. "work on user story 123 and task 123").
- Never pick up work items on your own: no browsing the board for something to do, and no scheduled or event-driven runs.
- One work item per session unless the developer says otherwise.

**Checks before starting work:**

Run these after reading the work item and before creating a branch or changing any file. Read the current values from Azure Boards every time.

1. Assignment:
    - The User Story and Task/Bug must be assigned to the account that owns the developer's PAT.
    - Never take the account from the git user, the Claude account or a name that looks similar, and never write a developer's email in the repo.
2. State:
    - The User Story must be **Approved** while the Task/Bug must be **In Progress** state.

If a check fails or can't run, stop: don't create a branch or change any files. Say who the item is assigned to (or that it's unassigned) and the current states of the story and its Tasks or Bug.

Work items that fail these checks can still be read for context.

**Workflow:**

1. Each task starts from a work item ID and Task/Bug ID the developer gives. If none is given, ask for one before writing code. Run the checks above before anything else in this workflow that changes files.
2. Read the work item, including its description, acceptance criteria, child tasks and linked items. Treat the acceptance criteria as the definition of done.
3. Check that the work item fits `Docs/`. A work item may add detail to `Docs/`. If it contradicts the high-level structure (a different module, module boundary, route, table owner or role), point out the difference instead of picking one.
4. If the work item is missing details needed to implement it, ask instead of guessing.
5. When finished, report against each acceptance criterion: met, not met, or not testable yet.
6. Read work items only. Don't create, edit, comment on or change the state of work items unless asked.
