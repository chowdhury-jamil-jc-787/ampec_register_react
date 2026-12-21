# Changelog

## 1.5.0 — Dashboard, calendars and team directory

Simplified operator navigation and dashboard, enabled wheel zoom with manual positioning, and kept the notification inbox and leave actions on their own pages. Added a searchable team table, assignment dialog, custom roster periods and a single calendar with three leave selection modes. Updated certificate controls, leave details and profile layouts. Reused the existing API and dependency versions.

## 1.4.0 — Teams and personal schedules

Added team links, supervisor range overrides, role-based navigation, operator dashboard, schedule inbox, weekly history, My Leave and a Leaflet office boundary map. Updated public configuration, automated checks and the production build. See UPDATED_FILES.md.

## 1.3.0 - Sculpted UI and session fixes

### Controls and overlays

Replaced conflicting tooltip anchor/animation positioning with viewport-clamped portals. Added custom keyboard-operated selects. Removed duplicate inner focus outlines while retaining keyboard focus styling. Added accessible textarea label/error associations, leave form field spacing, and a separate action footer. Modal initial focus no longer immediately opens the Close tooltip. Escape dismisses an open select/tooltip before the modal. Full-screen loading and notifications now have independent body portals; toasts appear at the top-right above modal backdrops.

### Layout and appearance

Filled the employee profile width and moved Request Leave into its header. Moved collapse/expand into the sidebar tools section below navigation. Retained access to every menu item on short screens. Removed the old map wrapper height that clipped the responsive map and attribution. Retained large-map/compact-clock desktop proportions, responsive stacking, and bounded expanded maps. Preserved dashboard module structure and restored compact dimensional KPI styling and colored accents.

Presets now update as one state change. Sculpted surfaces have visible raised edges, shadows, and decoration; Expressive adds stronger pointer lighting and view-entry movement, while Minimal intentionally disables these effects. Removed legacy CSS rules that forced animation/transform/opacity off on cards. Added low-amplitude entry/hover effects with no continuous text tilt, forced blur, scroll hijacking, or new WebGL dependency. System reduced-motion preferences remain authoritative.

### Session and draft persistence

Added defensive browser-storage helpers. Remember Me retains the storage destination during token rotation; unchecked sessions remain tab-scoped. Single-flight refresh avoids concurrent rotation. Temporary network/server errors no longer wipe saved tokens. Recovery screens provide retry without granting unvalidated access. Session version checks prevent older in-flight requests from erasing a newer login. Logout and permissions refresh remain integrated with the existing backend.

Guest fields now save immediately and remain after registration in the current tab session. Added Clear saved details and Resume current visit controls. Migrated older localStorage drafts to sessionStorage. Passwords are never saved by the application.

### Tests and delivery

Added storage/session, floating-position, and preset regression tests: 82 unit tests total. Updated the source comparison manifest and validation reports. Starter package version changed to 1.3.0 without adding dependencies. See VALIDATION.md for the limits of the isolated browser checks and the unavailable Vite build.

## Baseline

This update is based on AMPEC_Register_Precision_Full_Project.zip. Earlier RBAC and business workflows remain in the source. It is not a backend migration and does not create new administrative operations from reserved permission codes.
