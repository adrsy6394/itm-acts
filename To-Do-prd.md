# ITM Admission Council (Session 2026–27) — Phase-Wise Implementation Prompts (`To-Do-prd.md`)

> **Purpose:** This file breaks down the 6 PRD documents ([doc-prd.md](./doc-prd.md), [design-prd.md](./design-prd.md), [tech-prd.md](./tech-prd.md), [folder-structure-prd.md](./folder-structure-prd.md), [database-design-prd.md](./database-design-prd.md), [API-Structure-prd.md](./API-Structure-prd.md)) into **13 sequential, copy-pasteable AI prompts**.
>
> **How to use:**
> 1. Run **one phase prompt at a time** in sequence (Phase 1 → Phase 13).
> 2. Verify the **Checklist** at the end of each phase before moving to the next prompt.
> 3. Do **not** skip phases or add features outside the 6 PRD files.

---

## Global Rules for Every Prompt (Keep Attached / Active)
- **Strict PRD Scope:** Implement only what is specified in `doc-prd.md`, `design-prd.md`, `tech-prd.md`, `folder-structure-prd.md`, `database-design-prd.md`, and `API-Structure-prd.md`. Do not invent extra features, roles, or non-goals (e.g., no auto-dialing from browser, no call recording, no SMS/WhatsApp/email campaigns, no payment gateway, no student self-service portal).
- **Security & Ownership:** Never trust a client-supplied `facultyId` or `studentId`. Always derive the logged-in user's identity and role from the verified JWT session on the server.
- **Data Integrity:** Mobile numbers must be stored and handled as strings (never numeric). `CallLogs` must be immutable history (never overwrite old logs on correction; create a new log/audit event).

---

## Phase 1: Project Initialization, Tech Stack & Folder Structure

### Prompt to Copy-Paste
```text
Read tech-prd.md, folder-structure-prd.md, and design-prd.md carefully.

Initialize the project using ONLY the technologies and structure specified in those files:
1. Frontend (root `src/`):
   - React.js + Vite
   - Tailwind CSS
   - Shadcn UI
   - Lucide React (icons)
   - Recharts (charts)
   - Configure Tailwind theme and CSS variables using the exact color palette from design-prd.md:
     - Primary navy: #063B5B
     - Deep navy: #032F4B
     - Main blue: #087FC1
     - Bright blue accent: #35B8F2
     - Light blue surface: #EAF7FD
     - Primary orange action: #FF8A00
     - Main background: #F5F9FC
     - White cards: #FFFFFF
     - Main text: #142B3A
     - Muted text: #718391
     - Border: #DCE7EE
     - Success: #198754
     - Warning: #E6A23C
     - Error: #D64545
   - Configure `Inter` as the sans-serif font.
2. Backend (`server/`):
   - Node.js + Express.js
   - Mongoose (for MongoDB Atlas)
   - JWT + bcrypt
   - SheetJS / ExcelJS (for Excel/CSV)
3. Create the exact folder and file skeleton from folder-structure-prd.md:
   - `src/components/{common,forms,tables,charts}/`
   - `src/layouts/{AdminLayout.jsx,FacultyLayout.jsx}`
   - `src/pages/auth/Login.jsx`
   - `src/pages/admin/{Dashboard.jsx,Faculty.jsx,Students.jsx,ExcelImport.jsx,Allocation.jsx,Monitoring.jsx,Reports.jsx}`
   - `src/pages/faculty/{Dashboard.jsx,Calling.jsx,MyStudents.jsx,History.jsx,FollowUps.jsx}`
   - `src/services/{api.js,authService.js,studentService.js,callingService.js}`
   - `src/{context,hooks,routes,utils}/` and `src/App.jsx`
   - `server/{config,controllers,models,routes,middleware,validators,utils}/`
   - `server/services/{excelService.js,assignmentService.js,callingService.js}`
   - `server/server.js`

Do not implement business logic yet. Set up clean starter exports, Express app entry with health-check route, `.env.example` (MongoDB URI, JWT secret, port, client origin), and verify both frontend and backend start without errors.
```

### Phase 1 Verification Checklist
- [ ] `src/` and `server/` match `folder-structure-prd.md`.
- [ ] Tailwind CSS, Shadcn UI, Lucide React, Recharts, Express, Mongoose, JWT, bcrypt, and SheetJS/ExcelJS are installed per `tech-prd.md`.
- [ ] Exact color tokens and `Inter` font from `design-prd.md` are configured.

---

## Phase 2: Database Design & Mongoose Models

