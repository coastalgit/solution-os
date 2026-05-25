# SolutionOS

SolutionOS (`sos`) adds a small, repeatable operating layer to a project repo so humans and AI agents know where context, specs, workflow rules, and handoffs live.

## Install

Run this from the project repo you want to set up:

```powershell
npx --yes --package github:coastalgit/solution-os#main sos install --yes
```

To preview the install first:

```powershell
npx --yes --package github:coastalgit/solution-os#main sos install --dry-run
```

## Update

Run this from an existing SOS project repo:

```powershell
git switch -c sos/update
npx --yes --package github:coastalgit/solution-os#main sos install --dry-run
npx --yes --package github:coastalgit/solution-os#main sos install --yes
npx --yes --package github:coastalgit/solution-os#main sos audit
```

`sos install` creates missing SOS files. It does not overwrite existing files. Existing files are skipped and any real migration should be reviewed as a normal git diff.

For a solution repo with registered product repos, preview registered product updates from the solution root:

```powershell
npx --yes --package github:coastalgit/solution-os#main sos install --node-kind solution --products --dry-run
```

## What SOS Adds

```text
.sos/              project operating context
.claude/           Claude-compatible adapter files and command routing
docs/projecting/   stable project plan and progress documents
specs/             scoped work specs and plans
CLAUDE.md          Claude entry point
AGENTS.md          Codex/agent entry point
```

`vault/` is not installed by default in ordinary project repos.

## Version

Current release: `v0.2.0`

Pinned release example:

```powershell
npx --yes --package github:coastalgit/solution-os#v0.2.0 sos audit
```

## Repository

This repository is the source and distribution repo for SolutionOS.

Use the CLI to install or update SOS in another project. Do not copy this repo root by hand.
