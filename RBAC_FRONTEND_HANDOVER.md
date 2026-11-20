# AMPEC Register Web - Role Permission Management Frontend

This describes the existing RBAC integration retained in version 1.3.0. The current delivery includes complete frontend source and starter Vite configuration; it is not backend source. See README.md for installation and VALIDATION.md for current test results.

## Changes

- `src/utils/permissions.js`: permission helpers, normalized `permissions` array, access-page-aware landing route selection that never treats access_page or position as authorization.
- `src/context/AuthContext.jsx`, `src/api/authApi.js`, `src/api/apiClient.js`: normalized login, refresh, and `/auth/me` permissions; refresh current user after permission changes and when returning to the app.
- `src/api/permissionApi.js`: GET `/admin/permissions`, GET `/admin/permissions/roles/{role}`, PUT `/admin/permissions/roles/{role}`. PUT sends the **entire** selected permission list.
- `src/features/admin/pages/RolePermissionsPage.jsx`: grouped module permission checkboxes, Admin permanent/read-only, Operator/Employee editable by `permissions.manage` only; loading/retry/reset/save/errors/success.
- `src/router/RouteGuards.jsx`, `src/router/AppRouter.jsx`, `src/layouts/AdminLayout.jsx`, `src/layouts/EmployeeLayout.jsx`: per-permission routes and navigation, including for Operator/Employee, without granting anything from `access_page`.
- `src/features/admin/pages/AccessDeniedPage.jsx`: safe restricted-access fallback.
- Existing Attendance/Guests/Leave/Workforce/Dashboard/Profile pages: show authorized actions only and avoid API requests for modules not viewable by the current user.
- `src/components/navigation/MobileBottomNav.jsx`: a compact More menu appears when newly permitted destinations exceed the existing navigation capacity.
- `src/styles/role-permissions.css`: component-scoped, responsive, light/dark compatible UI, accessible controls, reduced-motion friendly animations.

## Frontend authorization rules

| Page/action | Permission required |
|---|---|
| Dashboard | `dashboard.view` |
| Attendance page | `attendance.view` |
| Admin clock-out | `attendance.clock_out` |
| Guest page / edit / delete | `guests.view` / `guests.edit` / `guests.delete` |
| Leave page / approve / reject | `leave.view` / `leave.approve` / `leave.reject` |
| Workforce tabs | `users.view`, `shifts.view`, `shift_assignments.view`, `shift_overrides.view` respectively |
| Add user / edit user | `users.create` / `users.edit` |
| Shift/assignment/override edit and delete | respective `*.manage` code |
| Dashboard's weekly roster | `shift_roster.view` |
| Dashboard's schedule override controls | `shift_overrides.manage`, `shifts.view`, `shift_overrides.view` and roster visibility |
| Role Permission Management view / save | `permissions.view` / `permissions.manage` |
| Admin role | permanent access to all 24 permission codes |

The existing Audit Trail remains Admin-only because the supplied permission catalog defines **no audit permission code**. Employee self-service features are unchanged. Reserved permission codes do not add new operations.

## Verification

The current source retains permission-helper tests as part of the 82 passing unit tests. See VALIDATION.md for the full scope, isolated browser checks, and build/API limitations. The earlier source-only delivery's test counts are superseded.

## Integration checklist

1. Merge updated `src/` into the existing production frontend repository, preserving all other project files.
2. Run its existing dependency install, lint, build and CI pipeline.
3. With deployed backend, verify Admin (read-only), Operator/Employee role permission GET+PUT, view-only access, and HTTP 401/403/409/422 responses.
4. Log in as an Operator or Employee with `access_page=admin` and verify only explicitly granted admin pages/actions appear. Check employee self-service when `access_page=employee`.
5. Test on desktop and small mobile in both color schemes. Verify More navigation when all Admin pages are enabled.
6. Verify the production backend has the latest RBAC deployment and the authorized current user has `permissions.view` / `permissions.manage` as needed.