### Prompt to Copy-Paste
```text
Read database-design-prd.md and doc-prd.md (Sections 6, 7, and 12) carefully.

In `server/models/` and `server/config/`, implement the MongoDB Atlas connection and Mongoose schemas as the foundation of the system:
1. Implement the 5 core collections from database-design-prd.md:
   - `Users`: `name`, `email` (unique), `password` (hashed), `role` (`admin` | `faculty`), `mobile` (string), `status` (`active` | `inactive` | `suspended`), `assignedDistricts`/`assignedAreas` (if applicable per FR-ADM-071), `mustChangePassword` (boolean for temporary credentials per FR-ADM-076), `createdBy` (ObjectId), `createdAt`, `updatedAt`.
   - `Students`: `district`, `area`, `schoolName`, `districtId`/`areaId`/`schoolId` (references where master records exist per FR-ADM-033), `class` (`10` | `12`), `course`, `studentName`, `mobile` (String — preserve leading zeros, never numeric), `session` (default `"2026--27"`), `isDuplicateFlagged` (boolean), `importBatchId` (ObjectId), `createdAt`, `updatedAt`.
   - `Assignments`: `studentId` (ObjectId), `facultyId` (ObjectId), `session`, `assignedBy` (ObjectId), `assignedAt` (Date), `status` (`pending` | `in_progress` | `result_submitted` | `follow_up_pending` | `retry_required` | `completed` | `reassigned` | `cancelled`), `isLocked` (Boolean), `lockedAt` (Date), `completedAt` (Date/null), `reassignedFrom` (ObjectId/null). Enforce at most one active assignment per `studentId` + `session`.
   - `CallLogs`: `studentId` (ObjectId), `facultyId` (ObjectId), `assignmentId` (ObjectId), `callStatus` (`interested` | `not_interested` | `no_answer` | `busy` | `switched_off` | `network_issue` | `wrong_number` | `call_back_required`), `remarks` (String, required), `followUpRequired` (Boolean), `followUpDate` (Date/null), `callAttempt` (Number), `correctionOf` (ObjectId/null), `createdAt`, `updatedAt`. Treat `CallLogs` as immutable history.
   - `ImportBatches`: `fileName`, `uploadedBy` (ObjectId), `session`, `totalRows`, `successfulRows`, `duplicateRows`, `invalidRows`, `status` (`preview` | `completed` | `partial` | `failed` | `cancelled`), `errorReport` (array/reference), `uploadedAt` (Date).
2. Implement supporting master-data & audit models referenced in doc-prd.md (Section 12):
   - `Districts`: normalized `name`, `status` (`active` | `inactive`).
   - `Areas`: `name`, `districtId` (ObjectId), `status` (`active` | `inactive`), unique compound index on normalized `(name, districtId)`.
   - `Schools` (School/College): `name`, `districtId` (ObjectId), `areaId` (ObjectId), `status` (`active` | `inactive`).
   - `AuditLogs`: `actorId` (ObjectId), `actorRole`, `action`, `entityType`, `entityId`, `beforeValue`, `afterValue`, `reason`, `timestamp`.
3. Add MongoDB indexes for common filters and assignment lookups (`studentId`, `facultyId`, `status`, `district`, `area`, `schoolName`, `class`, `course`, `session`, `mobile`).

Do not build routes or UI in this phase.
```

### Phase 2 Verification Checklist
- [ ] All 5 collections from `database-design-prd.md` + `Districts`, `Areas`, `Schools`, `AuditLogs` from `doc-prd.md` are created in `server/models/`.
- [ ] `mobile` is stored as `String`.
- [ ] Unique index prevents duplicate active assignments per student + session.
- [ ] Indexes support filtering and queue lookups.

---

## Phase 3: Authentication, RBAC Middleware & Security Baseline

### Prompt to Copy-Paste
```text
Read API-Structure-prd.md, tech-prd.md, and doc-prd.md (Sections 2, 4.1, 5.1, and 9.1) carefully.

Implement the authentication, authorization, and security layer in `server/`:
1. Security Middleware (`server/middleware/`):
   - JWT verification middleware that reads the token from an HTTP-only, SameSite, Secure (in production) cookie (`doc-prd.md` 9.1, `tech-prd.md`).
   - Role-based authorization middleware (`requireAdmin`, `requireFaculty`).
   - Active-account check: reject deactivated/suspended accounts even if they hold an old token (`FR-FAC-002`).
   - Rate limiting on authentication and sensitive endpoints (`tech-prd.md`, `doc-prd.md` 9.1).
   - Server-side input validation and sanitization (`server/validators/`).
   - Helmet / CORS configuration restricting origins to the frontend URL.
2. Auth Endpoints (`server/controllers/`, `server/routes/`):
   - `POST /api/auth/login`: Verify email + bcrypt password hash, check account status is `active`, issue JWT in HTTP-only cookie, return safe user profile (never return password hash or secrets), and log auth event in `AuditLogs`.
   - `POST /api/auth/logout`: Clear auth cookie securely and log event.
   - `GET /api/auth/me`: Return current authenticated user from verified JWT.
   - `POST /api/auth/change-password`: Allow authenticated Admin/Faculty to change password securely (and clear `mustChangePassword` flag per `FR-ADM-076` / `FR-FAC-004`).
3. Create a seed script (`server/utils/`) to create an initial Admin account using environment variables so Admin login can be tested.

Strictly enforce: Faculty cannot access Admin routes/APIs, and `facultyId` must always come from `req.user._id`, never from request body/params.
```

