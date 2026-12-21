# ITM Admission Council — Admission Enquiry & Faculty Calling Management System (`ITM-ACTS`)

A full-stack web application for **ITM Admission Council (Session 2026–27)** to centralize student enquiry records from Excel/CSV files, organize them by **District → Area → School/College → Student**, allocate records to faculty members, guide faculty through a controlled sequential calling workflow, and monitor progress in real time.

---

## Table of Contents

- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [How the Project Works (Workflows)](#how-the-project-works-workflows)
- [Data Hierarchy & Database Collections](#data-hierarchy--database-collections)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Security & Authentication](#security--authentication)
- [Local Setup & Running](#local-setup--running)
- [Deployment (Vercel + Render)](#deployment-vercel--render)

---

## Key Features

### Admin Panel (`/admin/*`)
- **Live Dashboard:** Real-time metrics (Total Students, Active Faculty, Assigned, Pending, Attempted, Interested, Follow-ups Required, Unsuccessful/Not Interested), filters (Session, District, Class, Stream), Recharts visualizations (Calling Progress Line Chart & District Distribution Bar Chart), and masked recent calling activity powered by **Socket.IO**.
- **Master Data Management:**
  - **Districts & Areas:** Create, list, and activate/deactivate normalized districts and district-scoped areas (prevents duplicate spellings).
  - **Schools / Colleges:** Manage institutions linked to a valid District → Area hierarchy.
- **Excel / CSV Import & Import History:**
  - Download sample `.xlsx` template.
  - Drag-and-drop / browse `.xlsx` and `.csv` upload (max 10 MB).
  - Server-side validation preview (total, valid, invalid, potential duplicates, missing values) with row-level errors.
  - Multi-field duplicate detection (`mobile + schoolName + class + course + session`) — never relies on mobile alone because families may share numbers.
  - Duplicate policy selector: **Flag for review** (default), **Skip**, or **Update**.
  - **Delete Import Batch:** Remove an accidentally uploaded batch along with its imported students, assignments, and call logs (audited).
- **Student Management:** Server-side paginated student directory with cascading filters, search (name/mobile), masked mobile numbers in list views, and detail modal with full calling history & audited corrections.
- **Faculty Management:** Create, edit, activate/deactivate/suspend faculty accounts, view live workload counts (`assigned / pending / completed`), and initiate secure password resets (forces password change on next login).
- **Student Allocation & Reassignment:**
  - Allocate by filters (`District`, `Area`, `School/College`, `Class`, `Stream`), manual checkboxes, or partial count (`limit`).
  - **30 records per page** pagination with Selected vs Already Assigned counts.
  - Prevents conflicting active assignments for the same student; supports reassignment and audited unlock of stuck records.
- **Calling Monitoring & Follow-ups:** Filter all assignments/call outcomes, inspect full attempt history, unlock stuck `in_progress` records, reassign records, and track follow-up/retry queues.
- **Reports & Excel Export:** Faculty performance summary (keeping interested enquiries strictly separate from confirmed admissions) and one-click `.xlsx` export.
- **Audit Logs (File System):** Paginated view reading JSON-line events from `server/logs/audit.log`.
- **Settings & Profile:** Profile photo upload (JPG/PNG/WEBP, max 2 MB) displayed in the top-right header, and password change.

### Faculty Panel (`/faculty/*`)
- **Live Dashboard:** Personal metrics (Assigned, Completed, Pending, Interested, Follow-up Required, Unsuccessful Attempts, Today's Calls, Completion %) with real-time Socket.IO updates and a prominent **Start / Continue Calling** CTA.
- **Mobile-First Calling Workspace:**
  - Presents **one next eligible student at a time** using atomic server-side locking (prevents skipping or concurrent-tab duplicates).
  - Shows progress (`Student X of Y`), student details (District, Area, School/College, Class, Stream), and previous call attempts.
  - Prominent **`tel:` dialer button** (works on mobile and on Windows laptops via **Link to Windows** app) with clear disclaimer that opening the dialer does not verify call connection.
  - 8 calling result options: `Interested`, `Not Interested`, `No Answer`, `Busy`, `Switched Off`, `Network Issue`, `Wrong Number`, `Call Back Required`.
  - Required remarks (preserved on recoverable errors), optional follow-up checkbox & date picker, and double-click submit protection.
  - Unsuccessful outcomes (`No Answer`, `Busy`, `Switched Off`, `Network Issue`) release the queue for the next student while preserving retry/follow-up tracking.
- **My Students:** Paginated list (25/page) of only the logged-in faculty member's assigned students with filters and `in_progress` highlight.
- **Calling History & Interested Students:** Paginated history (25/page) filterable by outcome, plus a dedicated Interested Students view.
- **Follow-ups:** Dedicated list of `follow_up_pending` and `retry_required` records.
- **My Performance & Profile:** Personal performance summary, profile photo upload (shown in the top-right header), and password change.

### Additional Highlights
- **Dedicated Login Routes:** `/admin/login`, `/faculty/login`, and shared `/login` featuring the **ITM Gorakhpur** campus photo background and ITM logo.
- **Fixed Sidebar Layout:** Fixed deep-navy sidebar & top header in both panels — only the main page content scrolls.
- **Pagination Everywhere:** Reusable `PaginationBar` across Students, Allocation (30/page), Monitoring, Audit Logs, My Students, and Calling History.
- **Role-Based Branding:** ITM logo in both sidebars and login screen.

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (Vercel) — React + Vite"]
        UI["Admin Panel & Faculty Panel\nTailwind CSS • Recharts • Lucide"]
        API_C["API Client (api.js)\nCredentials + Auto Token Refresh"]
        WS_C["Socket.IO Client\n(socket.js)"]
    end

    subgraph Server["Backend (Render) — Node.js + Express"]
        MW["Security & RBAC Middleware\nHelmet • CORS • Rate Limit • JWT"]
        REST["REST API Routes\n/api/auth • /api/master • /api/faculty\n/api/import • /api/students\n/api/assignments • /api/calling • /api/reports"]
        SVC["Services\nexcelService • assignmentService\ncallingService"]
        WS_S["Socket.IO Server\n(calling:updated / assignment:updated)"]
        LOG["File-System Audit Logger\nserver/logs/audit.log"]
    end

    subgraph DB["MongoDB Atlas"]
        MONGO["Mongoose Collections\nUsers • Students • Assignments\nCallLogs • ImportBatches\nDistricts • Areas • Schools"]
    end

    UI --> API_C
    UI --> WS_C
    API_C -- "HTTPS + HTTP-only Cookies" --> MW
    MW --> REST
    REST --> SVC
    SVC --> MONGO
    SVC --> LOG
    SVC --> WS_S
    WS_S -- "WebSocket Live Updates" --> WS_C
```

---

## How the Project Works (Workflows)

### 1. End-to-End Admission Calling Flow

```mermaid
flowchart TD
    A["Admin logs in (/admin/login)"] --> B["Upload Excel/CSV (.xlsx / .csv)"]
    B --> C["Preview & Validate Rows\n(Multi-field duplicate check)"]
    C --> D{"Confirm Import?"}
    D -- "Cancel" --> E["Batch marked cancelled\n(No data modified)"]
    D -- "Confirm" --> F["Students & ImportBatch saved\nto MongoDB Atlas"]
    F --> G["Admin creates Faculty account\n(Temporary password)"]
    G --> H["Admin allocates students\n(Filter / Manual / Partial count)"]
    H --> I["Socket.IO emits assignment:updated"]
    I --> J["Faculty logs in (/faculty/login)\n& sets new password (first time)"]
    J --> K["Faculty opens Calling Workspace"]
    K --> L["Backend atomically locks\nnext eligible student (in_progress)"]
    L --> M["Faculty clicks Call (tel: dialer)\n& speaks to student"]
    M --> N["Select Result + Enter Remarks\n(+ Follow-up date if needed)"]
    N --> O["POST /api/calling/result\nSaves immutable CallLog & releases lock"]
    O --> P["Socket.IO emits calling:updated"]
    P --> Q["Admin & Faculty Dashboards\nupdate live without refresh"]
    O --> K
```

### 2. Sequential Queue State Machine (Calling Workspace)

```mermaid
stateDiagram-v2
    [*] --> pending: Admin Allocates Student
    pending --> in_progress: GET /api/calling/next (Atomic Lock)
    retry_required --> in_progress: Re-queued after pending
    follow_up_pending --> in_progress: Re-queued for follow-up

    in_progress --> completed: Interested / Not Interested / Wrong Number
    in_progress --> retry_required: No Answer / Busy / Switched Off / Network Issue
    in_progress --> follow_up_pending: Call Back Required or Follow-up checked
    in_progress --> pending: Admin Unlock (with Audit Reason)

    pending --> reassigned: Admin Reassigns
    in_progress --> reassigned: Admin Reassigns
    follow_up_pending --> reassigned: Admin Reassigns
    retry_required --> reassigned: Admin Reassigns
    reassigned --> [*]: History preserved; new Assignment created
```

### 3. Cookie-Based Access & Refresh Token Flow

```mermaid
sequenceDiagram
    participant U as Browser (React)
    participant S as Express Server
    U->>S: POST /api/auth/login (email, password)
    S-->>U: Set HTTP-only cookies: itm_acts_access (15m) & itm_acts_refresh (2d)
    U->>S: API Request (with cookies)
    alt Access token valid
        S-->>U: 200 OK (Data)
    else Access token expired (401)
        U->>S: POST /api/auth/refresh (uses itm_acts_refresh)
        S-->>U: Set new itm_acts_access (15m) cookie
        U->>S: Retry original API request
        S-->>U: 200 OK (Data)
    end
```

---

## Data Hierarchy & Database Collections

```mermaid
flowchart LR
    D["District"] --> A["Area"]
    A --> SC["School / College"]
    SC --> ST["Student\n(mobile stored as String)"]
    ST --> AS["Assignment\n(1 active per student/session)"]
    AS --> CL["CallLog\n(Immutable attempt history)"]
```

| Collection | Purpose |
| --- | --- |
| `Users` | Admin and Faculty accounts (`role`, `status`, `mustChangePassword`, `profilePhoto`, bcrypt password hash). |
| `Students` | Imported student enquiries (`district`, `area`, `schoolName`, `class`, `course` [Stream], `studentName`, `mobile` as String, `session`, `isDuplicateFlagged`, `importBatchId`). |
| `Assignments` | Links students to faculty with unique partial index enforcing at most **one active assignment per student + session**. |
| `CallLogs` | Immutable history of every call attempt (`callStatus`, `remarks`, `followUpRequired`, `followUpDate`, `callAttempt`). |
| `ImportBatches` | Tracks Excel/CSV upload metadata, counts (`totalRows`, `successfulRows`, `duplicateRows`, `invalidRows`), status, and row errors. |
| `Districts` | Normalized district master list. |
| `Areas` | District-scoped areas (unique `(normalizedName, districtId)`). |
| `Schools` | Area-scoped schools/colleges (unique `(normalizedName, areaId)`). |
| `AuditLogs` | Schema exists in `server/models/`, while active audit logging writes to the file system at `server/logs/audit.log`. |

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router DOM 7 |
| **Styling & UI** | Tailwind CSS v4, Shadcn UI helpers (`clsx`, `tailwind-merge`, `cva`), Lucide React |
| **Charts** | Recharts |
| **Real-Time** | Socket.IO & Socket.IO Client |
| **Backend** | Node.js (>= 18), Express 4 |
| **Database** | MongoDB Atlas + Mongoose 8 |
| **Auth & Security** | JWT (`15m` access + `2d` refresh HTTP-only cookies), `bcryptjs`, Helmet, CORS, `express-rate-limit` |
| **Excel / CSV** | ExcelJS + Multer (memory storage) |
| **Hosting** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## Project Structure

```text
ITM-ACTS/
├── public/
│   ├── itm-logo.jpg              # ITM Gorakhpur logo (sidebars + login)
│   └── itm-campus.jpg            # Login page left-panel campus background
├── src/
│   ├── components/common/        # DashboardShell, PaginationBar, StatCard, StatusBadge
│   ├── context/AuthContext.jsx   # Session state, login/logout, role helpers
│   ├── layouts/                  # AdminLayout.jsx, FacultyLayout.jsx
│   ├── pages/
│   │   ├── auth/Login.jsx        # Shared/Admin/Faculty login + temp password change
│   │   ├── admin/                # Dashboard, Faculty, Students, ExcelImport, Allocation, Monitoring, Reports
│   │   └── faculty/              # Dashboard, Calling, MyStudents, History, FollowUps
│   ├── routes/ProtectedRoute.jsx # Role-based route guards
│   ├── services/                 # api.js (auto-refresh), authService, studentService, callingService, socket.js
│   └── App.jsx
├── server/
│   ├── config/db.js              # MongoDB Atlas connection
│   ├── controllers/              # auth, masterData, faculty, import, student, assignment, calling, report
│   ├── middleware/               # authMiddleware (JWT + RBAC), rateLimiter
│   ├── models/                   # 9 Mongoose models
│   ├── routes/                   # 8 Express route modules
│   ├── services/                 # excelService, assignmentService, callingService
│   ├── utils/                    # auditLogger (file system), socket, seedAdmin
│   ├── validators/               # authValidator
│   ├── logs/audit.log            # File-system audit log (gitignored)
│   └── server.js                 # Express + Socket.IO entry point
├── vercel.json                   # SPA rewrite config for Vercel
├── render.yaml                   # Render Web Service blueprint
├── .env.example                  # Frontend env template
└── server/.env.example           # Backend env template
```

---

## API Endpoints

| Module | Method & Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| **Health** | `GET /api/health` | Public | Server health check |
| **Auth** | `POST /api/auth/login` | Public | Login & issue `15m` access + `2d` refresh cookies |
| **Auth** | `POST /api/auth/refresh` | Cookie | Issue new `15m` access token cookie |
| **Auth** | `POST /api/auth/logout` | Auth | Clear auth cookies & log event |
| **Auth** | `GET /api/auth/me` | Auth | Get current authenticated user |
| **Auth** | `POST /api/auth/change-password` | Auth | Update password & clear `mustChangePassword` |
| **Auth** | `POST /api/auth/profile-photo` | Auth | Upload JPG/PNG/WEBP avatar (max 2 MB) |
| **Master** | `GET/POST /api/master/districts`, `PUT /:id` | Admin | Manage districts |
| **Master** | `GET/POST /api/master/areas`, `PUT /:id` | Admin | Manage district-scoped areas |
| **Master** | `GET/POST /api/master/schools`, `PUT /:id` | Admin | Manage area-scoped schools/colleges |
| **Faculty** | `POST /api/faculty`, `GET /api/faculty`, `PUT /api/faculty/:id` | Admin | Create, list (with workload), update, deactivate, reset password |
| **Import** | `GET /api/import/template` | Admin | Download sample `.xlsx` template |
| **Import** | `POST /api/import/preview` | Admin | Parse & validate uploaded `.xlsx`/`.csv` |
| **Import** | `POST /api/import/confirm` | Admin | Confirm/cancel import with duplicate policy |
| **Import** | `GET /api/import/batches`, `GET /batches/:id/errors` | Admin | View import history & error details |
| **Import** | `DELETE /api/import/batches/:id` | Admin | Delete batch & its students/assignments/call logs |
| **Students** | `GET /api/students`, `GET /:id`, `PUT /:id` | Admin | Filter/paginate students, view history, audited edits |
| **Assignments** | `POST /api/assignments` | Admin | Allocate students (filter / manual / partial limit) |
| **Assignments** | `POST /api/assignments/reassign` | Admin | Reassign records while preserving history |
| **Assignments** | `POST /api/assignments/:id/unlock` | Admin | Unlock stuck `in_progress` record with reason |
| **Assignments** | `GET /api/assignments/my` | Faculty | Logged-in faculty's assigned students |
| **Calling** | `GET /api/calling/next` | Faculty | Claim/return next student (atomic lock) |
| **Calling** | `POST /api/calling/result` | Faculty | Submit outcome & remarks, release lock |
| **Calling** | `GET /api/calling/history` | Faculty | Paginated calling history |
| **Calling** | `GET /api/calling/follow-ups` | Faculty | Follow-up & retry queue |
| **Calling** | `GET /api/calling/performance` | Faculty | Personal performance summary |
| **Reports** | `GET /api/reports/dashboard` | Admin | Live dashboard metrics, charts & masked activity |
| **Reports** | `GET /api/reports/faculty` | Admin | Faculty-wise report |
| **Reports** | `GET /api/reports/monitoring` | Admin | Filterable calling monitoring list |
| **Reports** | `GET /api/reports/export` | Admin | Download Excel report (audited) |
| **Reports** | `GET /api/reports/audit-logs` | Admin | Paginated logs from `server/logs/audit.log` |

---

## Security & Authentication

- **Server-Side Identity Only:** Faculty endpoints always derive `facultyId` from the verified JWT (`req.user._id`), never from request body or query params.
- **HTTP-Only Cookies:** Access token (`itm_acts_access`, **15 min**) and Refresh token (`itm_acts_refresh`, **2 days**). In production, `secure: true` and `sameSite: 'none'` are enabled for cross-origin Vercel ↔ Render sessions.
- **Active Account Enforcement:** Inactive or suspended accounts are blocked immediately even with an existing valid token.
- **Password Security:** Passwords hashed with `bcryptjs`; hashes are never returned in API responses.
- **Rate Limiting & Headers:** Helmet security headers, multi-origin CORS allowlist, and `express-rate-limit` on authentication routes.
- **Privacy:** Student mobile numbers are stored as `String` and masked in Admin summary/list views where full numbers are not needed.

---

## Local Setup & Running

### 1. Install Dependencies
```powershell
# Frontend (root directory)
npm install

# Backend (server directory)
npm --prefix server install
```

### 2. Configure Environment Variables
Copy `server/.env.example` → `server/.env` and set:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=<your-mongodb-atlas-connection-string>
JWT_SECRET=<strong-secret>
JWT_REFRESH_SECRET=<strong-refresh-secret>
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Seed Initial Admin Account (First Time Only)
```powershell
cd server
node utils/seedAdmin.js
```
<!-- *(Default credentials unless overridden via `ADMIN_EMAIL` / `ADMIN_PASSWORD`: `admin@itm.edu` / `Admin@12345`)* -->

### 4. Start Both Servers (`npm run dev`)
```powershell
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev
```

---

## Deployment (Vercel + Render)

### Backend on Render
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_ORIGIN=https://your-app.vercel.app` *(origin only — no trailing `/` or `/login` path)*.
- Allow `0.0.0.0/0` in **MongoDB Atlas → Network Access** so Render can connect.

### Frontend on Vercel
- **Framework Preset:** `Vite`
- **Root Directory:** `./`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://your-render-backend.onrender.com/api`

> **Note on Render Free Tier:** The filesystem on Render's free tier is ephemeral, so `server/logs/audit.log` resets on server restarts/redeploys.
