---
sos-file: context-stone
sos-version: 0.2.1
sos-schema: 1
sos-origin: packaged
sos-managed: true
type: stone
scope: node
status: active
authority: highest
---

# STONE

STONE means carved-in-stone facts, constraints, decisions, and non-negotiables for this SOS node.

If another file conflicts with this one, pause and ask before proceeding.

## Carved-In-Stone Facts

- `.sos/context/ACTORS.md` is the only canonical actor registry.
- `.sos/context/TOOLS.md` is the only canonical adopted-tools registry.
- `docs/projecting/` is the stable whole-project plan and progress surface for applied project repos.
- `specs/` is the scoped delivery spec surface.
- `vault/` and project-level Backlog.md are optional add-ons, not default applied-project structure.
- Product repos must not carry private/raw solution-control context.
- Bridge-mode work must record what will be promoted or migrated into the product repo later.
- Mission Control is the preferred controller when work spans multiple agents, branches, worktrees, product issues, or solution/product repo boundaries.
- Mission Control owns segment approval and branch/worktree allocation while active.
- Specialist agents must not create issues, branches, worktrees, PRs, commits, planning docs, or implementation files unless Mission Control has explicitly allocated that action.
- Product repos must ignore or exclude `local-agent-state/`; agents must not inspect `local-agent-state/` during product-repo work.
- Do not store PATs, secrets, credentials, or secret-bearing remote URLs in SOS metadata.
- `sos install` and `sos upgrade` must preserve user content outside SOS-managed blocks.

## Non-Negotiable Constraints

- Do not let an older running SOS CLI/helper mutate a newer SOS node.
- Do not replace, merge, or repair user-modified files without an explicit approval path.
- Do not auto-initialize task systems such as Backlog.md.
- Do not switch task adapters without warning when an existing adapter is detected.

## Approved Direction

Add approved direction here.

## Explicitly Rejected Paths

Add rejected paths here.