### Phase 3 Verification Checklist
- [ ] `POST /api/auth/login` and `POST /api/auth/logout` match `API-Structure-prd.md`.
- [ ] Passwords use `bcrypt` and are never returned in API responses.
- [ ] JWT uses HTTP-only SameSite cookies with rate limiting.
- [ ] Inactive/suspended users are blocked; Faculty is blocked from Admin routes.

---

## Phase 4: Admin Master Data & Faculty Management APIs

### Prompt to Copy-Paste
```text
Read doc-prd.md (Sections 4.3, 4.4, 4.5, 4.8, 4.12, 6.1, 6.2) and API-Structure-prd.md carefully.

Implement Admin-only backend APIs (`requireAdmin` middleware) for Master Data and Faculty Management:
1. District Management (`FR-ADM-010` to `FR-ADM-012`):
   - Create, list (filterable by status), update, and deactivate districts.
   - Normalize district names consistently to prevent duplicate spellings.
2. Area Management (`FR-ADM-020` to `FR-ADM-023`):
   - Create, list (filterable by `districtId`), update, and deactivate areas.
   - Enforce that every area belongs to a district and prevent duplicate area names within the same district.
3. School/College Management (`FR-ADM-030` to `FR-ADM-033`):
   - Create, list (searchable and filterable by `districtId` and `areaId`), update, and deactivate schools/colleges.
   - Enforce that each school/college belongs to a valid district and area.
4. Faculty Management (`API-Structure-prd.md` + `FR-ADM-070` to `FR-ADM-077`):
   - `POST /api/faculty`: Create faculty account (`name`, `email`, `mobile`, `assignedDistricts`/`assignedAreas`, temporary password hashed with bcrypt, `mustChangePassword: true`, `createdBy: req.user._id`). Prevent duplicate faculty emails (`FR-ADM-075`).
   - `GET /api/faculty`: List faculty members with search/status filters and workload summary counts (assigned, pending, in-progress, attempted, completed per `FR-ADM-086`).
   - `PUT /api/faculty/:id`: Edit faculty profile, activate/deactivate/suspend account (`FR-ADM-073`), or initiate secure password reset (`FR-ADM-074`). Deactivating a faculty account must NEVER delete historical `Assignments`, `CallLogs`, or `AuditLogs` (`FR-ADM-077`).
5. Record `AuditLogs` entries (with `actorId`, `action`, `entityType`, `entityId`, `beforeValue`, `afterValue`) for faculty creation, status changes, password resets, and master data changes.
```

### Phase 4 Verification Checklist
- [ ] `POST /api/faculty`, `GET /api/faculty`, `PUT /api/faculty/:id` match `API-Structure-prd.md`.
- [ ] District → Area → School/College hierarchy and duplicate prevention work.
- [ ] Deactivating a faculty member preserves all historical records and writes an audit log.

---

## Phase 5: Excel/CSV Import & Student Management APIs

### Prompt to Copy-Paste
```text
Read doc-prd.md (Sections 4.6, 4.7, 6.3, 7.3) and API-Structure-prd.md carefully.

Implement Excel/CSV Import and Student Management APIs (Admin-only) using `SheetJS` or `ExcelJS` inside `server/services/excelService.js`:
1. Template Download & Import Preview (`POST /api/import/preview` per `API-Structure-prd.md`):
   - Provide an endpoint to download a sample `.xlsx`/`.csv` template with expected headers (`District`, `Area`, `School/College Name`, `Class`, `Course`, `Student Mobile Number`, `Student Name`, `Session`).
   - Accept `.xlsx` and `.csv` uploads securely (restrict file types and size; do not expose uploaded files publicly).
   - Parse and validate headers, row structure, required fields, `Class` (`10` or `12`), `Course` (required for Class 12 e.g. Biology, Maths, Arts, Commerce; configurable/General for Class 10), `District`, `Area` (must belong to District), `School/College`, and normalized `Student Mobile Number` (kept as String).
   - Detect potential duplicates using multiple matching fields (`mobile` + `schoolName` + `class` + `course` + `session` — never mobile number alone, because family members may share a number per `FR-ADM-044`).
   - Return preview summary: `totalRows`, `validRows`, `invalidRows`, `potentialDuplicates`, `missingRequiredValues`, and row-numbered `validationErrors`, plus create a preview `ImportBatch` record.
2. Import Confirmation (`POST /api/import/confirm` per `API-Structure-prd.md`):
   - Support duplicate-handling policy: `flag` (default — flag potential duplicates for review, never silently overwrite), `skip`, or `update`.
   - Save valid confirmed records into `Students` with `session` (default `"2026--27"`) and `importBatchId`.
   - Update `ImportBatches` with final counts and status (`completed` / `partial` / `failed`), ensuring failed imports do not leave silent partial corruption (`FR-ADM-060`).
   - Provide endpoints to view `ImportBatches` history (`FR-ADM-058`) and download the error report (`4.7.4`).
   - Log import confirmation in `AuditLogs`.
3. Student Management (`GET /api/students` per `API-Structure-prd.md` + `FR-ADM-040` to `FR-ADM-045`):
   - Server-side pagination, search (name, mobile), and filters (`district`, `area`, `schoolName`, `class`, `course`, `importBatchId`, `assignmentStatus`, `facultyId`, `callingResult`, `session`).
   - Endpoint to view a single student's full assignment and calling history (`FR-ADM-042`).
   - Endpoint to edit permitted student fields with `AuditLogs` recording before/after values (`FR-ADM-043`).
```

