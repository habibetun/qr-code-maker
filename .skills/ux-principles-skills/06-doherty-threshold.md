---
name: doherty-threshold
description: Design responsive interactions that keep users informed and maintain momentum during system processing.
---

# Doherty Threshold

## Principle
The image summarizes this principle as responding in under 400 ms. The broader design lesson is to keep feedback fast enough that the interaction feels continuous, and to communicate clearly whenever work takes longer.

## Agent instructions
- Acknowledge user input immediately when an operation cannot complete instantly.
- Optimize perceived performance as well as actual performance.
- Use lightweight feedback for short operations and progress indicators for longer operations.
- For operations with measurable progress, show progress honestly.
- For unknown-duration operations, use an indeterminate indicator and meaningful status text.
- Avoid blocking the whole interface when only one region is loading.
- Use optimistic updates only when rollback and error handling are well-defined.
- Prevent duplicate submissions while a request is in progress.

## Review checklist
- [ ] Actions receive immediate visual acknowledgment.
- [ ] Loading states appear where users need them.
- [ ] Long-running work communicates status and completion.
- [ ] Progress indicators do not imply false precision.
- [ ] Users can understand whether an action succeeded or failed.

## Avoid
Do not fabricate progress percentages or use animation to conceal slow or failed operations. The 400 ms figure is a useful reference, not a guarantee or universal performance budget.
