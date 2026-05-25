---
sos-file: framework-bridge-mode-readme
sos-version: 0.2.0
sos-schema: 1
sos-origin: packaged
sos-managed: true
type: framework
scope: node
status: active
tags:
  - bridge-mode
  - subproject
---

# Bridge Mode

Bridge mode supports a private solution/control repo plus one or more shareable product repos.

Use it when product code is temporarily worked on inside a private solution repo, while product issues, future branches, and eventual PRs belong to the product repo.

For multi-agent, multi-branch, multi-worktree, or multi-product bridge work, use Mission Control as the coordinating session. Mission Control approves product issue boundaries, allocates branches/worktrees, records accepted segments, and decides when a clean bridge diff is ready to promote.

## Agent Reporting Rule

Agents must state:

- solution repo or product repo;
- segment/topic;
- routing unit/workstream number and name where applicable;
- in-scope product files or docs;
- temporary bridge work or product-repo work;
- what is blocked or needs a Mission Control/human decision.

When Mission Control is active, specialist agents must not create product issues, branches, worktrees, PRs, commits, planning docs, or implementation files unless the accepted segment/allocation explicitly allows it.

## Boundaries

- Private evidence, stakeholder context, and raw legacy material stay in the solution/control repo.
- Product repos stay lightweight and shareable.
- Accepted implementation-ready briefs may be promoted into product `docs/projecting/` or `specs/`.
- Local agent state such as `local-agent-state/` is solution-local/private context. Agents must not inspect it unless the user explicitly asks for that work in the solution/control repo. Product repos must ignore or exclude `local-agent-state/` or equivalent local agent-state paths.
- Do not store PATs, tokens, credentials, or secret-bearing remote URLs in SOS metadata.

## Metadata Shape

Bridge mode uses `repo_relationships` in `.sos/sos.json`.

```json
{
  "repo_relationships": {
    "role": "solution-control",
    "solution_repo": {
      "name": "private-solution",
      "remote": "https://github.com/org/private-solution.git",
      "local_path": "C:/path/private-solution",
      "visibility": "private"
    },
    "products": [
      {
        "id": "product-app",
        "name": "Product App",
        "remote": "https://github.com/org/product-app.git",
        "local_path": "C:/path/product-app",
        "visibility": "work-product",
        "product_subdir": "app/",
        "issue_tracker_repo": "org/product-app"
      }
    ],
    "bridges": [
      {
        "id": "issue-12-reporting-beta",
        "product_id": "product-app",
        "segment": "customer reporting beta",
        "workstreams": [
          { "number": "WS1", "name": "Reporting" }
        ],
        "product_issue": {
          "repo": "org/product-app",
          "number": 12,
          "url": "",
          "visibility": "work-product"
        },
        "implementation": {
          "repo_role": "solution-control",
          "repo": "org/private-solution",
          "branch": "codex/issue-12-ws1-reporting-beta",
          "product_subdir": "app/"
        },
        "promotion": {
          "target_repo": "org/product-app",
          "target_branch": "",
          "target_pr": "",
          "status": "pending"
        },
        "private_context_exclusions": [
          "local-agent-state/",
          "vault/",
          "TTRND/",
          "trunk/"
        ],
        "scrub_gate": {
          "required": true,
          "status": "pending",
          "checked_by": "",
          "checked_at": ""
        }
      }
    ]
  }
}
```

## Manual Bridge Workflow

Use this checklist before calling bridge work complete:

1. If Mission Control is active, submit an appraisal and wait for segment approval.
2. Create or confirm the product repo issue under the approved issue boundary.
3. Decide whether implementation happens on a temporary solution branch/worktree or directly on a product branch/worktree.
4. Record the bridge in `repo_relationships.bridges[]`.
5. Record the segment/allocation in `mission_control.accepted_segments[]` and `mission_control.allocations[]` when Mission Control is active.
6. Verify current repo, branch, and remote before editing or pushing.
7. Implement only the in-scope product files/docs.
8. Verify private evidence did not leak into product files, specs, docs, commits, or generated output.
9. Confirm `local-agent-state/` is ignored/excluded in product repos and do not inspect `local-agent-state/` during product work.
10. Promote or migrate clean diffs to the product repo branch/PR.
11. Link product issue, implementation branch, promotion branch, and PR.
12. Update bridge `promotion.status`, `scrub_gate.status`, and Mission Control handoff/verification state.

## Private-Context Scrub Gate

Before a product PR, check:

- no `local-agent-state/` content or references;
- no private solution repo paths;
- no raw stakeholder/evidence material;
- no PATs, secrets, credentials, or machine-local auth material;
- no legacy source folders that are solution-only;
- no accidental references to private branches beyond accepted implementation notes.

If the scrub gate is not complete, the bridge is not ready for product PR.
