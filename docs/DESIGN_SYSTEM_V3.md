# AMPEC Register Design System v3

## Product direction
AMPEC Register v3 uses a fast enterprise SaaS visual language: clear hierarchy, restrained depth, visible borders, readable data, asset-backed branding, and short transform/opacity motion.

## Navigation formula
- Fixed desktop sidebar with internally scrollable navigation.
- Inactive sidebar arrows are hidden by default.
- Hovered and active items reveal the arrow and the left accent indicator.
- The fixed topbar is taller than v2 and has a solid white surface.
- A fixed canvas shield behind the topbar prevents scrolling content from showing above or through it.
- The topbar page title, icon, eyebrow, description, and browser document title change automatically from route metadata.
- Account actions live in the user-name dropdown: Profile and Sign out.

## Motion formula
- Button feedback: ~160-180ms.
- Dropdowns: ~180ms.
- Page transition: ~280ms.
- Cards: ~250-400ms where already used.
- Only transform and opacity are used for most interaction motion.
- Flicker is deliberately short-lived (two passes) and never continuous.
- `prefers-reduced-motion` is supported.

## Table formula
Every data table uses the shared `ResponsiveDataTable` unless the weekly roster requires its specialised schedule table.

Desktop/tablet:
- visible outer border;
- visible header/cell/row borders;
- centered horizontal and vertical alignment;
- sticky header support;
- subtle row hover feedback;
- skeleton loading;
- empty and error/retry states.

Mobile:
- table disappears before horizontal overflow;
- every row becomes a bordered label/value card;
- every desktop field and action is preserved;
- very small screens become single-column label/value cards.

Long datasets use API cursor pagination plus `InfiniteLoadTrigger`, which uses `IntersectionObserver` and an in-flight request lock.

## Brand assets
The application uses:
- `src/assets/images/ampec_background.png`
- `src/assets/images/ampec_logo.jpeg`
- `src/assets/images/icon.png`

No runtime image download is required for core branding.
