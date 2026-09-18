# Responsive & Stability V4

## Why the previous UI could shake in development

React StrictMode double-mounted development effects and animation components. The page wrapper also translated on route entry, and shared-layout navigation indicators used spring movement. v4 removes those sources of visible jitter while preserving lightweight component animation.

## Viewport rules

- Desktop sidebar is used only above 1180px.
- At 1180px and below, the sidebar is removed from layout and the bottom navigation is used.
- Generic data tables become cards at 1100px and below.
- Weekly roster becomes schedule cards at 1100px and below.
- No primary content surface uses horizontal scrolling as the responsive fallback.
- `html`, `body`, `#root`, app shell and page wrappers clip accidental horizontal overflow.
- Tabs, toolbars, filter rows and action groups wrap or stack instead of scrolling sideways.

## Fixed topbar shield

The topbar is fixed. `.app-shell::before` creates an opaque fixed canvas layer directly behind it. This masks scrolling content in the top gap and around the rounded topbar corners.

## Motion rules

Use `transform` and `opacity`; avoid width/height/top/left animation. Page wrappers use opacity only. Card reveals are small and one-time. Large decorative background loops are disabled.