### Phase 5 Verification Checklist
- [ ] `POST /api/import/preview`, `POST /api/import/confirm`, and `GET /api/students` match `API-Structure-prd.md`.
- [ ] `.xlsx` and `.csv` parsing, template download, row-level errors, and multi-field duplicate detection work.
- [ ] Default duplicate policy flags duplicates rather than silently overwriting.
- [ ] `GET /api/students` uses server-side pagination and supports all specified filters.

---

## Phase 6: Student Allocation & Reassignment APIs

### Prompt to Copy-Paste
```text
Read doc-prd.md (Sections 4.9, 4.10 FR-ADM-097, 7.1) and API-Structure-prd.md carefully.

Implement Student Allocation & Reassignment in `server/services/assignmentService.js` and `server/controllers/`:
1. `POST /api/assignments` (`API-Structure-prd.md`, Admin-only):
   - Allow allocating students to an active `facultyId` by filters (`district`, `area`, `schoolName`, `class`, `course`, `session`) or manually selected `studentIds`, including partial allocations (e.g., first N unassigned records from a filtered set per `FR-ADM-088`).
   - Support both one-area-one-faculty and splitting an area across multiple faculty members if Admin explicitly chooses (`FR-ADM-087`).
   - Validate that selected students do not already have an active assignment for the same `session` (`FR-ADM-083`). Return counts of selected vs already-assigned records (`FR-ADM-082`).
   - Create `Assignments` documents with `status: "pending"`, `isLocked: false`, `assignedBy: req.user._id`, `assignedAt: new Date()`.
   - Record allocation in `AuditLogs`.
2. Reassignment & Exceptional Unlock (`FR-ADM-084`, `FR-ADM-085`, `FR-ADM-097`):
   - Provide Admin reassignment endpoint to transfer selected or stuck assignments from one active faculty to another.
   - Mark the old assignment as `reassigned` (preserving historical assignment and `CallLogs` intact) and create the new active assignment.
   - Provide Admin unlock/override endpoint for stuck `in_progress` records, requiring a reason and writing an `AuditLogs` entry.
```

### Phase 6 Verification Checklist
- [ ] `POST /api/assignments` matches `API-Structure-prd.md`.
- [ ] Conflicting active assignments for the same student + session are prevented unless authorized reassignment is used.
- [ ] Partial allocation, reassignment, and Admin unlock preserve all historical calling data and record `AuditLogs`.

---

## Phase 7: Faculty Calling Workflow & Sequential Queue APIs

