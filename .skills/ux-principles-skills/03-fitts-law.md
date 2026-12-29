---
name: fitts-law
description: Improve interaction speed and accuracy by making important targets appropriately large and easy to reach.
---

# Fitts’s Law

## Principle
The time and difficulty involved in pointing to a target depend partly on its size and distance. Larger, closer targets are generally easier to select.

## Agent instructions
- Make frequent and high-priority actions easy to reach.
- Provide generous clickable or tappable areas, not just large-looking icons.
- Use at least 44×44 CSS pixels as a practical touch-target baseline where appropriate; follow stricter platform or project accessibility requirements when they apply.
- Keep related controls close, but separate destructive actions from routine actions.
- Ensure the entire visible control responds to input.
- On mobile, account for thumb reach and avoid placing critical actions in awkward locations.
- Maintain adequate spacing between adjacent targets to prevent accidental activation.
- Provide visible focus states for keyboard users.

## Review checklist
- [ ] Primary targets are large enough for their context.
- [ ] Adjacent controls are not easy to hit accidentally.
- [ ] Important actions are placed within comfortable reach.
- [ ] Icon-only controls have accessible names and usable hit areas.
- [ ] Keyboard focus is visible and operable.

## Avoid
Do not enlarge every control indiscriminately. Balance target size with hierarchy, density, and available screen space.
