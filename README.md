# AMPEC Register — Professional React Frontend v9

## Professional v10 dashboard dark-mode refinement

- Dashboard KPI cards now retain a strong individual identity in dark mode: blue, green, amber and rose accents remain visible through the right rail, icon treatment, hover glow and subtle card tint.
- Leave Management / Approval Queue now uses a true dark surface instead of the light card that previously broke dark mode.
- Leave pending/clear states have dedicated amber/green dark-mode accents, readable text, dark state panels, and corrected soft-button contrast.
- Added finite dashboard micro-motion: KPI accent wake, icon settle, count settle, state reveal, panel hover lift, and interaction glows.
- All motion is transform/opacity/box-shadow based, interaction-driven or one-time, and disabled by `prefers-reduced-motion`.
- Existing APIs, routes, permissions, responsive tables/cards, infinite scrolling, self-clock restrictions, and business logic are unchanged.
- New final override layers live in `src/styles/polish-v9.css` and `src/styles/dark-mode-v9.css`.

## Professional v8 visual refinement

- Sidebar logo is centered in light and dark mode.
- User initials are centered with a high-contrast dark-mode avatar treatment.
- Dark-mode buttons use explicit deep surfaces so white text remains readable.
- Every shared table Action column now uses icon-only controls with reusable animated tooltips.
- Guest, attendance, leave, history and people-management action controls follow one consistent action system.
- Shared table rows and responsive cards use lightweight staggered entrance motion.
- Existing responsive bordered tables, tablet/mobile cards, infinite scrolling, APIs, permissions and self-clock rules are preserved.
- New v8 visual overrides live in `src/styles/polish-v8.css` and `src/styles/dark-mode-v8.css`.

## Professional v7 dark-mode and motion refinement

- Full dark-mode surface pass across admin, employee, guest, operator and authentication areas.
- Primary dark-mode text is white/near-white with brighter secondary text for readability.
- Sidebar dark-mode active state no longer uses a white active tile with white text; it now uses a deep blue selected surface with high-contrast white labels and icons.
- Dark-mode fixes cover tables, responsive cards, filters, search suggestions, forms, selects, modals, notifications, toasts, login, settings, roster cards, KPI cards and fixed navigation.
- Theme toggle is also available on authentication/guest layouts so light/dark mode works before sign-in.
- Added finite one-time surface reveals, icon pops, topbar glow, hover-lift, button press and navigation shimmer effects.
- Motion remains transform/opacity based, avoids continuous page movement, and respects `prefers-reduced-motion`.
- Existing APIs, routes, permissions, infinite scrolling and self-clock restrictions are unchanged.

# AMPEC Register — Professional React Frontend Professional v7

A production-oriented React/Vite frontend for the existing AMPEC Register backend. Professional v7 keeps the existing API contract and business rules while refining the authentication experience, account identity, viewport fit, responsive stability, reusable bordered data UI, reliable local asset icons/logos, and fast finite animation.

## Professional v7 authentication and identity refinements

- Login is hard-fitted to `100dvh` with no page-level vertical scroll.
- Desktop login shell scales to the available viewport height instead of enforcing a large minimum height.
- Short laptop-height layouts compact automatically while keeping sign-in and guest registration available.
- Tablet/mobile login uses fixed viewport rows so the brand panel and form remain on one screen.
- The login visual panel is upgraded with layered asset-backed depth, subtle grid texture, premium highlights, and compact short-height states.
- User avatars now have guaranteed white initials centered both horizontally and vertically.
- The topbar account avatar is slightly larger and clearer while keeping the existing Profile / Sign out dropdown.

## v4 stability and responsive changes

- Removed React StrictMode from the local entry point so development mode no longer double-mounts effects, requests, and entrance animations.
- Page transitions are opacity-first and no longer move the whole page wrapper.
- Large continuous decorative animation loops are disabled. Motion is short-lived, hover-driven, or functional.
- Sidebar active state no longer uses a shared spring layout animation, avoiding navigation jitter.
- Mobile navigation active state is stable and does not continuously glow.
- Sidebar disappears at tablet/small-laptop widths before it can squeeze the content area.
- The fixed route-aware topbar remains available on desktop, tablet, and mobile.
- A fixed opaque shield behind the topbar prevents scrolling page content from showing above or through the navbar.
- The whole shell uses `overflow-x: clip`, and data/roster layouts convert before horizontal overflow occurs.
- Generic bordered tables switch to two-column cards on tablet and one-column cards on smaller screens.
- Weekly Shift & Leave converts to bordered schedule cards before it can require horizontal scrolling.
- Segmented tabs wrap into responsive grids instead of horizontal scrolling.
- Toolbars, filters, page actions, modals, and content grids wrap or stack to fit the viewport.