### Prompt to Copy-Paste
```text
Read doc-prd.md (Sections 5.3–5.8, 7.2) and API-Structure-prd.md carefully.

Implement Faculty-scoped APIs (`requireFaculty` middleware, ALWAYS using `req.user._id` as `facultyId` — never trusting client-supplied `facultyId`) in `server/services/callingService.js` and `server/controllers/`:
1. `GET /api/assignments/my` (`API-Structure-prd.md`, `FR-FAC-010` to `FR-FAC-014`):
   - Return only the authenticated faculty member's active assigned students with server-side pagination and filters (`school`, `class`, `course`, `status`).
   - Clearly indicate which record is currently `in_progress` or next eligible.
2. `GET /api/calling/next` (`API-Structure-prd.md`, `FR-FAC-020`, `FR-FAC-025`):
   - Backend selects the next eligible student for `req.user._id`:
     - If the faculty already has an `in_progress` (claimed/locked) assignment, return that exact student (with progress count, e.g., completed vs total assigned, and previous call attempts for that student) so they cannot skip to another student.
     - Otherwise, atomically claim/lock the next eligible `pending` (or due `retry_required` / `follow_up_pending` per queue order) assignment as `in_progress` (`isLocked: true`) using an atomic MongoDB update to prevent concurrent browser tabs from claiming two different records simultaneously (`FR-FAC-027`, `doc-prd.md` 7.2 rule 8).
3. `POST /api/calling/result` (`API-Structure-prd.md`, `FR-FAC-023` to `FR-FAC-027`, `5.5`–`5.7`):
   - Validate that the assignment belongs to `req.user._id` and is currently in a valid `in_progress` / submittable state (`FR-FAC-026`). Reject duplicate submissions safely (`FR-FAC-027`).
   - Validate `callStatus` is one of the 8 initial categories: `interested`, `not_interested`, `no_answer`, `busy`, `switched_off`, `network_issue`, `wrong_number`, `call_back_required`.
   - Require non-empty `remarks` (`FR-FAC-024`) and validate `followUpRequired` / `followUpDate` when applicable.
   - Create an immutable `CallLogs` document with incremented `callAttempt` count (`1, 2, ...`).
   - Update `Assignments` status and release lock (`isLocked: false`):
     - For `no_answer`, `busy`, `switched_off`, `network_issue` (or `call_back_required` / follow-up): mark assignment as `retry_required` or `follow_up_pending` so it does NOT permanently block the queue (`doc-prd.md` 5.7) and the next student can be unlocked.
     - For `interested`, `not_interested`, `wrong_number`: mark `result_submitted` / `completed` (or `follow_up_pending` if follow-up is explicitly requested), set `completedAt`.
   - Record submission in `AuditLogs`.
4. `GET /api/calling/history` (`API-Structure-prd.md`, `FR-FAC-040` to `FR-FAC-043`):
   - Return only `req.user._id`'s submitted `CallLogs` with filters (`dateRange`, `school`, `class`, `course`, `callStatus`), plus endpoints/filters for Interested Students, Follow-ups list (`FR-FAC-033`, `FR-FAC-034`), and Faculty personal performance summary.
```

### Phase 7 Verification Checklist
- [ ] `GET /api/assignments/my`, `GET /api/calling/next`, `POST /api/calling/result`, and `GET /api/calling/history` match `API-Structure-prd.md`.
- [ ] `req.user._id` is enforced on every query; faculty cannot view or submit for another faculty's records.
- [ ] Sequential lock prevents skipping without submission; double-clicks/concurrent tabs cannot duplicate submissions.
- [ ] Unsuccessful outcomes (`no_answer`, `busy`, `switched_off`, `network_issue`) release the queue for the next student while preserving retry/follow-up status.

---

## Phase 8: Admin Monitoring, Reports, Analytics & Audit Logs APIs

### Prompt to Copy-Paste
```text
Read doc-prd.md (Sections 4.2, 4.10, 4.11, 4.12, 9.2) and API-Structure-prd.md carefully.

Implement Admin-only Monitoring, Reporting, and Audit Log APIs:
1. `GET /api/reports/dashboard` (`API-Structure-prd.md`, `doc-prd.md` 4.2):
   - Calculate real-time metrics from MongoDB (no hard-coded sample figures):
     - Total students, total districts, total areas, total schools/colleges, total active faculty.
     - Total assigned, pending, in-progress, attempted/result-submitted, interested, not interested, follow-up required, and unsuccessful outcomes (`no_answer`, `busy`, `switched_off`, `network_issue`).
     - Calling progress chart series, district/area-wise student distribution, and recent import & calling activity.
   - Support filters: `session`, `district`, `area`, `schoolName`, `class`, `course`, `facultyId`, `assignmentStatus`, `callStatus`, `dateRange`.
2. `GET /api/reports/faculty` (`API-Structure-prd.md`, `doc-prd.md` 4.11):
   - Faculty-wise summary: faculty name, assigned count, attempted count, pending count, interested, not interested, follow-up required, last activity timestamp, completion percentage.
   - Clearly distinguish attempted calls, interested enquiries, and confirmed admissions (`FR-ADM-101`).
3. Calling Monitoring & Follow-up Management (`FR-ADM-090` to `FR-ADM-096`):
   - Filterable list of all calling statuses/assignments (`faculty`, `district`, `area`, `school`, `class`, `course`, `status`, `dateRange`), highlighting unattempted records and follow-up/retry records.
   - Student full calling-attempt history view (`FR-ADM-096`).
4. Geographical & Calling Reports + Export (`doc-prd.md` 4.11, `FR-ADM-100`):
   - District-wise, area-wise, school-wise, class-wise, course-wise counts; calling result distribution, follow-up due list, date-wise activity, repeated unsuccessful attempts.
   - Excel/CSV export endpoint for permitted report data, logging exports in `AuditLogs` (`doc-prd.md` 9.2).
   - Mask full mobile numbers in summary/dashboard/report views where full numbers are not required (`doc-prd.md` 9.2).
5. Audit Logs Endpoint (`doc-prd.md` 4.12):
   - Paginated, filterable `GET` endpoint for Admin to inspect `AuditLogs` (actor, action, entity, timestamp, before/after values).
```

