---
sos-file: system-readme
sos-version: 0.2.0
sos-schema: 1
sos-origin: packaged
sos-managed: true
type: readme
scope: node
status: active
---

# .sos

This folder is part of the project owner's SolutionOS R&D / AI-assisted delivery setup.

It contains compact operating context for working on this project with AI agents: project routing, constraints, workflow rules, tools, actors, and resume guidance.

This folder is intentionally versioned with the repo so future agents and team members can understand how to work safely in this project.

## Contents

- `sos.json` - SOS metadata and installed framework state.
- `context/PM.md` - project map and context router.
- `context/STONE.md` - high-authority constraints and decisions.
- `context/WORKFLOW.md` - working lifecycle and human gates.
- `context/TOOLS.md` - adopted tools, commands, environments, and deployment facts.
- `context/ACTORS.md` - relevant people, teams, systems, and services.

## Boundaries

- Project plans and management-facing documents live in `docs/projecting/`.
- Scoped delivery specs live in `specs/`.
- Runtime configuration follows the project's normal conventions.
- Generated logs, caches, and temporary output should not be committed here.

Do not bulk-load framework internals during ordinary project work. Use them only for SOS install, audit, summary, upgrade, import, export, schema, or framework operations.
