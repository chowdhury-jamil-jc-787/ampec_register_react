# AMPEC Register Web - Sculpted UI and Session Fixes

Version 1.3.0. Complete frontend source, existing artwork, React/Vite starter configuration, and unit tests. This is the frontend for your existing AMPEC Register backend, not a replacement backend or database.

## What is fixed

- Shared tooltips use a separate viewport-positioned anchor and animated surface. They flip/clamp near the screen edges, close on Escape, and no longer overlap the modal close button on opening.
- Inputs use one rounded focus treatment. The extra inner rectangular outline has been removed without removing visible keyboard focus. Native browser autofill and password-manager support are retained.
- Shared selects now use a styled, keyboard-operated combobox/listbox with viewport-aware positioning instead of the operating-system dropdown.
- Leave requests have proper vertical field gaps and a separate action footer with Cancel and Submit. Existing leave types, validation, date handling, and certificate upload endpoints remain.
- Employee profile fills the content area. Details reflow from four columns to two and then one. Request Leave is inside the profile header.
- The sidebar collapse/expand control is inside the sidebar tools area below navigation, not above the logo. All items remain reachable on short displays; the navigation scrollbar is visually hidden, not the navigation content.
- Balanced, Expressive, and Minimal presets update atomically and now visibly change depth, lighting, background, and movement. Individual customization is retained.
- The attendance map retains the larger desktop column and the compact clock control. A legacy fixed-height map wrapper that clipped the larger map and its attribution has been removed. Map and session cards stack on smaller viewports; expanded maps fit short windows. GPS, geofencing, hold-to-clock, and API rules are unchanged.
- Guest details are saved on each edit and retained after registration for the current tab session, with explicit Clear saved details and Resume current visit controls.
- Remember Me uses persistent browser storage; unchecked login uses tab-session storage. Token refresh preserves that choice, avoids concurrent refresh requests, and does not erase a valid saved session after a temporary connectivity/server failure. A retry/sign-out recovery screen protects access until the backend revalidates the user.
- Full-screen loading uses the existing puzzle artwork and Keep on innovating text, centered in the viewport. Notifications are portalled above the application at the top-right, including while a modal is open.
- The existing dashboard composition is preserved: four KPI cards, full-width attendance, guests/approval queue, and roster. Compact sizing and colored accents are restored rather than replacing those modules.

## Apply to your existing repository

1. Back up your current frontend or create a branch.
2. Replace its `src/` directory with this complete `src/` directory, or merge the exact changes listed in `UPDATED_FILES.md`. Copy `tests/` to keep the checks.
3. Preserve your real `.env`, existing dependency lockfile, deployment configuration, backend, and database. Do not overwrite a working dependency manifest just to pick up the UI changes; compare the provided starter manifest with your existing one. No new runtime dependency was added in this update.
4. Keep `src/styles/index.css` and the supplied CSS files together and in the supplied order. Do not re-import an older theme override after the new final theme files.
5. Run your normal install/test/build pipeline. Test with your deployed API before merging to production.

The optional root Vite files are included for a fresh frontend folder. An existing repository can keep its own root configuration. `dist/`, `node_modules/`, real environment secrets, and backend code are intentionally not included.

## Run a fresh frontend folder

Use a Node version satisfying the included `package.json` engines field. Copy `.env.example` to `.env` and retain your server origin:

```env
VITE_API_ORIGIN=https://register.ampecportal.com
```

The API client adds `/api/v1`. Do not append that prefix to the origin a second time.

```bash
npm install
npm test
npm run dev
```

For deployment:

```bash
npm run build
npm run preview
```

Deploy the resulting `dist/` through your existing frontend process and retain your SPA fallback for direct page URLs. The archive does not contain a generated production build or a generated dependency lockfile. Resolve and review dependencies in your actual repository before deployment.

## See the dimensional design

Open Settings or the header appearance control and select **Expressive** for stronger raised surfaces, pointer lighting, soft ambient glow, and short depth/slide entries as cards come into view. Balanced is subtler. Minimal intentionally removes decorative motion and depth.

Previously saved appearance settings are preserved. A browser previously set to Minimal will stay Minimal until you choose another preset; do not clear all browser storage merely to change the design. System reduced-motion preferences take priority. Pointer lighting is intended for fine-pointer devices, not touchscreens. Reading surfaces, form fields, and the map do not continuously tilt; motion finishes at an untransformed position to keep text sharp. The page keeps natural scrolling rather than hijacking the scroll wheel.

## Session behavior

### Employee/admin login

- Remember Me selected: the access/refresh token pair is saved persistently when browser storage is available; username and the preference are remembered. The password is never saved by this application.
- Remember Me unselected: the token pair is stored for the current tab session.
- The backend still controls token expiry, revocation, account state, and permissions. Remember Me cannot make an expired or revoked refresh token valid.
- Temporary network/server problems during restoration show Retry connection / Sign out. Protected pages are not shown until `/auth/me` succeeds. An actual rejected session can still require login.
- Login/logout and cross-tab changes invalidate stale in-flight refresh work. A delayed response from an old session must not overwrite a newer login.
- Private browsing, blocked storage, browser data clearing, or backend expiry can prevent persistent sign-in. A persistence warning is shown when storage cannot be used.

### Guest registration

The four guest fields are stored in sessionStorage as the user types. They survive refresh, navigating away/back, and a completed registration in the same tab session. **Clear saved details** explicitly removes them. Closing the tab normally ends this session storage; browser session-restoration behavior can differ. An older persistent draft is migrated away from localStorage so visitor details are not retained indefinitely on shared devices. Clearing a draft does not silently revoke the active guest visit token. Browser privacy settings can prevent saving, in which case the page explains that limitation.

## Existing behavior preserved

Permission management still uses role permissions from the backend, not `access_page` shortcuts. Admin remains read-only/all-permissions; the complete PUT list contract, permission-based visibility, and employee self-service remain. Attendance, guests, leave, shifts, workforce, audit, pagination/infinite-scroll logic, filters, and business API payloads were not redesigned.

The six business API modules are byte-identical to the supplied Precision archive. Authentication transport and authentication context changed intentionally for the session fixes. See `UPDATED_FILES.md` for the exact comparison. Existing loaders/skeletons, responsive table cards, and loading/empty/error states remain.

## Verification and deployment limits

- 82 Node unit tests passed.
- 129 JavaScript/JSX files parsed; 29 CSS files parsed; 468 relative imports resolved.
- 112 isolated Chromium assertions passed using source rendering with dependency adapters and simulated data.
- The actual Vite build did not run: the offline package cache lacked `@vitejs/plugin-react`, leaving the `vite` executable unavailable.
- The browser harness used React 18.2 with Motion/router/Axios/icon adapters, not the declared React 19.2 dependency tree. It does not validate actual Motion playback, live maps, or the live backend. Native browser zoom and browser-restart persistence were not directly tested.

Read `VALIDATION.md` before deployment. The source does not contain QA dependency adapters, fake API responses, fake map tiles, or test account credentials.
