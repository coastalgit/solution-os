---
name: "source-command-sos-about"
description: "Explain the intent and structure of SOS for this node."
---

# source-command-sos-about

Use this skill when the user asks to run the migrated source command `sos-about`.

## Command Template

Run `/sos:about` for this node.

Read `.Codex/sos/sos.json`, `.Codex/sos/SCHEMA.md`, and note that `.Codex/sos/SOS-VISUAL.html` is available as a local visual aid.

Give a short explanation only. Include the installed SOS version and template version.

Required shape:

```text
SOS is a portable baseline for making a folder understandable, resumable, and AI-operable.

Root folders can be solutions or wider endeavours.
Subfolders can be projects or parts.
The spine is the path and metadata that explain how those levels relate.

Each level can carry:
- `.Codex` context for AI tools
- `vault` as the KB: triage, wiki, archive, outbox
- Markdown metadata/frontmatter for routing and automation
- optional adapters such as Obsidian, Backlog, Codex, Codex, Firecrawl, or local scripts
```

End by pointing to `/sos:help` for commands and `.Codex/sos/SOS-VISUAL.html` for a simple visual map.

If the user asks to launch the visual map and local file opening is available, open `.Codex/sos/SOS-VISUAL.html`; otherwise print the relative path.
