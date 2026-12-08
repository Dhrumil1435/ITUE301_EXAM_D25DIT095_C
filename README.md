# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301: Advanced Web Development Frameworks (Set B)  
**Repository:** `ITUE301_EXAM_D25DIT095_C`  
**Tech Stack:** React (Vite) + Express.js + MongoDB with Mongoose (`jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`)

---

## Project Structure

```text
├── frontend/                  # React (Vite) client application
│   ├── .env.example           # VITE_API_URL template
│   └── src/
│       ├── api/client.js      # Fetch wrapper reading VITE_API_URL
│       ├── components/        # NavBar, ProtectedRoute, AppointmentCard
│       ├── context/           # AuthContext ({ user, token, role }, login, logout)
│       ├── data/              # Allowed slots and fee helper
│       └── pages/             # LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel
└── backend/                   # Express.js + MongoDB REST API
    ├── .env.example           # PORT, MONGO_URI, JWT_SECRET, CLIENT_ORIGIN template
    ├── config/                # db.js (Mongoose), cache.js (node-cache)
    ├── events/                # appointmentEvents.js (EventEmitter subclass)
    ├── listeners/             # reminderListener.js (2s async SMS reminder)
    ├── middleware/            # requestLogger, authGuard, authorize, validateAppointment, notFound, errorHandler
    ├── models/                # User, Doctor, Appointment Mongoose schemas
    ├── routes/                # authRoutes, doctorRoutes, appointmentRoutes
    ├── seed.js                # Seeds 4 doctors + doctor login account
    └── server.js              # Entry point (starts Express + MongoDB + listener)
```

---

## MongoDB Setup & Run Instructions

### 1. MongoDB Setup
- Ensure local MongoDB is running on `127.0.0.1:27017` (or configure `MONGO_URI` for MongoDB Atlas).
- In **MongoDB Compass**, connect to `mongodb://127.0.0.1:27017` and inspect the `medislot` database (`users`, `doctors`, `appointments`).

### 2. Backend Setup & Run (`node server.js` / `npm start`)
1. Copy `backend/.env.example` to `backend/.env` and configure `PORT`, `MONGO_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN`.
2. Install dependencies, seed initial data, and start the Express server:

```bash
cd backend
npm install
npm run seed
npm start
```

> **Seeded Doctor Account:** `doctor@medislot.in` / `Doctor@123` (role: `doctor`).  
> **Seeded Doctors:** 4 doctors (including `Dr. Neha Desai` with `isAvailable: false`).

### 3. Frontend Setup & Run
1. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL=http://localhost:5000`.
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

---

## Task 1: React Component Architecture, Routing and State

- **Pages (`/frontend/src/pages`):** `LoginPage`, `BookAppointmentPage`, `MyAppointmentsPage`, and `DoctorPanel`.
- **Reusable Components (`/frontend/src/components`):**
  - `AppointmentCard`: Presentational component accepting `appointmentNo`, `doctorName`, `date` (formatted `DD/MM/YYYY`), `timeSlot`, `visitType`, `status`, `fee`, and `onCancel`. Uses `STATUS_COLOR_MAP` for coloured status pills (`booked`, `checked-in`, `in-consultation`, `completed`, `cancelled`), shows a `VIDEO` tag only when `visitType === 'video'`, and shows a `Cancel` button only when `status === 'booked'` (calling `onCancel(appointmentNo)`).
  - `NavBar`: Uses React Router `<Link>` for client-side navigation without full-page reloads.
  - `ProtectedRoute`: Redirects unauthenticated users (missing `token`) to `/`, and redirects non-doctor users on `/doctor` to `/my-appointments`.
- **State & Routing:** `AuthContext` manages `{ user, token, role }`, `login()`, and `logout()`. Routes configured: `/` (`LoginPage`), `/book` (`BookAppointmentPage`, protected), `/my-appointments` (`MyAppointmentsPage`, protected), and `/doctor` (`DoctorPanel`, protected, role `doctor`).
- **Derived Fee Calculation:** In `BookAppointmentPage`, controlled `useState` inputs capture `doctorId`, `date`, `timeSlot`, and `visitType`; **Payable fee: ₹___** is derived directly during render (`80%` rounded for `video`, full `consultationFee` for `in-person`), not stored in separate state.

---

## Task 2: API Consumption, Lazy Loading and Measured Performance

