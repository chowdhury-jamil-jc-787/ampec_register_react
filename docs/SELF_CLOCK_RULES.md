# Self Clock Access Rules

## Exempt accounts

The following emails do not need to Clock In / Clock Out themselves:

```text
frahman@ampec.com.au
frahman@totalelectrical.com.au
```

The list is defined once in:

```text
src/config/appConstants.js
```

and evaluated by:

```text
src/utils/userAccess.js
```

## Frontend behaviour

For an exempt account:

1. Employee Attendance navigation is not shown.
2. The mobile hold-to-clock button is not rendered.
3. `EmployeeLayout` does not call `/attendance/status`.
4. `/employee/attendance` is blocked by `SelfClockRoute` and redirected to the correct home route.

## Admin attendance management

The exemption applies only to the user's personal self-clock workflow. It does not disable the Admin Attendance management page or the backend's admin clock-out functionality.