### Phase 8 Verification Checklist
- [ ] `GET /api/reports/dashboard` and `GET /api/reports/faculty` match `API-Structure-prd.md`.
- [ ] All dashboard numbers come from stored MongoDB records.
- [ ] Report export generates `.xlsx`/`.csv` and logs the export in `AuditLogs`.
- [ ] Calling Monitoring and Audit Logs endpoints return complete, accurate data.

---

## Phase 9: Frontend Shell, Theme, Auth & Login Screen

### Prompt to Copy-Paste
```text
Read design-prd.md (Sections 1–4, 5.1, 7, 8), folder-structure-prd.md, and doc-prd.md (Sections 3.1, 3.2, 4.1, 5.1) carefully.

Build the Frontend foundation, Auth flow, and Shared Layouts:
1. Services, Context & Routing (`src/services/`, `src/context/`, `src/routes/`):
   - Configure `api.js` (fetch/axios with `credentials: 'include'` for HTTP-only cookies and clean error handling).
   - Implement `authService.js`, `studentService.js`, `callingService.js`.
   - Implement AuthContext (user session state, role, `mustChangePassword` handling, login/logout) and ProtectedRoute/RoleRoute guards (`admin` vs `faculty`).
2. Login Screen (`src/pages/auth/Login.jsx` per `design-prd.md` 5.1):
   - Split-screen composition: deep navy/blue (`#063B5B` / `#032F4B` / `#087FC1`) branded panel with "ITM Admission Council (Session 2026–27)" and welcome message on one side; clean white login card (`#FFFFFF`) on the other.
   - Email & password fields with password visibility toggle, field-level validation errors, loading state, and `#FF8A00` orange Login button.
   - Role-based redirect after login (`/admin/dashboard` for Admin, `/faculty/dashboard` for Faculty).
   - Include secure Change Password modal/flow if `mustChangePassword` is true.
3. Shared Dashboard Shells (`src/layouts/AdminLayout.jsx`, `src/layouts/FacultyLayout.jsx` per `design-prd.md` 4.1–4.3):
   - Deep navy (`#032F4B`) left sidebar with white text and bright-blue (`#35B8F2`) active navigation state; collapsible drawer on tablet/mobile.
   - Top header with page title, breadcrumbs, and user profile/logout menu.
   - Light `#F5F9FC` main content area with consistent card/table/button styling.
   - `AdminLayout.jsx` navigation (`doc-prd.md` 3.1 & `design-prd.md` 4.2): Dashboard, Districts & Areas, Schools/Colleges, Students, Excel Import, Faculty, Allocation, Calling Monitoring, Follow-ups, Reports, Import History, Audit Logs, Settings/Profile.
   - `FacultyLayout.jsx` navigation (`doc-prd.md` 3.2 & `design-prd.md` 4.3): Dashboard, Calling Workspace, My Students, Calling History, Interested Students, Follow-ups, My Performance, Profile.
```

### Phase 9 Verification Checklist
- [ ] `Login.jsx` matches `design-prd.md` 5.1 split-screen design with `#FF8A00` Login button.
- [ ] `AdminLayout.jsx` and `FacultyLayout.jsx` use deep navy sidebar, bright-blue active state, `#F5F9FC` background, and collapse cleanly on mobile/tablet.
- [ ] Role-based route guards prevent Faculty from accessing Admin routes.

---

## Phase 10: Admin Panel UI — Dashboard, Master Data, Excel Import & Students

### Prompt to Copy-Paste
```text
Read design-prd.md (Sections 5.2, 5.3, 5.8, 7, 8), doc-prd.md (Sections 4.2–4.7, 6.2), and folder-structure-prd.md carefully.

Build the first set of Admin Panel pages using reusable components in `src/components/{common,forms,tables,charts}/`:
1. `src/pages/admin/Dashboard.jsx` (`design-prd.md` 5.2, `doc-prd.md` 4.2):
   - Summary cards: Total Students, Total Faculty, Assigned Students, Pending Calls, Attempted Calls, Interested Students, Follow-ups Required (plus Not Interested & Unsuccessful counts).
   - Filter bar (Session, District, Area, School/College, Class, Course, Faculty, Assignment Status, Calling Result, Date Range).
   - Recharts visualizations: Calling progress chart, Faculty-wise performance summary, District/area-wise student distribution, and Recent import & calling activity.
2. Master Data Pages (`doc-prd.md` 4.3–4.5):
   - District Management, Area Management (cascading by District), and School/College Management (cascading by District → Area) with add/edit/deactivate actions and confirmation dialogs.
3. `src/pages/admin/ExcelImport.jsx` (`design-prd.md` 5.3, `doc-prd.md` 4.7):
   - Drag-and-drop & browse upload area for `.xlsx` and `.csv`.
   - Accepted formats & column guide + Download Sample Template button.
   - Import validation preview summary (Total rows, Valid rows, Invalid rows, Potential duplicates, Missing required values) + table of invalid rows with row numbers & reasons + error report download.
   - Duplicate policy selector (`Flag for review` default, `Skip`, `Update`).
   - Prominent `#FF8A00` orange Confirm Import button and Cancel button.
   - Import History view (`FR-ADM-058`) showing past batches.
