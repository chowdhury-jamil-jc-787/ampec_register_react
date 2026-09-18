# AMPEC Register Professional v7 - Change Log

## Dark mode

- Added `src/styles/dark-mode-v7.css` as the final dark-theme normalization layer.
- Reworked dark palette for brighter white/near-white text and more readable secondary text.
- Fixed sidebar active-state contrast in dark mode.
- Improved sidebar section labels, icons, chevrons, system note and scrollbar contrast.
- Added dark surfaces for fixed topbar, account menu, mobile navigation and theme controls.
- Added dark styles for KPI cards, dashboard panels, forms, search suggestions, selects, filters, segmented tabs, switches and weekday selectors.
- Added dark table/card styling for responsive tables and Weekly Shift & Leave mobile/tablet cards.
- Added dark styles for modal, toast, notifications, empty/error states, guest pages, operator views, splash/error pages and login.
- Added auth-layout theme toggle so dark/light mode is available before sign-in.

## Motion and visual polish

- Added `src/styles/polish-v7.css`.
- Added finite card/surface entrance animations.
- Added route icon pop and topbar accent animation.
- Added two-cycle signal glow for online/status indicators.
- Added hover lift for reusable cards and table cards.
- Added compact hover shimmer to navigation/account/theme controls.
- Added button/icon press feedback.
- Added theme transition smoothing without continuous layout animation.
- Added reduced-motion fallbacks for every new animation.

## Preserved behavior

- Existing backend API contract remains unchanged.
- Existing routes and role guards remain unchanged.
- Infinite scroll remains unchanged.
- Responsive bordered table/card system remains unchanged.
- `frahman@ampec.com.au` and `frahman@totalelectrical.com.au` self-clock restrictions remain unchanged.
