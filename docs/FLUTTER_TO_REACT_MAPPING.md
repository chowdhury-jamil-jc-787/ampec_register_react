# Flutter to React Functional Mapping

The uploaded Flutter code was used to decide what belongs in the React application.

| Flutter experience | React implementation |
|---|---|
| Login / remember user | `features/auth/pages/LoginPage.jsx` + `AuthContext` + storage modules |
| Splash/session restore | `features/auth/pages/SplashPage.jsx` |
| Employee Attendance | `features/employee/pages/AttendancePage.jsx` |
| Hold Clock In/Out | `features/employee/components/HoldClockButton.jsx` |
| GPS location panel | `LocationPanel.jsx` + `DeviceLocationMap.jsx` |
| Employee History | `features/employee/pages/HistoryPage.jsx` |
| Employee Profile/Leave | `features/employee/pages/ProfilePage.jsx` |
| Leave request form | `LeaveRequestForm.jsx` |
| Leave cards/history | `LeaveCard.jsx` |
| Settings | `features/employee/pages/SettingsPage.jsx` |
| Guest registration | `features/guest/pages/GuestRegistrationPage.jsx` |
| Guest visit Check In/Out | `features/guest/pages/GuestVisitPage.jsx` |
| Admin Dashboard | `features/admin/pages/DashboardPage.jsx` |
| Today's attendance | `features/admin/components/TodayAttendance.jsx` |
| Weekly roster | `features/admin/components/WeeklyRoster.jsx` |
| Admin notifications | `features/admin/components/LeaveNotifications.jsx` |
| Admin Attendance | `features/admin/pages/AdminAttendancePage.jsx` |
| Manual/admin Clock Out | `ClockOutModal.jsx` |
| Admin Guests | `features/admin/pages/GuestsPage.jsx` |
| User Management | `features/admin/pages/PeoplePage.jsx` + `UserEditorModal.jsx` |
| Shift Management | `PeoplePage.jsx` + `ShiftEditorModal.jsx` |
| Shift Assignments | `PeoplePage.jsx` + `AssignmentEditorModal.jsx` |
| Day Overrides | `PeoplePage.jsx` + `OverrideEditorModal.jsx` |
| Admin Leave | `features/admin/pages/LeaveManagementPage.jsx` |
| Admin Profile | `features/admin/pages/AdminProfilePage.jsx` |
| Operator landing | `features/operator/pages/OperatorDashboardPage.jsx` |

## Intentional production improvement

The Flutter location presentation contains temporary/test geofence coordinates in its UI code. Those coordinates were not copied into React. The React project displays the device's actual location and submits it to the backend; geofence acceptance remains a backend business rule. This prevents an Australian production frontend from embedding a known test location.
