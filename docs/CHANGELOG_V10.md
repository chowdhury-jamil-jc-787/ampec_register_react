# AMPEC Register Professional v10

This release focuses on the three visual issues reported from v9 while preserving existing APIs, routes, permissions, responsive behavior, and backend integration.

## Fixes

- Added spacing between employee Leave History filters and the bordered table.
- Fixed the login feature icon alignment bug caused by a broad `.auth-brand-feature span` selector overriding the icon wrapper.
- Fixed the same selector bug on short-height login layouts where feature icons could be hidden.
- Added explicit geometry centering for all login feature icons.
- Reworked Weekly Shift & Leave dark mode with color-coded scheduled, leave, off, today, present, and on-site states.
- Recolored the roster legend, table headers, day cells, badges, controls, and Manage menu in dark mode.
- Added restrained finite animations for leave history, login icons, and the weekly roster.
- `prefers-reduced-motion` remains supported.
