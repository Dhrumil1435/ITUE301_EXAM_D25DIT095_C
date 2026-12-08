# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301: Advanced Web Development Frameworks (Set B)  
**Repository:** `ITUE301_EXAM_D25DIT095_C`

## Project Structure

```text
├── frontend/          # React (Vite) client application
└── backend/           # Express.js + MongoDB REST API
```

## Running the Backend

1. Ensure local MongoDB is running on port `27017` (or set a valid `MONGO_URI`).
2. Copy `backend/.env.example` to `backend/.env` and set `PORT`, `MONGO_URI`, and `JWT_SECRET`.
3. Install dependencies, seed initial doctors & doctor login account, and start the server (`node server.js` or `npm start`):

```bash
cd backend
npm install
npm run seed
npm start
```

## Running the Frontend

1. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` (default `http://localhost:5000`).
2. Install dependencies and start the Vite dev server:

```bash
cd frontend
npm install
npm run dev
```

Build for production:

```bash
cd frontend
npm run build
```

## Task Progress

- **Task 1:** React component architecture (`AppointmentCard`, `NavBar`, `ProtectedRoute`), client-side routing (`/`, `/book`, `/my-appointments`, `/doctor`), `AuthContext`, and derived payable fee calculation in `BookAppointmentPage`.
- **Task 2:** API integration via `VITE_API_URL`, `MyAppointmentsPage` fetch + loading/error/401 handling + combined client-side status/visit-type filters + cancel mutation, `BookAppointmentPage` connected to `GET /api/v1/doctors` and `POST /api/v1/appointments`, and lazy-loaded `DoctorPanel` using `React.lazy` + `Suspense`.
- **Task 3:** Express REST API under `/api/v1/` with 8 endpoints, JWT authentication (`1h` expiry), `bcrypt` password hashing, and custom middleware (`requestLogger`, `authGuard`, `authorize`, `validateAppointment`, `notFound`, `errorHandler`).
- **Task 4:** MongoDB + Mongoose integration (`User`, `Doctor`, `Appointment` schemas with `{ timestamps: true }`, validation rules, and compound indexes on `Appointment`), `seed.js` script, server-side fee calculation, slot-clash & forward-only status transition enforcement, and Mongoose error mapping (`ValidationError` → 400, duplicate key `11000` → 409, `CastError` → 400).

## Task 2: Lazy Loading Bundle Size Comparison

Measured with `npm run build` (`vite build`):

| Build Variant | Main JS Bundle | Separate `DoctorPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (static `DoctorPanel` import) | `dist/assets/index-m3Rn7vcx.js` — `271.77 kB` (`85.64 kB` gzip) | None (bundled in main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `dist/assets/index-CCy27psU.js` — `275.72 kB` (`86.91 kB` gzip) | `dist/assets/DoctorPanel-Bt3AP_5d.js` — `0.77 kB` (`0.40 kB` gzip) |

> **Note:** The Task 2 main bundle also includes the Task 2 API client, registration flow, and appointment filters; splitting `DoctorPanel` with `React.lazy` + `Suspense` moves the `/doctor` route code into its own on-demand chunk (`DoctorPanel-Bt3AP_5d.js`) so patients never download doctor tools unless they visit `/doctor`.

## Task 3: Richardson Maturity Model

**Level Reached: Level 2 (Resources + HTTP Verbs + HTTP Status Codes)**

The MediSlot API exposes distinct resource URIs under `/api/v1/` (such as `/doctors` and `/appointments`) and uses semantic HTTP methods (`GET`, `POST`, `PATCH`) together with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not embed HATEOAS hypermedia links describing available next state transitions.
