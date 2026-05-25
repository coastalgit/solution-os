---
type: source-ledger
scope: system
status: active
---

# Source Ledger

This is the source-backed ledger for the initial SolutionOS design.

It captures user statements and decisions from the originating discussion. Derived documents should trace back here instead of relying on a lossy summary.

## Source Items

| ID | Source Statement / Correction | Design Implication |
|---|---|---|
| SRC-001 | The target operator wants a reliable baseline that can be applied to old and new projects so any project can be opened, put into a known shape, trusted, and resumed. | SOS must provide repeatable initialization, summary, audit, and structure repair. |
| SRC-002 | The target operating model is hierarchical: root solution/endeavour with subprojects or nodes beneath it. | SOS nodes must support solution/project/module/other node kinds and parent relationships. |
| SRC-003 | The same setup should apply beyond software, including workshops, trips, research, and side-interest projects. | SOS must be domain-general; code-specific behavior belongs in profiles, not the core. |
| SRC-004 | `.claude` is preferred because Claude Code naturally uses it, and prior generic AI folders risk being forgotten by agents. | v0.1 installs active control-plane files under `.claude`. |
| SRC-005 | Workspacer is not separate from this idea; it was the early initializer/overseer concept. | Treat Workspacer as predecessor to `sos:init` and SOS oversight. |
| SRC-006 | Workspacer is preferred as installer/upgrader/overseer, not the brain. | SOS should install, audit, update, and validate the spine; agents/tools do the work. |
| SRC-007 | Vault must exist in every solution or project. It is the KB. | Historical baseline; superseded for applied-project defaults by SRC-056. `vault/` remains available as an explicit add-on and as SolutionOS source-repo memory. |
| SRC-008 | Rename vault `inbox` to `triage`; triage gets emptied into wiki and archive. | Vault lifecycle is `triage -> wiki/archive/outbox`. |
| SRC-009 | Inbox can remain a later node/team concept, but not the KB capture lane. | Do not use `inbox` in the v0.1 vault template. |
| SRC-010 | No ambiguity inside `.claude`; active files and SOS system material must be separated by directory/file naming. | Active context files live at `.claude/*.md`; system material lives under `.claude/sos/`. |
| SRC-011 | No loose SOS-BUILDER file beside active `.claude/*.md` context files; builder/export files must not sit beside active context. | Portable export/install files live under `.claude/sos/export/`. |
| SRC-012 | `SOS-BUILDER.md` is for exporting/building context into an SOS setup. | `SOS-BUILDER.md` is an export/bootstrap contract, not an install file. |
| SRC-013 | `SOS-INSTALL.md` can also live in export; no extra install folder needed. | Use `.claude/sos/export/SOS-INSTALL.md`. |
| SRC-014 | `STONE.md` must explicitly explain that STONE means carved in stone. | STONE template must define its own purpose and authority at the top. |
| SRC-015 | Tool preferences should live under SOS system material as `TOOLKITS`, plural. | Use `.claude/sos/TOOLKITS.md`; keep `.claude/TOOLS.md` for local tool facts. |
| SRC-016 | `sos.json` should live in the SOS system directory, not loose in `.claude`. | Use `.claude/sos/sos.json`. |
| SRC-017 | `sos:summary` should inspect and report project state without applying changes by default. | Define summary as read-mostly status/health command. |
| SRC-018 | `sos:audit` should inspect deeply and apply approved changes if allowed. | Define audit as deeper repair-capable command with human approval. |
| SRC-019 | Commands should be namespaced as `/sos:*`; loose skills/commands are avoided when the assigned agent is unclear. | All SOS command vocabulary uses `sos:` prefix. |
| SRC-020 | Concept-down command names are preferred for autocomplete, e.g. `sos:inbox-process` style. | Use domain-first command names such as `sos:vault-process`, `sos:context-export`, and `sos:ingest`. |
| SRC-021 | Keep it simple early; no separate upgrade command unless infrastructure warrants it. | Update checks can be part of `sos:init`, `sos:summary`, and `sos:audit`. |
| SRC-022 | Initial install should support drop-in file and/or GitHub grab. | Provide `SOS-INSTALL.md` as portable file plus manifest-based remote update model. |
| SRC-023 | Drop-in file can mostly point to the repo but should have a small fallback. | `SOS-INSTALL.md` should explain SOS, point to remote templates, and include minimal offline layout. |
| SRC-024 | A project should know if it is possibly part of a solution even if it does not need to read upward. | Node metadata must include parent relationship and read/publish policy. |
| SRC-025 | Separate repos may exist inside project directories, with a solution repo ignoring them. | SOS must support federated nodes and summary-only upward publishing. |
| SRC-026 | Derived handoff summaries often omit important details. | SOS context export must be source-backed, with source ledger, requirements, decisions, open questions, and traceability. |
| SRC-027 | Avoid visible personal diagnostic labels in filenames, chat, or screen-share-visible references. | Public-safe wording should use focus-friendly/context-first/restartable workflow phrasing. |
| SRC-028 | Automation includes workflow automation and agentic work automation, with particular interest in the latter. | SOS should define automation layers and eventually coordinate async agent work with human gates. |
| SRC-029 | Agentic OS means persistent operating layer over projects, tools, agents, inboxes/triage, outputs, and human gates. | SOS is operating layer, not just template scaffold. |
| SRC-030 | Documentation must be updated autonomously and reliably, and outputs should be consumable by humans or external agents. | SOS must standardize vault/outbox and context export behavior. |
| SRC-031 | Initial SOS must remain simple but useful immediately. | Provide templates plus a preview-first local init helper; avoid a full CLI/runtime for v0.1. |
| SRC-032 | `sos:summary` should reveal version, setup, vault state, tool/context structure, and drift without making changes. | Provide a read-only local summary helper before a full command runtime exists. |
| SRC-033 | Canonical SolutionOS repo is `https://github.com/coastalgit/solution-os.git`. | Configure repository and manifest URLs in `manifest.json` and SOS metadata. |
| SRC-034 | File metadata/frontmatter should be part of the baseline and applied consistently to SOS-owned context and KB notes. | Make YAML frontmatter mandatory for SOS-owned Markdown context and KB files. |
| SRC-035 | SOS should be version-stamped from the beginning before being applied to further legacy projects. | Maintain manifest version, installed node version, `VERSION.md`, changelog, and git tags. |
| SRC-036 | Existing Workspacer/KG/vault-like projects need a migration path into SOS with questions, opt-ins, opt-outs, and no assumptions about Backlog.md. | Add read-only migration assessment, vault manifests, and a human-gated `/sos:migrate` command path. |
| SRC-037 | Folder README files must tell an agent how to operate the folder, not merely describe what the folder is. | Make `vault/triage/README.md` include the concrete `/sos:vault-process` protocol, decision key, routes, and follow-up rules. |
| SRC-038 | Typing `/so` in a new Claude Code terminal should reveal the SOS entry point. | Add a native project-level Claude Code skill router at `.claude/skills/sos/SKILL.md`. |
| SRC-039 | `/sos:help` must explain the original concrete baseline rather than inventing abstract equal-weight categories. | Help starts from solution/project spine, `.claude` context, vault KB, triage/wiki/archive/outbox, metadata, tools, and automation. |
| SRC-040 | Tool discussion should be entered with `/sos:tools`, not a summary sub-mode or `toolkits-summary`. | Add `/sos:tools` and keep `TOOLKITS.md` as system policy behind that conversational command. |
| SRC-041 | External knowledge capture should be one command with natural-language intent, not multiple ingest command variants. | Add `/sos:ingest <source> <intent>` and let the command choose fetch/extract/routing/fallback behavior. |
| SRC-042 | `/sos:help` should be a quick reference; the longer intent/structure explanation belongs in `/sos:about`. Help, about, and summary should mention the SOS version. | Add `/sos:about`, keep help concise, and require version visibility in help/about/summary. |
| SRC-043 | `/sos:about` should still be short; it should not become a verbose whitepaper. | Keep about to a compact explanation and point to help for commands. |
| SRC-044 | When SOS is applied to a project, the base install should include the helper files needed for normal SOS operation rather than pointing to missing source-repo scripts. | Ship read-only helper scripts inside installed nodes under `.claude/sos/scripts/`; projects may choose whether to use them, but the baseline should be complete. |
| SRC-045 | The SolutionOS repository itself looks like a project because it is dogfooding SOS; the root documentation must make the product/source layer distinct from this repo's own `.claude/` and `vault/` node memory, and the vault needs curated project history. | Root README must explain the two-layer repo model, and `vault/wiki/` must include a history note. |
| SRC-046 | Installing SOS into an existing codebase should be as simple as pointing an agent at the SolutionOS repo and having it pick up the install document in the root, without copying the product repo's own node memory into the target. | Add root `INSTALL.md` as the public install entry point and state that target repositories should receive `templates/core/` plus installed-node `.claude/sos/export/SOS-INSTALL.md`, not the source repo's root `.claude/` or `vault/`. |
| SRC-047 | A framework-like SOS product should support a normal tool model: run the tool from GitHub or install it locally, then run a clear command inside a target project. The root install document caused confusion and should not be the primary UX. | Add a real GitHub-backed `sos` CLI package entry point, make `sos install` the project-application command, and remove root `INSTALL.md` from the current product surface. |
| SRC-048 | Triage processing responses should not be bare `Y`, `N`, `D`, and `C`; the prompt should describe the choices as `(Y)ES`, `(N)O`, `(D)ISCUSS`, and `(C)ANCEL`. | Update the `/sos:vault-process` command and triage README decision key in the source node and install template. |
| SRC-049 | SOS needs semantic health checks, not only structural health checks, so actors and repeated named concepts are not missed during audit. | Add naming discipline, ACTORS aliases, concept-binding notes, and conservative audit reporting for unregistered repeated actor/concept candidates. |
| SRC-050 | `.claude/ACTORS.md` must be the only actor registry; vault content may reference actors as evidence but must not mirror people/team/roster/stakeholder registries, and ACTORS should only contain actively involved actors. | Add actor registry exclusivity and active-engagement rules to STONE, WORKFLOW, SCHEMA, ACTORS, templates, and audit detection. |
| SRC-051 | Running a GitHub-backed one-shot install over an existing SOS project must never overwrite files and must detect whether the project SOS version is the same, older, newer, or unreadable compared with the running tool. | Make `sos install` no-overwrite, disable force-overwrite, report version relation in audit/status/install, and block writes for newer or unreadable project metadata. |
| SRC-052 | Archive should be a normal SOS workflow for non-active retained material, with Q&A/cancel when context is unclear, byte-preserving handling for binary/hash-sensitive files, immediate metadata/manifest updates, and a controlled reverse path. | Add `/sos:archive` and `/sos:unarchive`, define archive manifest/metadata rules, and audit archive drift/candidates without moving files automatically. |
| SRC-053 | Users should be able to interact with SOS conversationally without knowing command names, folder conventions, or when to use triage/archive/audit. | Add `/sos:assistant` and `.claude/sos/ASSISTANT.md` as a guided front door that routes to existing workflows and preserves their human gates. |
| SRC-054 | Users should have a simple visual reference for what the SOS agentic operating layer looks like, launched or referenced from help/about. | Add `.claude/sos/SOS-VISUAL.html` as a local static visual aid and reference it from `/sos:help` and `/sos:about`. |
| SRC-055 | `sos install` should show the changes it would make and ask before writing; older-node upgrades must be offered as append-only, no-loss amendments or not offered at all. | Make CLI install proposal-first with explicit approval, and clarify that older SOS versions are upgrade opportunities rather than refresh/repair passes. |
| SRC-056 | Applied project repos should be generic and lightweight: `.sos/` stays versioned, `docs/projecting/` holds the stable project plan/progress view, `specs/` holds scoped work, and `vault/`/project Backlog are optional only by explicit adoption. Solution-level planning may use Backlog.md in `solution-os`. | Update the install template and audit rules so applied projects get `.sos/`, `docs/projecting/`, and `specs/` by default, while `vault/` and project-level Backlog are not default folders. |
| SRC-057 | Some projects need a private solution/control repo plus a separate shareable product repo, with temporary bridge work from solution branches into product issues/PRs. | Add bridge-mode metadata and guidance so SOS can distinguish private solution context from product repo execution and require agents to state repo role, segment, workstream, in-scope product files, bridge status, and promotion target. |
| SRC-058 | Complex SOS work needs one Mission Control session when multiple agents, branches, worktrees, product issues, or solution/product repo boundaries are involved; specialist agents report first and must not create issues, branches, worktrees, PRs, commits, planning docs, or implementation files until Mission Control allocates that action. | Add Mission Control metadata, guidance, audit/status reporting, and bridge-mode integration for concise appraisals, segment approval, source-of-truth issue boundaries, branch/worktree allocation, private boundaries, promotion, verification, and handoff. |
