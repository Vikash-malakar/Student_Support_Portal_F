# Cybrom Student Support Portal — Frontend

React + Vite + Tailwind CSS frontend for the Cybrom Student Support & Grievance Management System, configured to connect directly to a Django REST Framework (DRF) backend.

## Setup & Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure backend API URL:
   Copy `.env.example` to `.env` (or `.env.local`) and set your Django REST API URL:
   ```env
   VITE_API_BASE_URL="http://127.0.0.1:8000/api"
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend starts at `http://localhost:3000`.

## Django REST API Endpoints Expected by Frontend

- **Public / Student Endpoints**:
  - `GET /api/departments/` — List active departments & SLA hours
  - `POST /api/queries/send-otp/` — Send 6-digit email verification OTP (`{ email }`)
  - `POST /api/queries/verify-otp/` — Verify student email OTP (`{ email, otp }`)
  - `POST /api/queries/` — Submit a student query/complaint (JSON or `multipart/form-data` with optional file `attachment`)
  - `GET /api/queries/track/<ticket_id>/` — Track ticket status, SLA, and replies
  - `POST /api/queries/<ticket_id>/feedback/` — Submit student rating & review (`{ rating, comment }`)
  - `POST /api/queries/<ticket_id>/reopen/` — Reopen a resolved ticket (`{ reason }`)

- **Authentication Endpoints**:
  - `POST /api/auth/login/` — Staff & Admin sign-in (`{ email, password }`)
  - `GET /api/auth/me/` — Verify current authenticated user
  - `POST /api/auth/logout/` — Invalidate current token

- **Department Staff Endpoints**:
  - `GET /api/department/queries/` — List queries assigned to staff's department (student personal details stripped by backend)
  - `POST /api/department/queries/<ticket_id>/reply/` — Post department response & update status
  - `PATCH /api/department/queries/<ticket_id>/status/` — Quick status update

- **Directorate Admin Endpoints**:
  - `GET /api/admin/analytics/` — Dashboard overview statistics
  - `GET /api/admin/queries/` — List all student queries with full student details
  - `GET /api/admin/director-queries/` — List confidential Directorate queries
  - `POST /api/admin/queries/<ticket_id>/reply/` — Send official Admin/Directorate response
  - `GET /api/admin/departments/` & `POST /api/admin/departments/` — List and create departments
  - `PATCH /api/admin/departments/<dept_id>/toggle/` — Enable/disable department
  - `GET /api/admin/staff/` & `POST /api/admin/staff/` — List and create staff accounts
  - `PATCH /api/admin/staff/<staff_id>/toggle/` — Activate/suspend staff account
  - `GET /api/admin/feedback/` — List student satisfaction ratings
  - `GET /api/admin/email-logs/` — List system email dispatch logs
