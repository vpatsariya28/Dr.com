# Online Doctor Appointment Booking System

Full-stack booking platform with React + Tailwind frontend and Node.js + Express + PostgreSQL backend.

## Features
- Patient flow: doctor selection, date and slot selection, slot lock countdown, booking, confirmation.
- Doctor panel: login via JWT, set schedule, auto slot generation, view/cancel appointments, block time.
- Admin dashboard: add/remove doctors, booking/revenue metrics, CSV export.
- Backend safety: row-level locks + transaction boundaries for slot lock and booking confirmation.
- Notifications: Nodemailer email + SMS mock logging.

## Project structure
- `frontend/` React + Tailwind app.
- `backend/` Express REST APIs.
- `backend/sql/schema.sql` PostgreSQL schema.

## Run locally

### Backend
```bash
cd backend
cp .env.example .env
npm install
psql "$DATABASE_URL" -f sql/schema.sql
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_BASE` if backend not running on `http://localhost:4000/api`.

## Key APIs
- `GET /api/doctors`
- `GET /api/doctors/:doctorId/slots?date=YYYY-MM-DD`
- `POST /api/slots/lock`
- `POST /api/appointments`
- `POST /api/auth/doctor/login`
- `POST /api/doctor/schedule`
- `GET /api/doctor/appointments`
- `GET /api/admin/metrics`
- `GET /api/admin/reports/bookings.csv`
