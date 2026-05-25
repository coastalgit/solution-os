# SolutionOS

SolutionOS (`sos`) is a small project setup and audit tool for AI-assisted work.

It gives a repo a predictable operating layer so humans and agents can find the same context, use the same workflow rules, and resume work without depending on chat history.

## Quick Start

From the project you want to set up:

```powershell
npx --yes --package github:coastalgit/solution-os#main sos install --dry-run
```

If the preview looks right:

```powershell
npx --yes --package github:coastalgit/solution-os#main sos install --yes
npx --yes --package github:coastalgit/solution-os#main sos audit
```

Use the pinned release when you want repeatability:

```powershell
npx --yes --package github:coastalgit/solution-os#v0.2.0 sos audit
```

## Updating An Existing SOS Project

Keep it boring:

```powershell
cd C:\path\to\project
npx --yes --package github:coastalgit/solution-os#main sos status
npx --yes --package github:coastalgit/solution-os#main sos audit
npx --yes --package github:coastalgit/solution-os#main sos install --dry-run
```

Then run `install --yes` only if you are happy with the missing files it plans to create.

`sos install` does not overwrite existing files. Older SOS projects are upgrade candidates, not targets for blind replacement.

## What SOS Adds

For normal project repos, SOS installs a lightweight structure:

```text
.sos/              project operating context and framework notes
.claude/           Claude-compatible adapter files and command routing
docs/projecting/   stable project plan and progress docs
specs/             scoped work specs and plans
CLAUDE.md          Claude entry point
AGENTS.md          Codex/agent entry point
```

`vault/` is not installed by default in ordinary project repos. Use it only when a project explicitly needs a durable knowledge lifecycle.

## Everyday Commands

```text
sos install   Add missing SOS baseline files, after preview/approval
sos audit     Check whether the SOS setup is healthy
sos status    Show installed version and node state
sos migrate   Detect older memory/KB folders before migration
sos version   Print the tool version
```

All commands accept `--target <path>` if you want to inspect another directory.

## Current Release

Current release: `v0.2.0`

Highlights:

- lightweight `.sos/` project core
- `docs/projecting/` and `specs/` project defaults
- PIVR workflow language
- bridge mode for solution repo / product repo work
- Mission Control for multi-agent, multi-branch, multi-worktree coordination
- local agent state excluded from public/product repos

## Repository Layout

This repository is both:

- the SolutionOS source/distribution repo
- an SOS node for developing SolutionOS itself

Important product files:

```text
bin/sos.js          CLI entry point
templates/core/     files installed into target projects
manifest.json       release metadata
docs/design/        design ledger, requirements, decisions
scripts/            helper scripts and compatibility checks
```

When applying SOS to another repo, use the CLI. Do not copy this repo root by hand.
