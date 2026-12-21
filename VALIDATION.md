# AMPEC Register Web 1.5.0 validation

Local checks on 21 December 2026 used Node 24.24.0 and Vite 7.3.7. The browser exercised the supplied API with disposable SQLite databases.

| Check | Result |
|---|---|
| npm test | 102 passed, zero failed or skipped |
| npm run build | Passed, 2,344 modules transformed |
| Fresh extraction, npm ci from the offline cache, tests and second build | Passed, byte-identical production files |
| Production preview | Login and guest registration rendered. An anonymous admin deep link redirected to login. |

## Browser checks

- Admin opened profile edit and password controls, linked an operator to a supervisor, searched the table and cancelled a removal. The phone layout showed labelled fields without overlapping names.
- The supervisor saw the assigned operator and could create a shift, a three-day override and a recurring assignment. A duplicate override produced the expected 409 conflict.
- Operators with Guests access retained their personal navigation when opening Guests. With no eligible Operations links, the desktop menu and mobile drawer hid the section. The separate personal Attendance tab was absent and its old URL redirected to Dashboard. The bell and notification inbox remained available.
- Mouse-wheel input changed the zoom level in both the embedded and expanded map. Clock-in and clock-out succeeded using simulated GPS positions. The local API received fresh readings. Personal History loaded.
- Single-day leave, a three-day range and separate dates spanning December and January went to the API. The details showed the exact three selected non-consecutive dates. A sample image was uploaded and the pending request was cancelled. Weekend selection was disabled.
- The roster displayed one day, a nine-day range across New Year and a 43-day period split across two pages. Previous week, next week and Today were exercised.
- Chromium checks covered desktop, tablet and phone widths in light and dark modes. Test sessions used reduced motion and blocked external requests.

## Scope

There was no production deployment. The backend was unchanged. Verify physical GPS, the existing office centre and live map imagery on site. Live hosting and MySQL were outside these checks. Production assets use the hosted API origin by default.

The verification directory includes the npm test and build outputs, an inventory of source changes, a release summary and checksums. To repeat the frontend checks, run npm ci, npm test and npm run build in the project root.