4. `src/pages/admin/Students.jsx` (`doc-prd.md` 4.6, 6.2, `design-prd.md` 5.8):
   - Cascading filter toolbar (District → Area → School/College → Class → Course → Import Batch → Assignment Status → Faculty → Calling Result + search by name/mobile).
   - Server-side paginated table (responsive overflow/cards on narrow screens) with masked mobile numbers where full numbers are not required.
   - Student detail drawer/modal showing assignment & calling history and permitted field editing.
```

### Phase 10 Verification Checklist
- [ ] `admin/Dashboard.jsx` renders live metrics, filters, and Recharts charts.
- [ ] District → Area → School/College cascading master data works.
- [ ] `admin/ExcelImport.jsx` supports upload, validation preview, error table, duplicate policy, confirmation, and import history.
- [ ] `admin/Students.jsx` supports cascading filters, server-side pagination, and detail/history view.

---

## Phase 11: Admin Panel UI — Faculty, Allocation, Monitoring, Reports & Audit Logs

### Prompt to Copy-Paste
```text
Read design-prd.md (Sections 5.4, 5.5, 5.8, 7), doc-prd.md (Sections 4.8–4.12), and folder-structure-prd.md carefully.

Build the remaining Admin Panel pages:
1. `src/pages/admin/Faculty.jsx` (`design-prd.md` 5.4, `doc-prd.md` 4.8):
   - Searchable, filterable table showing faculty name, email, mobile, assigned district/area, status indicator (text + color, never color alone), and workload counts (assigned, pending, attempted, completed).
   - Create/Edit faculty form modal, Activate/Deactivate/Suspend toggle with confirmation, and secure Password Reset action.
2. `src/pages/admin/Allocation.jsx` (`design-prd.md` 5.4, `doc-prd.md` 4.9):
   - Cascading filters (District, Area, School/College, Class, Course) + manual student selection checkboxes + partial allocation count input.
   - Display selected record count vs already-assigned count (`FR-ADM-082`).
   - Faculty selector, confirmation step before assigning or reassigning, and `#FF8A00` orange Confirm Allocation button.
   - Reassignment tool for transferring records from one faculty to another.
3. `src/pages/admin/Monitoring.jsx` (`design-prd.md` 5.5, `doc-prd.md` 4.10):
   - Filters for faculty, district, area, school, class, course, result, status, and date range.
   - Table with student, school, faculty, calling result, attempt count, last attempt, and follow-up status.
   - Detail modal/drawer showing full calling-attempt history, remarks, and Admin unlock/reassign action (with required audit reason).
   - Follow-up Management view (`doc-prd.md` 3.1) for tracking pending follow-ups and retries.
4. `src/pages/admin/Reports.jsx` (`doc-prd.md` 4.11):
   - Tabs/sections for Overall, Faculty-wise, Geographical (District/Area/School/Class/Course), and Calling Reports (result distribution, follow-up due list, repeated unsuccessful attempts).
   - Filter controls and Excel/CSV Export button.
5. Audit Logs & Settings/Profile views (`doc-prd.md` 3.1, 4.12):
   - Filterable Audit Logs table showing actor, action, affected entity, timestamp, and before/after details.
   - Admin Settings/Profile page (profile info & change password).
```

### Phase 11 Verification Checklist
- [ ] `admin/Faculty.jsx`, `admin/Allocation.jsx`, `admin/Monitoring.jsx`, and `admin/Reports.jsx` are implemented.
- [ ] Allocation shows selected vs already-assigned counts and requires confirmation before assigning/reassigning.
- [ ] Monitoring shows full call history and allows auditable Admin unlock/reassignment.
- [ ] Reports support filtering and Excel/CSV export; Audit Logs display recorded events.

---

## Phase 12: Faculty Panel UI — Mobile-First Calling Workspace & Views

### Prompt to Copy-Paste
```text
Read design-prd.md (Sections 4.3, 5.6, 5.7, 6, 7, 8), doc-prd.md (Sections 3.2, 5.2–5.8, 8.3), and folder-structure-prd.md carefully.

Build the Faculty Panel pages with mobile usability as a core requirement:
1. `src/pages/faculty/Dashboard.jsx` (`design-prd.md` 5.6, `doc-prd.md` 5.2):
   - Summary cards scoped to the logged-in faculty: Assigned Students, Attempted/Completed, Pending, Interested, Follow-up Required, Unsuccessful Attempts, Today's Progress, and Completion %.
   - Prominent `#FF8A00` orange primary CTA: "Start Calling" / "Continue Calling" linking directly to Calling Workspace.
