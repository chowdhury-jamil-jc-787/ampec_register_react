# AMPEC Register Design System v2

## Goals

The interface is designed to feel like a modern SaaS admin panel while staying lightweight enough for everyday operational use.

## Branding

Official assets are kept in `src/assets/images`.

- `ampec_background.png` is the global shell background.
- `ampec_logo.jpeg` is the primary wordmark.
- `icon.png` is the application icon and browser favicon source.

## Application shell

Desktop:

- fixed sidebar
- fixed top account bar
- content scrolls independently below the fixed chrome
- sidebar navigation scrolls internally on short-height displays
- sidebar contains navigation only; the user identity is shown in the topbar

Mobile:

- sidebar disappears
- topbar remains available
- primary routes appear in a bottom navigation bar
- desktop tables become label/value cards before overflow occurs

## Motion

Motion is functional and short.

Typical timings:

- hover: 150–200 ms
- button press: 100–160 ms
- menu/modal: 160–280 ms
- page/card entrance: 250–350 ms

Continuous decorative particle animation is intentionally avoided in the normal app shell.

`prefers-reduced-motion` is respected by shared animation components.

## Data presentation

`ResponsiveDataTable` provides:

- outer border
- header/cell borders
- centered desktop cells
- mobile card conversion
- skeleton loading
- empty state integration

`InfiniteLoadTrigger` provides IntersectionObserver-based incremental loading for long lists.

## Typography

Operational information is intentionally readable rather than ultra-small. Table body text uses normal weight, while headers use medium weight instead of heavy bold styling.

## Reuse

New screen work should prefer shared components under:

```text
src/components/common
src/components/navigation
src/components/animation
```

Avoid duplicating reusable button, modal, table, empty/loading or navigation behaviour inside page files.
