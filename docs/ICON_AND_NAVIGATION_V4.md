# Icon & Navigation V4

## Local asset icons

`AppIcon.jsx` loads `src/assets/images/icon.png`. If the image fails, a Lucide dashboard icon is rendered instead. This prevents a blank icon control.

`AppLogo.jsx` loads the transparent `src/assets/images/ampec_logo.png`. If the image fails, a compact AMPEC Register text fallback is rendered.

## Sidebar arrows

The chevron is `opacity: 0` by default. It becomes visible only when the item is hovered or has `.is-active`.

## Dynamic topbar

`usePageMeta()` reads the current path and resolves metadata from `src/config/pageMeta.js`. The topbar automatically changes route icon, eyebrow, title and description, and also updates the browser document title.

## Account menu

The topbar account trigger uses a centered `UserAvatar`. Clicking it opens the reusable `AccountMenu` containing Profile and Sign out.
