---
type: plan
scope: issue
status: active
issue: 10
spec: ../spec.md
plan-number: 001
---

# Plan 001: PIVR base docs rewrite

Implementation plan for [`../spec.md`](../spec.md). PIVR phase: **Plan** output. Execution starts only after explicit approval.

## Route

1. Rewrite the primary teaching doc first (`vault/wiki/agentic-sdlc-loop.md`).
2. Get a human eyeball on the rewritten primary before touching anything else.
3. Mirror the rewritten doc into the template (`templates/core/vault/wiki/agentic-sdlc-loop.md`).
4. Update the canonical WORKFLOW Agentic SDLC section (`.sos/context/WORKFLOW.md`).
5. Mirror into the template WORKFLOW (`templates/core/.sos/context/WORKFLOW.md`).
6. Verify against the spec's "Evidence of done".
7. Stop. Surface for review. Do not commit without approval.

Rewriting the primary first lets the seven-step-into-PIVR fold be reviewed once, on the doc where the teaching actually happens. WORKFLOW edits are mechanical after that.

## Steps

### Step 1 — Rewrite `vault/wiki/agentic-sdlc-loop.md`

Structural changes:

- Add `pivr` to the `tags` list in frontmatter. Preserve all existing frontmatter fields and other tags.
- Replace the "The Seven-Step Loop" heading and its code block with a "**The PIVR Loop**" heading and a PIVR code block.
- Replace the "What Each Step Means" section with four PIVR phase subsections, each of which:
  - Leads with a plain-English description of the phase.
  - Lists the nested seven-step verbs that fold into it, with their one-line meaning preserved (lifted from the existing per-verb prose).
  - Capture's subsection makes the conditional nature explicit ("only when a durable lesson or decision exists").
- Replace "What Each Step Prevents" with a "What Each Phase Prevents" section keyed by PIVR phase, retaining the existing prevent-statements rolled up under the right phase.
- Restructure the "Friendly Analogy For Beginners" surfboard section into four PIVR-phase subsections. Keep all existing surfboard imagery; only the grouping changes.
- Replace the "Quick Reference" block with a PIVR-first quick reference; optionally include a tight "Nested detail" block listing the seven verbs.
- Update the "How This Maps To AI-Assisted Software Work" prose so its references to "Plan and Prove" become "Plan (PIVR)" with the proof-thinking detail retained.

Non-changes:

- Do not delete the surfboard analogy.
- Do not delete any of the seven verbs.
- Do not change frontmatter fields other than the `tags` addition.
- Do not rename the file.

### Step 2 — Human review gate (primary doc)

Stop after Step 1 and surface the rewritten file. Wait for explicit approval before continuing.

### Step 3 — Mirror to `templates/core/vault/wiki/agentic-sdlc-loop.md`

Copy the rewritten content verbatim, preserving any template-specific frontmatter differences that exist today (e.g. `sos-origin: packaged`). Diff live vs template after the write — only frontmatter divergences expected today should remain.

### Step 4 — Update `.sos/context/WORKFLOW.md` "Agentic SDLC" section

Current section (lines ~27–35) names the seven-step loop directly. Rewrite to:

- Lead with PIVR as the framework loop.
- Show the PIVR code block instead of the seven-step code block.
- Keep one line acknowledging the nested seven-step detail (pointer to `vault/wiki/agentic-sdlc-loop.md`).
- Leave the surrounding sections ("Default Lifecycle", "Context Loading Rule", "Decision Records", "Human Gates") untouched.

### Step 5 — Mirror to `templates/core/.sos/context/WORKFLOW.md`

Same edits as Step 4, applied to the template mirror. Diff after the write.

### Step 6 — Verify against Evidence of done

Run the verification commands listed below. Every item must pass before claiming Step 7.

### Step 7 — Stop and surface

Report the diff, the verification output, and the spec's success criteria as a checklist. Wait for approval before any commit, push, or PR.

## Human gates

| Gate | When | What stops |
|---|---|---|
| G1 | Before Step 1 starts | No file edits until approval to begin |
| G2 | After Step 1, before Step 3 | Mirror + WORKFLOW edits paused for primary-doc review |
| G3 | After Step 6, before Step 7 commit work | No `git add`, no commit, no push, no PR without explicit approval |

## Verification (commands)

Run from repo root. Each is independent and read-only.

```bash
# PIVR is the headline in the primary doc
grep -nE '^## The PIVR Loop' vault/wiki/agentic-sdlc-loop.md

# All seven verbs still present in the primary doc
for v in Inspect Plan Prove Implement Verify Review Capture; do
  grep -c "\b$v\b" vault/wiki/agentic-sdlc-loop.md
done

# pivr tag present in frontmatter
grep -nE '^\s*-\s+pivr\s*$' vault/wiki/agentic-sdlc-loop.md

# Live vs template mirror parity (vault/wiki)
diff -u vault/wiki/agentic-sdlc-loop.md templates/core/vault/wiki/agentic-sdlc-loop.md

# PIVR leads in canonical WORKFLOW Agentic SDLC section
grep -nE 'Plan -> Implement -> Verify' .sos/context/WORKFLOW.md

# Canonical vs template mirror parity (WORKFLOW)
diff -u .sos/context/WORKFLOW.md templates/core/.sos/context/WORKFLOW.md
```

Expected: PIVR headline matches, each of the seven verbs has a non-zero count, `pivr` tag line found, both diff outputs show only the frontmatter divergences that exist today (none if there are none).

## Capture triggers (post-Verify)

Capture (PIVR phase) only fires here if at least one of:

- We land on a reusable pattern for "demoting an old teaching model into nested detail" that future SOS work will face again.
- We decide something durable about how nested old loops should be presented (e.g. always include a mapping table at top).
- A constraint surfaced during the rewrite that the spec did not anticipate and that future similar work should not re-discover.

If none of the above fires, Capture is skipped — per the issue note "Capture only happens when a durable lesson or decision exists."

## Rollback

All edits are confined to four tracked files on a feature branch with no upstream. Rollback is `git restore .` or `git checkout -- <file>` before any commit. After commit, rollback is `git reset --hard origin/main`.
