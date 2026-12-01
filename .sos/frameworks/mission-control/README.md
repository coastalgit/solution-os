---
sos-file: framework-mission-control-readme
sos-version: 0.2.1
sos-schema: 1
sos-origin: packaged
sos-managed: true
type: framework
scope: node
status: active
tags:
  - mission-control
  - orchestration
  - multi-agent
---

# Mission Control

Mission Control is the preferred SOS operating model when work spans multiple agents, branches, worktrees, product issues, or solution/product repo boundaries.

Use one controlling session to broker appraisals, approve segments, allocate branches/worktrees, create or place product issues, hold shared terminology, and capture final handoff.

The simple default flow is:

1. Specialist agents report concise appraisals only.
2. Mission Control accepts, merges, splits, rejects, or parks the appraisal.
3. Mission Control creates or confirms the product issue as the visible source of truth.
4. Mission Control allocates the branch/worktree.
5. Specialist agents pick up the assigned issue and branch/worktree.
6. Specialist agents report status back to Mission Control.

## Activation

Mission Control is active when any of these are true:

- `.sos/sos.json` has `mission_control.enabled: true`;
- the user names Mission Control;
- the work spans multiple agents, branches, worktrees, product issues, or solution/product repo boundaries.

Record active state in `.sos/sos.json` under `mission_control`. There is no separate write command yet.

## Mission Control Owns

- appraisal intake and dedupe;
- accepted segment boundaries;
- product issue creation, labels, milestones, and project placement;
- branch and worktree allocation;
- repo role decisions: solution/control repo, product repo, or temporary bridge work;
- bridge-mode promotion path;
- shared terminology;
- final status and handoff capture.

Specialist agents must not create issues, branches, worktrees, PRs, commits, planning docs, or implementation files unless the accepted segment/allocation explicitly allows it.

## Specialist Agent Report

Every specialist agent should state:

- whether they are reporting or implementing;
- repo role: solution-control, product, or bridge;
- segment/topic;
- routing unit number/name where applicable;
- files/areas in scope;
- files/areas explicitly out of scope;
- branch/worktree name if assigned;
- product issue reference if assigned;
- what is blocked;
- what decision is needed from the human or Mission Control.

Reports must be brief and readable by default. Do not produce encyclopaedic summaries of everything outside scope.

## Appraisal Checklist

Before claiming a branch, worktree, issue, PR, commit, planning doc, or implementation file, report only:

1. Proposed segment and why it is distinct.
2. Product repo and issue tracker that should own visible work.
3. Private solution repo context needed, if any.
4. Files/areas in scope and out of scope.
5. Dependencies and likely crossover with other segments.
6. Recommended branch/worktree location, if any.
7. Whether bridge mode is needed.
8. Private context that must not cross into the product repo, including local agent state, raw evidence, legacy reference trees, and solution-only context.
9. Verification approach.

Mission Control accepts, rejects, merges, splits, or parks the appraisal before implementation starts.

## Allocation Checklist

When Mission Control accepts a segment, record:

1. Segment id, name, status, and owner agent/session.
2. Product repo id and product issue number or URL.
3. Routing unit number/name where applicable.
4. Branch/worktree path and repo role.
5. Explicit non-ownership and out-of-scope areas.
6. Dependencies/crossovers with other accepted segments.
7. Promotion target and scrub gate requirement.
8. Verification status.
9. Allowed actions for issues, branches, worktrees, edits, commits, pushes, and PRs.

## Bridge-Mode Promotion Gate

For bridge-mode work, Mission Control confirms:

- product issues are the visible controller for team work;
- temporary solution branches/worktrees map to product issues;
- private evidence remains in the solution/control repo;
- local agent state is not inspected for product work and product repos ignore or exclude the relevant local agent state paths;
- the private-context scrub gate passes before a product PR;
- clean diffs are promoted or migrated to the product repo branch/PR.

## Metadata Shape

```json
{
  "mission_control": {
    "enabled": true,
    "session_name": "tm2-bridge-may-v2",
    "controller": {
      "agent": "Codex",
      "thread": "",
      "workspace": "C:/path/private-solution"
    },
    "solution_repo": "org/private-solution",
    "product_repos": [
      {
        "id": "product-app",
        "repo": "org/product-app",
        "visibility": "work-product"
      }
    ],
    "accepted_segments": [
      {
        "id": "seg-reporting",
        "name": "Reporting beta",
        "status": "accepted",
        "routing_unit": { "number": "WS1", "name": "Reporting" },
        "product_issue": { "repo": "org/product-app", "number": 12, "url": "" },
        "owner": "agent/session",
        "dependencies": [],
        "non_ownership": ["billing"]
      }
    ],
    "proposed_appraisals": [
      {
        "id": "appraisal-logging",
        "agent": "agent/session",
        "segment": "Logging cleanup",
        "status": "proposed"
      }
    ],
    "allocations": [
      {
        "segment_id": "seg-reporting",
        "repo_role": "bridge",
        "branch": "codex/issue-12-reporting",
        "worktree": "C:/path/worktree",
        "product_issue": { "repo": "org/product-app", "number": 12, "url": "" },
        "promotion": { "target_repo": "org/product-app", "status": "pending" },
        "private_context_exclusions": ["local agent state", "vault/", "legacy-reference/"],
        "allowed_actions": {
          "issues": false,
          "branches": false,
          "worktrees": false,
          "edits": true,
          "commits": false,
          "pushes": false,
          "prs": false,
          "planning_docs": false
        },
        "verification_status": "pending"
      }
    ],
    "shared_terms": [
      { "term": "bridge mode", "meaning": "temporary solution repo implementation for product-owned work" }
    ],
    "handoff": {
      "status": "active",
      "updated_at": "2026-05-25",
      "notes": "Active controller session."
    }
  }
}
```

## Completion Checklist

Before calling a Mission Control session complete:

1. All appraisals are accepted, rejected, merged, split, or parked.
2. Accepted segments have product issue references or an explicit reason they do not.
3. Branch/worktree mappings are recorded.
4. Private-context boundaries and local agent state exclusions are verified.
5. Promotion status is recorded for bridge work.
6. Verification status is recorded per segment/allocation.
7. Final handoff names open risks, unresolved dependencies, and next owner.
