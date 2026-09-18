# AMPEC Register Professional v6

## UI shell
- Authenticated pages now rely on the dynamic topbar for page identity; duplicate page headings are suppressed.
- Manual Refresh buttons removed from dashboard, attendance, guests, leave, audit, people and employee history views.
- Existing retry/error refresh behavior remains.

## Search and filters
- Reusable SearchBox now includes dropdown-chevron affordance, focus state, contextual suggestion list, keyboard Escape close, outside-click close and clear action.
- Attendance, Guests, Leave, People and Audit populate suggestions from currently loaded backend data.

## Tables
- Border-first responsive table system retained.
- Desktop action buttons are forced onto one line.
- Tablet/mobile continues to transform rows into bordered cards before horizontal overflow.
- Infinite scrolling remains on long data views.

## Toasts
- Toast stack fixed beneath the topbar.
- Close button has a dedicated high-contrast treatment.
- Added timed progress indicator, finite entrance/exit motion and type-specific glow.

## Themes
- Added persistent Light / Dark mode using ThemeContext and localStorage.
- Theme toggle is available in the fixed topbar and Settings.
- Major surfaces, tables, inputs, dropdowns, login and toasts have dark-theme overrides.

## Login
- Feature and checkbox icons are explicitly centered.
- Existing zero-page-scroll viewport-fit login remains.

## Motion
- Added one-time topbar/sidebar/table-row reveals.
- Existing hover, modal, dropdown, toast and button feedback retained.
- Reduced-motion support preserved.
