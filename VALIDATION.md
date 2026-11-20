# Validation - version 1.3.0

These results describe the delivered source, not a verified deployment. Reports under `verification/` replace the older archive's reports.

## Completed checks

| Check | Result | Scope |
| --- | --- | --- |
| Node unit tests | 82 passed, 0 failed | `node --test`; all existing tests plus storage/session, floating placement, and preset regressions |
| JavaScript/JSX syntax | 129 files passed | TypeScript parser/transpiler in an external verification script; not a full project type-check |
| CSS parsing | 29 files passed | PostCSS parser; not a formal cross-browser CSS compatibility audit |
| Relative source imports | 468 resolved | Local import targets exist; dependency exports are not established by this check |
| Isolated Chromium assertions | 112 passed | Actual source rendering in an offline harness with adapters and simulated storage/API/geolocation |

### Unit coverage

Permissions and authorization helpers; paged records/infinite-scroll safeguards; API error interpretation; hold-to-clock cancellation; location presentation; appearance normalisation and distinct presets; viewport floating placement; safe browser storage; Remember Me storage choice; token pairing and refresh rotation; session version changes; blocked storage; guest draft retention and explicit clearing.

### Isolated browser coverage

Full-width profile; sidebar collapse control location and initial arrow visibility; short-screen keyboard access to the last menu item; custom select keyboard behavior and placement; modal focus/Escape order; absence of duplicate inner focus outlines; leave action spacing; tooltip clamping; toast top-right/body portal; centered puzzle/text loading; appearance preset changes; reduced motion; guest draft restoration after registration and clearing; Remember Me/session storage; concurrent refresh and stale-response guards; network recovery; actual rejected-session handling; responsive map wrapper/attribution and expanded-map dimensions.

The recorded layout checks used 320, 390, 768, 1280, 1440, and 2560 CSS-pixel widths across login, guest, employee, and administrator views, with additional short-screen, dark-theme, and large-text checks. These are targeted tests, not proof that every possible display or browser zoom setting is defect-free.

## Browser harness limitations

The isolated harness rendered the actual component source and CSS using a locally available React 18.2 runtime. Motion, router, Axios, and icon dependencies were adapted. API data, browser storage, and geolocation were simulated. Motion adapters resolved the final component state, so actual Motion engine animation timing and behavior were not verified. A clearly labelled offline map panel replaced only the test iframe; real OpenStreetMap tiles were not loaded. The delivered source still uses the real API clients, package imports, icons, and map URL.

The project declares React 19.2. The isolated harness is therefore **not** the actual declared dependency tree, a Vite build, or production E2E testing. No dependency adapters, mock accounts, or schematic map panel have been copied into `src/`.

Native browser zoom shortcuts and browser-restart persistence were not directly automated. Viewport reflow is not equivalent to native zoom verification. Storage tests establish destination/retention logic but do not override browser policies or backend token lifetimes. Longer browser batches were continued from saved checkpoints after tool execution timeouts; all 112 report entries completed and passed.

## Build attempt

`npm install --offline --ignore-scripts --no-audit --no-fund` failed with ENOTCACHED because `@vitejs/plugin-react` was not available in the package cache. `npm run build` consequently failed with `vite: not found`.

No successful Vite build, installed-dependency lint/type-check, production artifact, live-backend integration test, live map interaction test, or performance benchmark is claimed. The absence of installed dependencies is not proof that the production build succeeds or fails once dependencies are present.

## Required deployment checks

1. Install the real dependencies in your existing repository and run its build/lint/CI pipeline. Preserve its environment and lockfile rather than replacing a known-good dependency tree blindly.
2. Verify login, logout, refresh, genuine token expiry, Remember Me across browser restart, unchecked tab sessions, temporary API/network failure and recovery, and changes from another tab.
3. Verify all role permission routes and actions against the deployed backend, including permission changes and 401/403/409/422 responses. Reserved permission codes must not create extra operations.
4. Verify attendance clock-in/out with real GPS permissions and accuracy, the geofence, live OpenStreetMap iframe, expanded map, and mobile controls.
5. Verify guest registration, same-tab draft persistence, resume/check-out, explicit draft clearing, and behavior on shared devices. Verify leave creation/certificate upload/cancel and other existing business forms.
6. Check actual browser zoom at 125%, 150%, 200%, and 400%, short windows, physical touch devices, light/dark modes, native autofill, keyboard navigation, reduced motion, and actual Motion transitions. Check real dropdown/icon dependency exports in the production build.
7. Verify dashboard data, approvals, filters, responsive table cards, infinite scrolling, empty/error/retry states, and restoration of natural scrolling without inaccessible content.

## Evidence

`verification/unit-tests.txt`, `static-check.json`, `browser-checks.json`, `build-attempt.txt`, `npm-install-attempt.txt`, `change-manifest.json`, and `summary.json` describe the checks and exact source comparison. `UPDATED_FILES.md` lists changed/new paths.
