# Active Context

**Last updated:** 2026-12-29

## Current task

- Standardized the entire `qr-code-maker` UI onto `shadcn/ui` components, `YekanBakhFaNum.woff2` typography, and the 8-point grid system (`.skills/8-point-grid.md`).

## Status

- Done:
  - Emptied previous project bugs, memory bank, and agent files in `.agents/`.
  - Implemented SQLite WAL dynamic QR manager (`node:sqlite`), department auth (`admin`, `dp-marketing`, `dp-b2b`), public `/q/[slug]` HTTP 302 redirects, blank root `/`, and secret configurable `/[portal]` route.
  - Added complete EN & FA (`dir="rtl"`) translations with `localStorage` persistence.
  - Loaded `src/assets/fonts/yekan-bakh/YekanBakhFaNum.woff2` globally via `next/font/local` for all typography (`--font-sans` & `--font-mono`).
  - Installed and refactored all views (`LoginGate`, `TscoQrApp`, `DynamicQrManager`, `AccountsManager`) to `shadcn/ui` (`Card`, `Button`, `Input`, `Label`, `Badge`, `Alert`, `Tabs`, `Select`, `Table`, `Dialog`, `RadioGroup`) following the 8-point spacing grid.
  - Verified with `tsc --noEmit` and `pnpm build`.
- Blocked:
  - None.
