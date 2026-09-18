# Editing Guide

This file is a fast map for future developers.

## Change backend URL

Edit `.env` (copy from `.env.example`) or `src/config/apiConfig.js`.

## Change brand colours, radius, shadows or global spacing

Edit `src/styles/tokens.css`.

## Change global typography / body styling

Edit `src/styles/base.css`.

## Change sidebar, mobile navigation or app-shell sizing

Edit `src/styles/layout.css` and the relevant file under `src/layouts/` or `src/components/navigation/`.

## Change common buttons, inputs, badges or modals

Edit the matching component under `src/components/common/` and shared styles in `src/styles/components.css`.

## Change global animation intensity

Edit `src/components/animation/` and `src/styles/animations.css`.

## Change a single screen

Edit the matching page under `src/features/<area>/pages/` and its page rules in `src/styles/pages.css`.

## Change API request/response integration

Do not place Axios calls directly inside reusable UI. Update the matching module under `src/api/`:

- auth -> `authApi.js`
- attendance -> `attendanceApi.js`
- guest -> `guestApi.js`
- leave -> `leaveApi.js`
- admin/users/dashboard -> `adminApi.js`
- shifts/assignments/overrides/roster -> `shiftApi.js`

## Change enums or role constants

Edit `src/config/appConstants.js`.

## Change Sydney date/time formatting

Edit `src/utils/dateTime.js`.

## Change post-login routing

Edit `src/utils/permissions.js` and, if routes themselves change, `src/router/AppRouter.jsx`.

## Change token persistence

Edit files under `src/storage/` and `src/context/AuthContext.jsx`.

## Add a new admin page

1. Create the page in `src/features/admin/pages/`.
2. Add its route in `src/router/AppRouter.jsx`.
3. Add navigation if appropriate in `src/layouts/AdminLayout.jsx`.
4. Put reusable pieces in `src/features/admin/components/` or `src/components/common/`.
5. Add backend calls to an existing/new file in `src/api/`.

## Add a new employee page

Follow the same pattern under `src/features/employee/` and register the route under `/employee`.

## Motion/accessibility

Keep essential state changes understandable without animation. The project honors `prefers-reduced-motion`, and the Settings page can add the `motion-off` class to the document root.
