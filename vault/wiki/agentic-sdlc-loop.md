---
sos-file: base-knowledge
sos-version: 0.2.0
sos-schema: 1
sos-origin: packaged
sos-managed: true
type: base-knowledge
scope: sos
status: active
tags:
  - agentic-sdlc
  - delivery-loop
  - ai-workflow
  - pivr
---

# Agentic SDLC Loop

## Purpose

This note explains the default SolutionOS operating loop for AI-assisted work.

The loop is not ceremony. It is a lightweight structure that helps humans and AI understand where the work is, what is happening, and what done means.

## The Mindset Shift

The old way is:

```text
I hold the project in my head and use AI when I need help.
```

The better operating model is:

```text
The project has an operating structure, and AI works inside that structure with me.
```

This prevents work from living only inside one person's head. AI works better when context, goals, proof, and gates are visible.

## The PIVR Loop

The headline loop is four phases:

```text
Plan -> Implement -> Verify & Review -> Capture
```

Four words to remember. Each phase rolls up a slightly more detailed set of moves underneath, so the loop stays simple to teach but does not lose the discipline that makes it work.

## What Each Phase Means

### Plan

Understand the work and choose the route before acting. This is where most of the thinking happens.

Plan rolls up three older moves:

- **Inspect** — understand current state, constraints, risks, relevant context, existing conventions, and what must not be disturbed.
- **Plan** — choose the route. Decide the approach, likely work areas, order of work, human gates, and what should stay out of scope.
- **Prove** — define what success looks like before the main change. This could be a failing test, acceptance check, expected output, example, prototype, spike, screenshot expectation, manual checklist, or written success criteria.

A good Plan answers: *what is true now, what route are we taking, and what evidence would convince us we succeeded?*

### Implement

Make the scoped change inside the agreed route. This is where the actual build or change happens, guided by the plan and bounded by what the plan said was in scope.

### Verify & Review

Check reality, then get a second view.

Verify & Review rolls up two older moves:

- **Verify** — check reality. Run tests, inspect outputs, open the UI, review logs, compare against the success criteria from Plan, or otherwise prove the work behaves as intended.
- **Review** — get a second view. Use human review, PR review, another AI pass, CI feedback, security review, architecture review, or domain review depending on the risk.

Verify catches the gap between what you intended and what the code actually does. Review catches what your own head made invisible.

### Capture

Keep the lesson — but only when there is one.

Capture is conditional. It fires when something durable came out of the work: a decision worth remembering, a gotcha, a useful command, a review lesson, an assumption that turned out to matter, an open question to carry forward. If nothing durable surfaced, Capture is skipped.

This stops the loop from generating ceremonial notes nobody reads.

## What Each Phase Prevents

- **Plan** prevents acting on the wrong problem, uncontrolled wandering, and vague success — all in one phase.
- **Implement** prevents endless planning without delivery.
- **Verify & Review** prevents confidence without evidence and catches what your own head made invisible.
- **Capture** stops future-you from paying for the same lesson again — when there actually is a lesson.

## How This Maps To AI-Assisted Software Work

Coding is not the whole project, just like packing is not the whole trip. Implementation is only one phase inside delivery.

Spec-driven work belongs mainly in **Plan**. It means making intended behaviour visible before implementation starts. A spec can be short: acceptance criteria, examples, expected inputs and outputs, UI behaviour notes, constraints, non-goals, or test cases.

In SOS terms:

- **Plan** decides the route, states what should be true (the spec), and decides what evidence would make us confident the spec has been met.
- **Verify & Review** checks the real result against that evidence, then gets a second view.

Proof does not always mean automated tests. It means deciding what evidence would make us confident. Verification is not the same as feeling confident. Evidence matters.

## Human Gates

Human gates matter around planning, risky changes, external communication, PRs, deployment, deletion, and structural changes.

Projects may adapt the loop, but should not skip Verify & Review or Capture (when a durable lesson exists) by default.

## Friendly Analogy For Beginners

The whole flow is like shaping a surfboard for a real rider and real waves.

### Plan (the shaping table)

Look at the blank board, the wave conditions, and the rider. Who is this for? What waves will it face? What problem are we solving? Then sketch the board shape, dimensions, rails, rocker, and fin setup. And before cutting the real foam, try a cheap foam prototype, template, or small test piece — get cheap confidence before expensive work. Plan answers what we're shaping, who it's for, and what would prove it rides well.

### Implement (shaping the board)

Shape the real board. Do the actual work, but inside the chosen shape.

### Verify & Review (in the water and on the footage)

Take the board into the water and see how it actually rides. Confidence is not verification; evidence is verification. Then the rider, coach, and shaper watch the footage and critique the result. Review catches what your own head made invisible.

### Capture (the notebook)

If something worth remembering came out of this board — a tweak that worked, a mistake to avoid next time — write it down. If nothing surprising happened, no notebook entry is needed. The notebook is for lessons, not ceremony.

## Quick Reference

```text
Plan              What is true now, what route, what would prove success?
Implement         Make the scoped change.
Verify & Review   Check reality, then get a second view.
Capture           Keep the lesson — only when there is one.
```

Nested detail (the older seven-step model still lives inside the four phases):

```text
Plan             = Inspect + Plan + Prove
Implement        = Implement
Verify & Review  = Verify + Review
Capture          = Capture (conditional)
```
