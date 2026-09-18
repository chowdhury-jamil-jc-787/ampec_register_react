# AMPEC Register Professional v8

## Visual fixes

- Sidebar AMPEC logo is centered in both light and dark themes.
- User initials are geometrically centered and use a deep-blue, high-contrast dark-mode avatar surface.
- Dark-mode primary, dark, soft, danger-soft and icon buttons now retain readable foreground/background contrast.
- Admin Profile action buttons no longer become pale/washed out in dark mode.

## Table actions

- All shared `ResponsiveDataTable` action columns now use icon-only controls.
- Guest Edit/Delete, Attendance Manage/Clock Out, Leave Review, Attendance History View Day and Employee Leave View were converted to icon actions.
- Existing People/Shift/Assignment/Override action icons are preserved.
- `IconButton` now provides a reusable animated portal tooltip, so tooltip text is not clipped by bordered table containers.
- Action columns and mobile action-card fields stay on one line.

## Motion

- Shared table rows use lightweight staggered entrance animation.
- Responsive data cards animate in without moving the overall page shell.
- Sidebar logo and avatars receive short one-time reveal motion.
- Action buttons use compact hover lift/icon feedback.
- Button sheen remains hover-only.
- All new motion respects `prefers-reduced-motion`.

## Architecture

- Business logic, backend endpoints, route guards, permissions, infinite scroll and self-clock restrictions remain unchanged.
- JavaScript/JSX and CSS remain separated.
- New visual layers are isolated in `polish-v8.css` and `dark-mode-v8.css`.
