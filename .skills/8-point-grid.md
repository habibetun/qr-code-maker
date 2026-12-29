---
description: Enforce a consistent 8-point spacing and sizing system
  across UI design and frontend implementation. Use when creating,
  reviewing, or refactoring layouts, components, responsive interfaces,
  and design tokens.
name: 8-point-grid
---

# 8-Point Grid System

## Purpose

Use an 8-point grid as the default spacing and sizing rhythm for every
interface.

The goal is not to force every element onto a rigid page-wide grid. The
goal is to create a shared, predictable spacing language between design
and implementation so interfaces remain consistent, scalable, and easier
to maintain.

Apply this skill to: - Page and section layouts - Containers and
responsive grids - Cards, dialogs, drawers, and panels - Component
padding and gaps - Buttons, inputs, and form controls - Icon sizing and
alignment - Typography line-height and vertical rhythm - Lists, tables,
navigation, and dashboards

## Core Rule

Prefer values that are multiples of 8:

  Token          Value Typical use
  ------------ ------- -----------------------------------
  `space-1`        8px Tight component spacing
  `space-2`       16px Standard internal spacing
  `space-3`       24px Component and section separation
  `space-4`       32px Large component spacing
  `space-5`       40px Section spacing
  `space-6`       48px Large section spacing
  `space-7`       56px Major layout separation
  `space-8`       64px Large page-level separation
  `space-10`      80px Exceptional large separation
  `space-12`      96px Exceptional page-level separation

Use `4px` as a deliberate half-step when an 8px increment is too coarse,
especially for fine alignment, compact controls, borders, and optical
corrections. Do not introduce arbitrary values such as 13px, 19px, or
27px without a concrete reason.

The grid is a default system, not a reason to damage usability or visual
alignment. Accessibility, readable typography, content fit, and platform
conventions take priority over mathematical purity.

## Soft Grid, Not a Rigid Page-Wide Grid

Use a **soft grid** by default.

-   Keep spacing, dimensions, and alignment decisions on the 8px rhythm.
-   Let components size naturally according to their content.
-   Align related elements consistently without forcing every edge onto
    one global set of grid lines.
-   Use layout primitives such as flexbox, CSS grid, and responsive
    containers.
-   Do not add empty columns, fixed heights, or artificial offsets
    merely to satisfy a hard grid.

A hard grid may be appropriate for editorial layouts, data-heavy tables,
or designs with strict column alignment. Use it only when the content
and visual design benefit from it.

## Spacing Rules

1.  Use the spacing scale for `margin`, `padding`, `gap`, and layout
    separation.
2.  Prefer `gap` in flex and grid layouts instead of adding margins to
    individual children.
3.  Use consistent internal padding within components of the same type.
4.  Create hierarchy through spacing: related content gets less space;
    unrelated sections get more.
5.  Avoid stacking multiple spacing mechanisms when one parent `gap` can
    express the relationship.
6.  Do not use spacing to compensate for incorrect alignment, sizing, or
    component structure.
7.  Avoid negative margins unless they are required by a documented
    layout pattern.
8.  Do not add padding to both a parent and child when it causes
    unintended double spacing.

### Practical hierarchy

-   **4px:** fine optical adjustment; compact icon/text alignment.
-   **8px:** tightly related elements, such as an icon and label.
-   **16px:** standard spacing inside controls, cards, and form groups.
-   **24px:** separation between related component groups.
-   **32px:** separation between major blocks within a section.
-   **48px:** separation between page sections.
-   **64px--96px:** large desktop section spacing where the content
    supports it.

These are starting points, not fixed prescriptions. Choose spacing based
on hierarchy and context.

## Component Sizing

Prefer dimensions that follow the same rhythm:

-   Common control heights: 40px, 48px, or 56px.
-   Common icon sizes: 16px, 20px, 24px, or 32px.
-   Common avatar sizes: 32px, 40px, 48px, or 56px.
-   Common card padding: 16px, 24px, or 32px.
-   Common dialog padding: 24px or 32px.
-   Common gaps between icon and text: 8px.
-   Common input horizontal padding: 12px or 16px when needed for
    control ergonomics.

Do not blindly resize an established component to match the list.
Preserve platform conventions, touch target requirements, and the
project's existing component system.

## Typography and Vertical Rhythm

Typography does not need to use 8px font sizes. Use an intentional type
scale appropriate to the product.

-   Keep font sizes, line heights, and text blocks visually consistent.
-   Prefer line-height values that produce a clean vertical rhythm,
    often in increments of 4px or 8px.
-   Do not force line-height to an 8px multiple if it harms readability
    or causes clipping.
-   Avoid fixed heights around text. Let content determine height unless
    the component has a clear, tested constraint.
-   Align icons to the text's visual center, not just its bounding-box
    center.
-   Account for the actual font metrics of the project's chosen
    typeface.

## Responsive Layout and Horizontal Grid

Use responsive layout rules rather than fixed page coordinates.

For a 12-column desktop grid: - Use 12 columns when the content benefits
from a conventional column system. - Use a 24px gutter as a useful
starting point. - Use centered containers with responsive side
padding. - A 1440px viewport with 60px outer margins is one possible
reference layout, not a universal rule. - At narrower widths, reduce
columns and gutters as needed. - On mobile, use a fluid single-column
layout unless the content clearly requires otherwise.

