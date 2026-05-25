---
type: spec
scope: issue
status: active
issue: 12
---

# Spec: Solution-control repo plus product subproject bridge mode

## Goal

Support projects where the private solution/control repo is separate from one or more shareable product repos.

The solution repo may carry private R&D, evidence, stakeholder context, legacy references, vault material, planning, and issue discovery. Product repos stay clean, shareable, and implementation-focused.

## Repository Roles

| Role | Purpose | Typical Contents |
|---|---|---|
| Solution/control repo | Private operating layer and evidence workspace | `.sos/`, optional `vault/`, private evidence, stakeholder notes, legacy references, product-subdir bridge work |
| Product/subproject repo | Shareable application/code repo | code, product docs, product specs, tests, deployment config, branches, PRs, GitHub issues |

## Product Repo Boundary

Product repos should use the lightweight applied-project default:

```text
project-root/
  AGENTS.md
  CLAUDE.md
  .sos/
  docs/projecting/
  specs/
```

Product repos must not carry private/raw solution context.

## Bridge Mode

Bridge mode is temporary work where product issues are visible in the product repo, but implementation happens in the private solution repo until the product repo is clean enough to receive changes.

Bridge mode must record:

- solution repo path/name;
- product repo path/name;
- product subdirectory inside the solution repo, if any;
- product issue/segment;
- implementation branch location;
- promotion/migration target;
- private context that must not cross into the product repo.

## Segment Model

Product repo issues are created around segments.

A segment may be:

- one workstream;
- a slice within one workstream;
- a delivery slice spanning multiple workstreams;
- a cross-workstream user-facing behavior;
- a temporary bridge task while product code is being split from solution context.

## Agent Reporting Rule

Agents working in bridge mode must always state:

- whether they are in the solution repo or product repo;
- segment/topic;
- workstream number and name;
- exact in-scope product files or docs;
- whether the work is temporary bridge work or product-repo work;
- what should be promoted or migrated later.

## Success Criteria

- SOS metadata can describe solution/product repo relationships.
- Templates explain bridge mode without making it the default.
- Product repos remain lightweight by default.
- Private evidence and `local-agent-state/`-style local context stay out of product repos.
