# AMPEC Register Web 1.5.0

React and Vite frontend for the supplied AMPEC Register API. The project includes the source, lockfile, browser assets, production build, environment example and unit tests. The backend and its private configuration are separate.

## Start locally on Windows

Extract the entire ZIP into a fresh folder. Open a terminal in that folder, beside package.json and package-lock.json. Stop any old development server first. The following commands install the exact dependencies including Leaflet and start Vite.

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite. The default API is the configured hosted service. To work against a local API, copy .env.example to .env.local and change VITE_API_ORIGIN to your local server origin before starting Vite. Allow the printed frontend origin in the local API's CORS settings. Keep any private local overrides from your previous project separate. The ZIP already contains the production build. The generated node_modules folder is specific to your machine and is created by npm ci.

## Updated screens

- Operators clock in and out from Dashboard. The previous personal Attendance link redirects there. The map accepts wheel zoom and retains manual zoom until Recenter. My Leave and the Notifications inbox remain separate, with the unread bell in the header.
- Operations appears only for authorized pages. The desktop sidebar scrolls to the expanded section when screen height is limited.
- In Teams, choose a supervisor above the table. Use Assign Operator to add a member to the selected supervisor. Search by name, employee ID, department or position. Account details use a shared layout for all roles.
- In My Roster, choose Date range. Click one day and apply, or select a second endpoint for a range. The view includes weekends, supports cross-month spans and shows up to 42 dates per page with earlier and later controls. Today restores the normal week.
- In My Leave, choose Single, Range or Multiple. Click selected dates again in Multiple mode to deselect them. Changing modes clears the current selection. Weekends are excluded. The server receives one request with the actual selected working dates. A request supports up to 366 dates.

## Deployment

1. Use a staging host first. Confirm the API has migration `0009_teams_and_notifications` and assign active operators to supervisors in Teams. The UI cannot infer membership.
2. The included `dist/` uses the supplied API origin, Lidcombe reference coordinates, 30 m radius and 30 m maximum reported uncertainty. Confirm the office pin before operational use. The site centre has not been independently verified.
3. To customise public settings, copy `.env.example` to `.env.local` and rebuild. Use an origin without the API suffix. The client appends `/api/v1`. Only use public values with the VITE_ prefix. Keep all server credentials outside the frontend.
4. Serve only the contents of `dist/` at the web root, over HTTPS. Preserve API routing if sharing a host. Configure SPA fallback to `index.html` for frontend deep links. Allow the frontend origin in API CORS and browser geolocation in the site permissions.
5. Test all three roles on staging, including schedule changes, attendance, certificate access and leave. Verify actual GPS on site and confirm that office and device markers align with the street map. Review the server's effective role grants before rollout.

The provided frontend has no server-side migration step. To roll back the UI, restore the previous static build. A frontend rollback cannot undo saved team or roster changes.

## Build from source

Use Node 20.19 or newer in the 20.x line, or Node 22.12 or newer. The exact dependency versions are recorded in the npm lockfile.

```sh
npm ci
npm test
npm run build
npm run preview
```

For local development, point VITE_API_ORIGIN at an isolated API and run `npm run dev`. Avoid using real staff data in a test environment.

## Workflow

- Admin manages users and team membership, reviews weekly reports and rosters, and manages role permissions. A supervisor can share an operator with another supervisor. Removing one link preserves scheduled work.
- Employee is the backend role for team leaders and supervisors. Open Workforce under Operations for recurring assignments and shift setup. The dashboard's Add Schedule applies a day override to every selected calendar date. Manage edits an existing day. Approved leave takes precedence.
- An override range uses one request per date. Successful days are committed independently. A conflict leaves the existing day intact. Connection, access or server errors stop the remaining requests. Inspect the results and refresh the roster before retrying a date whose response was lost.
- Operators use their dashboard, My Roster, History, Notifications and My Leave. The roster covers Monday to Sunday. The attendance report uses the Wednesday to Tuesday pay week. Both use Australia/Sydney.
- Each clock action requests a fresh position, including its capture time. The map is informational. The API makes the attendance decision. The browser loads street tiles from OpenStreetMap. Tile requests disclose the map area to the tile provider. If imagery is unavailable, the marker and boundary overlay can still display.
- The notification bell polls for the unread count every minute while the tab is visible. Open an item to view the affected week. This release uses the API inbox. It does not deliver native push messages.

See RBAC_FRONTEND_HANDOVER.md, UPDATED_FILES.md and VALIDATION.md for the access model, inventory and checks.
