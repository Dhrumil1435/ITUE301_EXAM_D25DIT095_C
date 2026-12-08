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
- **Task 5:** `node-cache` (60s TTL, `X-Cache: MISS/HIT`, invalidation on `PATCH /api/v1/doctors/:id`), `AppointmentEmitter` (`events/appointmentEvents.js`) + non-blocking 2-second SMS `reminderListener.js`, cache timing evidence, and multi-instance scaling analysis.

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

## Task 5: Cache Response-Time Evidence (`GET /api/v1/doctors`)

Measured against the running Express + local MongoDB server (`requestLogger` response times across 3 `MISS` and 3 `HIT` requests):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | 4.7 ms | 0.4 ms |
| Run 2 | 1.9 ms | 1.1 ms |
| Run 3 | 3.0 ms | 0.5 ms |
| **Average** | **3.20 ms** | **0.67 ms** |

**Interpretation:** Cache `HIT` responses are nearly 5× faster on average (`0.67 ms` vs `3.20 ms`) because `node-cache` serves the pre-serialized doctor list directly from Node's in-memory store without a MongoDB round-trip or Mongoose query execution.

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 Express instances behind a load balancer breaks all three in-process mechanisms because each instance maintains isolated memory: `node-cache` creates per-instance stale data when `PATCH /doctors/:id` only invalidates one instance's cache, and the in-process `EventEmitter` loses pending 2-second reminder jobs if that instance crashes or scales down. Furthermore, the read-then-write slot clash check (`findOne` followed by `create`) suffers a race condition when two instances check the same slot simultaneously and both insert a booking. To keep the API instances **stateless** and horizontally scalable, replace `node-cache` with a centralized **Redis** cache, replace the local `EventEmitter` with an external **message queue/worker** (e.g., BullMQ on Redis or RabbitMQ), and enforce slot uniqueness atomically in MongoDB using a **unique partial index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`status: { $ne: 'cancelled' }`).
