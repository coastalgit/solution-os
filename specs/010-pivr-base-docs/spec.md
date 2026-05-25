---
type: spec
scope: issue
status: active
issue: 10
---

# Spec: PIVR as the headline loop in SOS base docs

## Source

GitHub issue [#10 — Update SOS base docs and templates for PIVR](https://github.com/coastalgit/solution-os/issues/10).

## Goal

Make **PIVR** the foregrounded teaching loop in SOS base docs and templates:

- **P**lan
- **I**mplement
- **V**erify & Review
- **C**apture

The older seven-step model (`Inspect -> Plan -> Prove -> Implement -> Verify -> Review -> Capture`) is preserved as nested detail inside the relevant PIVR phases, not removed.

## Mapping (seven-step -> PIVR)

| PIVR phase | Absorbs from old loop | What it covers |
|---|---|---|
| Plan | Inspect, Plan, Prove | Understand current state and constraints, clarify, choose the route, define success criteria, decide what proof would be convincing |
| Implement | Implement | Make the scoped change inside the agreed route |
| Verify & Review | Verify, Review | Check work against the success criteria, then get a second view |
| Capture | Capture (conditional) | Record durable lessons or decisions only when a clear trigger fires |

## Non-goals

- No change to `.claude/WORKFLOW.md` (does not name the seven-step loop today; out of scope).
- No change to the node "Default Lifecycle" (`capture -> triage -> ... -> capture learning`) in WORKFLOW docs — that is a separate lifecycle concept.
- No tooling, command, schema, or behavior changes.
- No rename, deletion, or move of `agentic-sdlc-loop.md`.
- No new files outside this spec and its plan(s).
- No commit, push, or PR without explicit approval.

## Success criteria

Verbatim from issue #10:

1. Base docs use PIVR as the simple teaching loop.
2. The older seven-step model is not lost, but is nested/explained rather than foregrounded.
3. Templates are updated consistently.
4. New users get the plain-English version first.

## Evidence of done (proof thinking)

Before claiming done, the following must hold:

- `vault/wiki/agentic-sdlc-loop.md` headline structure is PIVR (top-level loop heading and per-phase sections are PIVR-named).
- All seven original verbs (Inspect, Plan, Prove, Implement, Verify, Review, Capture) still appear in the doc, nested as detail under the relevant PIVR phase.
- The surfboard analogy is preserved (restructured into PIVR phases, not deleted).
- `pivr` tag is present in the frontmatter `tags` list of `agentic-sdlc-loop.md`.
- The "Agentic SDLC" section of `.sos/context/WORKFLOW.md` names the PIVR loop first; the seven-step line is retained as nested detail.
- The two template mirrors are byte-clean against their live counterparts (only `sos-origin: packaged` style frontmatter differences allowed if any currently exist).
- New-reader test (manual): the first time PIVR is introduced, it is explained in plain English with four words before any seven-step detail appears.

## Files likely to change

| Path | Role | Change shape |
|---|---|---|
| `vault/wiki/agentic-sdlc-loop.md` | Live KB note — primary teaching doc | Reorganize around PIVR; nest seven verbs; add `pivr` frontmatter tag |
| `templates/core/vault/wiki/agentic-sdlc-loop.md` | Template mirror shipped with new SOS nodes | Mirror the live doc |
| `.sos/context/WORKFLOW.md` | Canonical node WORKFLOW | Rewrite the "Agentic SDLC" section so PIVR leads; seven-step retained as nested detail |
| `templates/core/.sos/context/WORKFLOW.md` | Template mirror | Mirror the canonical doc |

No other files are expected to change. Any drift beyond this list triggers a stop-and-confirm.

## Questions / decisions settled

| # | Question | Decision |
|---|---|---|
| 1 | Replace seven-step or nest it under PIVR? | **Nest.** PIVR is the headline; seven verbs survive only as nested detail. |
| 2 | Should `.claude/WORKFLOW.md` get a PIVR pointer? | **No.** Out of scope for issue #10. |
| 3 | Add a `pivr` frontmatter tag to `agentic-sdlc-loop.md`? | **Yes.** |
| 4 | Where do per-issue spec and plan artifacts live? | `specs/<padded-issue>-<slug>/` with `spec.md` and `plans/NNN-plan.md`. |
| 5 | Branching base for #10? | `origin/main`. Local branch `feature/10-pivr-base-docs` already created. |

## Constraints

- Preserve existing frontmatter fields on every edited file. Only additions allowed are documented in this spec (e.g. `pivr` tag).
- Preserve the surfboard analogy in `agentic-sdlc-loop.md`.
- Template mirrors stay consistent with their live counterparts.
- Human gates apply per `.claude/WORKFLOW.md` (structural change, file moves/deletes, external comms, deployment, audit repairs).

## Open items

None at spec time. Re-open if implementation surfaces a structural question the spec does not answer.
