---
type: plan
scope: issue
status: active
issue: 11
---

# Plan: Mission Control Orchestration

1. Add Mission Control framework README and template copy.
2. Add `mission_control` metadata defaults to active and template `.sos/sos.json`.
3. Update bridge-mode docs to delegate complex bridge coordination to Mission Control.
4. Update context routers, workflow, schema, and command docs with report-only-first activation rules.
5. Update CLI and PowerShell audit/status surfaces, including source-of-truth issue gaps.
6. Add tests for installed Mission Control assets and audit behavior.
7. Leave prompt generation, command management, allocation automation, and deep bridge consistency audit to issues #12-#15.
8. Run verification and prepare local commit only after Brendan confirms.
