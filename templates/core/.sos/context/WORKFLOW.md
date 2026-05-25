---
sos-file: context-workflow
sos-version: 0.2.0
sos-schema: 1
sos-origin: packaged
sos-managed: true
type: workflow
scope: node
status: active
authority: high
---

# WORKFLOW

WORKFLOW means the default lifecycle for capture, triage, planning, execution, verification, documentation, and human gates.

## Default Lifecycle

```text
capture -> triage -> map/context -> plan -> human gate -> execute -> verify -> capture learning
```

## Context Loading Rule

Read routers first. Load detail only when needed.

## Bridge Mode

When a private solution/control repo is driving one or more product repos, use `.sos/frameworks/bridge-mode/README.md`.

Agents must name the active repo role before changing files: solution-control, product, or temporary bridge.

Read the bridge-mode README when `repo_relationships.bridges[]` has active entries, when the user mentions bridge mode, or when work spans a private solution repo and a product repo. Do not read it for ordinary single-repo work.

Before product PR or push, run the private-context scrub gate and verify the current branch and remote.

## Mission Control

When work spans multiple agents, branches, worktrees, product issues, or solution/product repo boundaries, use `.sos/frameworks/mission-control/README.md`.

Read the Mission Control README when `mission_control.enabled` is true, when the user mentions Mission Control, or when the work needs a single controller to broker report-only appraisals, segment approval, product issues, branch/worktree allocation, bridge-mode promotion, shared terminology, or final handoff.

Specialist agents must not create issues, branches, worktrees, PRs, commits, planning docs, or implementation files unless the accepted segment/allocation explicitly allows it.

## Agentic SDLC

When enabled, the Agentic SDLC framework uses the PIVR loop:

```text
Plan -> Implement -> Verify & Review -> Capture
```

PIVR is the headline. The older seven-step detail (Inspect, Plan, Prove inside **Plan**; Verify, Review inside **Verify & Review**) is preserved as nested detail. See `.sos/frameworks/agentic-sdlc/README.md` for the project-facing breakdown.

This framework is optional and upgradeable. Its applied state is recorded under `.sos/frameworks/agentic-sdlc/`.

## Decision Records

Use ADRs for durable decisions where future agents need to know why a direction was chosen.

ADRs use `.sos/templates/adr.md`. In lightweight applied projects, keep durable decisions in `docs/projecting/` unless a project explicitly adopts `vault/`.

## Human Gates

Ask before structural changes, risky file edits, tool adoption, external communication, deletion/moves, task-adapter changes, and applying audit repairs.
