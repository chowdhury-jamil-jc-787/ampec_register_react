# New and updated files

Compared with `AMPEC_Register_Precision_Full_Project.zip`. Every new/updated file is included in full in this project. Unchanged source is also included so the archive is complete. No application file was removed.

## New (6)

- `src/components/common/SessionRecovery.jsx`
- `src/storage/browserStorage.js`
- `src/utils/authSession.js`
- `src/utils/floatingPosition.js`
- `tests/floating-position.test.mjs`
- `tests/session-storage.test.mjs`

## Updated (34)

- `package.json`
- `src/api/apiClient.js`
- `src/api/authApi.js`
- `src/components/animation/MotionCard.jsx`
- `src/components/animation/Reveal.jsx`
- `src/components/appearance/AppearanceControls.jsx`
- `src/components/common/Button.jsx`
- `src/components/common/IconButton.jsx`
- `src/components/common/LoadingScreen.jsx`
- `src/components/common/Modal.jsx`
- `src/components/common/Select.jsx`
- `src/components/common/TextArea.jsx`
- `src/components/navigation/DesktopSidebar.jsx`
- `src/context/AppearanceContext.jsx`
- `src/context/AuthContext.jsx`
- `src/context/ToastContext.jsx`
- `src/features/auth/pages/LoginPage.jsx`
- `src/features/auth/pages/SplashPage.jsx`
- `src/features/employee/components/DeviceLocationMap.jsx`
- `src/features/employee/components/LeaveRequestForm.jsx`
- `src/features/employee/pages/AttendancePage.jsx`
- `src/features/employee/pages/ProfilePage.jsx`
- `src/features/guest/pages/GuestRegistrationPage.jsx`
- `src/hooks/useDepthTilt.js`
- `src/router/RouteGuards.jsx`
- `src/storage/guestDraftStorage.js`
- `src/storage/guestTokenStorage.js`
- `src/storage/rememberStorage.js`
- `src/storage/tokenStorage.js`
- `src/styles/appearance.css`
- `src/styles/attendance-workspace.css`
- `src/styles/precision-theme.css`
- `src/utils/appearancePreferences.js`
- `tests/appearance.test.mjs`

## API scope

`src/api/apiClient.js` and `src/api/authApi.js` were updated intentionally for session/refresh behavior. These six business API modules are byte-identical to the baseline:

- `src/api/adminApi.js`
- `src/api/attendanceApi.js`
- `src/api/guestApi.js`
- `src/api/leaveApi.js`
- `src/api/permissionApi.js`
- `src/api/shiftApi.js`

The permission catalog, permission API, permission management page, and unrelated business workflow code remain unless a path above explicitly shows a shared UI change. See the manifest for per-file hashes. Root documentation and verification reports were refreshed separately.
