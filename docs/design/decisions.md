---
type: decisions
scope: system
status: active
---

# Decisions

## Active Decisions

| ID | Decision | Sources | Rationale |
|---|---|---|---|
| DEC-001 | Use `SolutionOS` as the project identity and `sos` as the command namespace. | SRC-019 | Gives one coherent operating layer rather than tool-specific command names. |
| DEC-002 | Treat Workspacer as predecessor/initializer concept, not as a competing product name. | SRC-005, SRC-006 | Workspacer's core idea survives as `sos:init` and oversight behavior. |
| DEC-003 | Use `.claude` for active SOS/Workspacer context in v0.1. | SRC-004 | Aligns with Claude Code and existing projects. |
| DEC-004 | Put SOS system material under `.claude/sos/`. | SRC-010, SRC-011 | Avoids ambiguity between active context and system/export/templates. |
| DEC-005 | Put `sos.json` under `.claude/sos/sos.json`. | SRC-016 | Keeps machine metadata with system material. |
| DEC-006 | Applied project nodes install a lightweight structure: `.sos/`, `docs/projecting/`, and `specs/`; `vault/` is optional by explicit adoption. | SRC-007, SRC-008, SRC-056 | Project repos should not become miniature copies of the SolutionOS source repo. |
| DEC-007 | If a project adopts `vault/`, use `triage`, not `inbox`, for the vault capture lane. | SRC-008, SRC-009 | Inbox remains available for future node/team/agent work queues. |
| DEC-008 | Use `TOOLKITS.md` under `.claude/sos/`, plural. | SRC-015 | Captures global toolset preferences/policies without bloating local `TOOLS.md`. |
| DEC-009 | Use `.claude/sos/export/SOS-BUILDER.md` for SOS-compatible context export. | SRC-012 | Builder is for exporting/building a package for SOS. |
| DEC-010 | Use `.claude/sos/export/SOS-INSTALL.md` for portable install/init instructions. | SRC-013, SRC-022 | Install and export are both copy-out portable assets. |
| DEC-011 | Keep command set small initially. | SRC-021 | Avoids recreating another sprawling unfinished system. |
| DEC-012 | Source-backed ledger is mandatory for major context transfer/design work. | SRC-026 | Prevents lossy summary failure. |
| DEC-013 | Provide `scripts/sos-init.ps1` as a preview-first local helper, not the final command runtime. | SRC-031 | Makes v0.1 usable immediately while preserving the file-first direction. |
| DEC-014 | Provide `scripts/sos-summary.ps1` as a read-only helper, not the final command runtime. | SRC-032 | Gives immediate project orientation without creating another source of truth. |
| DEC-015 | Use `https://github.com/coastalgit/solution-os.git` as the canonical SolutionOS repository. | SRC-033 | Enables installed nodes to know where update checks should originate. |
| DEC-016 | Require YAML frontmatter on SOS-owned Markdown context and KB files. | SRC-034 | Makes routing, audit, indexing, Obsidian use, and AI context loading predictable. |
| DEC-017 | Start release stamping at `0.1.0` and move the current installable baseline to `0.1.1`. | SRC-035 | Allows legacy projects to record exactly which SOS baseline was applied. |
| DEC-018 | Add `/sos:migrate` as a human-gated migration assessment path. | SRC-036 | Existing project setups need discovery and choices before applying SOS changes. |
| DEC-019 | Add `_manifest.md` files to each vault lifecycle folder. | SRC-036 | Manifests make triage/wiki/archive/outbox state explicit and auditable. |
| DEC-020 | Treat triage README as an operational protocol file. | SRC-037 | Agents opening the folder need to know exactly how to process items without hunting elsewhere. |
| DEC-021 | Add `.claude/skills/sos/SKILL.md` as the Claude Code-native router. | SRC-038 | Claude Code project skills expose `/sos`; colon-prefixed `/sos:*` remains canonical vocabulary until plugin/MCP support exists. |
| DEC-022 | Ship read-only helper scripts inside each installed node under `.claude/sos/scripts/`. | SRC-044 | A baseline SOS install should be self-contained for normal summary, audit, and migration assessment checks. |
| DEC-023 | Treat the SolutionOS repo as both product source and a dogfooded SOS node, and document that split at the root. | SRC-045 | Self-hosting is useful, but public readers must not confuse root `.claude/` and root `vault/` with the install payload for other repositories. |
| DEC-024 | Superseded: root `INSTALL.md` briefly served as the public source-repo install entry point. | SRC-046 | Replaced by DEC-025 because the markdown doorway made the product feel like a file-copy ritual. Historical context only. |
| DEC-025 | Provide a real GitHub-backed `sos` CLI package as the primary product surface. | SRC-047 | The clean model is: run `sos` from GitHub with `npx --package github:coastalgit/solution-os#main sos ...` or install it locally from GitHub, run `sos install` in a target project, and keep docs/portable files as fallbacks rather than the main UX. |
| DEC-026 | Treat actor and concept integrity as SOS semantic health. | SRC-049, SRC-050 | Structural audit stays necessary but insufficient; SOS must also detect duplicated actor registries and likely unregistered actor/concept references without auto-promoting them. |
| DEC-027 | Make install a proposal-first missing-file operation, not an overwrite/update operation. | SRC-051, SRC-055 | Running a GitHub-backed one-shot command over an existing project must be boring and reversible: detect version state, show proposed writes before creating missing files, and require a separate explicit repair/update path for replacements. |
| DEC-028 | Keep historical/retained material in `vault/archive/` and distinguish intent through manifest metadata. | SRC-052 | The archive should not become a second visible history tree; `/sos:archive` and `/sos:unarchive` provide controlled preservation/reactivation with Q&A, cancel, byte preservation, metadata, and audit checks. |
| DEC-029 | Add `/sos:assistant` as the guided front door, backed by `.claude/sos/ASSISTANT.md`. | SRC-053 | Users should be able to ask SOS what to do in plain English; assistant routes to existing protocols rather than creating parallel rules. |
| DEC-030 | Add `.claude/sos/SOS-VISUAL.html` as a local visual map referenced by help/about. | SRC-054 | A simple visual aid helps users understand SOS quickly, but Markdown protocols and manifests remain authoritative. |
| DEC-031 | Treat Backlog.md as solution-level planning for SolutionOS by default, not as an applied-project install default. | SRC-056 | Applied projects can adopt a task adapter deliberately, but the default project repo should remain generic and lightweight. |
| DEC-032 | Support bridge mode for private solution/control repos driving shareable product repos. | SRC-057 | Real projects may need private evidence and legacy context outside the product repo while still creating product issues and later promoting clean implementation diffs. |
| DEC-033 | Add Mission Control as the preferred controller for complex multi-agent and bridge-mode work. | SRC-058 | One controlling session prevents duplicate segments, unsafe branch/worktree creation, confused product issue boundaries, premature edits or planning docs, private-context leakage, and lost promotion state. |
