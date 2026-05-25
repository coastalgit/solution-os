---
type: commands
scope: system
status: active
---

# SOS Commands

All SolutionOS operations use the `/sos:*` namespace.

Keep command names concept-down so autocomplete groups related commands.

## Claude Code Invocation

Project-level Claude Code skills expose `/sos`, with the subcommand as the first argument.
Project-level Claude Code command files are also installed under `.claude/commands/sos/` so branch commands can appear as `/sos:*` entries where Claude Code supports named command discovery.

Examples:

- `/sos summary` means `/sos:summary`.
- `/sos assistant` means `/sos:assistant`.
- `/sos vault-process` means `/sos:vault-process`.
- `/sos archive docs/2025-email-trail retained for decision traceability` means `/sos:archive`.
- `/sos unarchive vault/archive/2025-email-trail now relevant again` means `/sos:unarchive`.
- `/sos migrate` means `/sos:migrate`.

If `/sos:*` entries do not appear immediately after install/update, restart or reload Claude Code so it re-scans project commands. `/sos <subcommand>` remains the fallback.

## v0.1 Commands

| Command | Purpose | Default Behavior |
|---|---|---|
| `/sos:assistant` | Guided SOS front door for users who want help choosing and using workflows. | Conversational router; does not bypass target workflow gates. |
| `/sos:help` | Show a quick SOS command reference, installed version, and pointer to the visual map. | Read-only. |
| `/sos:about` | Explain the intent and structure of SOS, including solution/project spine, vault, metadata, optional tools, and visual map pointer. | Read-only. |
| `/sos:init` | Propose and install missing SOS baseline files in the current node. | Proposal first. Never overwrite existing files. Block writes if the project SOS version is newer than the running tool. |
| `/sos:summary` | Summarize SOS/node health and current state. | Read-mostly. Do not apply changes. |
| `/sos:audit` | Inspect deeply for drift, missing files, missing metadata, stale adapters, actor/concept integrity, and repair opportunities. | May propose/apply approved changes. |
| `/sos:tools` | Explain current tools, preferences, parked options, gaps, and possible additions. | Conversational; ask before adopting tools. |
| `/sos:ingest <source> <intent>` | Ingest a website, PDF, repo, video, doc, or pasted source into the vault. | Use available extraction tools; ask or triage when unclear. |
| `/sos:migrate` | Assess and plan migration from older project memory/KB setups into SOS. | Read-only assessment first; apply only after explicit choices. |
| `/sos:vault-process` | Process `vault/triage` items into wiki/archive/outbox. | Human-gated triage. |
| `/sos:vault-summary` | Summarize vault state and pending triage. | Read-only. |
| `/sos:archive <path-or-description> [context]` | Preserve non-active material in `vault/archive/` with metadata and a manifest row. | Q&A if unclear; `(Y)ES/(N)O/(D)ISCUSS/(C)ANCEL`; byte-preserving file operations. |
| `/sos:unarchive <archive-path-or-description> [context]` | Copy archived material back to an active location when filed in error or relevant again. | Q&A if unclear; keep archive copy by default; update metadata/manifest. |
| `/sos:context-export` | Create source-backed context export for another node/tool/agent. | Uses export rules. |
| `/sos:context-import` | Import source-backed context into this node. | Propose mapping first. |
| `/sos:session-close` | Close a substantial session by updating state, questions, and next action. | Updates with approval if needed. |
| `/sos:spec` | Create a guided draft feature spec pack from a local idea or existing GitHub issue. | Guided write. Creates `specs/<id-slug>/spec.md`; no plan/tasks/contracts in v1. |

## Bridge Mode

Bridge mode is activated by editing `.sos/sos.json`:

- set `repo_relationships.role` to `solution-control`, `product`, or `bridge`
- add product repo records to `repo_relationships.products[]`
- add active bridge records to `repo_relationships.bridges[]`

There is no separate write command yet. Use `.sos/frameworks/bridge-mode/README.md` as the manual runbook and checklist.

Agents must read the bridge-mode README when bridge records exist, when the user mentions bridge mode, or when work spans a private solution repo and a product repo. Do not load it for ordinary single-repo work.

## Mission Control

Mission Control is activated by editing `.sos/sos.json`:

- set `mission_control.enabled` to `true`
- set `mission_control.session_name`
- record the controlling agent/session under `mission_control.controller`
- record accepted segments, proposed appraisals, branch/worktree allocations, shared terms, and handoff status as work proceeds

There is no separate write command yet. Use `.sos/frameworks/mission-control/README.md` as the manual operating model and checklist.

Agents must read the Mission Control README when `mission_control.enabled` is true, when the user mentions Mission Control, or when work spans multiple agents, branches, worktrees, product issues, or solution/product repo boundaries.

The safe default flow is report-only appraisal, Mission Control segment decision, product issue creation/confirmation, branch/worktree allocation, issue pickup, then status report back.

Specialist agents must not create issues, branches, worktrees, PRs, commits, planning docs, or implementation files unless the accepted segment/allocation explicitly allows it.

## Update Behavior

No separate upgrade command is required for v0.1.

`/sos:init`, `/sos:summary`, and `/sos:audit` may detect remote template/version drift and suggest updates.

CLI bootstrap/update commands are used only when the local SOS command surface itself needs to be installed or updated. For solution repos with registered product repos, use the solution-controlled product path:

```powershell
sos install --node-kind solution --products --dry-run
```

After review, run the same command with `--yes`. This applies the SOS baseline only to product entries registered in `.sos/sos.json` `repo_relationships.products[]`; it does not discover and rewrite arbitrary child folders.

Version drift must be described precisely:

- missing-file install: create absent SOS-owned files only after approval
- append-only upgrade: add clearly scoped content to existing files without deletion or information loss
- repair: a separate approved path for correcting broken state

Do not bundle those into vague "refresh", "adopt/remove", or replacement language.
