---
name: testable-change
description: Before changing behavior in code, prompts, hooks, skills or provider integrations, reproduce the failure offline and select a regression test.
---

# Testable change

Follow [AGENTS.md](../../../AGENTS.md) for test layers, required suites and the final guard.

1. Trace the failure from the entry point through every caller of the shared rule.
2. Choose the smallest observable result that would catch the bug. For example,
   compare a selected solver branch, a denied write or a user's visible response.
3. Run the new case against the original behavior. Check that it fails for the
   intended reason. An unavailable provider or a missing fixture proves nothing.
4. Fix the shared cause, rerun the case, then run the applicable suites.
