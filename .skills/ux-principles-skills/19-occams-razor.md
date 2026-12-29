---
name: occams-razor
description: Prefer the simplest solution that fully satisfies the user need and product constraints.
---

# Occam’s Razor

## Principle
When multiple explanations or solutions fit the evidence, prefer the one with fewer unnecessary assumptions. In product work, choose the simplest design that adequately solves the real problem.

## Agent instructions
- Understand the actual user problem before choosing a solution.
- Prefer established components, platform capabilities, and existing project patterns.
- Avoid adding settings, abstractions, dependencies, or steps without a clear benefit.
- Keep component APIs and state models as simple as requirements allow.
- Do not duplicate functionality that already exists.
- Consider maintenance, accessibility, performance, and failure cases—not just line count.
- Add complexity when it materially improves reliability, security, scalability, or usability.

## Review checklist
- [ ] Every major element serves a clear purpose.
- [ ] Existing project capabilities were considered first.
- [ ] No unnecessary steps or dependencies were added.
- [ ] The solution remains maintainable and testable.
- [ ] Simplicity has not compromised required functionality.

## Avoid
Do not confuse “simple” with “under-engineered.” The simplest adequate solution is not necessarily the shortest implementation.
