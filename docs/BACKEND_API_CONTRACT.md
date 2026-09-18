# AMPEC REGISTER — COMPLETE BACKEND API CONTRACT

**Source of truth:** current FastAPI backend source code in the uploaded AMPEC REGISTER project. Integration/unit/smoke tests are used only to confirm behavior. Old documentation is not treated as authoritative.

**Production domain:** `https://register.ampecportal.com`  
**Production API base:** `https://register.ampecportal.com/api/v1`  
**Business timezone:** `Australia/Sydney`  
**Verified route inventory:** 55 HTTP operations total: 51 versioned APIs plus 4 unversioned service/health routes.  
**Current test verification:** full current test suite passes: `24 passed`.

## 1. Backend Overview

The backend is a Python FastAPI application backed by MySQL in production. `app/main.py` mounts an unversioned health router and the versioned API router at `/api/v1`. Authorization uses Bearer JWT access tokens for users and a separate Bearer guest JWT for guest visit actions. Refresh tokens are supplied in JSON to `/auth/refresh` and `/auth/logout`.

Core current configuration defaults relevant to clients:

| Setting | Current backend default / contract |
|---|---|
| API prefix | `/api/v1` |
| Business timezone | `Australia/Sydney` |
| Access token lifetime | 15 minutes / 900 seconds |
| Refresh token lifetime | 30 days / 2,592,000 seconds |
| Guest token lifetime | 12 hours / 43,200 seconds |
| Geofence enabled | `true` by default |
| Geofence radius | 200 metres by default |
| Maximum GPS accuracy | 100 metres by default |
| General page size | 50 by default, PageLimit cap 200 |
| Shift list page size | 50 by default, maximum 100 |
| Attendance-history page size | 10 business days by default, maximum 100 |
| Login rate limit | 10 requests / 60 seconds by default |
| Guest registration rate limit | 20 requests / 60 seconds by default |

Deployment environment variables can override configuration values such as geofence radius, token lifetimes, or page-size settings. The API contract below documents the current code and defaults; clients should rely on returned values such as token expiry seconds and pagination fields rather than hard-coding deployment-sensitive values.

## 2. Master API Endpoint List

| # | Module | Method | Endpoint | Authentication | Main Purpose |
|---|---|---|---|---|---|
| 1 | Health / Service Status | GET | `/` | None | Service Root |
| 2 | Health / Service Status | GET | `/health/live` | None | Liveness Check |
| 3 | Health / Service Status | GET | `/health/ready` | None | Readiness Check |
| 4 | Health / Service Status | GET | `/health` | None | Backward-Compatible Health Check |
| 5 | Authentication | POST | `/api/v1/auth/login` | None | Login |
| 6 | Authentication | POST | `/api/v1/auth/refresh` | Refresh token in JSON body | Refresh Tokens |
| 7 | Authentication | POST | `/api/v1/auth/logout` | Refresh token in JSON body | Logout |
| 8 | Authentication | GET | `/api/v1/auth/me` | Bearer Access Token | Get Current User |
| 9 | Attendance | GET | `/api/v1/attendance/status` | Bearer Access Token | Get Current Attendance Status |
| 10 | Attendance | POST | `/api/v1/attendance/check-in` | Bearer Access Token | Attendance Check In |
| 11 | Attendance | POST | `/api/v1/attendance/check-out` | Bearer Access Token | Attendance Check Out |
| 12 | Attendance | GET | `/api/v1/attendance/history` | Bearer Access Token | Attendance History |
| 13 | Attendance | GET | `/api/v1/attendance/history/{attendance_date}` | Bearer Access Token | Attendance Day Detail |
| 14 | Guest Management | POST | `/api/v1/guests/register` | None | Register Guest |
| 15 | Guest Management | GET | `/api/v1/guests/me` | Bearer Guest Token | Get Current Guest |
| 16 | Guest Management | POST | `/api/v1/guests/check-in` | Bearer Guest Token | Guest Check In |
| 17 | Guest Management | POST | `/api/v1/guests/check-out` | Bearer Guest Token | Guest Check Out |
| 18 | Leave Management (Employee) | POST | `/api/v1/leave-requests` | Bearer Access Token | Submit Leave Request |
| 19 | Leave Management (Employee) | GET | `/api/v1/leave-requests` | Bearer Access Token | List My Leave Requests |
| 20 | Leave Management (Employee) | GET | `/api/v1/leave-requests/{leave_request_id}` | Bearer Access Token | Get My Leave Request |
| 21 | Leave Management (Employee) | PATCH | `/api/v1/leave-requests/{leave_request_id}/cancel` | Bearer Access Token | Cancel My Leave Request |
| 22 | Leave Management (Employee) | POST | `/api/v1/leave-requests/{leave_request_id}/certificate` | Bearer Access Token | Upload Sick Leave Certificate |
| 23 | Leave Management (Employee) | GET | `/api/v1/leave-requests/{leave_request_id}/attachments/{attachment_id}` | Bearer Access Token | Download My Leave Attachment |
| 24 | Admin Dashboard | GET | `/api/v1/admin/dashboard` | Bearer Access Token | Get Admin Dashboard |
| 25 | Leave Calendar | GET | `/api/v1/admin/leave-calendar` | Bearer Access Token | Get Admin Leave Calendar |
| 26 | User Management | POST | `/api/v1/admin/users` | Bearer Access Token | Create User |
| 27 | User Management | GET | `/api/v1/admin/users` | Bearer Access Token | List Users |
| 28 | User Management | PATCH | `/api/v1/admin/users/{user_id}` | Bearer Access Token | Update User |
| 29 | Admin Attendance | GET | `/api/v1/admin/attendance` | Bearer Access Token | Get Admin Attendance |
| 30 | Admin Attendance | PATCH | `/api/v1/admin/attendance/{attendance_id}/clock-out` | Bearer Access Token | Admin Clock Out Attendance |
| 31 | Guest Management | GET | `/api/v1/admin/guests` | Bearer Access Token | List Admin Guests |
| 32 | Guest Management | PATCH | `/api/v1/admin/guests/{guest_id}` | Bearer Access Token | Update Guest |
| 33 | Guest Management | DELETE | `/api/v1/admin/guests/{guest_id}` | Bearer Access Token | Delete Guest |
| 34 | Leave Management (Admin) | GET | `/api/v1/admin/leave-requests` | Bearer Access Token | List Admin Leave Requests |
| 35 | Leave Management (Admin) | GET | `/api/v1/admin/leave-requests/{leave_request_id}` | Bearer Access Token | Get Admin Leave Request |
| 36 | Leave Management (Admin) | PATCH | `/api/v1/admin/leave-requests/{leave_request_id}/approve` | Bearer Access Token | Approve Leave Request |
| 37 | Leave Management (Admin) | PATCH | `/api/v1/admin/leave-requests/{leave_request_id}/reject` | Bearer Access Token | Reject Leave Request |
| 38 | Leave Management (Admin) | GET | `/api/v1/admin/leave-requests/{leave_request_id}/attachments/{attachment_id}` | Bearer Access Token | Download Leave Attachment (Admin) |
| 39 | Shift Management | POST | `/api/v1/admin/shifts` | Bearer Access Token | Create Shift |
| 40 | Shift Management | GET | `/api/v1/admin/shifts` | Bearer Access Token | List Shifts |
| 41 | Shift Management | GET | `/api/v1/admin/shifts/{shift_id}` | Bearer Access Token | Get Shift |
| 42 | Shift Management | PATCH | `/api/v1/admin/shifts/{shift_id}` | Bearer Access Token | Update Shift |
| 43 | Shift Management | DELETE | `/api/v1/admin/shifts/{shift_id}` | Bearer Access Token | Delete Shift |
| 44 | Shift Assignments | POST | `/api/v1/admin/shift-assignments` | Bearer Access Token | Create Shift Assignment |
| 45 | Shift Assignments | GET | `/api/v1/admin/shift-assignments` | Bearer Access Token | List Shift Assignments |
| 46 | Shift Assignments | GET | `/api/v1/admin/shift-assignments/{assignment_id}` | Bearer Access Token | Get Shift Assignment |
| 47 | Shift Assignments | PATCH | `/api/v1/admin/shift-assignments/{assignment_id}` | Bearer Access Token | Update Shift Assignment |
| 48 | Shift Assignments | DELETE | `/api/v1/admin/shift-assignments/{assignment_id}` | Bearer Access Token | Delete Shift Assignment |
| 49 | Shift Overrides | POST | `/api/v1/admin/shift-overrides` | Bearer Access Token | Create Shift Override |
| 50 | Shift Overrides | GET | `/api/v1/admin/shift-overrides` | Bearer Access Token | List Shift Overrides |
| 51 | Shift Overrides | GET | `/api/v1/admin/shift-overrides/{override_id}` | Bearer Access Token | Get Shift Override |
| 52 | Shift Overrides | PATCH | `/api/v1/admin/shift-overrides/{override_id}` | Bearer Access Token | Update Shift Override |
| 53 | Shift Overrides | DELETE | `/api/v1/admin/shift-overrides/{override_id}` | Bearer Access Token | Delete Shift Override |
| 54 | Weekly Shift Roster | GET | `/api/v1/admin/shift-roster` | Bearer Access Token | Get Weekly Shift Roster |
| 55 | Audit | GET | `/api/v1/admin/audit` | Bearer Access Token | List Audit Events |

## 3. Authentication

------------------------------------------------------------
### API: Login
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/auth/login`

**Production URL:**  
`https://register.ampecportal.com/api/v1/auth/login`

**Authentication:**  
None

**Allowed Roles:**  
Public

**Headers:**

