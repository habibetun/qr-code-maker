---
name: feedback-loops
description: Provide clear, timely, and meaningful feedback after every user action or system state change.
---

# Feedback Loops

## Principle
Every meaningful user action should produce visible, understandable feedback. Users should not have to guess whether the system received an action, is processing it, or completed it.

## Agent instructions
- Acknowledge interactions promptly.
- Show distinct states for idle, hover, focus, pressed, selected, loading, success, warning, and error where relevant.
- Confirm important state changes with inline feedback, status text, or notifications.
- Place feedback near the affected control or content when possible.
- Explain failures and provide a recovery action.
- Prevent duplicate submissions and communicate when an action is unavailable.
- Use persistent feedback for important outcomes and transient notifications only for low-risk updates.
- Ensure feedback is accessible to assistive technology through appropriate semantics and live regions.
- Do not rely on animation, color, or sound alone.

## Review checklist
- [ ] Every meaningful action has a visible response.
- [ ] Loading, success, and error states are distinguishable.
- [ ] Feedback is located close to the relevant action.
- [ ] Errors explain what happened and how to recover.
- [ ] Status changes are accessible.
- [ ] Feedback timing is appropriate to the operation.

## Avoid
Do not show a success message before the operation succeeds, or leave users uncertain after submitting a form or triggering an action.
