---
name: "source-command-sos-summary"
description: "Summarize SOS and node health. Read-only."
---

# source-command-sos-summary

Use this skill when the user asks to run the migrated source command `sos-summary`.

## Command Template

Run `/sos:summary` for this node.

Read `.Codex/sos/sos.json` and `.Codex/sos/COMMANDS.md`, then summarize SOS version, template version, node metadata, vault counts, missing files, and safe next action. Prefer `.Codex/sos/scripts/sos-summary.ps1` when present; otherwise use the file-based protocol.