```http
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| username | string | Yes | No | min length: `1`; max length: `100` | — |
| password | string | Yes | No | min length: `1`; max length: `256` | — |

Example request body:

```json
{
  "username": "j.smith",
  "password": "YOUR_PASSWORD"
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/auth/login`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| access_token | string | No | — |
| refresh_token | string | No | — |
| token_type | string | No | — |
| access_expires_in_seconds | integer | No | — |
| refresh_expires_in_seconds | integer | No | — |
| user | UserPublic | No | — |
| user.id | integer | No | — |
| user.employee_no | string | No | — |
| user.username | string | No | — |
| user.email | string \| null | Yes | — |
| user.full_name | string | No | — |
| user.department | string \| null | Yes | — |
| user.position | string \| null | Yes | — |
| user.access_page | string | No | — |
| user.role | string | No | — |
| user.is_active | boolean | No | — |
| user.last_login_at | date-time \| null | Yes | — |
| user.created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "access_token": "YOUR_ACCESS_TOKEN",
  "refresh_token": "YOUR_REFRESH_TOKEN",
  "token_type": "bearer",
  "access_expires_in_seconds": 900,
  "refresh_expires_in_seconds": 2592000,
  "user": {
    "id": 25,
    "employee_no": "EMP0025",
    "username": "j.smith",
    "email": "john.smith@example.com",
    "full_name": "John Smith",
    "department": "Operations",
    "position": "Technician",
    "access_page": "employee",
    "role": "employee",
    "is_active": true,
    "last_login_at": "2026-09-11T07:55:00Z",
    "created_at": "2026-07-01T00:00:00Z"
  }
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | invalid_credentials | Username/password incorrect or account inactive |
| 429 | rate_limit_exceeded | Too many login requests |
| 503 | rate_limiter_unavailable | Rate limiter unavailable when fail-open is disabled |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "invalid_credentials",
    "message": "Username/password incorrect or account inactive",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Rate limited by client IP: default 10 attempts per 60 seconds when rate limiting is enabled.
- Inactive account deliberately returns the same `invalid_credentials` response as an incorrect password.
- Successful login rotates into a new refresh-token family and updates `last_login_at`.

------------------------------------------------------------
### API: Refresh Tokens
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/auth/refresh`

**Production URL:**  
`https://register.ampecportal.com/api/v1/auth/refresh`

**Authentication:**  
Refresh token in JSON body

**Allowed Roles:**  
Public endpoint; valid refresh token required

**Headers:**

```http
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| refresh_token | string | Yes | No | min length: `20` | — |

Example request body:

```json
{
  "refresh_token": "YOUR_REFRESH_TOKEN"
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/auth/refresh`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| access_token | string | No | — |
| refresh_token | string | No | — |
| token_type | string | No | — |
| access_expires_in_seconds | integer | No | — |
| refresh_expires_in_seconds | integer | No | — |
| user | UserPublic | No | — |
| user.id | integer | No | — |
| user.employee_no | string | No | — |
| user.username | string | No | — |
| user.email | string \| null | Yes | — |
| user.full_name | string | No | — |
| user.department | string \| null | Yes | — |
| user.position | string \| null | Yes | — |
| user.access_page | string | No | — |
| user.role | string | No | — |
| user.is_active | boolean | No | — |
| user.last_login_at | date-time \| null | Yes | — |
| user.created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "access_token": "YOUR_ACCESS_TOKEN",
  "refresh_token": "YOUR_REFRESH_TOKEN",
  "token_type": "bearer",
  "access_expires_in_seconds": 900,
  "refresh_expires_in_seconds": 2592000,
  "user": {
    "id": 25,
    "employee_no": "EMP0025",
    "username": "j.smith",
    "email": "john.smith@example.com",
    "full_name": "John Smith",
    "department": "Operations",
    "position": "Technician",
    "access_page": "employee",
    "role": "employee",
    "is_active": true,
    "last_login_at": "2026-09-11T07:55:00Z",
    "created_at": "2026-07-01T00:00:00Z"
  }
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | token_expired | JWT expired before refresh-record checks |
| 401 | invalid_token | JWT invalid |
| 401 | invalid_token_type | Token is not a refresh token |
| 401 | invalid_token_subject | Refresh token subject invalid |
| 401 | invalid_refresh_token | Refresh token not recognized or hash/user mismatch |
| 401 | refresh_token_reused | Rotated/revoked refresh token reused; family revoked |
| 401 | refresh_token_expired | Persisted refresh token expired |
| 401 | inactive_user | User inactive |
| 401 | invalid_refresh_family | Refresh-token family mismatch |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "token_expired",
    "message": "JWT expired before refresh-record checks",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Refresh tokens are single-use: every successful refresh revokes the submitted token and returns a new refresh token in the same family.
- Reuse of a previously rotated token revokes the token family and returns `refresh_token_reused`.

------------------------------------------------------------
### API: Logout
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/auth/logout`

**Production URL:**  
`https://register.ampecportal.com/api/v1/auth/logout`

**Authentication:**  
Refresh token in JSON body

**Allowed Roles:**  
Public endpoint; valid refresh token required

**Headers:**

```http
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| refresh_token | string | Yes | No | min length: `20` | — |

Example request body:

```json
{
  "refresh_token": "YOUR_REFRESH_TOKEN"
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/auth/logout`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| success | boolean | No | — |
| message | string | No | — |

**Success Response Example:**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | token_expired | Refresh JWT expired |
| 401 | invalid_token | Refresh JWT invalid |
| 401 | invalid_token_type | Token is not a refresh token |
| 401 | invalid_token_subject | Refresh token subject invalid |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "token_expired",
    "message": "Refresh JWT expired",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- No Authorization header is required. The refresh token is supplied in the JSON body.
- If the refresh-token DB record exists and is not already revoked, it is revoked. Logout is otherwise tolerant of a missing/already-revoked DB record after JWT validation.

------------------------------------------------------------
### API: Get Current User
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/auth/me`

**Production URL:**  
`https://register.ampecportal.com/api/v1/auth/me`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/auth/me`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| employee_no | string | No | — |
| username | string | No | — |
| email | string \| null | Yes | — |
| full_name | string | No | — |
| department | string \| null | Yes | — |
| position | string \| null | Yes | — |
| access_page | string | No | — |
| role | string | No | — |
| is_active | boolean | No | — |
| last_login_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 25,
  "employee_no": "EMP0025",
  "username": "j.smith",
  "email": "john.smith@example.com",
  "full_name": "John Smith",
  "department": "Operations",
  "position": "Technician",
  "access_page": "employee",
  "role": "employee",
  "is_active": true,
  "last_login_at": "2026-09-11T07:55:00Z",
  "created_at": "2026-07-01T00:00:00Z"
}
```

**Errors:**

No endpoint-specific business error is raised by current service code beyond framework/server failures.

## 4. User Management

------------------------------------------------------------
### API: Create User
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/admin/users`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/users`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Pagination:** Opaque Base64 URL-safe ID cursor (`id:<last_id>`), descending ID. `limit` defaults 50 and is capped at 200. Response `next_cursor`.

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| employee_no | string | Yes | No | min length: `1`; max length: `50` | — |
| username | string | Yes | No | min length: `3`; max length: `100`; pattern: `^[A-Za-z0-9._-]+$` | — |
| email | email \| null | No | Yes | — | — |
| full_name | string | Yes | No | min length: `2`; max length: `200` | — |
| department | string \| null | No | Yes | min length: `1`; max length: `100` | — |
| position | string \| null | No | Yes | min length: `1`; max length: `150` | — |
| access_page | string | No | No | pattern: `^(admin\|employee)$` | — |
| password | string | Yes | No | min length: `12`; max length: `256` | — |
| role | string | No | No | pattern: `^(admin\|operator\|employee)$` | — |

Example request body:

```json
{
  "employee_no": "EMP0025",
  "username": "j.smith",
  "email": "john.smith@example.com",
  "full_name": "John Smith",
  "department": "Operations",
  "position": "Technician",
  "access_page": "employee",
  "password": "YOUR_PASSWORD",
  "role": "employee"
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/admin/users`

**Success Status:**

`201 Created`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| employee_no | string | No | — |
| username | string | No | — |
| email | string \| null | Yes | — |
| full_name | string | No | — |
| department | string \| null | Yes | — |
| position | string \| null | Yes | — |
| access_page | string | No | — |
| role | string | No | — |
| is_active | boolean | No | — |
| last_login_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 25,
  "employee_no": "EMP0025",
  "username": "j.smith",
  "email": "john.smith@example.com",
  "full_name": "John Smith",
  "department": "Operations",
  "position": "Technician",
  "access_page": "employee",
  "role": "employee",
  "is_active": true,
  "last_login_at": "2026-09-11T07:55:00Z",
  "created_at": "2026-07-01T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 409 | user_conflict | Username, employee number, or email already exists |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Backend authorization comes from `role`. `access_page` is a frontend/page-experience value and is not used by `require_roles`.
- New users are always created with `is_active=true`; the create body does not accept `is_active`.

------------------------------------------------------------
### API: List Users
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/users`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/users`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor` | string \| null | No | — | null/none | `aWQ6NTA` | Filter/pagination parameter. |
| `active` | boolean \| null | No | — | null/none | `true` | Filter/pagination parameter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

**Pagination:** Opaque Base64 URL-safe ID cursor (`id:<last_id>`), descending ID. `limit` defaults 50 and is capped at 200. Response `next_cursor`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/users?cursor=example`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<UserPublic> | No | — |
| items[].id | integer | No | — |
| items[].employee_no | string | No | — |
| items[].username | string | No | — |
| items[].email | string \| null | Yes | — |
| items[].full_name | string | No | — |
| items[].department | string \| null | Yes | — |
| items[].position | string \| null | Yes | — |
| items[].access_page | string | No | — |
| items[].role | string | No | — |
| items[].is_active | boolean | No | — |
| items[].last_login_at | date-time \| null | Yes | — |
| items[].created_at | date-time | No | — |
| next_cursor | string \| null | Yes | — |
| has_more | boolean | No | — |
| limit | integer | No | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "id": 25,
      "employee_no": "EMP0025",
      "username": "j.smith",
      "email": "john.smith@example.com",
      "full_name": "John Smith",
      "department": "Operations",
      "position": "Technician",
      "access_page": "employee",
      "role": "employee",
      "is_active": true,
      "last_login_at": "2026-09-11T07:55:00Z",
      "created_at": "2026-07-01T00:00:00Z"
    }
  ],
  "next_cursor": null,
  "has_more": false,
  "limit": 50
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 400 | invalid_cursor | Opaque pagination cursor is invalid |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Opaque cursor decodes to the last numeric user ID and fetches `id < cursor`, ordered newest ID first.
- `active=true` lists active users; `active=false` lists inactive users; omit for both.

------------------------------------------------------------
### API: Update User
------------------------------------------------------------

**Method:**  
`PATCH`

**Endpoint:**  
`/api/v1/admin/users/{user_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/users/{user_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `user_id` | integer | Yes | `25` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| email | email \| null | No | Yes | — | — |
| full_name | string \| null | No | Yes | min length: `2`; max length: `200` | — |
| department | string \| null | No | Yes | min length: `1`; max length: `100` | — |
| position | string \| null | No | Yes | min length: `1`; max length: `150` | — |
| access_page | string \| null | No | Yes | pattern: `^(admin\|employee)$` | — |
| role | string \| null | No | Yes | pattern: `^(admin\|operator\|employee)$` | — |
| is_active | boolean \| null | No | Yes | — | — |
| password | string \| null | No | Yes | min length: `12`; max length: `256` | — |

Example request body:

```json
{
  "email": "john.smith@example.com",
  "full_name": "John Smith",
  "department": "Operations",
  "position": "Technician",
  "access_page": "employee",
  "role": "employee",
  "is_active": false,
  "password": "YOUR_PASSWORD"
}
```

**Example Request:**

`PATCH https://register.ampecportal.com/api/v1/admin/users/25`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| employee_no | string | No | — |
| username | string | No | — |
| email | string \| null | Yes | — |
| full_name | string | No | — |
| department | string \| null | Yes | — |
| position | string \| null | Yes | — |
| access_page | string | No | — |
| role | string | No | — |
| is_active | boolean | No | — |
| last_login_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 25,
  "employee_no": "EMP0025",
  "username": "j.smith",
  "email": "john.smith@example.com",
  "full_name": "John Smith",
  "department": "Operations",
  "position": "Technician",
  "access_page": "employee",
  "role": "employee",
  "is_active": true,
  "last_login_at": "2026-09-11T07:55:00Z",
  "created_at": "2026-07-01T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | user_not_found | User not found |
| 409 | user_conflict | Updated user conflicts with another account |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- There is no separate activate/deactivate or password endpoint: `is_active` and `password` are updated here.
- Because the service applies nullable text fields only when their value is non-null, `email`, `department`, and `position` cannot currently be cleared by sending JSON `null`; null behaves like omitted for those fields.
- `role` controls backend authorization. `access_page` does not.

## 5. Attendance

------------------------------------------------------------
### API: Get Current Attendance Status
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/attendance/status`

**Production URL:**  
`https://register.ampecportal.com/api/v1/attendance/status`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/attendance/status`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| checked_in | boolean | No | — |
| active_attendance | AttendancePublic \| null | Yes | — |
| active_attendance.id | integer | No | — |
| active_attendance.user_id | integer | No | — |
| active_attendance.status | string | No | — |
| active_attendance.check_in_at | date-time | No | — |
| active_attendance.check_out_at | date-time \| null | Yes | — |
| active_attendance.check_in_latitude | string | No | — |
| active_attendance.check_in_longitude | string | No | — |
| active_attendance.check_in_accuracy | string \| null | Yes | — |
| active_attendance.check_in_distance | string | No | — |
| active_attendance.check_out_latitude | string \| null | Yes | — |
| active_attendance.check_out_longitude | string \| null | Yes | — |
| active_attendance.check_out_accuracy | string \| null | Yes | — |
| active_attendance.check_out_distance | string \| null | Yes | — |

**Success Response Example:**

```json
{
  "checked_in": false,
  "active_attendance": null
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- If the stored active attendance belongs to an older Australia/Sydney business day, this endpoint returns `checked_in=false` and `active_attendance=null` without changing the DB. The stale session is converted to `missing_clock_out` atomically when the next Check In occurs.

------------------------------------------------------------
### API: Attendance Check In
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/attendance/check-in`

**Production URL:**  
`https://register.ampecportal.com/api/v1/attendance/check-in`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| latitude | number | Yes | No | min: `-90.0`; max: `90.0` | — |
| longitude | number | Yes | No | min: `-180.0`; max: `180.0` | — |
| accuracy | number \| null | No | Yes | min: `0.0`; max: `10000.0` | — |

Example request body:

```json
{
  "latitude": -33.865143,
  "longitude": 151.2099,
  "accuracy": 12.5
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/attendance/check-in`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| success | boolean | No | — |
| message | string | No | — |
| distance_from_site_meters | number | No | — |
| attendance | AttendancePublic | No | — |
| attendance.id | integer | No | — |
| attendance.user_id | integer | No | — |
| attendance.status | string | No | — |
| attendance.check_in_at | date-time | No | — |
| attendance.check_out_at | date-time \| null | Yes | — |
| attendance.check_in_latitude | string | No | — |
| attendance.check_in_longitude | string | No | — |
| attendance.check_in_accuracy | string \| null | Yes | — |
| attendance.check_in_distance | string | No | — |
| attendance.check_out_latitude | string \| null | Yes | — |
| attendance.check_out_longitude | string \| null | Yes | — |
| attendance.check_out_accuracy | string \| null | Yes | — |
| attendance.check_out_distance | string \| null | Yes | — |

**Success Response Example:**

```json
{
  "success": true,
  "message": "Good morning John Smith, please have a good day!",
  "distance_from_site_meters": 18.42,
  "attendance": {
    "id": 1,
    "user_id": 25,
    "status": "checked_in",
    "check_in_at": "2026-09-11T08:00:00Z",
    "check_out_at": null,
    "check_in_latitude": "-33.865143",
    "check_in_longitude": "151.2099",
    "check_in_accuracy": "12.5",
    "check_in_distance": "18.42",
    "check_out_latitude": "-33.865143",
    "check_out_longitude": "151.2099",
    "check_out_accuracy": "10.5",
    "check_out_distance": "17.7"
  }
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 503 | geofence_not_configured | Site coordinates are not configured |
| 422 | gps_accuracy_too_low | Reported GPS accuracy exceeds configured maximum |
| 403 | outside_geofence | Location is outside configured site radius |
| 409 | already_checked_in | A valid current-day active session already exists |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Default geofence radius is 200 m and default maximum accepted GPS accuracy is 100 m; deployment configuration can override these values.
- When geofencing is disabled, the request is allowed and returned distance is `0.0`.
- A stale previous-business-day active session is marked `missing_clock_out` with `check_out_at=null`, its active link is removed, then a new session is created.
- Multiple completed attendance sessions per business day are supported.

------------------------------------------------------------
### API: Attendance Check Out
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/attendance/check-out`

**Production URL:**  
`https://register.ampecportal.com/api/v1/attendance/check-out`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| latitude | number | Yes | No | min: `-90.0`; max: `90.0` | — |
| longitude | number | Yes | No | min: `-180.0`; max: `180.0` | — |
| accuracy | number \| null | No | Yes | min: `0.0`; max: `10000.0` | — |

Example request body:

```json
{
  "latitude": -33.865143,
  "longitude": 151.2099,
  "accuracy": 12.5
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/attendance/check-out`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| success | boolean | No | — |
| message | string | No | — |
| distance_from_site_meters | number | No | — |
| attendance | AttendancePublic | No | — |
| attendance.id | integer | No | — |
| attendance.user_id | integer | No | — |
| attendance.status | string | No | — |
| attendance.check_in_at | date-time | No | — |
| attendance.check_out_at | date-time \| null | Yes | — |
| attendance.check_in_latitude | string | No | — |
| attendance.check_in_longitude | string | No | — |
| attendance.check_in_accuracy | string \| null | Yes | — |
| attendance.check_in_distance | string | No | — |
| attendance.check_out_latitude | string \| null | Yes | — |
| attendance.check_out_longitude | string \| null | Yes | — |
| attendance.check_out_accuracy | string \| null | Yes | — |
| attendance.check_out_distance | string \| null | Yes | — |

**Success Response Example:**

```json
{
  "success": true,
  "message": "Thank you John Smith, see you tomorrow!",
  "distance_from_site_meters": 18.42,
  "attendance": {
    "id": 1,
    "user_id": 25,
    "status": "checked_out",
    "check_in_at": "2026-09-11T08:00:00Z",
    "check_out_at": "2026-09-11T17:00:00Z",
    "check_in_latitude": "-33.865143",
    "check_in_longitude": "151.2099",
    "check_in_accuracy": "12.5",
    "check_in_distance": "18.42",
    "check_out_latitude": "-33.865143",
    "check_out_longitude": "151.2099",
    "check_out_accuracy": "10.5",
    "check_out_distance": "17.7"
  }
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 503 | geofence_not_configured | Site coordinates are not configured |
| 422 | gps_accuracy_too_low | Reported GPS accuracy exceeds configured maximum |
| 403 | outside_geofence | Location is outside configured site radius |
| 409 | not_checked_in | No active attendance exists |
| 409 | attendance_state_invalid | Active attendance link/record is inconsistent |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Clock Out uses current server UTC time. After completion, another Check In can immediately create a new session.
- Default geofence rules are the same as Check In.

------------------------------------------------------------
### API: Attendance History
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/attendance/history`

**Production URL:**  
`https://register.ampecportal.com/api/v1/attendance/history`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `limit` | integer | No | min: `1`; max: `100` | 10 | `50` | Maximum number of attendance DAYS to return. This is not the number of individual sessions. |
| `before_date` | date \| null | No | — | null/none | `2026-09-01` | Date cursor for older attendance history. Returns attendance days before this date. Format: YYYY-MM-DD. |

**Pagination:** Date cursor. `limit` 1..100, default 10 **business days**. Response `next_before_date`; next request sends `before_date=<next_before_date>`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/attendance/history?limit=50`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<AttendanceDaySummary> | No | — |
| items[].date | date | No | — |
| items[].session_count | integer | No | — |
| items[].completed_session_count | integer | No | — |
| items[].open_session_count | integer | No | — |
| items[].missing_clock_out_count | integer | No | — |
| items[].has_missing_clock_out | boolean | No | — |
| items[].currently_checked_in | boolean | No | — |
| items[].total_worked_seconds | integer | No | — |
| items[].total_worked_minutes | integer | No | — |
| items[].total_worked_display | string | No | — |
| items[].first_check_in | date-time \| null | Yes | — |
| items[].last_check_out | date-time \| null | Yes | — |
| limit | integer | No | — |
| has_more | boolean | No | — |
| next_before_date | date \| null | Yes | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "date": "2026-09-11",
      "session_count": 1,
      "completed_session_count": 1,
      "open_session_count": 0,
      "missing_clock_out_count": 0,
      "has_missing_clock_out": false,
      "currently_checked_in": false,
      "total_worked_seconds": 32400,
      "total_worked_minutes": 540,
      "total_worked_display": "9h",
      "first_check_in": "2026-09-11T08:00:00Z",
      "last_check_out": "2026-09-11T17:00:00Z"
    }
  ],
  "limit": 50,
  "has_more": false,
  "next_before_date": null
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- `limit` counts business **days**, not attendance session rows.
- Days are grouped using `BUSINESS_TIMEZONE` (`Australia/Sydney` by default).
- `before_date` is an exclusive older-than date cursor. Use the returned `next_before_date` unchanged for the next request.
- Unresolved `missing_clock_out` sessions contribute zero duration until Admin correction.

------------------------------------------------------------
### API: Attendance Day Detail
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/attendance/history/{attendance_date}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/attendance/history/{attendance_date}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `attendance_date` | date | Yes | `2026-09-11` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/attendance/history/2026-09-11`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| date | date | No | — |
| session_count | integer | No | — |
| completed_session_count | integer | No | — |
| open_session_count | integer | No | — |
| missing_clock_out_count | integer | No | — |
| has_missing_clock_out | boolean | No | — |
| currently_checked_in | boolean | No | — |
| total_worked_seconds | integer | No | — |
| total_worked_minutes | integer | No | — |
| total_worked_display | string | No | — |
| first_check_in | date-time \| null | Yes | — |
| last_check_out | date-time \| null | Yes | — |
| sessions | array<AttendanceHistorySession> | No | — |
| sessions[].id | integer | No | — |
| sessions[].status | string | No | — |
| sessions[].check_in_at | date-time \| null | Yes | — |
| sessions[].check_out_at | date-time \| null | Yes | — |
| sessions[].duration_seconds | integer | No | — |
| sessions[].duration_minutes | integer | No | — |
| sessions[].duration_display | string | No | — |
| sessions[].is_active | boolean | No | — |
| sessions[].is_missing_clock_out | boolean | No | — |
| sessions[].check_in_latitude | number \| null | Yes | — |
| sessions[].check_in_longitude | number \| null | Yes | — |
| sessions[].check_in_accuracy | number \| null | Yes | — |
| sessions[].check_in_distance | number \| null | Yes | — |
| sessions[].check_out_latitude | number \| null | Yes | — |
| sessions[].check_out_longitude | number \| null | Yes | — |
| sessions[].check_out_accuracy | number \| null | Yes | — |
| sessions[].check_out_distance | number \| null | Yes | — |

**Success Response Example:**

```json
{
  "date": "2026-09-11",
  "session_count": 1,
  "completed_session_count": 1,
  "open_session_count": 0,
  "missing_clock_out_count": 0,
  "has_missing_clock_out": false,
  "currently_checked_in": false,
  "total_worked_seconds": 32400,
  "total_worked_minutes": 540,
  "total_worked_display": "9h",
  "first_check_in": "2026-09-11T08:00:00Z",
  "last_check_out": "2026-09-11T17:00:00Z",
  "sessions": [
    {
      "id": 1,
      "status": "checked_out",
      "check_in_at": "2026-09-11T08:00:00Z",
      "check_out_at": "2026-09-11T17:00:00Z",
      "duration_seconds": 32400,
      "duration_minutes": 540,
      "duration_display": "9h",
      "is_active": false,
      "is_missing_clock_out": false,
      "check_in_latitude": -33.865143,
      "check_in_longitude": 151.2099,
      "check_in_accuracy": 12.5,
      "check_in_distance": 18.42,
      "check_out_latitude": -33.865143,
      "check_out_longitude": 151.2099,
      "check_out_accuracy": 10.5,
      "check_out_distance": 17.7
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Returns all sessions whose Clock In belongs to the requested Australia/Sydney business date. Missing Clock Out sessions show zero duration and `is_missing_clock_out=true`.

## 6. Admin Attendance

------------------------------------------------------------
### API: Get Admin Attendance
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/attendance`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/attendance`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor` | string \| null | No | — | null/none | `aWQ6NTA` | Filter/pagination parameter. |
| `status` | AttendanceStatus \| null | No | checked_in, checked_out, missing_clock_out | null/none | `checked_out` | Optional attendance status filter. Supported values: checked_in, checked_out, missing_clock_out. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

**Pagination:** Opaque Base64 URL-safe ID cursor, descending ID. `limit` defaults 50, capped at 200. Response `next_cursor`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/attendance?cursor=example`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<AttendancePublic> | No | — |
| items[].id | integer | No | — |
| items[].user_id | integer | No | — |
| items[].status | string | No | — |
| items[].check_in_at | date-time | No | — |
| items[].check_out_at | date-time \| null | Yes | — |
| items[].check_in_latitude | string | No | — |
| items[].check_in_longitude | string | No | — |
| items[].check_in_accuracy | string \| null | Yes | — |
| items[].check_in_distance | string | No | — |
| items[].check_out_latitude | string \| null | Yes | — |
| items[].check_out_longitude | string \| null | Yes | — |
| items[].check_out_accuracy | string \| null | Yes | — |
| items[].check_out_distance | string \| null | Yes | — |
| next_cursor | string \| null | Yes | — |
| has_more | boolean | No | — |
| limit | integer | No | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "id": 1,
      "user_id": 25,
      "status": "checked_out",
      "check_in_at": "2026-09-11T08:00:00Z",
      "check_out_at": "2026-09-11T17:00:00Z",
      "check_in_latitude": "-33.865143",
      "check_in_longitude": "151.2099",
      "check_in_accuracy": "12.5",
      "check_in_distance": "18.42",
      "check_out_latitude": "-33.865143",
      "check_out_longitude": "151.2099",
      "check_out_accuracy": "10.5",
      "check_out_distance": "17.7"
    }
  ],
  "next_cursor": null,
  "has_more": false,
  "limit": 50
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 400 | invalid_cursor | Opaque pagination cursor is invalid |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Actual supported filters are only `limit`, `cursor`, and `status`. There is no `user_id`, employee-name, start-date, or end-date filter in the current endpoint.
- Opaque cursor pagination is descending by attendance ID.

------------------------------------------------------------
### API: Admin Clock Out Attendance
------------------------------------------------------------

**Method:**  
`PATCH`

**Endpoint:**  
`/api/v1/admin/attendance/{attendance_id}/clock-out`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/attendance/{attendance_id}/clock-out`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `attendance_id` | integer | Yes | `43` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| clock_out_at | date-time \| null | No | Yes | — | Manual Clock Out datetime including timezone. May be omitted when an administrator is Clocking Out a currently active employee, in which case the backend uses the current server time. |
| reason | string | Yes | No | min length: `3`; max length: `500` | Required administrator reason for the attendance Clock Out or correction. This reason is stored in the audit log. |

Example request body:

```json
{
  "clock_out_at": "2026-09-10T17:00:00+10:00",
  "reason": "Employee forgot to clock out"
}
```

**Example Request:**

`PATCH https://register.ampecportal.com/api/v1/admin/attendance/43/clock-out`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| status | string | No | — |
| check_in_at | date-time | No | — |
| check_out_at | date-time \| null | Yes | — |
| check_in_latitude | string | No | — |
| check_in_longitude | string | No | — |
| check_in_accuracy | string \| null | Yes | — |
| check_in_distance | string | No | — |
| check_out_latitude | string \| null | Yes | — |
| check_out_longitude | string \| null | Yes | — |
| check_out_accuracy | string \| null | Yes | — |
| check_out_distance | string \| null | Yes | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "status": "checked_out",
  "check_in_at": "2026-09-11T08:00:00Z",
  "check_out_at": "2026-09-11T17:00:00Z",
  "check_in_latitude": "-33.865143",
  "check_in_longitude": "151.2099",
  "check_in_accuracy": "12.5",
  "check_in_distance": "18.42",
  "check_out_latitude": "-33.865143",
  "check_out_longitude": "151.2099",
  "check_out_accuracy": "10.5",
  "check_out_distance": "17.7"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | attendance_not_found | Attendance record not found |
| 404 | attendance_user_not_found | Associated user not found |
| 409 | attendance_state_invalid | Attendance lacks a valid Clock In |
| 422 | clock_out_time_required | Historical missing session requires explicit clock_out_at |
| 422 | clock_out_timezone_required | Defensive service validation: Clock Out must include timezone |
| 422 | invalid_clock_out_time | Clock Out must be after Clock In |
| 422 | future_clock_out_not_allowed | Clock Out cannot be in the future |
| 409 | attendance_overlap | Clock Out overlaps another/next session |
| 409 | attendance_update_conflict | Database update conflict |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- **Idempotent current behavior:** if the attendance is already `checked_out` with a stored Clock Out time, the endpoint returns HTTP 200 with that existing attendance. It does not overwrite the original Clock Out time.
- `reason` is always required, even on a repeated/idempotent request, because request-body validation occurs before service logic.
- For a currently active session `clock_out_at` may be omitted and current server time is used. For a historical `missing_clock_out`, `clock_out_at` is required.
- Clock Out must be after Clock In, not in the future, and must not overlap another attendance period/next session. Supplied datetimes are timezone-aware and converted to UTC for storage.
- On a real correction/Clock Out, the active-attendance link is removed and an audit event is written.

## 7. Admin Dashboard

------------------------------------------------------------
### API: Get Admin Dashboard
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/dashboard`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/dashboard`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/dashboard`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| business_date | date | No | — |
| server_now | date-time | No | — |
| total_clock_in_today | integer | No | — |
| total_clock_out_today | integer | No | — |
| guests_today | integer | No | — |
| leave_today | integer | No | — |
| pending_leave_requests | integer | No | Exact number of pending Leave Requests. Android should hide the bell badge when this value is 0. |
| today_attendance | array<AdminDashboardAttendanceSession> | No | — |
| today_attendance[].attendance_id | integer | No | — |
| today_attendance[].user_id | integer | No | — |
| today_attendance[].employee_no | string | No | — |
| today_attendance[].username | string | No | — |
| today_attendance[].full_name | string | No | — |
| today_attendance[].department | string \| null | Yes | — |
| today_attendance[].position | string \| null | Yes | — |
| today_attendance[].check_in_at | date-time | No | — |
| today_attendance[].check_out_at | date-time \| null | Yes | — |
| today_attendance[].status | string | No | — |
| today_attendance[].duration_seconds | integer | No | Completed sessions return their final duration. Currently active sessions return elapsed duration calculated against AdminDashboardResponse.server_now. |
| leave_today_users | array<AdminDashboardLeaveToday> | No | — |
| leave_today_users[].leave_request_id | integer | No | — |
| leave_today_users[].user_id | integer | No | — |
| leave_today_users[].employee_no | string | No | — |
| leave_today_users[].username | string | No | — |
| leave_today_users[].full_name | string | No | — |
| leave_today_users[].department | string \| null | Yes | — |
| leave_today_users[].position | string \| null | Yes | — |
| leave_today_users[].leave_type | LeaveType | No | — |
| leave_today_users[].leave_type | LeaveType | No | — |
| leave_today_users[].other_leave_type | string \| null | Yes | — |
| leave_today_users[].start_date | date | No | — |
| leave_today_users[].end_date | date | No | — |
| leave_today_users[].total_days | integer | No | — |

**Success Response Example:**

```json
{
  "business_date": "2026-09-11",
  "server_now": "2026-09-11T03:30:00Z",
  "total_clock_in_today": 18,
  "total_clock_out_today": 14,
  "guests_today": 3,
  "leave_today": 2,
  "pending_leave_requests": 2,
  "today_attendance": [
    {
      "attendance_id": 43,
      "user_id": 25,
      "employee_no": "EMP0025",
      "username": "j.smith",
      "full_name": "John Smith",
      "department": "Operations",
      "position": "Technician",
      "check_in_at": "2026-09-11T08:00:00Z",
      "check_out_at": "2026-09-11T17:00:00Z",
      "status": "checked_out",
      "duration_seconds": 32400
    }
  ],
  "leave_today_users": [
    {
      "leave_request_id": 21,
      "user_id": 25,
      "employee_no": "EMP0025",
      "username": "j.smith",
      "full_name": "John Smith",
      "department": "Operations",
      "position": "Technician",
      "leave_type": "annual_leave",
      "other_leave_type": null,
      "start_date": "2026-09-01",
      "end_date": "2026-09-30",
      "total_days": 1
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- All KPI calculations use the configured business timezone (`Australia/Sydney` by default), not device timezone.
- `total_clock_in_today` and `total_clock_out_today` count attendance **sessions**, not unique employees.
- `guests_today` counts actual guest Check Ins, not merely registered guests.
- `leave_today` counts distinct users with approved `leave_request_dates` on the business date.
- `today_attendance` is ordered oldest Clock In first and can include historical attendance of users who later became inactive.
- `server_now` is a timezone-aware UTC snapshot; active durations use this exact snapshot.

## 8. Guest Management

------------------------------------------------------------
### API: Register Guest
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/guests/register`

**Production URL:**  
`https://register.ampecportal.com/api/v1/guests/register`

**Authentication:**  
None

**Allowed Roles:**  
Public

**Headers:**

```http
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| full_name | string | Yes | No | min length: `2`; max length: `200` | — |
| company_name | string | Yes | No | min length: `2`; max length: `200` | — |
| reason | string | Yes | No | min length: `2`; max length: `500` | — |
| host_name | string \| null | No | Yes | max length: `200` | — |

Example request body:

```json
{
  "full_name": "Jane Visitor",
  "company_name": "Example Company",
  "reason": "Business meeting",
  "host_name": "Fayezur Rahman"
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/guests/register`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| success | boolean | No | — |
| message | string | No | — |
| guest_token | string | No | — |
| token_type | string | No | — |
| expires_in_seconds | integer | No | — |
| guest | GuestPublic | No | — |
| guest.id | integer | No | — |
| guest.full_name | string | No | — |
| guest.company_name | string | No | — |
| guest.reason | string | No | — |
| guest.host_name | string \| null | Yes | — |
| guest.status | string | No | — |
| guest.check_in_at | date-time \| null | Yes | — |
| guest.check_out_at | date-time \| null | Yes | — |
| guest.check_in_latitude | string \| null | Yes | — |
| guest.check_in_longitude | string \| null | Yes | — |
| guest.check_in_accuracy | string \| null | Yes | — |
| guest.check_in_distance | string \| null | Yes | — |
| guest.check_out_latitude | string \| null | Yes | — |
| guest.check_out_longitude | string \| null | Yes | — |
| guest.check_out_accuracy | string \| null | Yes | — |
| guest.check_out_distance | string \| null | Yes | — |
| guest.created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "success": true,
  "message": "Guest registration created successfully",
  "guest_token": "YOUR_GUEST_TOKEN",
  "token_type": "bearer",
  "expires_in_seconds": 43200,
  "guest": {
    "id": 1,
    "full_name": "John Smith",
    "company_name": "Example Company",
    "reason": "Annual leave",
    "host_name": "Fayezur Rahman",
    "status": "registered",
    "check_in_at": "2026-09-11T08:00:00Z",
    "check_out_at": "2026-09-11T17:00:00Z",
    "check_in_latitude": "-33.865143",
    "check_in_longitude": "151.2099",
    "check_in_accuracy": "12.5",
    "check_in_distance": "18.42",
    "check_out_latitude": "-33.865143",
    "check_out_longitude": "151.2099",
    "check_out_accuracy": "10.5",
    "check_out_distance": "17.7",
    "created_at": "2026-09-01T00:00:00Z"
  }
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 429 | rate_limit_exceeded | Too many guest registrations |
| 503 | rate_limiter_unavailable | Rate limiter unavailable when fail-open is disabled |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "rate_limit_exceeded",
    "message": "Too many guest registrations",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Rate limited by client IP: default 20 registrations per 60 seconds when enabled.
- Creates status `registered` and returns a guest Bearer JWT. Default guest-token lifetime is 12 hours (43,200 seconds).

------------------------------------------------------------
### API: Get Current Guest
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/guests/me`

**Production URL:**  
`https://register.ampecportal.com/api/v1/guests/me`

**Authentication:**  
Bearer Guest Token

**Allowed Roles:**  
Authenticated guest visit

**Headers:**

```http
Authorization: Bearer YOUR_GUEST_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/guests/me`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| full_name | string | No | — |
| company_name | string | No | — |
| reason | string | No | — |
| host_name | string \| null | Yes | — |
| status | string | No | — |
| check_in_at | date-time \| null | Yes | — |
| check_out_at | date-time \| null | Yes | — |
| check_in_latitude | string \| null | Yes | — |
| check_in_longitude | string \| null | Yes | — |
| check_in_accuracy | string \| null | Yes | — |
| check_in_distance | string \| null | Yes | — |
| check_out_latitude | string \| null | Yes | — |
| check_out_longitude | string \| null | Yes | — |
| check_out_accuracy | string \| null | Yes | — |
| check_out_distance | string \| null | Yes | — |
| created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "full_name": "John Smith",
  "company_name": "Example Company",
  "reason": "Annual leave",
  "host_name": "Fayezur Rahman",
  "status": "checked_out",
  "check_in_at": "2026-09-11T08:00:00Z",
  "check_out_at": "2026-09-11T17:00:00Z",
  "check_in_latitude": "-33.865143",
  "check_in_longitude": "151.2099",
  "check_in_accuracy": "12.5",
  "check_in_distance": "18.42",
  "check_out_latitude": "-33.865143",
  "check_out_longitude": "151.2099",
  "check_out_accuracy": "10.5",
  "check_out_distance": "17.7",
  "created_at": "2026-09-01T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | guest_authentication_required | Guest bearer token is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_guest_token | Guest token is invalid or subject/JTI is invalid |

Error response envelope example:

```json
{
  "error": {
    "code": "guest_authentication_required",
    "message": "Guest bearer token is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Guest Check In
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/guests/check-in`

**Production URL:**  
`https://register.ampecportal.com/api/v1/guests/check-in`

**Authentication:**  
Bearer Guest Token

**Allowed Roles:**  
Authenticated guest visit

**Headers:**

```http
Authorization: Bearer YOUR_GUEST_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| latitude | number | Yes | No | min: `-90.0`; max: `90.0` | — |
| longitude | number | Yes | No | min: `-180.0`; max: `180.0` | — |
| accuracy | number \| null | No | Yes | min: `0.0`; max: `10000.0` | — |

Example request body:

```json
{
  "latitude": -33.865143,
  "longitude": 151.2099,
  "accuracy": 12.5
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/guests/check-in`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| success | boolean | No | — |
| message | string | No | — |
| distance_from_site_meters | number | No | — |
| guest | GuestPublic | No | — |
| guest.id | integer | No | — |
| guest.full_name | string | No | — |
| guest.company_name | string | No | — |
| guest.reason | string | No | — |
| guest.host_name | string \| null | Yes | — |
| guest.status | string | No | — |
| guest.check_in_at | date-time \| null | Yes | — |
| guest.check_out_at | date-time \| null | Yes | — |
| guest.check_in_latitude | string \| null | Yes | — |
| guest.check_in_longitude | string \| null | Yes | — |
| guest.check_in_accuracy | string \| null | Yes | — |
| guest.check_in_distance | string \| null | Yes | — |
| guest.check_out_latitude | string \| null | Yes | — |
| guest.check_out_longitude | string \| null | Yes | — |
| guest.check_out_accuracy | string \| null | Yes | — |
| guest.check_out_distance | string \| null | Yes | — |
| guest.created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "distance_from_site_meters": 18.42,
  "guest": {
    "id": 1,
    "full_name": "John Smith",
    "company_name": "Example Company",
    "reason": "Annual leave",
    "host_name": "Fayezur Rahman",
    "status": "checked_in",
    "check_in_at": "2026-09-11T08:00:00Z",
    "check_out_at": null,
    "check_in_latitude": "-33.865143",
    "check_in_longitude": "151.2099",
    "check_in_accuracy": "12.5",
    "check_in_distance": "18.42",
    "check_out_latitude": "-33.865143",
    "check_out_longitude": "151.2099",
    "check_out_accuracy": "10.5",
    "check_out_distance": "17.7",
    "created_at": "2026-09-01T00:00:00Z"
  }
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | guest_authentication_required | Guest bearer token is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_guest_token | Guest token is invalid or subject/JTI is invalid |
| 503 | geofence_not_configured | Site coordinates are not configured |
| 422 | gps_accuracy_too_low | Reported GPS accuracy exceeds configured maximum |
| 403 | outside_geofence | Location outside configured site radius |
| 409 | guest_state_invalid | Guest is not in registered state |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "guest_authentication_required",
    "message": "Guest bearer token is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Only a guest currently in `registered` state may Check In. On success status becomes `checked_in` and Check In GPS/geofence data is persisted.

------------------------------------------------------------
### API: Guest Check Out
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/guests/check-out`

**Production URL:**  
`https://register.ampecportal.com/api/v1/guests/check-out`

**Authentication:**  
Bearer Guest Token

**Allowed Roles:**  
Authenticated guest visit

**Headers:**

```http
Authorization: Bearer YOUR_GUEST_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| latitude | number | Yes | No | min: `-90.0`; max: `90.0` | — |
| longitude | number | Yes | No | min: `-180.0`; max: `180.0` | — |
| accuracy | number \| null | No | Yes | min: `0.0`; max: `10000.0` | — |

Example request body:

```json
{
  "latitude": -33.865143,
  "longitude": 151.2099,
  "accuracy": 12.5
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/guests/check-out`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| success | boolean | No | — |
| message | string | No | — |
| distance_from_site_meters | number | No | — |
| guest | GuestPublic | No | — |
| guest.id | integer | No | — |
| guest.full_name | string | No | — |
| guest.company_name | string | No | — |
| guest.reason | string | No | — |
| guest.host_name | string \| null | Yes | — |
| guest.status | string | No | — |
| guest.check_in_at | date-time \| null | Yes | — |
| guest.check_out_at | date-time \| null | Yes | — |
| guest.check_in_latitude | string \| null | Yes | — |
| guest.check_in_longitude | string \| null | Yes | — |
| guest.check_in_accuracy | string \| null | Yes | — |
| guest.check_in_distance | string \| null | Yes | — |
| guest.check_out_latitude | string \| null | Yes | — |
| guest.check_out_longitude | string \| null | Yes | — |
| guest.check_out_accuracy | string \| null | Yes | — |
| guest.check_out_distance | string \| null | Yes | — |
| guest.created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "distance_from_site_meters": 18.42,
  "guest": {
    "id": 1,
    "full_name": "John Smith",
    "company_name": "Example Company",
    "reason": "Annual leave",
    "host_name": "Fayezur Rahman",
    "status": "checked_out",
    "check_in_at": "2026-09-11T08:00:00Z",
    "check_out_at": "2026-09-11T17:00:00Z",
    "check_in_latitude": "-33.865143",
    "check_in_longitude": "151.2099",
    "check_in_accuracy": "12.5",
    "check_in_distance": "18.42",
    "check_out_latitude": "-33.865143",
    "check_out_longitude": "151.2099",
    "check_out_accuracy": "10.5",
    "check_out_distance": "17.7",
    "created_at": "2026-09-01T00:00:00Z"
  }
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | guest_authentication_required | Guest bearer token is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_guest_token | Guest token is invalid or subject/JTI is invalid |
| 503 | geofence_not_configured | Site coordinates are not configured |
| 422 | gps_accuracy_too_low | Reported GPS accuracy exceeds configured maximum |
| 403 | outside_geofence | Location outside configured site radius |
| 409 | guest_state_invalid | Guest is not in checked_in state |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "guest_authentication_required",
    "message": "Guest bearer token is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Only a guest currently in `checked_in` state may Check Out. On success status becomes `checked_out` and Check Out GPS/geofence data is persisted.

------------------------------------------------------------
### API: List Admin Guests
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/guests`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/guests`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor` | string \| null | No | — | null/none | `aWQ6NTA` | Filter/pagination parameter. |
| `status` | GuestStatus \| null | No | registered, checked_in, checked_out, cancelled | null/none | `checked_out` | Filter/pagination parameter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

**Pagination:** Opaque Base64 URL-safe ID cursor, descending ID. `limit` defaults 50, capped at 200. Response `next_cursor`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/guests?cursor=example`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<GuestPublic> | No | — |
| items[].id | integer | No | — |
| items[].full_name | string | No | — |
| items[].company_name | string | No | — |
| items[].reason | string | No | — |
| items[].host_name | string \| null | Yes | — |
| items[].status | string | No | — |
| items[].check_in_at | date-time \| null | Yes | — |
| items[].check_out_at | date-time \| null | Yes | — |
| items[].check_in_latitude | string \| null | Yes | — |
| items[].check_in_longitude | string \| null | Yes | — |
| items[].check_in_accuracy | string \| null | Yes | — |
| items[].check_in_distance | string \| null | Yes | — |
| items[].check_out_latitude | string \| null | Yes | — |
| items[].check_out_longitude | string \| null | Yes | — |
| items[].check_out_accuracy | string \| null | Yes | — |
| items[].check_out_distance | string \| null | Yes | — |
| items[].created_at | date-time | No | — |
| next_cursor | string \| null | Yes | — |
| has_more | boolean | No | — |
| limit | integer | No | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "id": 1,
      "full_name": "John Smith",
      "company_name": "Example Company",
      "reason": "Annual leave",
      "host_name": "Fayezur Rahman",
      "status": "checked_out",
      "check_in_at": "2026-09-11T08:00:00Z",
      "check_out_at": "2026-09-11T17:00:00Z",
      "check_in_latitude": "-33.865143",
      "check_in_longitude": "151.2099",
      "check_in_accuracy": "12.5",
      "check_in_distance": "18.42",
      "check_out_latitude": "-33.865143",
      "check_out_longitude": "151.2099",
      "check_out_accuracy": "10.5",
      "check_out_distance": "17.7",
      "created_at": "2026-09-01T00:00:00Z"
    }
  ],
  "next_cursor": null,
  "has_more": false,
  "limit": 50
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 400 | invalid_cursor | Opaque pagination cursor is invalid |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Update Guest
------------------------------------------------------------

**Method:**  
`PATCH`

**Endpoint:**  
`/api/v1/admin/guests/{guest_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/guests/{guest_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `guest_id` | integer | Yes | `12` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| full_name | string \| null | No | Yes | min length: `2`; max length: `200` | — |
| company_name | string \| null | No | Yes | min length: `2`; max length: `200` | — |
| reason | string \| null | No | Yes | min length: `2`; max length: `500` | — |
| host_name | string \| null | No | Yes | max length: `200` | — |

Example request body:

```json
{
  "full_name": "John Smith",
  "company_name": "Example Company",
  "reason": "Annual leave",
  "host_name": "Fayezur Rahman"
}
```

**Example Request:**

`PATCH https://register.ampecportal.com/api/v1/admin/guests/12`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| full_name | string | No | — |
| company_name | string | No | — |
| reason | string | No | — |
| host_name | string \| null | Yes | — |
| status | string | No | — |
| check_in_at | date-time \| null | Yes | — |
| check_out_at | date-time \| null | Yes | — |
| check_in_latitude | string \| null | Yes | — |
| check_in_longitude | string \| null | Yes | — |
| check_in_accuracy | string \| null | Yes | — |
| check_in_distance | string \| null | Yes | — |
| check_out_latitude | string \| null | Yes | — |
| check_out_longitude | string \| null | Yes | — |
| check_out_accuracy | string \| null | Yes | — |
| check_out_distance | string \| null | Yes | — |
| created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "full_name": "John Smith",
  "company_name": "Example Company",
  "reason": "Annual leave",
  "host_name": "Fayezur Rahman",
  "status": "checked_out",
  "check_in_at": "2026-09-11T08:00:00Z",
  "check_out_at": "2026-09-11T17:00:00Z",
  "check_in_latitude": "-33.865143",
  "check_in_longitude": "151.2099",
  "check_in_accuracy": "12.5",
  "check_in_distance": "18.42",
  "check_out_latitude": "-33.865143",
  "check_out_longitude": "151.2099",
  "check_out_accuracy": "10.5",
  "check_out_distance": "17.7",
  "created_at": "2026-09-01T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | guest_not_found | Guest not found |
| 422 | guest_update_empty | No editable field supplied |
| 409 | guest_update_conflict | Database/data conflict |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Only `full_name`, `company_name`, `reason`, and `host_name` are editable. Status, timestamps, token JTI, and all GPS/geofence fields are system-controlled and are not declared or applied by this endpoint. Because the shared Pydantic base model does not set `extra=forbid`, undeclared JSON keys are currently ignored rather than treated as editable fields.
- `full_name`, `company_name`, `reason` cannot explicitly be null. `host_name` may be null/blank to clear it.
- An empty `{}` PATCH returns `guest_update_empty`.

------------------------------------------------------------
### API: Delete Guest
------------------------------------------------------------

**Method:**  
`DELETE`

**Endpoint:**  
`/api/v1/admin/guests/{guest_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/guests/{guest_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `guest_id` | integer | Yes | `12` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`DELETE https://register.ampecportal.com/api/v1/admin/guests/12`

**Success Status:**

`204 No Content`

**Success Response Fields:**

No response body.

**Success Response Example:**

No content.

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | guest_not_found | Guest not found |
| 409 | guest_delete_conflict | Related data prevents deletion |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Performs a permanent DB deletion (no soft-delete column exists) and writes an audit event first. Success is 204 with no response body.

## 9. Leave Management

------------------------------------------------------------
### API: Submit Leave Request
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/leave-requests`

**Production URL:**  
`https://register.ampecportal.com/api/v1/leave-requests`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Pagination:** Numeric ID cursor, descending ID. `limit` defaults 50 via PageLimit (accepted up to 200 by dependency); service internally caps the fetched page to 100. The response currently echoes the originally requested `limit`, so a request such as `limit=150` can return at most 100 items while response `limit` remains 150. Response `next_cursor_id`.

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| leave_type | LeaveType | Yes | No | allowed: `sick_leave`, `annual_leave`, `casual_leave`, `others` | — |
| leave_type | LeaveType | Yes | No | allowed: `sick_leave`, `annual_leave`, `casual_leave`, `others` | — |
| other_leave_type | string \| null | No | Yes | min length: `2`; max length: `150` | — |
| dates | array<date> | Yes | No | min items: `1`; max items: `366` | Dates selected by the employee. The backend removes weekends and duplicates. |
| dates[] | date | Yes | No | — | — |
| reason | string \| null | No | Yes | max length: `2000` | — |

Example request body:

```json
{
  "leave_type": "sick_leave",
  "other_leave_type": null,
  "dates": [
    "2026-09-11",
    "2026-09-12",
    "2026-09-13",
    "2026-09-14"
  ],
  "reason": "Medical leave"
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/leave-requests`

**Success Status:**

`201 Created`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| leave_type | LeaveType | No | — |
| leave_type | LeaveType | No | — |
| other_leave_type | string \| null | Yes | — |
| reason | string \| null | Yes | — |
| start_date | date | No | — |
| end_date | date | No | — |
| total_days | integer | No | — |
| status | LeaveRequestStatus | No | — |
| status | LeaveRequestStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| submitted_at | date-time | No | — |
| approved_by_user_id | integer \| null | Yes | — |
| approved_at | date-time \| null | Yes | — |
| rejected_by_user_id | integer \| null | Yes | — |
| rejected_at | date-time \| null | Yes | — |
| rejection_reason | string \| null | Yes | — |
| cancelled_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |
| updated_at | date-time | No | — |
| applicant | LeaveApplicantPublic | No | — |
| applicant.id | integer | No | — |
| applicant.employee_no | string | No | — |
| applicant.username | string | No | — |
| applicant.full_name | string | No | — |
| applicant.department | string \| null | Yes | — |
| applicant.position | string \| null | Yes | — |
| dates | array<LeaveRequestDatePublic> | No | — |
| dates[].id | integer | No | — |
| dates[].leave_date | date | No | — |
| attachments | array<LeaveAttachmentPublic> | No | — |
| attachments[].id | integer | No | — |
| attachments[].leave_request_id | integer | No | — |
| attachments[].uploaded_by_user_id | integer \| null | Yes | — |
| attachments[].attachment_type | string | No | — |
| attachments[].original_file_name | string | No | — |
| attachments[].content_type | string | No | — |
| attachments[].file_size_bytes | integer | No | — |
| attachments[].uploaded_at | date-time | No | — |
| attachments[].created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "leave_type": "sick_leave",
  "other_leave_type": null,
  "reason": "Annual leave",
  "start_date": "2026-09-01",
  "end_date": "2026-09-30",
  "total_days": 1,
  "status": "pending",
  "certificate_status": "pending",
  "submitted_at": "2026-09-10T01:00:00Z",
  "approved_by_user_id": 1,
  "approved_at": "2026-09-10T02:00:00Z",
  "rejected_by_user_id": 1,
  "rejected_at": null,
  "rejection_reason": null,
  "cancelled_at": null,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z",
  "applicant": {
    "id": 1,
    "employee_no": "EMP0025",
    "username": "j.smith",
    "full_name": "John Smith",
    "department": "Operations",
    "position": "Technician"
  },
  "dates": [
    {
      "id": 1,
      "leave_date": "2026-09-11"
    }
  ],
  "attachments": [
    {
      "id": 1,
      "leave_request_id": 21,
      "uploaded_by_user_id": 25,
      "attachment_type": "doctor_certificate",
      "original_file_name": "certificate.jpg",
      "content_type": "image/jpeg",
      "file_size_bytes": 245678,
      "uploaded_at": "2026-09-10T01:10:00Z",
      "created_at": "2026-09-01T00:00:00Z"
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 422 | leave_dates_invalid | After weekend removal no working date remains |
| 409 | leave_date_conflict | Pending/approved leave already covers one or more selected dates |
| 409 | leave_request_conflict | Database conflict while creating request |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- The backend removes duplicate dates, sorts them, and excludes Saturday/Sunday. Public holidays are **not** currently excluded.
- Pending and approved leave dates block duplicate active requests. Rejected/cancelled requests do not block resubmission.
- For `sick_leave`, `certificate_status` starts as `pending`; other leave types use `not_required`.
- For `leave_type=others`, `other_leave_type` is required. For standard types any supplied `other_leave_type` is discarded.

------------------------------------------------------------
### API: List My Leave Requests
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/leave-requests`

**Production URL:**  
`https://register.ampecportal.com/api/v1/leave-requests`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Leave Request ID returned as next_cursor_id from the previous response. |
| `status` | LeaveRequestStatus \| null | No | pending, approved, rejected, cancelled | null/none | `checked_out` | Optional Leave Request status filter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

**Pagination:** Numeric ID cursor, descending ID. `limit` defaults 50 via PageLimit (accepted up to 200 by dependency); service internally caps the fetched page to 100. The response currently echoes the originally requested `limit`, so a request such as `limit=150` can return at most 100 items while response `limit` remains 150. Response `next_cursor_id`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/leave-requests?cursor_id=example`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<LeaveRequestPublic> | No | — |
| items[].id | integer | No | — |
| items[].user_id | integer | No | — |
| items[].leave_type | LeaveType | No | — |
| items[].leave_type | LeaveType | No | — |
| items[].other_leave_type | string \| null | Yes | — |
| items[].reason | string \| null | Yes | — |
| items[].start_date | date | No | — |
| items[].end_date | date | No | — |
| items[].total_days | integer | No | — |
| items[].status | LeaveRequestStatus | No | — |
| items[].status | LeaveRequestStatus | No | — |
| items[].certificate_status | LeaveCertificateStatus | No | — |
| items[].certificate_status | LeaveCertificateStatus | No | — |
| items[].submitted_at | date-time | No | — |
| items[].approved_by_user_id | integer \| null | Yes | — |
| items[].approved_at | date-time \| null | Yes | — |
| items[].rejected_by_user_id | integer \| null | Yes | — |
| items[].rejected_at | date-time \| null | Yes | — |
| items[].rejection_reason | string \| null | Yes | — |
| items[].cancelled_at | date-time \| null | Yes | — |
| items[].created_at | date-time | No | — |
| items[].updated_at | date-time | No | — |
| items[].applicant | LeaveApplicantPublic | No | — |
| items[].applicant.id | integer | No | — |
| items[].applicant.employee_no | string | No | — |
| items[].applicant.username | string | No | — |
| items[].applicant.full_name | string | No | — |
| items[].applicant.department | string \| null | Yes | — |
| items[].applicant.position | string \| null | Yes | — |
| items[].dates | array<LeaveRequestDatePublic> | No | — |
| items[].dates[].id | integer | No | — |
| items[].dates[].leave_date | date | No | — |
| items[].attachments | array<LeaveAttachmentPublic> | No | — |
| items[].attachments[].id | integer | No | — |
| items[].attachments[].leave_request_id | integer | No | — |
| items[].attachments[].uploaded_by_user_id | integer \| null | Yes | — |
| items[].attachments[].attachment_type | string | No | — |
| items[].attachments[].original_file_name | string | No | — |
| items[].attachments[].content_type | string | No | — |
| items[].attachments[].file_size_bytes | integer | No | — |
| items[].attachments[].uploaded_at | date-time | No | — |
| items[].attachments[].created_at | date-time | No | — |
| limit | integer | No | — |
| has_more | boolean | No | — |
| next_cursor_id | integer \| null | Yes | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "id": 1,
      "user_id": 25,
      "leave_type": "annual_leave",
      "other_leave_type": null,
      "reason": "Annual leave",
      "start_date": "2026-09-01",
      "end_date": "2026-09-30",
      "total_days": 1,
      "status": "pending",
      "certificate_status": "not_required",
      "submitted_at": "2026-09-10T01:00:00Z",
      "approved_by_user_id": 1,
      "approved_at": "2026-09-10T02:00:00Z",
      "rejected_by_user_id": 1,
      "rejected_at": null,
      "rejection_reason": null,
      "cancelled_at": null,
      "created_at": "2026-09-01T00:00:00Z",
      "updated_at": "2026-09-11T00:00:00Z",
      "applicant": {
        "id": 1,
        "employee_no": "EMP0025",
        "username": "j.smith",
        "full_name": "John Smith",
        "department": "Operations",
        "position": "Technician"
      },
      "dates": [
        {
          "id": 1,
          "leave_date": "2026-09-11"
        }
      ],
      "attachments": [
        {
          "id": 1,
          "leave_request_id": 21,
          "uploaded_by_user_id": 25,
          "attachment_type": "doctor_certificate",
          "original_file_name": "certificate.jpg",
          "content_type": "image/jpeg",
          "file_size_bytes": 245678,
          "uploaded_at": "2026-09-10T01:10:00Z",
          "created_at": "2026-09-01T00:00:00Z"
        }
      ]
    }
  ],
  "limit": 50,
  "has_more": false,
  "next_cursor_id": null
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 422 | invalid_leave_status | Service-level status validation failure |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Get My Leave Request
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/leave-requests/{leave_request_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/leave-requests/{leave_request_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `leave_request_id` | integer | Yes | `21` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/leave-requests/21`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| leave_type | LeaveType | No | — |
| leave_type | LeaveType | No | — |
| other_leave_type | string \| null | Yes | — |
| reason | string \| null | Yes | — |
| start_date | date | No | — |
| end_date | date | No | — |
| total_days | integer | No | — |
| status | LeaveRequestStatus | No | — |
| status | LeaveRequestStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| submitted_at | date-time | No | — |
| approved_by_user_id | integer \| null | Yes | — |
| approved_at | date-time \| null | Yes | — |
| rejected_by_user_id | integer \| null | Yes | — |
| rejected_at | date-time \| null | Yes | — |
| rejection_reason | string \| null | Yes | — |
| cancelled_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |
| updated_at | date-time | No | — |
| applicant | LeaveApplicantPublic | No | — |
| applicant.id | integer | No | — |
| applicant.employee_no | string | No | — |
| applicant.username | string | No | — |
| applicant.full_name | string | No | — |
| applicant.department | string \| null | Yes | — |
| applicant.position | string \| null | Yes | — |
| dates | array<LeaveRequestDatePublic> | No | — |
| dates[].id | integer | No | — |
| dates[].leave_date | date | No | — |
| attachments | array<LeaveAttachmentPublic> | No | — |
| attachments[].id | integer | No | — |
| attachments[].leave_request_id | integer | No | — |
| attachments[].uploaded_by_user_id | integer \| null | Yes | — |
| attachments[].attachment_type | string | No | — |
| attachments[].original_file_name | string | No | — |
| attachments[].content_type | string | No | — |
| attachments[].file_size_bytes | integer | No | — |
| attachments[].uploaded_at | date-time | No | — |
| attachments[].created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "leave_type": "annual_leave",
  "other_leave_type": null,
  "reason": "Annual leave",
  "start_date": "2026-09-01",
  "end_date": "2026-09-30",
  "total_days": 1,
  "status": "pending",
  "certificate_status": "not_required",
  "submitted_at": "2026-09-10T01:00:00Z",
  "approved_by_user_id": 1,
  "approved_at": "2026-09-10T02:00:00Z",
  "rejected_by_user_id": 1,
  "rejected_at": null,
  "rejection_reason": null,
  "cancelled_at": null,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z",
  "applicant": {
    "id": 1,
    "employee_no": "EMP0025",
    "username": "j.smith",
    "full_name": "John Smith",
    "department": "Operations",
    "position": "Technician"
  },
  "dates": [
    {
      "id": 1,
      "leave_date": "2026-09-11"
    }
  ],
  "attachments": [
    {
      "id": 1,
      "leave_request_id": 21,
      "uploaded_by_user_id": 25,
      "attachment_type": "doctor_certificate",
      "original_file_name": "certificate.jpg",
      "content_type": "image/jpeg",
      "file_size_bytes": 245678,
      "uploaded_at": "2026-09-10T01:10:00Z",
      "created_at": "2026-09-01T00:00:00Z"
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | leave_request_not_found | Request not found or not owned by caller |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Cancel My Leave Request
------------------------------------------------------------

**Method:**  
`PATCH`

**Endpoint:**  
`/api/v1/leave-requests/{leave_request_id}/cancel`

**Production URL:**  
`https://register.ampecportal.com/api/v1/leave-requests/{leave_request_id}/cancel`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `leave_request_id` | integer | Yes | `21` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| reason | string \| null | No | Yes | max length: `500` | — |

Example request body:

```json
{
  "reason": "Annual leave"
}
```

**Example Request:**

`PATCH https://register.ampecportal.com/api/v1/leave-requests/21/cancel`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| leave_type | LeaveType | No | — |
| leave_type | LeaveType | No | — |
| other_leave_type | string \| null | Yes | — |
| reason | string \| null | Yes | — |
| start_date | date | No | — |
| end_date | date | No | — |
| total_days | integer | No | — |
| status | LeaveRequestStatus | No | — |
| status | LeaveRequestStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| submitted_at | date-time | No | — |
| approved_by_user_id | integer \| null | Yes | — |
| approved_at | date-time \| null | Yes | — |
| rejected_by_user_id | integer \| null | Yes | — |
| rejected_at | date-time \| null | Yes | — |
| rejection_reason | string \| null | Yes | — |
| cancelled_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |
| updated_at | date-time | No | — |
| applicant | LeaveApplicantPublic | No | — |
| applicant.id | integer | No | — |
| applicant.employee_no | string | No | — |
| applicant.username | string | No | — |
| applicant.full_name | string | No | — |
| applicant.department | string \| null | Yes | — |
| applicant.position | string \| null | Yes | — |
| dates | array<LeaveRequestDatePublic> | No | — |
| dates[].id | integer | No | — |
| dates[].leave_date | date | No | — |
| attachments | array<LeaveAttachmentPublic> | No | — |
| attachments[].id | integer | No | — |
| attachments[].leave_request_id | integer | No | — |
| attachments[].uploaded_by_user_id | integer \| null | Yes | — |
| attachments[].attachment_type | string | No | — |
| attachments[].original_file_name | string | No | — |
| attachments[].content_type | string | No | — |
| attachments[].file_size_bytes | integer | No | — |
| attachments[].uploaded_at | date-time | No | — |
| attachments[].created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "leave_type": "annual_leave",
  "other_leave_type": null,
  "reason": "Annual leave",
  "start_date": "2026-09-01",
  "end_date": "2026-09-30",
  "total_days": 1,
  "status": "pending",
  "certificate_status": "not_required",
  "submitted_at": "2026-09-10T01:00:00Z",
  "approved_by_user_id": 1,
  "approved_at": "2026-09-10T02:00:00Z",
  "rejected_by_user_id": 1,
  "rejected_at": null,
  "rejection_reason": null,
  "cancelled_at": null,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z",
  "applicant": {
    "id": 1,
    "employee_no": "EMP0025",
    "username": "j.smith",
    "full_name": "John Smith",
    "department": "Operations",
    "position": "Technician"
  },
  "dates": [
    {
      "id": 1,
      "leave_date": "2026-09-11"
    }
  ],
  "attachments": [
    {
      "id": 1,
      "leave_request_id": 21,
      "uploaded_by_user_id": 25,
      "attachment_type": "doctor_certificate",
      "original_file_name": "certificate.jpg",
      "content_type": "image/jpeg",
      "file_size_bytes": 245678,
      "uploaded_at": "2026-09-10T01:10:00Z",
      "created_at": "2026-09-01T00:00:00Z"
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | leave_request_not_found | Request not found or not owned by caller |
| 409 | leave_request_not_pending | Only pending requests can be cancelled |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Upload Sick Leave Certificate
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/leave-requests/{leave_request_id}/certificate`

**Production URL:**  
`https://register.ampecportal.com/api/v1/leave-requests/{leave_request_id}/certificate`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: multipart/form-data (set boundary automatically)
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `leave_request_id` | integer | Yes | `21` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| file | binary | Yes | No | — | Doctor/medical certificate image. Supported: JPEG, PNG, WebP. Maximum size: 10 MB. |

Example request body:

```text
file: <binary JPEG/PNG/WebP certificate image>
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/leave-requests/21/certificate`

**Success Status:**

`201 Created`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| success | boolean | No | — |
| message | string | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| attachment | LeaveAttachmentPublic | No | — |
| attachment.id | integer | No | — |
| attachment.leave_request_id | integer | No | — |
| attachment.uploaded_by_user_id | integer \| null | Yes | — |
| attachment.attachment_type | string | No | — |
| attachment.original_file_name | string | No | — |
| attachment.content_type | string | No | — |
| attachment.file_size_bytes | integer | No | — |
| attachment.uploaded_at | date-time | No | — |
| attachment.created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "certificate_status": "not_required",
  "attachment": {
    "id": 1,
    "leave_request_id": 21,
    "uploaded_by_user_id": 25,
    "attachment_type": "doctor_certificate",
    "original_file_name": "certificate.jpg",
    "content_type": "image/jpeg",
    "file_size_bytes": 245678,
    "uploaded_at": "2026-09-10T01:10:00Z",
    "created_at": "2026-09-01T00:00:00Z"
  }
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | leave_request_not_found | Request not found or not owned by caller |
| 409 | certificate_not_required | Certificate is only valid for Sick Leave |
| 409 | leave_request_closed | Certificate cannot be uploaded to rejected/cancelled request |
| 422 | certificate_filename_required | Multipart file has no filename |
| 422 | invalid_certificate_type | Only JPEG, PNG, WebP accepted |
| 422 | certificate_empty | File is empty |
| 413 | certificate_too_large | File exceeds 10 MiB |
| 409 | certificate_upload_conflict | Database conflict while storing certificate |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Multipart field name is exactly `file`.
- Accepted MIME types: `image/jpeg`, `image/png`, `image/webp`. Maximum file size: 10 MiB (10,485,760 bytes).
- Only Sick Leave accepts a certificate. Rejected/cancelled requests are closed to certificate upload; pending/approved Sick Leave can receive one.
- Files are stored in a private server directory; metadata is returned through the API.

------------------------------------------------------------
### API: Download My Leave Attachment
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/leave-requests/{leave_request_id}/attachments/{attachment_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/leave-requests/{leave_request_id}/attachments/{attachment_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin, operator, employee

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `leave_request_id` | integer | Yes | `21` | Path identifier. |
| `attachment_id` | integer | Yes | `3` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/leave-requests/21/attachments/3`

**Success Status:**

`200 OK`

**Success Response Fields:**

Binary file stream. `Content-Type` is the stored attachment MIME type; `Content-Disposition` uses the original filename.

**Success Response Example:**

Binary file response; not JSON.

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | leave_request_not_found | Request not found/unauthorized |
| 404 | leave_attachment_not_found | Attachment metadata not found |
| 404 | leave_attachment_file_not_found | Physical private file not found |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: List Admin Leave Requests
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/leave-requests`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/leave-requests`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Leave Request ID returned as next_cursor_id from the previous response. |
| `status` | LeaveRequestStatus \| null | No | pending, approved, rejected, cancelled | null/none | `checked_out` | Filter/pagination parameter. |
| `user_id` | integer \| null | No | min: `1` | null/none | `25` | Filter/pagination parameter. |
| `leave_type` | LeaveType \| null | No | sick_leave, annual_leave, casual_leave, others | null/none | `annual_leave` | Filter/pagination parameter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

**Pagination:** Numeric ID cursor, descending ID. `limit` defaults 50 via PageLimit (accepted up to 200 by dependency); service internally caps the fetched page to 100. The response currently echoes the originally requested `limit`. Response `next_cursor_id`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/leave-requests?cursor_id=example`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<LeaveRequestPublic> | No | — |
| items[].id | integer | No | — |
| items[].user_id | integer | No | — |
| items[].leave_type | LeaveType | No | — |
| items[].leave_type | LeaveType | No | — |
| items[].other_leave_type | string \| null | Yes | — |
| items[].reason | string \| null | Yes | — |
| items[].start_date | date | No | — |
| items[].end_date | date | No | — |
| items[].total_days | integer | No | — |
| items[].status | LeaveRequestStatus | No | — |
| items[].status | LeaveRequestStatus | No | — |
| items[].certificate_status | LeaveCertificateStatus | No | — |
| items[].certificate_status | LeaveCertificateStatus | No | — |
| items[].submitted_at | date-time | No | — |
| items[].approved_by_user_id | integer \| null | Yes | — |
| items[].approved_at | date-time \| null | Yes | — |
| items[].rejected_by_user_id | integer \| null | Yes | — |
| items[].rejected_at | date-time \| null | Yes | — |
| items[].rejection_reason | string \| null | Yes | — |
| items[].cancelled_at | date-time \| null | Yes | — |
| items[].created_at | date-time | No | — |
| items[].updated_at | date-time | No | — |
| items[].applicant | LeaveApplicantPublic | No | — |
| items[].applicant.id | integer | No | — |
| items[].applicant.employee_no | string | No | — |
| items[].applicant.username | string | No | — |
| items[].applicant.full_name | string | No | — |
| items[].applicant.department | string \| null | Yes | — |
| items[].applicant.position | string \| null | Yes | — |
| items[].dates | array<LeaveRequestDatePublic> | No | — |
| items[].dates[].id | integer | No | — |
| items[].dates[].leave_date | date | No | — |
| items[].attachments | array<LeaveAttachmentPublic> | No | — |
| items[].attachments[].id | integer | No | — |
| items[].attachments[].leave_request_id | integer | No | — |
| items[].attachments[].uploaded_by_user_id | integer \| null | Yes | — |
| items[].attachments[].attachment_type | string | No | — |
| items[].attachments[].original_file_name | string | No | — |
| items[].attachments[].content_type | string | No | — |
| items[].attachments[].file_size_bytes | integer | No | — |
| items[].attachments[].uploaded_at | date-time | No | — |
| items[].attachments[].created_at | date-time | No | — |
| limit | integer | No | — |
| has_more | boolean | No | — |
| next_cursor_id | integer \| null | Yes | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "id": 1,
      "user_id": 25,
      "leave_type": "annual_leave",
      "other_leave_type": null,
      "reason": "Annual leave",
      "start_date": "2026-09-01",
      "end_date": "2026-09-30",
      "total_days": 1,
      "status": "pending",
      "certificate_status": "not_required",
      "submitted_at": "2026-09-10T01:00:00Z",
      "approved_by_user_id": 1,
      "approved_at": "2026-09-10T02:00:00Z",
      "rejected_by_user_id": 1,
      "rejected_at": null,
      "rejection_reason": null,
      "cancelled_at": null,
      "created_at": "2026-09-01T00:00:00Z",
      "updated_at": "2026-09-11T00:00:00Z",
      "applicant": {
        "id": 1,
        "employee_no": "EMP0025",
        "username": "j.smith",
        "full_name": "John Smith",
        "department": "Operations",
        "position": "Technician"
      },
      "dates": [
        {
          "id": 1,
          "leave_date": "2026-09-11"
        }
      ],
      "attachments": [
        {
          "id": 1,
          "leave_request_id": 21,
          "uploaded_by_user_id": 25,
          "attachment_type": "doctor_certificate",
          "original_file_name": "certificate.jpg",
          "content_type": "image/jpeg",
          "file_size_bytes": 245678,
          "uploaded_at": "2026-09-10T01:10:00Z",
          "created_at": "2026-09-01T00:00:00Z"
        }
      ]
    }
  ],
  "limit": 50,
  "has_more": false,
  "next_cursor_id": null
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 403 | admin_required | Defensive Leave service guard requires administrator role; normal router role checks usually return insufficient_permissions first |
| 422 | invalid_leave_status | Invalid leave status |
| 422 | invalid_leave_type | Invalid leave type |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Get Admin Leave Request
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/leave-requests/{leave_request_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/leave-requests/{leave_request_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `leave_request_id` | integer | Yes | `21` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/leave-requests/21`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| leave_type | LeaveType | No | — |
| leave_type | LeaveType | No | — |
| other_leave_type | string \| null | Yes | — |
| reason | string \| null | Yes | — |
| start_date | date | No | — |
| end_date | date | No | — |
| total_days | integer | No | — |
| status | LeaveRequestStatus | No | — |
| status | LeaveRequestStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| submitted_at | date-time | No | — |
| approved_by_user_id | integer \| null | Yes | — |
| approved_at | date-time \| null | Yes | — |
| rejected_by_user_id | integer \| null | Yes | — |
| rejected_at | date-time \| null | Yes | — |
| rejection_reason | string \| null | Yes | — |
| cancelled_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |
| updated_at | date-time | No | — |
| applicant | LeaveApplicantPublic | No | — |
| applicant.id | integer | No | — |
| applicant.employee_no | string | No | — |
| applicant.username | string | No | — |
| applicant.full_name | string | No | — |
| applicant.department | string \| null | Yes | — |
| applicant.position | string \| null | Yes | — |
| dates | array<LeaveRequestDatePublic> | No | — |
| dates[].id | integer | No | — |
| dates[].leave_date | date | No | — |
| attachments | array<LeaveAttachmentPublic> | No | — |
| attachments[].id | integer | No | — |
| attachments[].leave_request_id | integer | No | — |
| attachments[].uploaded_by_user_id | integer \| null | Yes | — |
| attachments[].attachment_type | string | No | — |
| attachments[].original_file_name | string | No | — |
| attachments[].content_type | string | No | — |
| attachments[].file_size_bytes | integer | No | — |
| attachments[].uploaded_at | date-time | No | — |
| attachments[].created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "leave_type": "annual_leave",
  "other_leave_type": null,
  "reason": "Annual leave",
  "start_date": "2026-09-01",
  "end_date": "2026-09-30",
  "total_days": 1,
  "status": "pending",
  "certificate_status": "not_required",
  "submitted_at": "2026-09-10T01:00:00Z",
  "approved_by_user_id": 1,
  "approved_at": "2026-09-10T02:00:00Z",
  "rejected_by_user_id": 1,
  "rejected_at": null,
  "rejection_reason": null,
  "cancelled_at": null,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z",
  "applicant": {
    "id": 1,
    "employee_no": "EMP0025",
    "username": "j.smith",
    "full_name": "John Smith",
    "department": "Operations",
    "position": "Technician"
  },
  "dates": [
    {
      "id": 1,
      "leave_date": "2026-09-11"
    }
  ],
  "attachments": [
    {
      "id": 1,
      "leave_request_id": 21,
      "uploaded_by_user_id": 25,
      "attachment_type": "doctor_certificate",
      "original_file_name": "certificate.jpg",
      "content_type": "image/jpeg",
      "file_size_bytes": 245678,
      "uploaded_at": "2026-09-10T01:10:00Z",
      "created_at": "2026-09-01T00:00:00Z"
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 403 | admin_required | Defensive Leave service guard requires administrator role; normal router role checks usually return insufficient_permissions first |
| 404 | leave_request_not_found | Leave Request not found |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Approve Leave Request
------------------------------------------------------------

**Method:**  
`PATCH`

**Endpoint:**  
`/api/v1/admin/leave-requests/{leave_request_id}/approve`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/leave-requests/{leave_request_id}/approve`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `leave_request_id` | integer | Yes | `21` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| note | string \| null | No | Yes | max length: `1000` | — |

Example request body:

```json
{
  "note": "note"
}
```

**Example Request:**

`PATCH https://register.ampecportal.com/api/v1/admin/leave-requests/21/approve`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| leave_type | LeaveType | No | — |
| leave_type | LeaveType | No | — |
| other_leave_type | string \| null | Yes | — |
| reason | string \| null | Yes | — |
| start_date | date | No | — |
| end_date | date | No | — |
| total_days | integer | No | — |
| status | LeaveRequestStatus | No | — |
| status | LeaveRequestStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| submitted_at | date-time | No | — |
| approved_by_user_id | integer \| null | Yes | — |
| approved_at | date-time \| null | Yes | — |
| rejected_by_user_id | integer \| null | Yes | — |
| rejected_at | date-time \| null | Yes | — |
| rejection_reason | string \| null | Yes | — |
| cancelled_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |
| updated_at | date-time | No | — |
| applicant | LeaveApplicantPublic | No | — |
| applicant.id | integer | No | — |
| applicant.employee_no | string | No | — |
| applicant.username | string | No | — |
| applicant.full_name | string | No | — |
| applicant.department | string \| null | Yes | — |
| applicant.position | string \| null | Yes | — |
| dates | array<LeaveRequestDatePublic> | No | — |
| dates[].id | integer | No | — |
| dates[].leave_date | date | No | — |
| attachments | array<LeaveAttachmentPublic> | No | — |
| attachments[].id | integer | No | — |
| attachments[].leave_request_id | integer | No | — |
| attachments[].uploaded_by_user_id | integer \| null | Yes | — |
| attachments[].attachment_type | string | No | — |
| attachments[].original_file_name | string | No | — |
| attachments[].content_type | string | No | — |
| attachments[].file_size_bytes | integer | No | — |
| attachments[].uploaded_at | date-time | No | — |
| attachments[].created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "leave_type": "annual_leave",
  "other_leave_type": null,
  "reason": "Annual leave",
  "start_date": "2026-09-01",
  "end_date": "2026-09-30",
  "total_days": 1,
  "status": "pending",
  "certificate_status": "not_required",
  "submitted_at": "2026-09-10T01:00:00Z",
  "approved_by_user_id": 1,
  "approved_at": "2026-09-10T02:00:00Z",
  "rejected_by_user_id": 1,
  "rejected_at": null,
  "rejection_reason": null,
  "cancelled_at": null,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z",
  "applicant": {
    "id": 1,
    "employee_no": "EMP0025",
    "username": "j.smith",
    "full_name": "John Smith",
    "department": "Operations",
    "position": "Technician"
  },
  "dates": [
    {
      "id": 1,
      "leave_date": "2026-09-11"
    }
  ],
  "attachments": [
    {
      "id": 1,
      "leave_request_id": 21,
      "uploaded_by_user_id": 25,
      "attachment_type": "doctor_certificate",
      "original_file_name": "certificate.jpg",
      "content_type": "image/jpeg",
      "file_size_bytes": 245678,
      "uploaded_at": "2026-09-10T01:10:00Z",
      "created_at": "2026-09-01T00:00:00Z"
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 403 | admin_required | Defensive Leave service guard requires administrator role; normal router role checks usually return insufficient_permissions first |
| 404 | leave_request_not_found | Leave Request not found |
| 409 | leave_request_not_pending | Only pending requests can be approved |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Reject Leave Request
------------------------------------------------------------

**Method:**  
`PATCH`

**Endpoint:**  
`/api/v1/admin/leave-requests/{leave_request_id}/reject`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/leave-requests/{leave_request_id}/reject`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `leave_request_id` | integer | Yes | `21` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| reason | string | Yes | No | min length: `3`; max length: `500` | — |

Example request body:

```json
{
  "reason": "Annual leave"
}
```

**Example Request:**

`PATCH https://register.ampecportal.com/api/v1/admin/leave-requests/21/reject`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| leave_type | LeaveType | No | — |
| leave_type | LeaveType | No | — |
| other_leave_type | string \| null | Yes | — |
| reason | string \| null | Yes | — |
| start_date | date | No | — |
| end_date | date | No | — |
| total_days | integer | No | — |
| status | LeaveRequestStatus | No | — |
| status | LeaveRequestStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| submitted_at | date-time | No | — |
| approved_by_user_id | integer \| null | Yes | — |
| approved_at | date-time \| null | Yes | — |
| rejected_by_user_id | integer \| null | Yes | — |
| rejected_at | date-time \| null | Yes | — |
| rejection_reason | string \| null | Yes | — |
| cancelled_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |
| updated_at | date-time | No | — |
| applicant | LeaveApplicantPublic | No | — |
| applicant.id | integer | No | — |
| applicant.employee_no | string | No | — |
| applicant.username | string | No | — |
| applicant.full_name | string | No | — |
| applicant.department | string \| null | Yes | — |
| applicant.position | string \| null | Yes | — |
| dates | array<LeaveRequestDatePublic> | No | — |
| dates[].id | integer | No | — |
| dates[].leave_date | date | No | — |
| attachments | array<LeaveAttachmentPublic> | No | — |
| attachments[].id | integer | No | — |
| attachments[].leave_request_id | integer | No | — |
| attachments[].uploaded_by_user_id | integer \| null | Yes | — |
| attachments[].attachment_type | string | No | — |
| attachments[].original_file_name | string | No | — |
| attachments[].content_type | string | No | — |
| attachments[].file_size_bytes | integer | No | — |
| attachments[].uploaded_at | date-time | No | — |
| attachments[].created_at | date-time | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "leave_type": "annual_leave",
  "other_leave_type": null,
  "reason": "Annual leave",
  "start_date": "2026-09-01",
  "end_date": "2026-09-30",
  "total_days": 1,
  "status": "pending",
  "certificate_status": "not_required",
  "submitted_at": "2026-09-10T01:00:00Z",
  "approved_by_user_id": 1,
  "approved_at": "2026-09-10T02:00:00Z",
  "rejected_by_user_id": 1,
  "rejected_at": null,
  "rejection_reason": null,
  "cancelled_at": null,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z",
  "applicant": {
    "id": 1,
    "employee_no": "EMP0025",
    "username": "j.smith",
    "full_name": "John Smith",
    "department": "Operations",
    "position": "Technician"
  },
  "dates": [
    {
      "id": 1,
      "leave_date": "2026-09-11"
    }
  ],
  "attachments": [
    {
      "id": 1,
      "leave_request_id": 21,
      "uploaded_by_user_id": 25,
      "attachment_type": "doctor_certificate",
      "original_file_name": "certificate.jpg",
      "content_type": "image/jpeg",
      "file_size_bytes": 245678,
      "uploaded_at": "2026-09-10T01:10:00Z",
      "created_at": "2026-09-01T00:00:00Z"
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 403 | admin_required | Defensive Leave service guard requires administrator role; normal router role checks usually return insufficient_permissions first |
| 404 | leave_request_not_found | Leave Request not found |
| 409 | leave_request_not_pending | Only pending requests can be rejected |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Download Leave Attachment (Admin)
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/leave-requests/{leave_request_id}/attachments/{attachment_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/leave-requests/{leave_request_id}/attachments/{attachment_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `leave_request_id` | integer | Yes | `21` | Path identifier. |
| `attachment_id` | integer | Yes | `3` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/leave-requests/21/attachments/3`

**Success Status:**

`200 OK`

**Success Response Fields:**

Binary file stream. `Content-Type` is the stored attachment MIME type; `Content-Disposition` uses the original filename.

**Success Response Example:**

Binary file response; not JSON.

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 403 | admin_required | Defensive Leave service guard requires administrator role; normal router role checks usually return insufficient_permissions first |
| 404 | leave_request_not_found | Leave Request not found |
| 404 | leave_attachment_not_found | Attachment metadata not found |
| 404 | leave_attachment_file_not_found | Physical private file not found |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

## 10. Leave Calendar

------------------------------------------------------------
### API: Get Admin Leave Calendar
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/leave-calendar`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/leave-calendar`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `start_date` | date | Yes | — | null/none | `2026-09-01` | Inclusive first date of the Leave Calendar range. Example: 2026-08-01 |
| `end_date` | date | Yes | — | null/none | `2026-09-30` | Inclusive final date of the Leave Calendar range. Example: 2026-08-31 |

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/leave-calendar?start_date=2026-09-01&end_date=2026-09-30`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| start_date | date | No | — |
| end_date | date | No | — |
| items | array<AdminLeaveCalendarItem> | No | — |
| items[].leave_date | date | No | — |
| items[].leave_request_id | integer | No | — |
| items[].user_id | integer | No | — |
| items[].employee_no | string | No | — |
| items[].username | string | No | — |
| items[].full_name | string | No | — |
| items[].department | string \| null | Yes | — |
| items[].position | string \| null | Yes | — |
| items[].leave_type | LeaveType | No | — |
| items[].leave_type | LeaveType | No | — |
| items[].other_leave_type | string \| null | Yes | — |
| items[].start_date | date | No | — |
| items[].end_date | date | No | — |
| items[].total_days | integer | No | — |

**Success Response Example:**

```json
{
  "start_date": "2026-09-01",
  "end_date": "2026-09-30",
  "items": [
    {
      "leave_date": "2026-09-11",
      "leave_request_id": 21,
      "user_id": 25,
      "employee_no": "EMP0025",
      "username": "j.smith",
      "full_name": "John Smith",
      "department": "Operations",
      "position": "Technician",
      "leave_type": "annual_leave",
      "other_leave_type": null,
      "start_date": "2026-09-01",
      "end_date": "2026-09-30",
      "total_days": 1
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 422 | http_error | end_date before start_date, or inclusive range exceeds 366 days |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Both dates are required and inclusive. Maximum inclusive range is 366 calendar days.
- Only `approved` leave is returned and each item comes from an actual `leave_request_dates` row, so excluded weekend dates never appear.
- Range-order/range-size failures use FastAPI `HTTPException`, so the application's error envelope code is `http_error` rather than a leave-specific code.

## 11. Shift Management

------------------------------------------------------------
### API: Create Shift
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/admin/shifts`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shifts`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Pagination:** Numeric ID cursor, descending ID. `limit` 1..100, default 50. Response `next_cursor_id`.

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| start_time | time | Yes | No | — | — |
| end_time | time | Yes | No | — | — |
| break_minutes | integer | No | No | min: `0.0`; max: `1440.0` | — |
| description | string \| null | No | Yes | max length: `5000` | — |

Example request body:

```json
{
  "start_time": "08:00:00",
  "end_time": "17:00:00",
  "break_minutes": 30,
  "description": "Standard day shift"
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/admin/shifts`

**Success Status:**

`201 Created`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| name | string | No | — |
| start_time | time | No | — |
| end_time | time | No | — |
| break_minutes | integer | No | — |
| description | string \| null | Yes | — |
| is_active | boolean | No | — |
| created_by_user_id | integer \| null | Yes | — |
| updated_by_user_id | integer \| null | Yes | — |
| created_at | object | No | — |
| updated_at | object | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "name": "8am - 5pm",
  "start_time": "08:00:00",
  "end_time": "17:00:00",
  "break_minutes": 30,
  "description": "Standard day shift",
  "is_active": true,
  "created_by_user_id": 1,
  "updated_by_user_id": 1,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 409 | shift_conflict | Database conflict while creating shift |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- There is no `code` or `shift_code` field. There is no manually-entered shift name.
- The backend generates `name` from times, e.g. `08:00 -> 21:00` becomes `8am - 9pm`.
- Create always sets `is_active=true`. If `end_time` is earlier than `start_time`, the shift is treated as crossing midnight; this is allowed.

------------------------------------------------------------
### API: List Shifts
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/shifts`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shifts`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `limit` | integer | No | min: `1`; max: `100` | 50 | `50` | Maximum number of rows to return. |
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Return records with IDs lower than this cursor. |
| `active` | boolean \| null | No | — | null/none | `true` | Optional active/inactive filter. |

**Pagination:** Numeric ID cursor, descending ID. `limit` 1..100, default 50. Response `next_cursor_id`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/shifts?limit=50`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<ShiftPublic> | No | — |
| items[].id | integer | No | — |
| items[].name | string | No | — |
| items[].start_time | time | No | — |
| items[].end_time | time | No | — |
| items[].break_minutes | integer | No | — |
| items[].description | string \| null | Yes | — |
| items[].is_active | boolean | No | — |
| items[].created_by_user_id | integer \| null | Yes | — |
| items[].updated_by_user_id | integer \| null | Yes | — |
| items[].created_at | object | No | — |
| items[].updated_at | object | No | — |
| limit | integer | No | — |
| has_more | boolean | No | — |
| next_cursor_id | integer \| null | Yes | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "id": 1,
      "name": "8am - 5pm",
      "start_time": "08:00:00",
      "end_time": "17:00:00",
      "break_minutes": 30,
      "description": "Standard day shift",
      "is_active": false,
      "created_by_user_id": 1,
      "updated_by_user_id": 1,
      "created_at": "2026-09-01T00:00:00Z",
      "updated_at": "2026-09-11T00:00:00Z"
    }
  ],
  "limit": 50,
  "has_more": false,
  "next_cursor_id": null
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Get Shift
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/shifts/{shift_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shifts/{shift_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `shift_id` | integer | Yes | `2` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/shifts/2`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| name | string | No | — |
| start_time | time | No | — |
| end_time | time | No | — |
| break_minutes | integer | No | — |
| description | string \| null | Yes | — |
| is_active | boolean | No | — |
| created_by_user_id | integer \| null | Yes | — |
| updated_by_user_id | integer \| null | Yes | — |
| created_at | object | No | — |
| updated_at | object | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "name": "8am - 5pm",
  "start_time": "08:00:00",
  "end_time": "17:00:00",
  "break_minutes": 30,
  "description": "Standard day shift",
  "is_active": false,
  "created_by_user_id": 1,
  "updated_by_user_id": 1,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_not_found | Shift not found |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Update Shift
------------------------------------------------------------

**Method:**  
`PATCH`

**Endpoint:**  
`/api/v1/admin/shifts/{shift_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shifts/{shift_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `shift_id` | integer | Yes | `2` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| start_time | time \| null | No | Yes | — | — |
| end_time | time \| null | No | Yes | — | — |
| break_minutes | integer \| null | No | Yes | min: `0.0`; max: `1440.0` | — |
| description | string \| null | No | Yes | max length: `5000` | — |
| is_active | boolean \| null | No | Yes | — | — |

Example request body:

```json
{
  "start_time": "08:00:00",
  "end_time": "17:00:00",
  "break_minutes": 30,
  "description": "Standard day shift",
  "is_active": false
}
```

**Example Request:**

`PATCH https://register.ampecportal.com/api/v1/admin/shifts/2`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| name | string | No | — |
| start_time | time | No | — |
| end_time | time | No | — |
| break_minutes | integer | No | — |
| description | string \| null | Yes | — |
| is_active | boolean | No | — |
| created_by_user_id | integer \| null | Yes | — |
| updated_by_user_id | integer \| null | Yes | — |
| created_at | object | No | — |
| updated_at | object | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "name": "8am - 5pm",
  "start_time": "08:00:00",
  "end_time": "17:00:00",
  "break_minutes": 30,
  "description": "Standard day shift",
  "is_active": false,
  "created_by_user_id": 1,
  "updated_by_user_id": 1,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_not_found | Shift not found |
| 422 | shift_start_time_required | Explicit null start_time not allowed |
| 422 | shift_end_time_required | Explicit null end_time not allowed |
| 422 | shift_break_minutes_required | Explicit null break_minutes not allowed |
| 422 | shift_active_state_required | Explicit null is_active not allowed |
| 409 | shift_conflict | Database conflict while updating shift |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Name is recalculated from the final start/end times after every non-empty update. An empty `{}` returns the existing shift unchanged.
- `description:null` clears the description; explicit null for start_time/end_time/break_minutes/is_active is rejected by service validation.

------------------------------------------------------------
### API: Delete Shift
------------------------------------------------------------

**Method:**  
`DELETE`

**Endpoint:**  
`/api/v1/admin/shifts/{shift_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shifts/{shift_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `shift_id` | integer | Yes | `2` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`DELETE https://register.ampecportal.com/api/v1/admin/shifts/2`

**Success Status:**

`204 No Content`

**Success Response Fields:**

No response body.

**Success Response Example:**

No content.

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_not_found | Shift not found |
| 409 | shift_has_history | Assignment/override history exists; deactivate instead |
| 409 | shift_delete_conflict | Database conflict/in use |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Only a shift with no assignment or override history can be permanently deleted. Otherwise `shift_has_history` is returned and Admin should deactivate it with PATCH.

## 12. Shift Assignments

------------------------------------------------------------
### API: Create Shift Assignment
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/admin/shift-assignments`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-assignments`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Pagination:** Numeric ID cursor, descending ID. `limit` 1..100, default 50. Response `next_cursor_id`.

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| user_id | integer | Yes | No | min: `1.0` | — |
| shift_id | integer | Yes | No | min: `1.0` | — |
| effective_from | date | Yes | No | — | — |
| effective_to | date \| null | No | Yes | — | — |
| monday_on | boolean | No | No | — | — |
| tuesday_on | boolean | No | No | — | — |
| wednesday_on | boolean | No | No | — | — |
| thursday_on | boolean | No | No | — | — |
| friday_on | boolean | No | No | — | — |
| saturday_on | boolean | No | No | — | — |
| sunday_on | boolean | No | No | — | — |

Example request body:

```json
{
  "user_id": 25,
  "shift_id": 2,
  "effective_from": "2026-09-01",
  "effective_to": null,
  "monday_on": true,
  "tuesday_on": true,
  "wednesday_on": true,
  "thursday_on": true,
  "friday_on": true,
  "saturday_on": false,
  "sunday_on": false
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/admin/shift-assignments`

**Success Status:**

`201 Created`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| shift_id | integer | No | — |
| effective_from | date | No | — |
| effective_to | date \| null | Yes | — |
| monday_on | boolean | No | — |
| tuesday_on | boolean | No | — |
| wednesday_on | boolean | No | — |
| thursday_on | boolean | No | — |
| friday_on | boolean | No | — |
| saturday_on | boolean | No | — |
| sunday_on | boolean | No | — |
| is_active | boolean | No | — |
| created_by_user_id | integer \| null | Yes | — |
| updated_by_user_id | integer \| null | Yes | — |
| created_at | object | No | — |
| updated_at | object | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "shift_id": 2,
  "effective_from": "2026-09-01",
  "effective_to": null,
  "monday_on": true,
  "tuesday_on": true,
  "wednesday_on": true,
  "thursday_on": true,
  "friday_on": true,
  "saturday_on": false,
  "sunday_on": false,
  "is_active": true,
  "created_by_user_id": 1,
  "updated_by_user_id": 1,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_assignment_user_not_found | Employee not found |
| 409 | shift_assignment_user_inactive | Inactive employee cannot receive assignment |
| 404 | shift_not_found | Shift not found |
| 409 | shift_inactive | Inactive shift cannot be assigned |
| 422 | invalid_shift_assignment_dates | effective_to is before effective_from |
| 409 | shift_assignment_conflict | Active assignment period overlaps another or DB conflict |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Assignments use inclusive effective date ranges. `effective_to=null` means ongoing.
- Overlap protection applies to active assignment date ranges for the same user, independent of which weekday flags are On.
- All weekday flags default to `false`; the service does not require at least one On day. Create always sets `is_active=true`.

------------------------------------------------------------
### API: List Shift Assignments
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/shift-assignments`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-assignments`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `limit` | integer | No | min: `1`; max: `100` | 50 | `50` | Maximum number of rows to return. |
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Filter/pagination parameter. |
| `user_id` | integer \| null | No | min: `1` | null/none | `25` | Optional employee filter. |
| `shift_id` | integer \| null | No | min: `1` | null/none | `2` | Optional Shift filter. |
| `active` | boolean \| null | No | — | null/none | `true` | Filter/pagination parameter. |

**Pagination:** Numeric ID cursor, descending ID. `limit` 1..100, default 50. Response `next_cursor_id`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/shift-assignments?limit=50`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<ShiftAssignmentPublic> | No | — |
| items[].id | integer | No | — |
| items[].user_id | integer | No | — |
| items[].shift_id | integer | No | — |
| items[].effective_from | date | No | — |
| items[].effective_to | date \| null | Yes | — |
| items[].monday_on | boolean | No | — |
| items[].tuesday_on | boolean | No | — |
| items[].wednesday_on | boolean | No | — |
| items[].thursday_on | boolean | No | — |
| items[].friday_on | boolean | No | — |
| items[].saturday_on | boolean | No | — |
| items[].sunday_on | boolean | No | — |
| items[].is_active | boolean | No | — |
| items[].created_by_user_id | integer \| null | Yes | — |
| items[].updated_by_user_id | integer \| null | Yes | — |
| items[].created_at | object | No | — |
| items[].updated_at | object | No | — |
| limit | integer | No | — |
| has_more | boolean | No | — |
| next_cursor_id | integer \| null | Yes | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "id": 1,
      "user_id": 25,
      "shift_id": 2,
      "effective_from": "2026-09-01",
      "effective_to": null,
      "monday_on": true,
      "tuesday_on": true,
      "wednesday_on": true,
      "thursday_on": true,
      "friday_on": true,
      "saturday_on": false,
      "sunday_on": false,
      "is_active": false,
      "created_by_user_id": 1,
      "updated_by_user_id": 1,
      "created_at": "2026-09-01T00:00:00Z",
      "updated_at": "2026-09-11T00:00:00Z"
    }
  ],
  "limit": 50,
  "has_more": false,
  "next_cursor_id": null
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Get Shift Assignment
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/shift-assignments/{assignment_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-assignments/{assignment_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `assignment_id` | integer | Yes | `7` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/shift-assignments/7`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| shift_id | integer | No | — |
| effective_from | date | No | — |
| effective_to | date \| null | Yes | — |
| monday_on | boolean | No | — |
| tuesday_on | boolean | No | — |
| wednesday_on | boolean | No | — |
| thursday_on | boolean | No | — |
| friday_on | boolean | No | — |
| saturday_on | boolean | No | — |
| sunday_on | boolean | No | — |
| is_active | boolean | No | — |
| created_by_user_id | integer \| null | Yes | — |
| updated_by_user_id | integer \| null | Yes | — |
| created_at | object | No | — |
| updated_at | object | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "shift_id": 2,
  "effective_from": "2026-09-01",
  "effective_to": null,
  "monday_on": true,
  "tuesday_on": true,
  "wednesday_on": true,
  "thursday_on": true,
  "friday_on": true,
  "saturday_on": false,
  "sunday_on": false,
  "is_active": false,
  "created_by_user_id": 1,
  "updated_by_user_id": 1,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_assignment_not_found | Assignment not found |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Update Shift Assignment
------------------------------------------------------------

**Method:**  
`PATCH`

**Endpoint:**  
`/api/v1/admin/shift-assignments/{assignment_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-assignments/{assignment_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `assignment_id` | integer | Yes | `7` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| shift_id | integer \| null | No | Yes | min: `1.0` | — |
| effective_from | date \| null | No | Yes | — | — |
| effective_to | date \| null | No | Yes | — | — |
| monday_on | boolean \| null | No | Yes | — | — |
| tuesday_on | boolean \| null | No | Yes | — | — |
| wednesday_on | boolean \| null | No | Yes | — | — |
| thursday_on | boolean \| null | No | Yes | — | — |
| friday_on | boolean \| null | No | Yes | — | — |
| saturday_on | boolean \| null | No | Yes | — | — |
| sunday_on | boolean \| null | No | Yes | — | — |
| is_active | boolean \| null | No | Yes | — | — |

Example request body:

```json
{
  "shift_id": 2,
  "effective_from": "2026-09-01",
  "effective_to": null,
  "monday_on": true,
  "tuesday_on": true,
  "wednesday_on": true,
  "thursday_on": true,
  "friday_on": true,
  "saturday_on": false,
  "sunday_on": false,
  "is_active": false
}
```

**Example Request:**

`PATCH https://register.ampecportal.com/api/v1/admin/shift-assignments/7`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| shift_id | integer | No | — |
| effective_from | date | No | — |
| effective_to | date \| null | Yes | — |
| monday_on | boolean | No | — |
| tuesday_on | boolean | No | — |
| wednesday_on | boolean | No | — |
| thursday_on | boolean | No | — |
| friday_on | boolean | No | — |
| saturday_on | boolean | No | — |
| sunday_on | boolean | No | — |
| is_active | boolean | No | — |
| created_by_user_id | integer \| null | Yes | — |
| updated_by_user_id | integer \| null | Yes | — |
| created_at | object | No | — |
| updated_at | object | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "shift_id": 2,
  "effective_from": "2026-09-01",
  "effective_to": null,
  "monday_on": true,
  "tuesday_on": true,
  "wednesday_on": true,
  "thursday_on": true,
  "friday_on": true,
  "saturday_on": false,
  "sunday_on": false,
  "is_active": false,
  "created_by_user_id": 1,
  "updated_by_user_id": 1,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_assignment_not_found | Assignment not found |
| 422 | shift_assignment_shift_required | Explicit null shift_id not allowed |
| 422 | shift_assignment_start_required | Explicit null effective_from not allowed |
| 422 | shift_assignment_active_required | Explicit null is_active not allowed |
| 422 | shift_assignment_day_required | Explicit null weekday flag not allowed |
| 422 | invalid_shift_assignment_dates | effective_to is before effective_from |
| 404 | shift_not_found | Replacement shift not found |
| 409 | shift_inactive | Replacement/reactivated shift is inactive |
| 409 | shift_assignment_conflict | Active assignment overlaps another or DB conflict |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- `user_id` cannot be changed by this endpoint. `effective_to:null` explicitly clears the end date.
- An inactive/deactivated shift can remain referenced by an unchanged historical assignment, but moving to a shift or reactivating an assignment requires that shift to be active.
- An empty `{}` returns the existing assignment unchanged.

------------------------------------------------------------
### API: Delete Shift Assignment
------------------------------------------------------------

**Method:**  
`DELETE`

**Endpoint:**  
`/api/v1/admin/shift-assignments/{assignment_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-assignments/{assignment_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `assignment_id` | integer | Yes | `7` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`DELETE https://register.ampecportal.com/api/v1/admin/shift-assignments/7`

**Success Status:**

`204 No Content`

**Success Response Fields:**

No response body.

**Success Response Example:**

No content.

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_assignment_not_found | Assignment not found |
| 409 | shift_assignment_delete_conflict | Database conflict while deleting |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- **Current implemented rule:** Admin may permanently delete future, current, already-started, and historical assignments. Success is HTTP 204.
- The old `shift_assignment_has_history` restriction is not present in the service.

## 13. Shift Overrides

------------------------------------------------------------
### API: Create Shift Override
------------------------------------------------------------

**Method:**  
`POST`

**Endpoint:**  
`/api/v1/admin/shift-overrides`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-overrides`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Pagination:** Numeric ID cursor, descending ID. `limit` 1..100, default 50. Response `next_cursor_id`.

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| user_id | integer | Yes | No | min: `1.0` | — |
| override_date | date | Yes | No | — | — |
| override_type | ShiftOverrideType | Yes | No | allowed: `on`, `off`, `shift_change` | — |
| override_type | ShiftOverrideType | Yes | No | allowed: `on`, `off`, `shift_change` | — |
| shift_id | integer \| null | No | Yes | min: `1.0` | — |
| reason | string \| null | No | Yes | max length: `500` | — |

Example request body:

```json
{
  "user_id": 25,
  "override_date": "2026-09-12",
  "override_type": "off",
  "shift_id": null,
  "reason": "Roster change"
}
```

**Example Request:**

`POST https://register.ampecportal.com/api/v1/admin/shift-overrides`

**Success Status:**

`201 Created`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| override_date | date | No | — |
| override_type | ShiftOverrideType | No | — |
| override_type | ShiftOverrideType | No | — |
| shift_id | integer \| null | Yes | — |
| reason | string \| null | Yes | — |
| created_by_user_id | integer \| null | Yes | — |
| updated_by_user_id | integer \| null | Yes | — |
| created_at | object | No | — |
| updated_at | object | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "override_date": "2026-09-12",
  "override_type": "off",
  "shift_id": 2,
  "reason": "Annual leave",
  "created_by_user_id": 1,
  "updated_by_user_id": 1,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_override_user_not_found | Employee not found |
| 409 | shift_override_user_inactive | Inactive employee cannot receive override |
| 422 | shift_override_shift_not_allowed | off requires shift_id empty |
| 422 | shift_override_shift_required | on/shift_change requires shift_id |
| 404 | shift_not_found | Shift not found |
| 409 | shift_inactive | Selected shift inactive |
| 409 | shift_override_conflict | Override already exists for employee/date or DB conflict |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Override values are exactly `on`, `off`, `shift_change`.
- `off` requires `shift_id=null/omitted`. `on` and `shift_change` require an active `shift_id`.
- Only one override may exist per employee/date.

------------------------------------------------------------
### API: List Shift Overrides
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/shift-overrides`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-overrides`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `limit` | integer | No | min: `1`; max: `100` | 50 | `50` | Maximum number of rows to return. |
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Filter/pagination parameter. |
| `user_id` | integer \| null | No | min: `1` | null/none | `25` | Filter/pagination parameter. |
| `start_date` | date \| null | No | — | null/none | `2026-09-01` | Optional override range start. |
| `end_date` | date \| null | No | — | null/none | `2026-09-30` | Optional override range end. |

**Pagination:** Numeric ID cursor, descending ID. `limit` 1..100, default 50. Response `next_cursor_id`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/shift-overrides?limit=50`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<ShiftDayOverridePublic> | No | — |
| items[].id | integer | No | — |
| items[].user_id | integer | No | — |
| items[].override_date | date | No | — |
| items[].override_type | ShiftOverrideType | No | — |
| items[].override_type | ShiftOverrideType | No | — |
| items[].shift_id | integer \| null | Yes | — |
| items[].reason | string \| null | Yes | — |
| items[].created_by_user_id | integer \| null | Yes | — |
| items[].updated_by_user_id | integer \| null | Yes | — |
| items[].created_at | object | No | — |
| items[].updated_at | object | No | — |
| limit | integer | No | — |
| has_more | boolean | No | — |
| next_cursor_id | integer \| null | Yes | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "id": 1,
      "user_id": 25,
      "override_date": "2026-09-12",
      "override_type": "off",
      "shift_id": 2,
      "reason": "Annual leave",
      "created_by_user_id": 1,
      "updated_by_user_id": 1,
      "created_at": "2026-09-01T00:00:00Z",
      "updated_at": "2026-09-11T00:00:00Z"
    }
  ],
  "limit": 50,
  "has_more": false,
  "next_cursor_id": null
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 422 | invalid_shift_override_date_range | end_date is before start_date |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Get Shift Override
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/shift-overrides/{override_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-overrides/{override_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `override_id` | integer | Yes | `9` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/shift-overrides/9`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| override_date | date | No | — |
| override_type | ShiftOverrideType | No | — |
| override_type | ShiftOverrideType | No | — |
| shift_id | integer \| null | Yes | — |
| reason | string \| null | Yes | — |
| created_by_user_id | integer \| null | Yes | — |
| updated_by_user_id | integer \| null | Yes | — |
| created_at | object | No | — |
| updated_at | object | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "override_date": "2026-09-12",
  "override_type": "off",
  "shift_id": 2,
  "reason": "Annual leave",
  "created_by_user_id": 1,
  "updated_by_user_id": 1,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_override_not_found | Override not found |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Update Shift Override
------------------------------------------------------------

**Method:**  
`PATCH`

**Endpoint:**  
`/api/v1/admin/shift-overrides/{override_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-overrides/{override_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `override_id` | integer | Yes | `9` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

| Field | Type | Required | Nullable | Validation / Allowed Values | Description |
|---|---|---|---|---|---|
| override_type | ShiftOverrideType \| null | No | Yes | allowed: `on`, `off`, `shift_change` | — |
| override_type | ShiftOverrideType \| null | No | Yes | allowed: `on`, `off`, `shift_change` | — |
| shift_id | integer \| null | No | Yes | min: `1.0` | — |
| reason | string \| null | No | Yes | max length: `500` | — |

Example request body:

```json
{
  "override_type": "off",
  "shift_id": 2,
  "reason": "Annual leave"
}
```

**Example Request:**

`PATCH https://register.ampecportal.com/api/v1/admin/shift-overrides/9`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| override_date | date | No | — |
| override_type | ShiftOverrideType | No | — |
| override_type | ShiftOverrideType | No | — |
| shift_id | integer \| null | Yes | — |
| reason | string \| null | Yes | — |
| created_by_user_id | integer \| null | Yes | — |
| updated_by_user_id | integer \| null | Yes | — |
| created_at | object | No | — |
| updated_at | object | No | — |

**Success Response Example:**

```json
{
  "id": 1,
  "user_id": 25,
  "override_date": "2026-09-12",
  "override_type": "off",
  "shift_id": 2,
  "reason": "Annual leave",
  "created_by_user_id": 1,
  "updated_by_user_id": 1,
  "created_at": "2026-09-01T00:00:00Z",
  "updated_at": "2026-09-11T00:00:00Z"
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_override_not_found | Override not found |
| 422 | shift_override_type_required | Explicit null override_type not allowed |
| 422 | shift_override_shift_not_allowed | off requires shift_id empty |
| 422 | shift_override_shift_required | on/shift_change requires shift_id |
| 404 | shift_not_found | Selected shift not found |
| 409 | shift_inactive | Selected shift inactive |
| 409 | shift_override_conflict | Database conflict while updating |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- `user_id` and `override_date` are not editable.
- When changing a previously shift-bearing override to `off`, include `"shift_id": null`; otherwise the existing shift_id remains and validation rejects the final combination.
- An empty `{}` returns the existing override unchanged.

------------------------------------------------------------
### API: Delete Shift Override
------------------------------------------------------------

**Method:**  
`DELETE`

**Endpoint:**  
`/api/v1/admin/shift-overrides/{override_id}`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-overrides/{override_id}`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

| Parameter | Type | Required | Example | Description |
|---|---|---|---|---|
| `override_id` | integer | Yes | `9` | Path identifier. |

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`DELETE https://register.ampecportal.com/api/v1/admin/shift-overrides/9`

**Success Status:**

`204 No Content`

**Success Response Fields:**

No response body.

**Success Response Example:**

No content.

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 404 | shift_override_not_found | Override not found |
| 409 | shift_override_delete_conflict | Database conflict while deleting |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Permanent deletion resets that day to the normal schedule (assignment/Off calculation). Success is 204.

## 14. Weekly Shift Roster

------------------------------------------------------------
### API: Get Weekly Shift Roster
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/shift-roster`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/shift-roster`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `week_start` | date | Yes | — | null/none | `2026-09-07` | Any date inside the required week. The backend automatically normalizes the value to Monday. |

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/shift-roster?week_start=2026-09-07`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| week_start | date | No | — |
| week_end | date | No | — |
| operators | array<ShiftRosterOperator> | No | — |
| operators[].user_id | integer | No | — |
| operators[].employee_no | string | No | — |
| operators[].username | string | No | — |
| operators[].full_name | string | No | — |
| operators[].department | string \| null | Yes | — |
| operators[].position | string \| null | Yes | — |
| operators[].days | array<ShiftRosterDay> | No | — |
| operators[].days[].date | date | No | — |
| operators[].days[].weekday | string | No | — |
| operators[].days[].status | ShiftRosterStatus | No | — |
| operators[].days[].status | ShiftRosterStatus | No | — |
| operators[].days[].display | string | No | — |
| operators[].days[].shift_id | integer \| null | Yes | — |
| operators[].days[].shift_name | string \| null | Yes | — |
| operators[].days[].start_time | time \| null | Yes | — |
| operators[].days[].end_time | time \| null | Yes | — |
| operators[].days[].assignment_id | integer \| null | Yes | — |
| operators[].days[].override_id | integer \| null | Yes | — |
| operators[].days[].leave_request_id | integer \| null | Yes | — |
| operators[].days[].leave_type | LeaveType \| null | Yes | — |
| operators[].days[].leave_type | LeaveType \| null | Yes | — |
| operators[].days[].attendance_status | string \| null | Yes | — |
| operators[].days[].first_check_in_at | object \| null | Yes | — |
| operators[].days[].last_check_out_at | object \| null | Yes | — |

**Success Response Example:**

```json
{
  "week_start": "2026-09-07",
  "week_end": "2026-09-13",
  "operators": [
    {
      "user_id": 25,
      "employee_no": "EMP0025",
      "username": "j.smith",
      "full_name": "John Smith",
      "department": "Operations",
      "position": "Technician",
      "days": [
        {
          "date": "2026-09-11",
          "weekday": "monday",
          "status": "on",
          "display": "On",
          "shift_id": 2,
          "shift_name": "8am - 5pm",
          "start_time": "08:00:00",
          "end_time": "17:00:00",
          "assignment_id": 7,
          "override_id": 9,
          "leave_request_id": 21,
          "leave_type": "annual_leave",
          "attendance_status": null,
          "first_check_in_at": null,
          "last_check_out_at": null
        }
      ]
    }
  ]
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- The supplied date may be any date in the requested week; the backend normalizes it to Monday and returns Monday-Sunday.
- Priority is: 1) approved Leave, 2) Day Override, 3) Normal Shift Assignment, 4) Off.
- Attendance is **not** used to infer scheduled On/Off. Current response attendance fields are present but populated as null.
- Leave display mapping: annual_leave=`A/L`, sick_leave=`S/L`, casual_leave=`C/L`, others=`Leave`.
- Roster membership is based on active users with an assignment intersecting the week or an override in the week; it does not require `role=operator` because role is authorization, not job title.

## 15. Other APIs Found

------------------------------------------------------------
### API: Service Root
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/`

**Production URL:**  
`https://register.ampecportal.com/`

**Authentication:**  
None

**Allowed Roles:**  
Public

**Headers:**

```http
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| success | boolean | No | Always true on success |
| project | string | No | `Ampec Register` |
| service | string | No | Configured application name |
| environment | string | No | Configured application environment |
| api_version | string | No | `v1` |

**Success Response Example:**

```json
{"success": true, "project": "Ampec Register", "service": "Ampec Register", "environment": "production", "api_version": "v1"}
```

**Errors:**

No endpoint-specific business error is raised by current service code beyond framework/server failures.

------------------------------------------------------------
### API: Liveness Check
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/health/live`

**Production URL:**  
`https://register.ampecportal.com/health/live`

**Authentication:**  
None

**Allowed Roles:**  
Public

**Headers:**

```http
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/health/live`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| status | string | No | `ok` |

**Success Response Example:**

```json
{"status": "ok"}
```

**Errors:**

No endpoint-specific business error is raised by current service code beyond framework/server failures.

------------------------------------------------------------
### API: Readiness Check
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/health/ready`

**Production URL:**  
`https://register.ampecportal.com/health/ready`

**Authentication:**  
None

**Allowed Roles:**  
Public

**Headers:**

```http
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/health/ready`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| status | string | No | `ready` |
| database | string | No | `ok` |

**Success Response Example:**

```json
{"status": "ready", "database": "ok"}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 503 | database_unavailable | Database is not ready |

Error response envelope example:

```json
{
  "error": {
    "code": "database_unavailable",
    "message": "Database is not ready",
    "details": null
  },
  "request_id": "req-example-123"
}
```

------------------------------------------------------------
### API: Backward-Compatible Health Check
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/health`

**Production URL:**  
`https://register.ampecportal.com/health`

**Authentication:**  
None

**Allowed Roles:**  
Public

**Headers:**

```http
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

None

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/health`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| status | string | No | `ready` |
| database | string | No | `ok` |

**Success Response Example:**

```json
{"status": "ready", "database": "ok"}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 503 | database_unavailable | Database is not ready |

Error response envelope example:

```json
{
  "error": {
    "code": "database_unavailable",
    "message": "Database is not ready",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Backward-compatible short health endpoint used by the current cPanel smoke test; behavior is the same as `/health/ready`.

------------------------------------------------------------
### API: List Audit Events
------------------------------------------------------------

**Method:**  
`GET`

**Endpoint:**  
`/api/v1/admin/audit`

**Production URL:**  
`https://register.ampecportal.com/api/v1/admin/audit`

**Authentication:**  
Bearer Access Token

**Allowed Roles:**  
admin

**Headers:**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Path Parameters:**

None

**Query Parameters:**

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor` | string \| null | No | — | null/none | `aWQ6NTA` | Filter/pagination parameter. |
| `event_type` | string \| null | No | max length: `80` | null/none | `attendance.check_in` | Filter/pagination parameter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

**Pagination:** Opaque Base64 URL-safe ID cursor, descending ID. `limit` defaults 50, capped at 200. Response `next_cursor`.

**Request Body:**

None

**Example Request:**

`GET https://register.ampecportal.com/api/v1/admin/audit?cursor=example`

**Success Status:**

`200 OK`

**Success Response Fields:**

| Response Field | Type | Nullable | Description |
|---|---|---|---|
| items | array<AuditEventPublic> | No | — |
| items[].id | integer | No | — |
| items[].event_type | string | No | — |
| items[].actor_user_id | integer \| null | Yes | — |
| items[].actor_type | string | No | — |
| items[].target_type | string \| null | Yes | — |
| items[].target_id | string \| null | Yes | — |
| items[].request_id | string \| null | Yes | — |
| items[].ip_address | string \| null | Yes | — |
| items[].user_agent | string \| null | Yes | — |
| items[].metadata_json | object \| null | Yes | — |
| items[].created_at | date-time | No | — |
| next_cursor | string \| null | Yes | — |
| has_more | boolean | No | — |
| limit | integer | No | — |

**Success Response Example:**

```json
{
  "items": [
    {
      "id": 1,
      "event_type": "attendance.check_in",
      "actor_user_id": 1,
      "actor_type": "user",
      "target_type": "attendance",
      "target_id": "43",
      "request_id": "req-example-123",
      "ip_address": "203.0.113.10",
      "user_agent": "AmpecConnect/1.0",
      "metadata_json": {
        "example": "value"
      },
      "created_at": "2026-09-01T00:00:00Z"
    }
  ],
  "next_cursor": null,
  "has_more": false,
  "limit": 50
}
```

**Errors:**

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | Bearer authentication is required |
| 401 | token_expired | Authentication token has expired |
| 401 | invalid_token | Authentication token is invalid |
| 401 | invalid_token_type | Authentication token type is invalid |
| 401 | invalid_token_subject | Access token subject is invalid |
| 401 | inactive_user | User account is inactive |
| 403 | insufficient_permissions | Authenticated user role is not allowed |
| 400 | invalid_cursor | Opaque pagination cursor is invalid |
| 422 | validation_error | FastAPI/Pydantic request, query, or path validation failed |

Error response envelope example:

```json
{
  "error": {
    "code": "authentication_required",
    "message": "Bearer authentication is required",
    "details": null
  },
  "request_id": "req-example-123"
}
```

**Notes / Special Behaviour:**

- Admin-only audit history, newest IDs first. `event_type` is an exact equality filter. Cursor is the standard opaque ID cursor.

## 16. Pagination Reference

| Endpoint | Actual pagination contract |
|---|---|
| `/api/v1/attendance/history` | Date cursor. `limit` 1..100, default 10 **business days**. Response `next_before_date`; next request sends `before_date=<next_before_date>`. |
| `/api/v1/admin/users` | Opaque Base64 URL-safe ID cursor (`id:<last_id>`), descending ID. `limit` defaults 50 and is capped at 200. Response `next_cursor`. |
| `/api/v1/admin/attendance` | Opaque Base64 URL-safe ID cursor, descending ID. `limit` defaults 50, capped at 200. Response `next_cursor`. |
| `/api/v1/admin/guests` | Opaque Base64 URL-safe ID cursor, descending ID. `limit` defaults 50, capped at 200. Response `next_cursor`. |
| `/api/v1/admin/audit` | Opaque Base64 URL-safe ID cursor, descending ID. `limit` defaults 50, capped at 200. Response `next_cursor`. |
| `/api/v1/leave-requests` | Numeric ID cursor, descending ID. `limit` defaults 50 via PageLimit (accepted up to 200 by dependency); service internally caps the fetched page to 100. The response currently echoes the originally requested `limit`, so a request such as `limit=150` can return at most 100 items while response `limit` remains 150. Response `next_cursor_id`. |
| `/api/v1/admin/leave-requests` | Numeric ID cursor, descending ID. `limit` defaults 50 via PageLimit (accepted up to 200 by dependency); service internally caps the fetched page to 100. The response currently echoes the originally requested `limit`. Response `next_cursor_id`. |
| `/api/v1/admin/shifts` | Numeric ID cursor, descending ID. `limit` 1..100, default 50. Response `next_cursor_id`. |
| `/api/v1/admin/shift-assignments` | Numeric ID cursor, descending ID. `limit` 1..100, default 50. Response `next_cursor_id`. |
| `/api/v1/admin/shift-overrides` | Numeric ID cursor, descending ID. `limit` 1..100, default 50. Response `next_cursor_id`. |

**Opaque cursor format:** the current helper encodes the string `id:<last_id>` using URL-safe Base64 with padding stripped. Frontends should treat it as opaque and return it unchanged. Invalid opaque cursors return `400 invalid_cursor`.

**Important Leave limit nuance:** Leave list endpoints receive the general `PageLimit` dependency (default 50, accepted up to 200), but the Leave service internally caps the fetched page to 100. The endpoint response still writes the original dependency value into `limit`. Therefore `limit=150` can return at most 100 items while the JSON response still reports `"limit": 150`.

## 17. Query Parameter Reference

### `GET /api/v1/attendance/history`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `limit` | integer | No | min: `1`; max: `100` | 10 | `50` | Maximum number of attendance DAYS to return. This is not the number of individual sessions. |
| `before_date` | date \| null | No | — | null/none | `2026-09-01` | Date cursor for older attendance history. Returns attendance days before this date. Format: YYYY-MM-DD. |

### `GET /api/v1/leave-requests`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Leave Request ID returned as next_cursor_id from the previous response. |
| `status` | LeaveRequestStatus \| null | No | pending, approved, rejected, cancelled | null/none | `checked_out` | Optional Leave Request status filter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

### `GET /api/v1/admin/leave-calendar`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `start_date` | date | Yes | — | null/none | `2026-09-01` | Inclusive first date of the Leave Calendar range. Example: 2026-08-01 |
| `end_date` | date | Yes | — | null/none | `2026-09-30` | Inclusive final date of the Leave Calendar range. Example: 2026-08-31 |

### `GET /api/v1/admin/users`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor` | string \| null | No | — | null/none | `aWQ6NTA` | Filter/pagination parameter. |
| `active` | boolean \| null | No | — | null/none | `true` | Filter/pagination parameter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

### `GET /api/v1/admin/attendance`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor` | string \| null | No | — | null/none | `aWQ6NTA` | Filter/pagination parameter. |
| `status` | AttendanceStatus \| null | No | checked_in, checked_out, missing_clock_out | null/none | `checked_out` | Optional attendance status filter. Supported values: checked_in, checked_out, missing_clock_out. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

### `GET /api/v1/admin/guests`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor` | string \| null | No | — | null/none | `aWQ6NTA` | Filter/pagination parameter. |
| `status` | GuestStatus \| null | No | registered, checked_in, checked_out, cancelled | null/none | `checked_out` | Filter/pagination parameter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

### `GET /api/v1/admin/leave-requests`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Leave Request ID returned as next_cursor_id from the previous response. |
| `status` | LeaveRequestStatus \| null | No | pending, approved, rejected, cancelled | null/none | `checked_out` | Filter/pagination parameter. |
| `user_id` | integer \| null | No | min: `1` | null/none | `25` | Filter/pagination parameter. |
| `leave_type` | LeaveType \| null | No | sick_leave, annual_leave, casual_leave, others | null/none | `annual_leave` | Filter/pagination parameter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

### `GET /api/v1/admin/shifts`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `limit` | integer | No | min: `1`; max: `100` | 50 | `50` | Maximum number of rows to return. |
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Return records with IDs lower than this cursor. |
| `active` | boolean \| null | No | — | null/none | `true` | Optional active/inactive filter. |

### `GET /api/v1/admin/shift-assignments`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `limit` | integer | No | min: `1`; max: `100` | 50 | `50` | Maximum number of rows to return. |
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Filter/pagination parameter. |
| `user_id` | integer \| null | No | min: `1` | null/none | `25` | Optional employee filter. |
| `shift_id` | integer \| null | No | min: `1` | null/none | `2` | Optional Shift filter. |
| `active` | boolean \| null | No | — | null/none | `true` | Filter/pagination parameter. |

### `GET /api/v1/admin/shift-overrides`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `limit` | integer | No | min: `1`; max: `100` | 50 | `50` | Maximum number of rows to return. |
| `cursor_id` | integer \| null | No | min: `1` | null/none | `50` | Filter/pagination parameter. |
| `user_id` | integer \| null | No | min: `1` | null/none | `25` | Filter/pagination parameter. |
| `start_date` | date \| null | No | — | null/none | `2026-09-01` | Optional override range start. |
| `end_date` | date \| null | No | — | null/none | `2026-09-30` | Optional override range end. |

### `GET /api/v1/admin/shift-roster`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `week_start` | date | Yes | — | null/none | `2026-09-07` | Any date inside the required week. The backend automatically normalizes the value to Monday. |

### `GET /api/v1/admin/audit`

| Query Parameter | Type | Required | Allowed Values / Constraints | Default | Example | Meaning |
|---|---|---|---|---|---|---|
| `cursor` | string \| null | No | — | null/none | `aWQ6NTA` | Filter/pagination parameter. |
| `event_type` | string \| null | No | max length: `80` | null/none | `attendance.check_in` | Filter/pagination parameter. |
| `limit` | integer \| null | No | min: `1` | 50 (via PageLimit) | `50` | Filter/pagination parameter. |

## 18. Common Response Models

### Error envelope

All `AppError`, request-validation, and Starlette/FastAPI HTTP errors are normalized into this JSON shape:

```json
{
  "error": {
    "code": "error_code",
    "message": "Human-readable message",
    "details": null
  },
  "request_id": "request-id-or-null"
}
```

Request validation failures use HTTP 422, code `validation_error`, message `Request validation failed`, and `details` is the JSON-safe Pydantic error list. Starlette/FastAPI `HTTPException` uses code `http_error`.

### `UserPublic`

| Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| employee_no | string | No | — |
| username | string | No | — |
| email | string \| null | Yes | — |
| full_name | string | No | — |
| department | string \| null | Yes | — |
| position | string \| null | Yes | — |
| access_page | string | No | — |
| role | string | No | — |
| is_active | boolean | No | — |
| last_login_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |

### `AttendancePublic`

| Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| status | string | No | — |
| check_in_at | date-time | No | — |
| check_out_at | date-time \| null | Yes | — |
| check_in_latitude | string | No | — |
| check_in_longitude | string | No | — |
| check_in_accuracy | string \| null | Yes | — |
| check_in_distance | string | No | — |
| check_out_latitude | string \| null | Yes | — |
| check_out_longitude | string \| null | Yes | — |
| check_out_accuracy | string \| null | Yes | — |
| check_out_distance | string \| null | Yes | — |

### `GuestPublic`

| Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| full_name | string | No | — |
| company_name | string | No | — |
| reason | string | No | — |
| host_name | string \| null | Yes | — |
| status | string | No | — |
| check_in_at | date-time \| null | Yes | — |
| check_out_at | date-time \| null | Yes | — |
| check_in_latitude | string \| null | Yes | — |
| check_in_longitude | string \| null | Yes | — |
| check_in_accuracy | string \| null | Yes | — |
| check_in_distance | string \| null | Yes | — |
| check_out_latitude | string \| null | Yes | — |
| check_out_longitude | string \| null | Yes | — |
| check_out_accuracy | string \| null | Yes | — |
| check_out_distance | string \| null | Yes | — |
| created_at | date-time | No | — |

### `LeaveRequestPublic`

| Field | Type | Nullable | Description |
|---|---|---|---|
| id | integer | No | — |
| user_id | integer | No | — |
| leave_type | LeaveType | No | — |
| leave_type | LeaveType | No | — |
| other_leave_type | string \| null | Yes | — |
| reason | string \| null | Yes | — |
| start_date | date | No | — |
| end_date | date | No | — |
| total_days | integer | No | — |
| status | LeaveRequestStatus | No | — |
| status | LeaveRequestStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| certificate_status | LeaveCertificateStatus | No | — |
| submitted_at | date-time | No | — |
| approved_by_user_id | integer \| null | Yes | — |
| approved_at | date-time \| null | Yes | — |
| rejected_by_user_id | integer \| null | Yes | — |
| rejected_at | date-time \| null | Yes | — |
| rejection_reason | string \| null | Yes | — |
| cancelled_at | date-time \| null | Yes | — |
| created_at | date-time | No | — |
| updated_at | date-time | No | — |
| applicant | LeaveApplicantPublic | No | — |
| applicant.id | integer | No | — |
| applicant.employee_no | string | No | — |
| applicant.username | string | No | — |
| applicant.full_name | string | No | — |
| applicant.department | string \| null | Yes | — |
| applicant.position | string \| null | Yes | — |
| dates | array<LeaveRequestDatePublic> | No | — |
| dates[].id | integer | No | — |
| dates[].leave_date | date | No | — |
| attachments | array<LeaveAttachmentPublic> | No | — |
| attachments[].id | integer | No | — |
| attachments[].leave_request_id | integer | No | — |
| attachments[].uploaded_by_user_id | integer \| null | Yes | — |
| attachments[].attachment_type | string | No | — |
| attachments[].original_file_name | string | No | — |
| attachments[].content_type | string | No | — |
| attachments[].file_size_bytes | integer | No | — |
| attachments[].uploaded_at | date-time | No | — |
| attachments[].created_at | date-time | No | — |

## 19. Error Code Reference

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | authentication_required | User Bearer token missing/wrong scheme |
| 401 | guest_authentication_required | Guest Bearer token missing/wrong scheme |
| 401 | token_expired | JWT expired |
| 401 | invalid_token | JWT invalid |
| 401 | invalid_token_type | Wrong JWT token type |
| 401 | invalid_token_subject | Invalid user/refresh subject |
| 401 | invalid_guest_token | Invalid guest token subject/JTI/visit |
| 401 | inactive_user | Account inactive |
| 403 | insufficient_permissions | Authenticated role not allowed |
| 400 | invalid_cursor | Opaque cursor invalid |
| 422 | validation_error | Request/query/path validation failed |
| 429 | rate_limit_exceeded | Rate limit exceeded |
| 503 | rate_limiter_unavailable | Rate limiter unavailable when configured fail-closed |
| 503 | database_unavailable | Readiness database query failed |
| 503 | geofence_not_configured | Site coordinates missing |
| 422 | gps_accuracy_too_low | GPS accuracy worse than configured maximum |
| 403 | outside_geofence | Outside allowed radius |

### Module/business error codes

| HTTP | Backend Code | Meaning |
|---|---|---|
| 401 | invalid_credentials | Username/password incorrect or account inactive |
| 401 | invalid_refresh_family | Refresh-token family mismatch |
| 401 | invalid_refresh_token | Refresh token not recognized or hash/user mismatch |
| 401 | refresh_token_expired | Persisted refresh token expired |
| 401 | refresh_token_reused | Rotated/revoked refresh token reused; family revoked |
| 403 | admin_required | Defensive Leave service guard requires administrator role; normal router role checks usually return insufficient_permissions first |
| 404 | attendance_not_found | Attendance record not found |
| 404 | attendance_user_not_found | Associated user not found |
| 404 | guest_not_found | Guest not found |
| 404 | leave_attachment_file_not_found | Physical private file not found |
| 404 | leave_attachment_not_found | Attachment metadata not found |
| 404 | leave_request_not_found | Leave Request not found |
| 404 | shift_assignment_not_found | Assignment not found |
| 404 | shift_assignment_user_not_found | Employee not found |
| 404 | shift_not_found | Selected shift not found |
| 404 | shift_override_not_found | Override not found |
| 404 | shift_override_user_not_found | Employee not found |
| 404 | user_not_found | User not found |
| 409 | already_checked_in | A valid current-day active session already exists |
| 409 | attendance_overlap | Clock Out overlaps another/next session |
| 409 | attendance_state_invalid | Attendance lacks a valid Clock In |
| 409 | attendance_update_conflict | Database update conflict |
| 409 | certificate_not_required | Certificate is only valid for Sick Leave |
| 409 | certificate_upload_conflict | Database conflict while storing certificate |
| 409 | guest_delete_conflict | Related data prevents deletion |
| 409 | guest_state_invalid | Guest is not in checked_in state |
| 409 | guest_update_conflict | Database/data conflict |
| 409 | leave_date_conflict | Pending/approved leave already covers one or more selected dates |
| 409 | leave_request_closed | Certificate cannot be uploaded to rejected/cancelled request |
| 409 | leave_request_conflict | Database conflict while creating request |
| 409 | leave_request_not_pending | Only pending requests can be rejected |
| 409 | not_checked_in | No active attendance exists |
| 409 | shift_assignment_conflict | Active assignment overlaps another or DB conflict |
| 409 | shift_assignment_delete_conflict | Database conflict while deleting |
| 409 | shift_assignment_user_inactive | Inactive employee cannot receive assignment |
| 409 | shift_conflict | Database conflict while updating shift |
| 409 | shift_delete_conflict | Database conflict/in use |
| 409 | shift_has_history | Assignment/override history exists; deactivate instead |
| 409 | shift_inactive | Selected shift inactive |
| 409 | shift_override_conflict | Database conflict while updating |
| 409 | shift_override_delete_conflict | Database conflict while deleting |
| 409 | shift_override_user_inactive | Inactive employee cannot receive override |
| 409 | user_conflict | Updated user conflicts with another account |
| 413 | certificate_too_large | File exceeds 10 MiB |
| 422 | certificate_empty | File is empty |
| 422 | certificate_filename_required | Multipart file has no filename |
| 422 | clock_out_time_required | Historical missing session requires explicit clock_out_at |
| 422 | clock_out_timezone_required | Defensive service validation: Clock Out must include timezone |
| 422 | future_clock_out_not_allowed | Clock Out cannot be in the future |
| 422 | guest_update_empty | No editable field supplied |
| 422 | http_error | end_date before start_date, or inclusive range exceeds 366 days |
| 422 | invalid_certificate_type | Only JPEG, PNG, WebP accepted |
| 422 | invalid_clock_out_time | Clock Out must be after Clock In |
| 422 | invalid_leave_status | Invalid leave status |
| 422 | invalid_leave_type | Invalid leave type |
| 422 | invalid_shift_assignment_dates | effective_to is before effective_from |
| 422 | invalid_shift_override_date_range | end_date is before start_date |
| 422 | leave_dates_invalid | After weekend removal no working date remains |
| 422 | shift_active_state_required | Explicit null is_active not allowed |
| 422 | shift_assignment_active_required | Explicit null is_active not allowed |
| 422 | shift_assignment_day_required | Explicit null weekday flag not allowed |
| 422 | shift_assignment_shift_required | Explicit null shift_id not allowed |
| 422 | shift_assignment_start_required | Explicit null effective_from not allowed |
| 422 | shift_break_minutes_required | Explicit null break_minutes not allowed |
| 422 | shift_end_time_required | Explicit null end_time not allowed |
| 422 | shift_override_shift_not_allowed | off requires shift_id empty |
| 422 | shift_override_shift_required | on/shift_change requires shift_id |
| 422 | shift_override_type_required | Explicit null override_type not allowed |
| 422 | shift_start_time_required | Explicit null start_time not allowed |

## 20. Authorization Matrix

| API | Public / Guest | Employee | Operator | Admin |
|---|---|---|---|---|
| `GET /` | Yes | No | No | No |
| `GET /health/live` | Yes | No | No | No |
| `GET /health/ready` | Yes | No | No | No |
| `GET /health` | Yes | No | No | No |
| `POST /api/v1/auth/login` | Yes | No | No | No |
| `POST /api/v1/auth/refresh` | Yes | No | No | No |
| `POST /api/v1/auth/logout` | Yes | No | No | No |
| `GET /api/v1/auth/me` | No | Yes | Yes | Yes |
| `GET /api/v1/attendance/status` | No | Yes | Yes | Yes |
| `POST /api/v1/attendance/check-in` | No | Yes | Yes | Yes |
| `POST /api/v1/attendance/check-out` | No | Yes | Yes | Yes |
| `GET /api/v1/attendance/history` | No | Yes | Yes | Yes |
| `GET /api/v1/attendance/history/{attendance_date}` | No | Yes | Yes | Yes |
| `POST /api/v1/guests/register` | Yes | No | No | No |
| `GET /api/v1/guests/me` | Guest token | No | No | No |
| `POST /api/v1/guests/check-in` | Guest token | No | No | No |
| `POST /api/v1/guests/check-out` | Guest token | No | No | No |
| `POST /api/v1/leave-requests` | No | Yes | Yes | Yes |
| `GET /api/v1/leave-requests` | No | Yes | Yes | Yes |
| `GET /api/v1/leave-requests/{leave_request_id}` | No | Yes | Yes | Yes |
| `PATCH /api/v1/leave-requests/{leave_request_id}/cancel` | No | Yes | Yes | Yes |
| `POST /api/v1/leave-requests/{leave_request_id}/certificate` | No | Yes | Yes | Yes |
| `GET /api/v1/leave-requests/{leave_request_id}/attachments/{attachment_id}` | No | Yes | Yes | Yes |
| `GET /api/v1/admin/dashboard` | No | No | No | Yes |
| `GET /api/v1/admin/leave-calendar` | No | No | No | Yes |
| `POST /api/v1/admin/users` | No | No | No | Yes |
| `GET /api/v1/admin/users` | No | No | No | Yes |
| `PATCH /api/v1/admin/users/{user_id}` | No | No | No | Yes |
| `GET /api/v1/admin/attendance` | No | No | Yes | Yes |
| `PATCH /api/v1/admin/attendance/{attendance_id}/clock-out` | No | No | No | Yes |
| `GET /api/v1/admin/guests` | No | No | Yes | Yes |
| `PATCH /api/v1/admin/guests/{guest_id}` | No | No | No | Yes |
| `DELETE /api/v1/admin/guests/{guest_id}` | No | No | No | Yes |
| `GET /api/v1/admin/leave-requests` | No | No | No | Yes |
| `GET /api/v1/admin/leave-requests/{leave_request_id}` | No | No | No | Yes |
| `PATCH /api/v1/admin/leave-requests/{leave_request_id}/approve` | No | No | No | Yes |
| `PATCH /api/v1/admin/leave-requests/{leave_request_id}/reject` | No | No | No | Yes |
| `GET /api/v1/admin/leave-requests/{leave_request_id}/attachments/{attachment_id}` | No | No | No | Yes |
| `POST /api/v1/admin/shifts` | No | No | No | Yes |
| `GET /api/v1/admin/shifts` | No | No | No | Yes |
| `GET /api/v1/admin/shifts/{shift_id}` | No | No | No | Yes |
| `PATCH /api/v1/admin/shifts/{shift_id}` | No | No | No | Yes |
| `DELETE /api/v1/admin/shifts/{shift_id}` | No | No | No | Yes |
| `POST /api/v1/admin/shift-assignments` | No | No | No | Yes |
| `GET /api/v1/admin/shift-assignments` | No | No | No | Yes |
| `GET /api/v1/admin/shift-assignments/{assignment_id}` | No | No | No | Yes |
| `PATCH /api/v1/admin/shift-assignments/{assignment_id}` | No | No | No | Yes |
| `DELETE /api/v1/admin/shift-assignments/{assignment_id}` | No | No | No | Yes |
| `POST /api/v1/admin/shift-overrides` | No | No | No | Yes |
| `GET /api/v1/admin/shift-overrides` | No | No | No | Yes |
| `GET /api/v1/admin/shift-overrides/{override_id}` | No | No | No | Yes |
| `PATCH /api/v1/admin/shift-overrides/{override_id}` | No | No | No | Yes |
| `DELETE /api/v1/admin/shift-overrides/{override_id}` | No | No | No | Yes |
| `GET /api/v1/admin/shift-roster` | No | No | No | Yes |
| `GET /api/v1/admin/audit` | No | No | No | Yes |

**Authorization rule:** `role` is the backend authorization field. `access_page` is not consulted by `require_roles`; it is a frontend/page-experience property.

## 21. Frontend Quick Reference

### AUTHENTICATION

```text
POST    /api/v1/auth/login
POST    /api/v1/auth/refresh
POST    /api/v1/auth/logout
GET     /api/v1/auth/me
```

### USER MANAGEMENT

```text
POST    /api/v1/admin/users
GET     /api/v1/admin/users
PATCH   /api/v1/admin/users/{user_id}
```

### ATTENDANCE

```text
GET     /api/v1/attendance/status
POST    /api/v1/attendance/check-in
POST    /api/v1/attendance/check-out
GET     /api/v1/attendance/history
GET     /api/v1/attendance/history/{attendance_date}
```

### ADMIN ATTENDANCE

```text
GET     /api/v1/admin/attendance
PATCH   /api/v1/admin/attendance/{attendance_id}/clock-out
```

### ADMIN DASHBOARD

```text
GET     /api/v1/admin/dashboard
```

### GUEST MANAGEMENT

```text
POST    /api/v1/guests/register
GET     /api/v1/guests/me
POST    /api/v1/guests/check-in
POST    /api/v1/guests/check-out
GET     /api/v1/admin/guests
PATCH   /api/v1/admin/guests/{guest_id}
DELETE  /api/v1/admin/guests/{guest_id}
```

### LEAVE MANAGEMENT (EMPLOYEE)

```text
POST    /api/v1/leave-requests
GET     /api/v1/leave-requests
GET     /api/v1/leave-requests/{leave_request_id}
PATCH   /api/v1/leave-requests/{leave_request_id}/cancel
POST    /api/v1/leave-requests/{leave_request_id}/certificate
GET     /api/v1/leave-requests/{leave_request_id}/attachments/{attachment_id}
```

### LEAVE MANAGEMENT (ADMIN)

```text
GET     /api/v1/admin/leave-requests
GET     /api/v1/admin/leave-requests/{leave_request_id}
PATCH   /api/v1/admin/leave-requests/{leave_request_id}/approve
PATCH   /api/v1/admin/leave-requests/{leave_request_id}/reject
GET     /api/v1/admin/leave-requests/{leave_request_id}/attachments/{attachment_id}
```

### LEAVE CALENDAR

```text
GET     /api/v1/admin/leave-calendar
```

### SHIFT MANAGEMENT

```text
POST    /api/v1/admin/shifts
GET     /api/v1/admin/shifts
GET     /api/v1/admin/shifts/{shift_id}
PATCH   /api/v1/admin/shifts/{shift_id}
DELETE  /api/v1/admin/shifts/{shift_id}
```

### SHIFT ASSIGNMENTS

```text
POST    /api/v1/admin/shift-assignments
GET     /api/v1/admin/shift-assignments
GET     /api/v1/admin/shift-assignments/{assignment_id}
PATCH   /api/v1/admin/shift-assignments/{assignment_id}
DELETE  /api/v1/admin/shift-assignments/{assignment_id}
```

### SHIFT OVERRIDES

```text
POST    /api/v1/admin/shift-overrides
GET     /api/v1/admin/shift-overrides
GET     /api/v1/admin/shift-overrides/{override_id}
PATCH   /api/v1/admin/shift-overrides/{override_id}
DELETE  /api/v1/admin/shift-overrides/{override_id}
```

### WEEKLY SHIFT ROSTER

```text
GET     /api/v1/admin/shift-roster
```

### AUDIT

```text
GET     /api/v1/admin/audit
```

### HEALTH / SERVICE STATUS

```text
GET     /
GET     /health/live
GET     /health/ready
GET     /health
```

## 22. Curl Examples

The examples use placeholders only. Never place production passwords, access tokens, refresh tokens, or guest tokens into source control.

### Service Root

```bash
curl -X GET \
  "https://register.ampecportal.com/"
```

### Liveness Check

```bash
curl -X GET \
  "https://register.ampecportal.com/health/live"
```

### Readiness Check

```bash
curl -X GET \
  "https://register.ampecportal.com/health/ready"
```

### Backward-Compatible Health Check

```bash
curl -X GET \
  "https://register.ampecportal.com/health"
```

### Login

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"j.smith","password":"YOUR_PASSWORD"}'
```

### Refresh Tokens

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/auth/refresh" \
  -H "Content-Type: application/json" \
  -d '{"refresh_token":"YOUR_REFRESH_TOKEN"}'
```

### Logout

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/auth/logout" \
  -H "Content-Type: application/json" \
  -d '{"refresh_token":"YOUR_REFRESH_TOKEN"}'
```

### Get Current User

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/auth/me" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Current Attendance Status

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/attendance/status" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Attendance Check In

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/attendance/check-in" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"latitude":-33.865143,"longitude":151.2099,"accuracy":12.5}'
```

### Attendance Check Out

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/attendance/check-out" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"latitude":-33.865143,"longitude":151.2099,"accuracy":12.5}'
```

### Attendance History

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/attendance/history" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Attendance Day Detail

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/attendance/history/2026-09-11" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Register Guest

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/guests/register" \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Jane Visitor","company_name":"Example Company","reason":"Business meeting","host_name":"Fayezur Rahman"}'
```

### Get Current Guest

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/guests/me" \
  -H "Authorization: Bearer YOUR_GUEST_TOKEN"
```

### Guest Check In

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/guests/check-in" \
  -H "Authorization: Bearer YOUR_GUEST_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"latitude":-33.865143,"longitude":151.2099,"accuracy":12.5}'
```

### Guest Check Out

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/guests/check-out" \
  -H "Authorization: Bearer YOUR_GUEST_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"latitude":-33.865143,"longitude":151.2099,"accuracy":12.5}'
```

### Submit Leave Request

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/leave-requests" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"leave_type":"sick_leave","other_leave_type":null,"dates":["2026-09-11","2026-09-12","2026-09-13","2026-09-14"],"reason":"Medical leave"}'
```

### List My Leave Requests

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/leave-requests" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get My Leave Request

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/leave-requests/21" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Cancel My Leave Request

```bash
curl -X PATCH \
  "https://register.ampecportal.com/api/v1/leave-requests/21/cancel" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason":"Annual leave"}'
```

### Upload Sick Leave Certificate

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/leave-requests/21/certificate" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@certificate.jpg"
```

### Download My Leave Attachment

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/leave-requests/21/attachments/3" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Admin Dashboard

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/dashboard" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Admin Leave Calendar

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/leave-calendar?start_date=2026-09-01&end_date=2026-09-30" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create User

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/admin/users" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"employee_no":"EMP0025","username":"j.smith","email":"john.smith@example.com","full_name":"John Smith","department":"Operations","position":"Technician","access_page":"employee","password":"YOUR_PASSWORD","role":"employee"}'
```

### List Users

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/users" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update User

```bash
curl -X PATCH \
  "https://register.ampecportal.com/api/v1/admin/users/25" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"john.smith@example.com","full_name":"John Smith","department":"Operations","position":"Technician","access_page":"employee","role":"employee","is_active":false,"password":"YOUR_PASSWORD"}'
```

### Get Admin Attendance

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/attendance" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Admin Clock Out Attendance

```bash
curl -X PATCH \
  "https://register.ampecportal.com/api/v1/admin/attendance/43/clock-out" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clock_out_at":"2026-09-10T17:00:00+10:00","reason":"Employee forgot to clock out"}'
```

### List Admin Guests

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/guests" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update Guest

```bash
curl -X PATCH \
  "https://register.ampecportal.com/api/v1/admin/guests/12" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"full_name":"John Smith","company_name":"Example Company","reason":"Annual leave","host_name":"Fayezur Rahman"}'
```

### Delete Guest

```bash
curl -X DELETE \
  "https://register.ampecportal.com/api/v1/admin/guests/12" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### List Admin Leave Requests

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/leave-requests" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Admin Leave Request

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/leave-requests/21" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Approve Leave Request

```bash
curl -X PATCH \
  "https://register.ampecportal.com/api/v1/admin/leave-requests/21/approve" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"note":"note"}'
```

### Reject Leave Request

```bash
curl -X PATCH \
  "https://register.ampecportal.com/api/v1/admin/leave-requests/21/reject" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason":"Annual leave"}'
```

### Download Leave Attachment (Admin)

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/leave-requests/21/attachments/3" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Shift

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/admin/shifts" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"start_time":"08:00:00","end_time":"17:00:00","break_minutes":30,"description":"Standard day shift"}'
```

### List Shifts

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/shifts" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Shift

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/shifts/2" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update Shift

```bash
curl -X PATCH \
  "https://register.ampecportal.com/api/v1/admin/shifts/2" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"start_time":"08:00:00","end_time":"17:00:00","break_minutes":30,"description":"Standard day shift","is_active":false}'
```

### Delete Shift

```bash
curl -X DELETE \
  "https://register.ampecportal.com/api/v1/admin/shifts/2" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Shift Assignment

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/admin/shift-assignments" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"user_id":25,"shift_id":2,"effective_from":"2026-09-01","effective_to":null,"monday_on":true,"tuesday_on":true,"wednesday_on":true,"thursday_on":true,"friday_on":true,"saturday_on":false,"sunday_on":false}'
```

### List Shift Assignments

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/shift-assignments" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Shift Assignment

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/shift-assignments/7" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update Shift Assignment

```bash
curl -X PATCH \
  "https://register.ampecportal.com/api/v1/admin/shift-assignments/7" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"shift_id":2,"effective_from":"2026-09-01","effective_to":null,"monday_on":true,"tuesday_on":true,"wednesday_on":true,"thursday_on":true,"friday_on":true,"saturday_on":false,"sunday_on":false,"is_active":false}'
```

### Delete Shift Assignment

```bash
curl -X DELETE \
  "https://register.ampecportal.com/api/v1/admin/shift-assignments/7" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Shift Override

```bash
curl -X POST \
  "https://register.ampecportal.com/api/v1/admin/shift-overrides" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"user_id":25,"override_date":"2026-09-12","override_type":"off","shift_id":null,"reason":"Roster change"}'
```

### List Shift Overrides

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/shift-overrides" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Shift Override

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/shift-overrides/9" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update Shift Override

```bash
curl -X PATCH \
  "https://register.ampecportal.com/api/v1/admin/shift-overrides/9" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"override_type":"off","shift_id":2,"reason":"Annual leave"}'
```

### Delete Shift Override

```bash
curl -X DELETE \
  "https://register.ampecportal.com/api/v1/admin/shift-overrides/9" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Weekly Shift Roster

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/shift-roster?week_start=2026-09-07" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### List Audit Events

```bash
curl -X GET \
  "https://register.ampecportal.com/api/v1/admin/audit" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 23. Backend Contract Issues Found

The following discrepancies were found between comments/docstrings/OpenAPI-facing declarations and actual current service behavior. The actual service behavior plus passing integration tests is treated as the runtime contract:

1. **Admin Attendance Clock Out docstring is stale.** The endpoint docstring still includes a validation bullet saying attendance must not already be completed. The current service deliberately implements idempotency: an already `checked_out` attendance with a stored Clock Out returns HTTP 200 unchanged, preserving the original Clock Out time. Current integration coverage confirms this behavior.
2. **Shift Assignment DELETE endpoint docstring is stale.** The endpoint docstring says only future assignments can be permanently deleted and started/historical assignments cannot. The current service explicitly allows permanent deletion of future, current, already-started, and historical assignments. Current integration coverage confirms historical deletion succeeds with HTTP 204.
3. **Shift timestamps are weakly typed in Pydantic schemas.** `ShiftPublic`, `ShiftAssignmentPublic`, and `ShiftDayOverridePublic` declare `created_at` / `updated_at` as `object` rather than `datetime`, even though the SQLAlchemy `TimestampMixin` stores datetime values and JSON serialization produces datetime strings. Frontends should currently treat these response values as ISO datetime-shaped JSON values, but the OpenAPI type is not strongly specified.
4. **Weekly roster attendance fields are currently placeholders.** `attendance_status`, `first_check_in_at`, and `last_check_out_at` exist in the roster response schema, but current roster service construction always sets them to null. Attendance is intentionally not used to derive scheduled On/Off status.
5. **Leave list limit field can disagree with actual page size.** FastAPI `PageLimit` accepts values up to 200, while Leave service methods internally cap fetching to 100. The endpoint then echoes the original requested `limit`, so `limit=150` can return at most 100 items while response `limit` is 150. This is a real current contract inconsistency.
6. **Admin Leave Calendar custom validation uses generic `http_error`.** Date-order and >366-day range checks use `HTTPException(422)` rather than `AppError`, so clients receive backend code `http_error`, not a leave-specific validation code.
7. **User PATCH cannot clear several nullable text fields.** The request schema allows null for `email`, `department`, and `position`, but service assignment occurs only when each parsed value is non-null. Sending null therefore preserves the existing value rather than clearing it. `host_name` in Admin Guest PATCH, by contrast, explicitly supports null for clearing.
8. **Request models do not globally forbid undeclared JSON fields.** The shared API model enables attribute loading and whitespace stripping but does not set Pydantic `extra="forbid"`. Extra JSON keys are therefore ignored by default. They are not part of the supported contract and do not make system-controlled fields editable.

## 24. Final Verification Summary

- Inspected `app/main.py`, versioned router registration, all endpoint modules, request/response schemas, services, repositories, models, domain enums, core auth/security/time/config/exception logic, pagination helpers, migrations relevant to current models, and current tests.
- Enumerated the actual FastAPI application routes from the imported current app and compared them against source decorator searches.
- Searched all current endpoint modules for `@router.get`, `@router.post`, `@router.patch`, `@router.put`, and `@router.delete`, and inspected APIRouter registrations/prefixes.
- Verified **55 HTTP operations**: **51 under `/api/v1`** and **4 unversioned service/health operations**. No current `PUT` endpoint is registered.
- Verified authentication dependencies and role gates from actual `Depends(...)` / `require_roles(...)` usage rather than endpoint naming.
- Verified all list endpoint query parameters directly from function signatures/OpenAPI and repository/service filtering behavior.
- Verified request-body fields from current Pydantic schemas and service-level validation/null-handling rules.
- Verified response structures from current `response_model` schemas and direct health/FileResponse implementations.
- Verified current application error envelope and collected business error codes from `AppError` calls plus security/dependency exceptions.
- Verified current special rules for Australia/Sydney business dates, geofence behavior, missing Clock Out handling, Leave weekend exclusion, Shift name generation, assignment overlap, override priority, and weekly roster priority.
- Ran the current test suite against the inspected source with test-safe environment settings: **24 tests passed**.
- No backend source code was modified for this documentation task.

---

**End of AMPEC REGISTER — COMPLETE BACKEND API CONTRACT**