## Icon and branding reliability

The app uses local assets only:

```text
src/assets/images/ampec_background.png
src/assets/images/ampec_logo.png
src/assets/images/icon.png
```

`AppLogo` uses the transparent PNG and has a text/icon fallback if the image fails. `AppIcon` also has a Lucide fallback so a broken image can never leave an empty control.

## Navigation

- Sidebar chevrons are hidden by default.
- Chevron appears on hover and on the selected route only.
- Topbar height is increased for stronger hierarchy.
- Topbar title, description, route icon, and browser title update from `src/config/pageMeta.js`.
- User name/avatar opens the account dropdown with **Profile** and **Sign out**.
- Sidebar contains branding/navigation only; no username block at the bottom.

## Authentication

Desktop login is a professional split layout:

- left: AMPEC background asset, brand, benefits, system status;
- right: authentication form and guest registration action.

Tablet/mobile stacks cleanly without horizontal scrolling.

## Tables and infinite scroll

`ResponsiveDataTable` is the shared data surface.

Large screens:
- bordered outer shell;
- bordered headers/cells/rows;
- horizontally and vertically centered table content;
- sticky headers when enabled;
- hover feedback;
- loading, empty, error, and retry states.

Tablet/mobile:
- transforms to bordered cards before overflow;
- every field and action is preserved;
- very small screens use single-column label/value cards.

Long API-backed datasets retain `IntersectionObserver` infinite loading through `InfiniteLoadTrigger`, with duplicate-request protection.

## Motion

The Professional v7 motion formula is intentionally lightweight:

- page fade: ~200ms;
- card reveal: ~240ms, one time;
- button/nav hover: ~140–170ms;
- dropdown/modal motion: fast and finite;
- toast entrance: spring-based once;
- premium flicker: 2 short iterations only;
- no large continuous background movement;
- `prefers-reduced-motion` supported.

## Self-clock exclusion

These accounts remain unable to self Clock In / Clock Out:

```text
frahman@ampec.com.au
frahman@totalelectrical.com.au
```

The rule is centralised in:

```text
src/config/appConstants.js
src/utils/userAccess.js
```

For these users the personal attendance link/action is removed and direct `/employee/attendance` access is blocked. Admin attendance management is unchanged.

## Stack

- React
- Vite
- React Router
- Axios
- Motion for React
- Lucide React
- Plain CSS

HTML, JS/JSX and CSS remain separate. APIs, layouts, reusable components, feature pages, hooks, utilities and styles are separated by responsibility.

## Run locally

```bash
npm install
npm run validate
npm run dev
```

Production:

```bash
npm run build
npm run preview
```

## Project structure

```text
AMPEC_REGISTER_Professional_Professional v7/
├── public/
├── docs/
├── scripts/
├── src/
│   ├── api/
│   ├── assets/images/
│   ├── components/
│   │   ├── animation/
│   │   ├── common/
│   │   └── navigation/
│   ├── config/
│   ├── context/
│   ├── features/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── employee/
│   │   ├── guest/
│   │   └── operator/
│   ├── hooks/
│   ├── layouts/
│   ├── router/
│   ├── storage/
│   ├── styles/
│   ├── utils/
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## API

Default production host:

```text
https://register.ampecportal.com
```

`.env`:

```bash
VITE_API_ORIGIN=https://register.ampecportal.com
```

The API client appends `/api/v1`. Do not add `/api/v1` to the environment variable.

## Business timezone

```text
Australia/Sydney
```

See also:

- `docs/RESPONSIVE_STABILITY_V4.md`
- `docs/ICON_AND_NAVIGATION_V4.md`
- `docs/TABLE_AND_INFINITE_SCROLL_V3.md`
- `docs/BACKEND_API_CONTRACT.md`


## Professional v7 files of interest

```text
src/styles/auth.css
src/styles/layout.css
src/styles/components.css
src/styles/navigation.css
src/styles/pages.css
src/components/common/UserAvatar.jsx
```


## V6 interaction and theme update
- Dynamic topbar is the single page-title source on authenticated routes; duplicate in-page page labels are hidden.
- Manual page refresh buttons were removed; automatic refresh/retry behavior remains where appropriate.
- Search inputs now include a dropdown arrow and contextual suggestions generated from loaded table data.
- Table actions stay on one line on desktop and convert with the existing responsive card system on smaller screens.
- New persistent light/dark theme system with a topbar toggle and Settings integration.
- Toast notifications were repositioned beneath the fixed topbar and redesigned with a visible close button and progress indicator.
- Login feature icons and Remember Me checkbox alignment were corrected.
- Additional finite, GPU-friendly entrance/hover motion added without continuous layout animation.
