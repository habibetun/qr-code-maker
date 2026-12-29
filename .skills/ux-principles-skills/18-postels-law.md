---
name: postels-law
description: Design robust input handling and predictable output contracts without accepting unsafe or ambiguous data.
---

# Postel’s Law

## Principle
The traditional formulation says to be conservative in what you send and liberal in what you accept. In modern product and API design, apply this cautiously: tolerate harmless variation in input, but validate strictly and communicate clear contracts.

## Agent instructions
- Normalize harmless input variation where safe, such as surrounding whitespace or common formatting differences.
- Validate input against explicit schemas and business rules.
- Reject ambiguous, malformed, unsafe, or contradictory data with actionable errors.
- Keep output formats, API contracts, and component behavior consistent.
- Do not silently reinterpret values when doing so could change meaning.
- Avoid accepting invalid data merely to appear forgiving.
- Make error messages explain what is expected and how to correct the input.
- Test edge cases, unexpected types, empty values, and boundary conditions.

## Review checklist
- [ ] Harmless input variation is handled consistently.
- [ ] Validation is explicit and secure.
- [ ] Invalid input produces understandable errors.
- [ ] Outputs follow a stable contract.
- [ ] No silent coercion changes user intent.

## Avoid
Do not interpret “be liberal in what you accept” as permission to weaken security, skip validation, or tolerate ambiguous API contracts.
