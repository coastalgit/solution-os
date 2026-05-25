---
type: spec
scope: issue
status: active
issue: 11
---

# Spec: Mission Control Orchestration

## Source

- GitHub issue: https://github.com/coastalgit/solution-os/issues/11
- Title: Add Mission Control orchestration model for multi-agent bridge work

## Goal

Add a first-class SOS Mission Control operating model for work that spans multiple agents, branches, worktrees, product issues, or solution/product repo boundaries.

The simple default flow is:

1. Specialist agents report concise appraisals only.
2. Mission Control accepts, merges, splits, rejects, or parks segments.
3. Mission Control creates or confirms the product issue.
4. Mission Control allocates the branch/worktree.
5. Specialist agents pick up the assigned issue and branch/worktree.
6. Specialist agents report status back to Mission Control.

## Required Outcomes

- SOS docs describe Mission Control as the preferred model for multi-agent and multi-branch work.
- Bridge-mode docs explain how Mission Control approves product issues and allocates branches/worktrees.
- Templates and schema include metadata for active Mission Control state.
- Agents have a concise report-only appraisal checklist before claiming branches, worktrees, issues, PRs, commits, planning docs, or implementation files.
- Audit/status surfaces active Mission Control state, accepted segments, branch/worktree mappings, unresolved appraisals, source-of-truth issue gaps, and metadata gaps.
- Mission Control guidance forbids ambiguous prompts that cause agents to start implementation before issue/branch allocation.

## Metadata To Track

- mission/session name
- controlling agent/session
- private solution/control repo
- active product repos
- accepted segments
- proposed but unapproved appraisals
- product issue IDs/URLs
- implementation branch/worktree location
- routing unit numbers/names where applicable
- crossovers/dependencies
- explicit non-ownership
- private-context boundaries
- promotion status
- verification status

## Boundaries

- Do not push changes as part of this issue.
- Do not add a separate `/sos:mission-control` command yet.
- Do not make Mission Control mandatory for ordinary single-agent, single-branch work.
- Product repos must ignore/exclude local agent state; agents must not inspect local agent state during product-repo work.
- Specialist agents must not create issues, branches, worktrees, PRs, commits, planning docs, or implementation files unless the accepted allocation explicitly allows it.

## Verification

- `npm test`
- `scripts/sos-audit.ps1 -TargetPath .`
- `scripts/sos-audit.ps1 -TargetPath templates/core`
