---
name: "source-command-sos-help"
description: "Show a quick SOS command reference for this node."
---

# source-command-sos-help

Use this skill when the user asks to run the migrated source command `sos-help`.

## Command Template

Run `/sos:help` for this node.

Read `.Codex/sos/sos.json` and `.Codex/sos/COMMANDS.md`.

Show a compact quick reference only:

- installed SOS version and template version
- node name and node kind
- available `/sos:*` commands with one-line purposes
- current safe next action
- pointer to `/sos:about` for the longer explanation of intent, solution/project spine, vault, metadata, and optional tools
- pointer to `.Codex/sos/SOS-VISUAL.html` as the local visual map of the SOS agentic operating layer

If the user asks to launch the visual map and local file opening is available, open `.Codex/sos/SOS-VISUAL.html`; otherwise print the relative path.

Mention restart/reload only if Codex command discovery appears stale.