- **Environment & API Wiring:** `frontend/src/api/client.js` reads `VITE_API_URL` and targets `/api/v1/*`.
- **`MyAppointmentsPage`:** Fetches `GET /api/v1/appointments/my` inside `useEffect()` with `Authorization: Bearer <token>`, tracks `appointments`, `loading` (reset in `finally`), and `error` (`"Unable to load your appointments. Please try again."`), logs out and redirects to `/` on `401`, supports combined client-side `status` and `visitType` dropdown filters without extra API calls, and wires `onCancel` to `PATCH /api/v1/appointments/:id/cancel` updating that appointment in state from the response.
- **`BookAppointmentPage`:** Loads doctors from `GET /api/v1/doctors`, submits bookings to `POST /api/v1/appointments`, and displays the returned `appointmentNo` or server error message (e.g. `409` slot clash).
- **Lazy Loading (`DoctorPanel`):** Loaded via `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense fallback={<div className="card loading-box">Loading doctor tools…</div>}>`.

### Lazy Loading Bundle Size Comparison (`npm run build`)

| Build Variant | Main JS Bundle | Separate `DoctorPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (static `DoctorPanel` import) | `dist/assets/index-m3Rn7vcx.js` — `271.77 kB` (`85.64 kB` gzip) | None (bundled in main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `dist/assets/index-CCy27psU.js` — `275.72 kB` (`86.91 kB` gzip) | `dist/assets/DoctorPanel-Bt3AP_5d.js` — `0.77 kB` (`0.40 kB` gzip) |

> **Note:** The Task 2 main bundle also includes the Task 2 API client, registration flow, and appointment filters; splitting `DoctorPanel` with `React.lazy` + `Suspense` moves the `/doctor` route code into its own on-demand chunk (`DoctorPanel-Bt3AP_5d.js`) so patients never download doctor tools unless they visit `/doctor`.

---

## Task 3: Express REST API, Middleware Pipeline and JWT Authentication

### REST Endpoints (`/api/v1/`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, role forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue JWT (`id`, `role`, `1h` expiry) |
| `GET` | `/api/v1/doctors` | Public | List doctors with consultation fees (`node-cache` cached) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate doctors cache |
| `POST` | `/api/v1/appointments` | Patient | Validate & create appointment, compute fee, emit event |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments sorted newest first |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status forward-only |

### Middleware Pipeline (`/backend/middleware`)
- `requestLogger`: Global middleware logging `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` using `res.on('finish')`.
- `authGuard`: Verifies `Authorization: Bearer <token>`, sets `req.user = { id, role }`, returns `401` if missing/invalid/expired.
- `authorize(...roles)`: Returns `403` if `req.user.role` is not authorized.
- `validateAppointment`: Validates `doctorId` (`mongoose.isValidObjectId`), non-past `date`, allowed `timeSlot`, and `visitType`, returning `400` before any database call.
- `notFound` & `errorHandler`: Registered last; return structured `{ success: false, message }` JSON with no stack traces.

### Richardson Maturity Model

**Level Reached: Level 2 (Resources + HTTP Verbs + HTTP Status Codes)**

The MediSlot API exposes distinct resource URIs under `/api/v1/` (such as `/doctors` and `/appointments`) and uses semantic HTTP methods (`GET`, `POST`, `PATCH`) together with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not embed HATEOAS hypermedia links describing available next state transitions.

---

## Task 4: MongoDB + Mongoose Schema Design, Validation and Business Rules

### Mongoose Schemas (`/backend/models`, all with `{ timestamps: true }`)

| Model | Fields & Schema Validation |
| --- | --- |
| `User` (`User.js`) | `name` (required, trimmed), `email` (required, unique, lowercase, email regex), `password` (required, `select: false`, `bcrypt` hashed), `phone` (required, 10-digit regex `/^\d{10}$/`), `role` (`patient \| doctor \| admin`, default `'patient'`) |
| `Doctor` (`Doctor.js`) | `name` (required), `specialization` (required), `consultationFee` (required, `min: 100`, `max: 5000`), `isAvailable` (`Boolean`, default `true`) |
| `Appointment` (`Appointment.js`) | `appointmentNo` (required, unique), `patientId` (`ref: 'User'`, required), `doctorId` (`ref: 'Doctor'`, required), `date` (`Date` stored at UTC midnight, required), `timeSlot` (enum of 8 slots `09:00`–`12:30`, required), `visitType` (`in-person \| video`, default `'in-person'`), `fee` (`min: 0`, required), `status` (`booked \| checked-in \| in-consultation \| completed \| cancelled`, default `'booked'`) |

### Compound Indexes on `Appointment`
- `{ doctorId: 1, date: 1, timeSlot: 1 }` — Accelerates slot-clash lookup for a doctor on a given date and time slot.
- `{ patientId: 1, date: -1 }` — Accelerates patient appointment history queries sorted newest first.

### Business Rules Enforced
- **Booking (`POST /api/v1/appointments`):** Returns `400` if doctor does not exist or `isAvailable` is `false`; checks `{ doctorId, date, timeSlot, status: { $ne: 'cancelled' } }` and returns `409` on clash; computes `fee` on the server (`80%` rounded for `video`, full `consultationFee` for `in-person`), ignoring any client `fee`; generates unique `appointmentNo` (`MS` + timestamp + random digits) and returns `201`.
- **Cancellation (`PATCH /api/v1/appointments/:id/cancel`):** Allowed only for the owning patient (`403` otherwise) and only when `status === 'booked'` (`400` otherwise); cancelled slots can be booked again by another patient.
- **Status Progression (`PATCH /api/v1/appointments/:id/status`):** Forward-only transitions in order `booked → checked-in → in-consultation → completed`; backward or skipped transitions return `400`.
- **My Appointments (`GET /api/v1/appointments/my`):** Filters by `patientId: req.user.id`, sorts by `{ date: -1, createdAt: -1 }`, and populates `doctorId` with `name specialization`.

### Mongoose Error Mapping (`backend/middleware/errorHandler.js`)

| Mongoose / MongoDB Error | HTTP Status | Mapped JSON Response (Observed) |
| --- | --- | --- |
| `ValidationError` | `400` | `{"success":false,"message":"Name is required; Please provide a valid email address; Phone number must be exactly 10 digits","errors":["Name is required","Please provide a valid email address","Phone number must be exactly 10 digits"]}` |
| Duplicate Key (`code: 11000`) | `409` | `{"success":false,"message":"Duplicate value for email: already exists."}` |
| `CastError` (invalid ObjectId) | `400` | `{"success":false,"message":"Invalid _id format."}` |

---

## Task 5: Caching, Event-Driven Asynchronous Processing and Scaling Analysis

### (a) In-Memory Caching (`node-cache`) & (b) Response-Time Evidence
- `GET /api/v1/doctors` caches the doctor list under key `'doctors:all'` with a 60-second TTL (`stdTTL: 60`), returning header `X-Cache: MISS` (MongoDB query) or `X-Cache: HIT` (cached response).
- `PATCH /api/v1/doctors/:id` invalidates `'doctors:all'` via `cache.del()` so the next `GET /api/v1/doctors` is a `MISS` with updated availability.

Measured against the running Express + local MongoDB server (`requestLogger` response times across 3 `MISS` and 3 `HIT` requests):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | 4.7 ms | 0.4 ms |
| Run 2 | 1.9 ms | 1.1 ms |
| Run 3 | 3.0 ms | 0.5 ms |
| **Average** | **3.20 ms** | **0.67 ms** |

**Interpretation:** Cache `HIT` responses are nearly 5× faster on average (`0.67 ms` vs `3.20 ms`) because `node-cache` serves the pre-serialized doctor list directly from Node's in-memory store without a MongoDB round-trip or Mongoose query execution.

### (c) Event-Driven Background Work (`EventEmitter`)
- `backend/events/appointmentEvents.js` exports a single shared `AppointmentEmitter` instance.
- `POST /api/v1/appointments` emits `'appointment-booked'` with `{ appointmentNo, doctorName, date, timeSlot }` and sends the `201` response immediately without waiting.
- `backend/listeners/reminderListener.js` (registered at startup in `server.js`) simulates a 2-second SMS reminder with `try/catch` error safety and logs `[REMINDER] start` and `[REMINDER] done`:

```text
[REMINDER] start | 2026-12-08T08:50:45.208Z | MS1796719845196153 | Dr. Aarav Mehta | 2026-12-08 11:30
[POST] [/api/v1/appointments] [201] [17.2 ms]
[REMINDER] done  | 2026-12-08T08:50:47.216Z | MS1796719845196153 | SMS reminder sent
```

### (d) Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 Express instances behind a load balancer breaks all three in-process mechanisms because each instance maintains isolated memory: `node-cache` creates per-instance stale data when `PATCH /doctors/:id` only invalidates one instance's cache, and the in-process `EventEmitter` loses pending 2-second reminder jobs if that instance crashes or scales down. Furthermore, the read-then-write slot clash check (`findOne` followed by `create`) suffers a race condition when two instances check the same slot simultaneously and both insert a booking. To keep the API instances **stateless** and horizontally scalable, replace `node-cache` with a centralized **Redis** cache, replace the local `EventEmitter` with an external **message queue/worker** (e.g., BullMQ on Redis or RabbitMQ), and enforce slot uniqueness atomically in MongoDB using a **unique partial index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`status: { $ne: 'cancelled' }`).
