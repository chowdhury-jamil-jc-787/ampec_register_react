# AMPEC Register React — Frontend Architecture

## 1. Design goals

This project is structured for maintainability, not as a single-file prototype. Pages compose reusable controls and reusable API modules. Visual effects are centralized so motion can be tuned globally without searching through every screen.

## 2. Route map

| Area | Route | Purpose |
|---|---|---|
| Public | `/` | Splash/session restore |
| Public | `/login` | Staff/employee authentication |
| Public | `/guest/register` | Guest registration |
| Guest | `/guest/visit` | Guest visit, GPS Check In/Out |
| Employee | `/employee/attendance` | Attendance status and Clock In/Out |
| Employee | `/employee/history` | Attendance history |
| Employee | `/employee/profile` | Profile and Leave |
| Employee | `/employee/settings` | Frontend preferences |
| Admin | `/admin/dashboard` | KPIs, attendance and weekly roster |
| Admin | `/admin/attendance` | Admin attendance management |
| Admin | `/admin/profile` | Admin account/profile |
| Admin | `/admin/guests` | Guest management |
| Admin | `/admin/people` | Users, Shifts, Assignments, Overrides |
| Admin | `/admin/leave` | Leave approval/rejection |
| Operator | `/operator` | Restricted operator landing page |

## 3. API boundary

`src/api/apiClient.js` owns HTTP configuration, authentication headers and refresh recovery. Feature code does not create ad-hoc Axios instances.

Module wrappers:

- `authApi.js`
- `attendanceApi.js`
- `guestApi.js`
- `leaveApi.js`
- `adminApi.js`
- `shiftApi.js`

The guest client is intentionally independent from staff authentication because the backend issues a different guest token.

## 4. Authorization versus frontend experience

Backend `role` is treated as authorization. `access_page` is treated as navigation/experience selection and is not used to grant backend permissions.

The post-login destination mirrors the Flutter logic:

- employee access experience -> Employee UI
- admin experience + admin role -> Admin UI
- admin experience + operator role -> Operator UI
- admin experience + employee role -> Employee UI
- otherwise fall back conservatively by role

Route guards are an additional UI boundary; backend authorization remains authoritative.

## 5. Australian date/time rules

`src/utils/dateTime.js` always formats business timestamps using `Australia/Sydney` and locale `en-AU`.

The manual admin Clock Out control accepts a date and time as Sydney local business time and converts it into an ISO instant for the backend, including daylight-saving offset handling.

## 6. State and persistence

Authentication is centralized in `AuthContext`.

Storage modules keep responsibilities separate:

- access/refresh token storage
- remember-me preference
- guest token storage
- guest draft storage

Session storage is used when remember-me is disabled; local storage is used when it is enabled.

## 7. Design system

### CSS layers

- `tokens.css` — brand colors, radius, shadow, spacing/easing primitives
- `base.css` — reset, typography, body defaults
- `layout.css` — app shells/sidebar/top bar/bottom nav/content grids
- `components.css` — fields, buttons, badges, cards, modals, tables, toasts
- `animations.css` — global keyframes and reusable visual motion
- `pages.css` — page and feature presentation
- `responsive.css` — viewport-specific behavior

### React motion primitives

- `AnimatedBackground`
- `SparkleField`
- `CursorGlow`
- `PageTransition`
- `Reveal`
- `MotionCard`
- `CountUpNumber`
- `Shimmer`
- `LiveOrb`

This avoids page-specific copies of animation code.

## 8. Reusable UI primitives

Common components include:

- AppLogo
- Button / IconButton
- Input / Select / TextArea
- SearchBox / FilterChip
- StatusBadge
- UserAvatar
- Modal / ConfirmDialog
- PageHeader / SectionHeader
- KpiCard
- LoadingScreen / EmptyState
- InfoRow
- ErrorBoundary

## 9. Attendance interaction

Employee Clock In/Out intentionally retains the Flutter hold gesture rather than a single accidental click. The configured hold duration is 1400 ms.

The browser GPS API is used immediately before attendance actions. The frontend submits the measured coordinates/accuracy; office/geofence permission is validated by the backend.

## 10. Mobile and desktop

The project uses the same React tree responsively rather than maintaining separate duplicated mobile and desktop applications.

Desktop favors side navigation, multi-column cards and data tables. Mobile switches to compact top presentation, bottom navigation, touch-friendly controls and stacked cards/forms.

## 11. Error handling

API error extraction is centralized and shown through reusable animated toasts. An application-level `ErrorBoundary` prevents an unexpected render error from leaving a blank page.

## 12. Deployment requirements

- Serve with HTTPS for production geolocation.
- Configure SPA fallback to `index.html`.
- Allow the frontend origin in FastAPI CORS.
- Keep `VITE_API_ORIGIN` as the origin only; `/api/v1` is supplied by the app.
