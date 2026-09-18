# AMPEC Register Professional v5 - Changelog

Date: 2026-09-17

## Login viewport fit

- Authentication shell now uses the real dynamic viewport (`100dvh`).
- Removed the legacy professional-login conflict from `pages.css`.
- Authentication layout is locked to the viewport and does not create page-level scrolling.
- Login shell height clamps to the current viewport.
- Added short-height desktop rules and compact tablet/mobile rules.
- Sign in and Guest registration remain available in compact layouts.

## Visual refinement

- Enhanced AMPEC background treatment and brand panel depth.
- Added subtle static grid texture and premium edge highlight.
- Refined feature cards, form surface, spacing, and responsive typography.

## Account avatar

- Initials are explicitly white.
- Initials use absolute full-avatar centering for consistent optical alignment.
- Added a subtle glass highlight without obscuring the letters.
- Topbar small avatar increased slightly for readability.

## Preserved behavior

- Existing API modules, routes, permissions, business rules, tables, infinite scroll, and self-clock exclusions are unchanged.
