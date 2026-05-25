---
type: requirements
scope: system
status: active
---

# Requirements

Requirements extracted from `source-ledger.md`.

## Core Requirements

| ID | Requirement | Sources | Status |
|---|---|---|---|
| REQ-001 | SOS must provide a repeatable baseline that can be applied to new and existing projects. | SRC-001 | active |
| REQ-002 | SOS must support any bounded endeavour, not only software. | SRC-003 | active |
| REQ-003 | SOS nodes must be hierarchical and know their node kind and parent relationship. | SRC-002, SRC-024 | active |
| REQ-004 | `.claude` is the active control-plane home for v0.1 because it aligns with Claude Code behavior and prior Workspacer usage. | SRC-004 | active |
| REQ-005 | SOS system material must be separated under `.claude/sos/` to avoid ambiguity with active context files. | SRC-010, SRC-011 | active |
| REQ-006 | Applied project SOS nodes must install a lightweight default structure: `.sos/`, `docs/projecting/`, and `specs/`. | SRC-056 | active |
| REQ-007 | `vault/` is an optional knowledge lifecycle add-on for applied projects, not a default install folder. If adopted, its lifecycle uses `triage`, `wiki`, `archive`, and `outbox`. | SRC-007, SRC-008, SRC-009, SRC-056 | active |
| REQ-008 | Active node files must define their own purpose and authority clearly. | SRC-014 | active |
| REQ-009 | `STONE.md` must explicitly define STONE as "carved in stone" and high-authority. | SRC-014 | active |
| REQ-010 | Local tools inventory and SOS tool preference policy must remain separate. | SRC-015 | active |
| REQ-011 | Machine-readable SOS metadata must live at `.claude/sos/sos.json`. | SRC-016 | active |
| REQ-012 | SOS command vocabulary must use `/sos:*` and concept-down names. | SRC-019, SRC-020 | active |
| REQ-013 | `sos:summary` must be read-mostly and report status/health. | SRC-017 | active |
| REQ-014 | `sos:audit` must be deeper and may apply approved repairs. | SRC-018 | active |
| REQ-015 | Updates should initially be discovered by `sos:init`, `sos:summary`, or `sos:audit`, not a separate upgrade command. | SRC-021 | active |
| REQ-016 | Initial installation must work by drop-in file and by remote template fetch. | SRC-022, SRC-023 | active |
| REQ-017 | SOS must support federated projects with separate repos and summary-only upward publishing. | SRC-025 | active |
| REQ-018 | Context transfer must be source-backed and traceable, not a single derived summary. | SRC-026 | active |
| REQ-019 | SOS wording and visible filenames must avoid sensitive personal labels. | SRC-027 | active |
| REQ-020 | SOS should support future agentic work automation with solution/project leads, async work, notifications, and human gates. | SRC-028, SRC-029 | active |
| REQ-021 | SOS must standardize documentation/output generation and route outputs to the adopted project surface: `docs/projecting/` by default, or vault/outbox/wiki when the vault add-on is adopted. | SRC-030, SRC-056 | active |
| REQ-022 | v0.1 must include a preview-first local init helper that skips existing files unless explicitly forced. | SRC-031 | active |
| REQ-023 | SOS status must report node metadata, project-plan counts, optional vault counts, and missing SOS files. | SRC-032, SRC-056 | active |
| REQ-024 | SOS metadata must record the canonical repository and raw manifest URL for future update checks. | SRC-033 | active |
| REQ-025 | SOS-owned Markdown context and KB files must always include YAML frontmatter metadata. | SRC-034 | active |
| REQ-026 | SOS releases must be version-stamped from the beginning in manifest, installed metadata, human-readable version notes, changelog, and git tags. | SRC-035 | active |
| REQ-027 | SOS must support migration assessment for existing messy project-memory/KB setups before applying changes. | SRC-036 | active |
| REQ-028 | Vault lifecycle folders must include manifests so migration, processing, and audit have explicit control files. | SRC-036 | active |
| REQ-029 | Vault lifecycle README files must include enough operational instructions for an agent to act safely from that folder. | SRC-037 | active |
| REQ-030 | Installed SOS nodes must expose a native Claude Code `/sos` entry point. | SRC-038 | active |
| REQ-031 | Installed SOS nodes must include node-local read-only helper scripts for summary, audit, and migration assessment. | SRC-044 | active |
| REQ-032 | SOS must provide a normal GitHub-backed CLI package surface so users can run the tool with `npx --package github:coastalgit/solution-os#main sos ...` or install it locally from GitHub, without npm registry publishing. | SRC-047 | active |
| REQ-033 | Triage processing prompts must use self-describing human gate choices, not unexplained single-letter responses. | SRC-048 | active |
| REQ-034 | SOS audit must include conservative semantic health reporting for actor and named-concept registration drift. | SRC-049 | active |
| REQ-035 | SOS must keep `.claude/ACTORS.md` as the only canonical actor registry and prevent parallel actor registries in vault content. | SRC-050 | active |
| REQ-036 | ACTORS entries and concept-binding notes must support aliases when naming variation is plausible. | SRC-049, SRC-050 | active |
| REQ-037 | SOS install/update actions must never overwrite existing project files, must show proposed writes before creating missing files, and must block writes when the project SOS version is newer or unreadable compared with the running tool. | SRC-051, SRC-055 | active |
| REQ-038 | SOS must provide human-gated archive and unarchive workflows that preserve files byte-for-byte, write archive metadata, update the archive manifest, and audit archive drift/candidates. | SRC-052 | active |
| REQ-039 | SOS must provide a guided assistant front door that maps plain-language user intent to existing SOS workflows without bypassing workflow gates. | SRC-053 | active |
| REQ-040 | SOS help/about must reference a simple local visual aid that shows the SOS agentic operating layer without becoming a source of truth. | SRC-054 | active |
| REQ-041 | SOS older-node upgrades must be described as append-only, no-loss opportunities unless a separate repair/replacement path is explicitly approved. | SRC-055 | active |
| REQ-042 | Backlog.md is solution-level planning for SolutionOS by default; applied projects only adopt a local task adapter by explicit decision. | SRC-056 | active |
| REQ-043 | SOS must support solution-control repo plus product subproject bridge mode, including metadata for repo roles and agent reporting rules for bridge work. | SRC-057 | active |
| REQ-044 | SOS must support a Mission Control operating model for complex multi-agent, multi-branch, multi-worktree, product-issue, or solution/product bridge work, including report-only-first guidance, metadata, checklists, and audit/status visibility for source-of-truth issue gaps. | SRC-058 | active |

## Non-Requirements For v0.1

| ID | Non-Requirement | Reason |
|---|---|---|
| NREQ-001 | Hosted/cloud write service | Repo mutation should be local-first; hosted services may provide read-only catalog/version metadata later. |
| NREQ-002 | Marketplace | Too early; use templates/profiles first. |
| NREQ-003 | Dashboard UI | Workspacer/SOS may later oversee visually, but v0.1 is file-first. |
| NREQ-004 | Autonomous agent swarm | The foundation must be stable before orchestration. |
| NREQ-005 | Separate `sos:upgrade` command | Update behavior can be included in init/summary/audit for now. |
| NREQ-006 | Automatic migration without questions | Existing projects need opt-in/opt-out choices before moving or rewriting material. |
| NREQ-007 | Separate archive history folder | Archive intent is expressed through manifest metadata under `vault/archive/`, not a second history directory. |
| NREQ-008 | Project-level Backlog.md by default | Applied projects use the generic SOS structure unless they explicitly adopt a local task adapter. |
| NREQ-009 | Separate Mission Control command in this issue | Issue #11 activates Mission Control through metadata and framework docs; a dedicated command can be added later. |
