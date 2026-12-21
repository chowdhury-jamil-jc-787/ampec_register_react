# Workspace access and API integration

The account role and effective permission codes returned during login, refresh and profile checks determine the workspace. Access Page remains a stored user attribute. Email addresses do not determine clock access.

| Feature | Admin | Employee | Operator |
|---|---|---|---|
| Clock and attendance history | No | No | Personal |
| Attendance reports | All | Assigned team with attendance.view | No |
| Weekly remarks | Read | Team with attendance.manage | No |
| Shift template and schedule changes | Monitor | Assigned team with relevant grants | No |
| Team links | Manage | View team with teams.view | No |
| My Leave | Personal | Personal | Personal |
| Leave decisions | Yes | Team with the relevant view and decision grants | No |
| Schedule inbox | No | No | Personal |
| Role permission editor | Yes | No | No |

Account creation, identity edits and membership changes are confined to the Admin interface. Supervisors manage the work of assigned operators. Their people selector uses the scoped teams endpoint. The global directory endpoint is not used by supervisors. Optional operations such as Guests appear only with the corresponding grant. An explicit users.view grant on an operator can expose the global directory in Workforce. Review this grant before rollout.

## Server checks before rollout

The frontend cannot enforce server authorization. The supplied backend also supports explicit role grants for some administrative capabilities. Check existing grants for users.*, permissions.* and leave.* on the server. The frontend does not change stored permissions on login. The role editor submits a complete replacement list and identifies existing grants outside the editable catalogue that it will retain. Revoke any unwanted legacy grants on the backend.

For the standard supervisor workflow, retain teams.view, dashboard.view, attendance.view, shifts.view, shifts.manage, shift_assignments.view, shift_assignments.manage, shift_overrides.view, shift_overrides.manage and shift_roster.view. Leave decisions and weekly remark edits require separate permissions.

## Additional routes connected

All paths use the existing /api/v1 prefix.

| Method | Route |
|---|---|
| GET | /admin/teams/supervisors |
| GET | /admin/teams/operators |
| GET | /admin/teams/memberships |
| PUT | /admin/teams/memberships/{supervisor_id}/{operator_id} |
| DELETE | /admin/teams/memberships/{supervisor_id}/{operator_id} |
| GET | /shift-roster/me |
| GET | /notifications |
| PUT | /notifications/{notification_id}/read |

Personal history combines seven personal attendance-day responses with the two personal roster weeks that overlap a pay period. It never loads the management report. The UI does not expose the legacy manual clock-out action.