Example responsive container guidance:

  Viewport         Suggested side padding Layout
  -------------- ------------------------ ------------------------------
  Small mobile                       16px 1 column
  Large mobile                 16px--24px 1 column
  Tablet                       24px--32px 2--8 columns as needed
  Desktop                      32px--60px Up to 12 columns
  Wide desktop                 40px--80px Centered max-width container

Treat these as starting values. Follow the project's established
breakpoints and container tokens when they exist.

### Responsive requirements

-   Prevent horizontal overflow at every supported viewport.
-   Do not preserve desktop spacing unchanged on mobile.
-   Reduce section gaps and card padding where necessary while
    preserving the spacing rhythm.
-   Allow grid columns to collapse naturally.
-   Use `min-width: 0` for flex/grid children when content may otherwise
    force overflow.
-   Ensure long labels, tables, and media have an intentional responsive
    behavior.
-   Do not solve overflow by hiding content that users need.

## Design Tokens and Implementation

If the project already defines spacing tokens, use and extend those
tokens instead of creating a competing scale.

If no spacing system exists, define one centrally. Example CSS
variables:

``` css
:root {
  --space-1: 0.5rem;   /* 8px */
  --space-2: 1rem;     /* 16px */
  --space-3: 1.5rem;   /* 24px */
  --space-4: 2rem;     /* 32px */
  --space-5: 2.5rem;   /* 40px */
  --space-6: 3rem;     /* 48px */
  --space-7: 3.5rem;   /* 56px */
  --space-8: 4rem;     /* 64px */
  --space-10: 5rem;    /* 80px */
  --space-12: 6rem;    /* 96px */
}
```

### Tailwind CSS

Use the project's existing Tailwind spacing scale where possible. Common
mappings include:

    8-point value Tailwind class
  --------------- --------------------------
              4px `p-1`, `gap-1`, `m-1`
              8px `p-2`, `gap-2`, `m-2`
             16px `p-4`, `gap-4`, `m-4`
             24px `p-6`, `gap-6`, `m-6`
             32px `p-8`, `gap-8`, `m-8`
             40px `p-10`, `gap-10`, `m-10`
             48px `p-12`, `gap-12`, `m-12`
             64px `p-16`, `gap-16`, `m-16`
             80px `p-20`, `gap-20`, `m-20`
             96px `p-24`, `gap-24`, `m-24`

Use responsive variants intentionally, for example `gap-4 md:gap-6` or
`px-4 md:px-8`. Do not add arbitrary Tailwind values when an existing
token provides the required result.

## Exceptions

A value outside the 8px scale is allowed when there is a clear reason,
including:

-   A 1px border or divider.
-   A 2px focus ring or stroke.
-   A 4px half-step for optical alignment or compact UI.
-   A required minimum touch target or platform-specific control
    dimension.
-   Typography metrics, icon geometry, or asset dimensions.
-   A third-party component or API with a fixed dimension.
-   A responsive constraint where the nearest token causes clipping or
    poor content fit.

When using an exception: 1. Keep it local to the component. 2. Prefer a
shared token if the value is reused. 3. Do not let the exception create
inconsistent spacing elsewhere. 4. Avoid arbitrary one-off values when a
nearby grid value works equally well.

## Agent Workflow

When creating or modifying a UI:

1.  **Inspect first.** Check existing design tokens, global styles,
    component variants, breakpoints, and established spacing patterns.
2.  **Establish the rhythm.** Identify the spacing scale already used by
    the project. If none exists, define the 8-point scale centrally.
3.  **Build from relationships.** Decide which elements belong together,
    then assign smaller gaps within groups and larger gaps between
    groups.
4.  **Use layout primitives.** Prefer grid, flexbox, `gap`, and
    responsive containers over manual offsets.
5.  **Apply consistently.** Reuse the same padding and gap values for
    equivalent component types.
6.  **Test responsive states.** Inspect narrow mobile, large mobile,
    tablet, desktop, and wide desktop layouts.
7.  **Review visually.** Check alignment, rhythm, density, clipping,
    overlap, and horizontal overflow.
8.  **Refine exceptions.** Keep non-grid values only when they solve a
    real visual, technical, or usability problem.

## Review Checklist

Before considering the UI complete, verify:

-   [ ] Spacing predominantly uses 8px multiples.
-   [ ] 4px half-steps are intentional and limited.
-   [ ] No unexplained arbitrary spacing values have been introduced.
-   [ ] Equivalent components use consistent padding and gaps.
-   [ ] Related elements are visually grouped.
-   [ ] Section spacing establishes a clear hierarchy.
-   [ ] Flexbox and grid use `gap` where appropriate.
-   [ ] Typography is readable and does not clip.
-   [ ] Icons align optically with adjacent text.
-   [ ] Responsive layouts adapt instead of shrinking blindly.
-   [ ] No unintended horizontal scrolling exists.
-   [ ] No shadows, borders, or focus rings are clipped by layout
    containers.
-   [ ] Existing project tokens and component conventions are preserved.

## Final Principle

**Use the 8-point grid to create consistency, not rigidity.** Every
spacing decision should communicate hierarchy, improve alignment, and
support responsive behavior. If strict adherence makes the interface
less usable or visually worse, choose the smallest justified exception
and keep the overall system coherent.
