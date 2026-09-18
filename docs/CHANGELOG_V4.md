# AMPEC Register v4 Change Log

## Fixed

- App icon now has a built-in fallback if `icon.png` fails to render.
- Sidebar logo uses the transparent AMPEC PNG with no forced invert filter.
- React development double-mount jitter removed by dropping `React.StrictMode` from the runtime entry point.
- Page-level motion no longer translates the whole page on every route mount.
- Shared spring navigation indicators replaced with stable active surfaces.
- Large continuous decorative motion removed from the normal shell.
- Tablet/small-laptop sidebar squeeze removed.
- Fixed topbar now has an opaque scroll shield.
- Generic data tables no longer use horizontal scrolling as the responsive fallback.
- Weekly roster no longer requires horizontal table scrolling.
- Segmented tabs no longer horizontally scroll on tablet.

## Preserved

- Existing API modules and backend contract.
- Admin, employee, guest and operator routes.
- Role protection and auth behavior.
- Self-clock exclusion rules.
- Leave, attendance, guest, user, shift, override and audit flows.
- Infinite-scroll behavior on long datasets.

## UI upgrades

- Taller dynamic topbar.
- Hover/active-only sidebar arrows.
- Faster finite motion.
- Border-first tables and tablet/mobile cards.
- Responsive two-column card mode on tablets.
- Improved overflow containment throughout the shell.
