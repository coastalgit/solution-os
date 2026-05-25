---
type: spec
scope: issue
status: active
issue: 11
---

# Spec: Applied project default structure

## Goal

Define the default SOS install shape for applied project repositories.

Applied project repos should be lightweight and team-readable by default. They should not look like miniature copies of the SolutionOS source repo.

## Default Applied Project Structure

```text
project-root/
  AGENTS.md
  CLAUDE.md

  .sos/
    README.md
    sos.json
    context/
      PM.md
      STONE.md
      WORKFLOW.md
      TOOLS.md
      ACTORS.md

  docs/
    projecting/
      README.md
      plan.md
      phases.md
      workstreams.md
      status.md
      risks.md

  specs/
```

## Rules

- `.sos/` is intentionally versioned project operating context.
- `docs/projecting/` is the stable whole-project plan/progress surface.
- `specs/` is for scoped delivery specs and plans.
- `vault/` is not installed by default for applied project repos.
- Project-level Backlog.md is not installed by default.
- Runtime/deployment context belongs in normal project files and `.sos/context/TOOLS.md`.

## Solution-Level Planning

SolutionOS itself may use Backlog.md or another task adapter for framework/product planning.

That does not imply Backlog.md is installed into every applied project.

## Optional Add-ons

These may be adopted explicitly per project:

- `vault/` for durable knowledge lifecycle.
- `.backlog/` or `Backlog.md` for project-local task management.
- `docs/projecting/site/` for a rendered project plan site.

## Success Criteria

- New installs create `docs/projecting/` and `specs/`.
- New installs do not create `vault/` by default.
- CLI audit treats `vault/` as optional.
- Project-facing docs explain `.sos/` as the owner's SolutionOS R&D / AI-assisted delivery setup.
- Backlog wording is solution-level by default, project-level only by explicit adoption.
