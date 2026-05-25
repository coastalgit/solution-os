---
sos-file: context-router
sos-version: 0.2.0
sos-schema: 1
sos-origin: packaged
sos-managed: true
type: router
scope: node
status: active
authority: high
---

# PM

PM means Project Map / Project Manager / filing cabinet router for this SOS node.

This file is the canonical context router. Keep it concise. Load detail only when the task requires it.

## Active Context

- `.sos/context/STONE.md` - carved-in-stone facts, constraints, decisions, and non-negotiables.
- `.sos/context/ACTORS.md` - people, systems, services, teams, and named roles.
- `.sos/context/TOOLS.md` - local tools, commands, environment, and operational facts.
- `.sos/context/WORKFLOW.md` - default lifecycle, context loading, human gates, and capture rules.

## Knowledge Base

Applied project repos use a lightweight default structure:

- `docs/projecting/` - stable whole-project plan and progress surface.
- `specs/` - scoped delivery specs and plans.

Optional project add-ons, adopted only by explicit decision:

- `vault/` - durable knowledge lifecycle.
- `.backlog/` or `Backlog.md` - project-local task adapter.

## Repository Relationships

Some projects use a private solution/control repo plus one or more shareable product repos.

- Solution/control repos may hold private R&D, evidence, stakeholder context, legacy references, vault material, planning, and issue discovery.
- Product repos hold code, product docs, product specs, tests, deployment config, branches, PRs, GitHub issues, and team-visible execution.
- Bridge mode is temporary: product issues may exist in the product repo while implementation happens in the private solution repo until product changes can be promoted.

If bridge mode is enabled, agents must state whether they are working in the solution repo or product repo, the segment/topic, routing unit/workstream number/name where applicable, in-scope product files/docs, bridge-vs-product mode, and what must be promoted later.

## Mission Control

Use Mission Control when work spans multiple agents, branches, worktrees, product issues, or solution/product repo boundaries.

Mission Control is the controlling session for report-only appraisals, segment approval, product issue boundaries, branch/worktree allocation, repo role decisions, bridge-mode promotion, shared terminology, and final handoff.

When Mission Control is active, specialist agents must not create issues, branches, worktrees, PRs, commits, planning docs, or implementation files unless the accepted segment/allocation explicitly allows it.

## SOS System Material

Do not read `.sos/system/**`, `.sos/frameworks/**`, or `.claude/sos/**` during normal project work.

Read SOS system material only for `/sos:*` operations such as install, audit, summary, export, import, upgrade, schema inspection, framework changes, or toolset policy review.

Also read `.sos/frameworks/mission-control/README.md` when Mission Control is enabled, the user names Mission Control, or the work spans multiple agents, branches, worktrees, product issues, or solution/product repo boundaries.

## Node Map

Add the node hierarchy and important folders here.

```text
node-root/
  .sos/
  .claude/
  docs/projecting/
  specs/
```

## Current Focus

Record the current focus or link to the relevant wiki note.

## Open Questions

Record or link current open questions.
