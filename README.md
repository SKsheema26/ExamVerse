# ExamVerse — *The Battle Begins Here*

**ExamVerse** is a full-stack **Online Examination Management System** featuring Role-Based Access Control (RBAC), real-time countdown timers with automatic submission, server-side answer-key redaction, and instant automated MCQ grading with detailed per-question explanations.

---

## Features

### Administrator Portal
- **Secure Role Authentication:** JWT-authenticated admin login/registration protected by an institutional security code (`ADMIN2026`).
- **Exam & MCQ Builder:** Create examinations with custom subjects, durations, and passing cutoffs; add or delete 4-option MCQs with per-question marks and explanations (total marks recalculate dynamically).
- **Consolidated Gradebook:** Track candidate attempts, scores, percentages, and `PASS`/`FAIL` status, with sheet-level drill-down into any candidate's itemized answers.
- **User Directory:** View and search registered students and administrators by name, email, or registration number.

### Student Examination Arena
- **Exam Discovery & Status Tracking:** Browse active examinations with live search, duration, total marks, passing cutoff, and automatic locking of completed exams to open scorecards.
- **Live Timed Assessment:** Sticky `MM:SS` countdown clock (with red warning under 2 minutes), distraction-free MCQ view, **Mark for Review** toggle, and a 4-state color-coded Question Palette.
- **Automatic Submission at `00:00`:** Recorded answers submit automatically upon expiry with single-submission protection.
- **Instant Auto-Graded Scorecard:** Immediate score, percentage, `PASS`/`FAIL` verdict, and question-by-question answer key breakdown with explanations.
- **Browser History Support:** Clean URL routing with full browser Back (`←`), Forward (`→`), and reload persistence.

---

## Architecture & Tech Stack

| Layer | Technology |
|---|---|
| **Frontend (Tier 1)** | React 18, Vite 5, Lucide Icons, HTML5 History API |
| **Backend (Tier 2)** | Node.js, Express 4 REST API |
| **Database (Tier 3)** | PostgreSQL + Prisma ORM 5 (`users`, `exams`, `questions`, `results`) |
| **Security** | `bcryptjs` (cost 10), `jsonwebtoken` (`HS256`, 24h), API-level `isAdmin`/`isStudent` RBAC middleware, server-side answer-key redaction, single-attempt enforcement |

---

## REST API Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public / Admin Code | Register student or admin account & issue JWT |
| `POST` | `/api/auth/login` | Public / Admin Code | Authenticate user with `bcrypt` & issue 24h JWT |
| `GET` | `/api/auth/users` | Admin (RBAC) | List registered accounts (passwords excluded) |
| `GET` | `/api/exams` | Authenticated | List exams with total marks & student attempt status |
| `GET` | `/api/exams/:id` | Authenticated | Fetch exam questions (answer key & explanations redacted for students) |
| `POST` | `/api/exams` | Admin (RBAC) | Create a new examination |
| `POST` | `/api/exams/:id/questions` | Admin (RBAC) | Add an MCQ question & recalculate exam `totalMarks` |
| `DELETE` | `/api/exams/:id` | Admin (RBAC) | Delete an exam and cascade linked questions & results |
| `DELETE` | `/api/questions/:qId` | Admin (RBAC) | Delete a question & recalculate exam `totalMarks` |
| `POST` | `/api/results/submit` | Student (RBAC) | Block duplicate attempts, auto-grade server-side & save scorecard |
| `GET` | `/api/results/my-results` | Student (RBAC) | Retrieve logged-in student's attempt history |
| `GET` | `/api/results/admin/all` | Admin (RBAC) | Retrieve consolidated candidate gradebook |
| `GET` | `/api/results/:id` | Authenticated | Retrieve itemized answer sheet breakdown |

---

## Local Setup

### Prerequisites
- **Node.js** (v18+ recommended)
- **PostgreSQL** (v14+ running locally on port `5432`)

### 1. Clone the repository
```bash
git clone https://github.com/SKsheema26/ExamVerse.git
cd ExamVerse
```

### 2. Configure the backend & database
```bash
cd server
npm install
```
Create `server/.env` from `server/.env.example` and update your PostgreSQL credentials:
```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/examverse_db?schema=public"
PORT=5000
```
Ensure the `examverse_db` database exists in PostgreSQL, then run Prisma migrations and seed initial demo data:
```bash
npx prisma migrate deploy
npx prisma generate
node prisma/seed.js
```

### 3. Install frontend dependencies
```bash
cd ../client
npm install
```

### 4. Run the application
Start both servers (or double-click `start-server.bat` and `start-client.bat` on Windows):
```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm start

# Terminal 2 — Frontend Client (http://localhost:3000)
cd client
npm run dev
```

### Seeded Demo Accounts
| Role | Email | Password | Security Code |
|---|---|---|---|
| **Admin** | `admin@examverse.com` | `admin123` | `ADMIN2026` |
| **Student** | `sheema.firdouse@examverse.edu` | `student123` | — |

---

## Author
**SK. Sheema Firdouse** — Department of MCA, RGMCET (Autonomous), Nandyal