2. `src/pages/faculty/Calling.jsx` (`design-prd.md` 5.7, `doc-prd.md` 5.4–5.7, 8.3) — HIGHEST PRIORITY SCREEN:
   - Progress indicator (e.g., "Student 12 of 100").
   - Clean white student card (`#FFFFFF`) displaying: Student name, mobile number, district, area, school/college, class, course, and previous calling attempts (if any).
   - Prominent `#FF8A00` orange Call button using `tel:<mobile>` to open the device phone dialer, with clear notice that opening the dialer does not prove a call was connected/completed (`FR-FAC-022`).
   - Calling result selector with all 8 options (`Interested`, `Not Interested`, `No Answer`, `Busy`, `Switched Off`, `Network Issue`, `Wrong Number`, `Call Back Required`).
   - Clear Remarks field (required before submit; preserve entered remarks if a recoverable request error occurs per `design-prd.md` 7).
   - Follow-up checkbox & Follow-up Date picker (clearly indicating when required).
   - `#FF8A00` orange "Save Result" button: disable while submitting to prevent duplicate clicks (`FR-FAC-027`, `design-prd.md` 7).
   - Clear saved/unsaved state indicator and automatic/clear transition to the next eligible student (or clear message when all assigned students are completed).
   - Touch-friendly large buttons and single-column mobile layout (`design-prd.md` 6).
3. `src/pages/faculty/MyStudents.jsx` (`doc-prd.md` 5.3):
   - Assigned-student list with permitted filters (school, class, course, calling status), responsive cards on mobile, and clear highlight of the next student requiring action.
4. `src/pages/faculty/History.jsx` (`doc-prd.md` 5.8):
   - Faculty's own submitted calling history with filters (date, school, class, course, result).
5. `src/pages/faculty/FollowUps.jsx` (`doc-prd.md` 5.6):
   - Dedicated Follow-ups & Retry list (`FR-FAC-033`, `FR-FAC-034`), plus Interested Students view, My Performance summary, and Profile/Change Password view (`doc-prd.md` 3.2).
```

### Phase 12 Verification Checklist
- [ ] `faculty/Dashboard.jsx`, `faculty/Calling.jsx`, `faculty/MyStudents.jsx`, `faculty/History.jsx`, and `faculty/FollowUps.jsx` are implemented.
- [ ] Calling Workspace is touch-friendly on mobile, shows progress, opens `tel:` dialer with disclaimer, requires result + remark, disables Save during submission, and unlocks next student only after valid submission.
- [ ] Unsaved remarks are preserved on recoverable errors; empty/loading/error states are handled.

---

## Phase 13: End-to-End Verification & Acceptance Criteria Check

### Prompt to Copy-Paste
```text
Read doc-prd.md (Section 14: Acceptance Criteria & Section 18: Definition of Done) and design-prd.md (Section 10: Design Acceptance Criteria) carefully.

Perform a complete end-to-end verification and fix any gaps found:
1. Authentication & Authorization (`doc-prd.md` 14.1):
   - Verify Admin and Faculty login/logout, HTTP-only cookie session, and deactivated faculty block.
   - Verify Faculty receives 403/401 on all Admin APIs and cannot access another faculty's student/assignment/call log by changing URL params, query params, or request body IDs.
2. Excel Import (`doc-prd.md` 14.2):
   - Test valid `.xlsx`/`.csv`, invalid rows (bad class/course/mobile/district-area mismatch), and potential duplicate flagging.
   - Verify preview → confirm creates `Students` and `ImportBatches` history, and cancel/failure does not corrupt existing records.
3. Allocation & Reassignment (`doc-prd.md` 14.3):
   - Test district/area/school/partial allocation, duplicate active assignment prevention, and reassignment preserving historical `CallLogs`.
4. Sequential Calling Workflow (`doc-prd.md` 14.4):
   - Test `GET /api/calling/next` + `POST /api/calling/result` sequential lock, double-click / concurrent tab protection, and verify `No Answer`/`Busy`/`Switched Off`/`Network Issue` release the next student while keeping follow-up/retry visibility.
5. Admin Monitoring, Reports & Audit (`doc-prd.md` 14.5–14.6):
   - Verify Admin dashboard counts match DB records, monitoring filters & student history work, Excel/CSV report export works, and `AuditLogs` capture sensitive actions.
6. Responsive UI & Accessibility (`design-prd.md` 10):
   - Verify desktop, tablet, and mobile layouts (especially Faculty Calling Workspace), status labels (text + color), keyboard focus states, and error/empty/loading states.
```

### Phase 13 Verification Checklist
- [ ] All Acceptance Criteria in `doc-prd.md` Section 14 pass.
- [ ] All Design Acceptance Criteria in `design-prd.md` Section 10 pass.
- [ ] No console errors, broken routes, or unauthorized data exposure.
