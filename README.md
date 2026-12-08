# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301 | SET B | CHARUSAT | AY 2026-27  
**Student:** 24AIML046 | Batch C

## Run Instructions

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

### Backend
```bash
cd backend
npm install
cp .env.example .env   # Fill in MONGO_URI and JWT_SECRET
node seed.js           # Seed doctors (run once)
npm start
```

## MongoDB Setup
- Create a MongoDB Atlas cluster.
- Whitelist your IP address in Network Access.
- Copy the connection string into `backend/.env` as `MONGO_URI`.
- Collections `users`, `doctors`, and `appointments` are auto-created by Mongoose.

## Richardson Maturity Model
This API reaches **Level 2**:
- **Level 0:** Single endpoint (POX/RPC) — NOT used.
- **Level 1:** Multiple resource URIs (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`) — Implemented.
- **Level 2:** HTTP verbs used semantically (`GET`, `POST`, `PATCH`) with proper status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`) — Implemented.
- **Level 3:** HATEOAS hypermedia links in responses — NOT implemented.

**Justification:** Every endpoint exposes resource-oriented URIs and uses standard HTTP methods and status codes accurately, satisfying Level 2 of the Richardson Maturity Model.

## Bundle Size Table
| Build Stage | Main Bundle Size | Lazy Chunk (`DoctorPanel`) |
|-------------|-----------------|---------------------------|
| Before lazy loading | 327.21 kB (gzip: 106.08 kB) | — (bundled in main) |
| After lazy loading | 330.06 kB (gzip: 107.08 kB) | 0.34 kB (gzip: 0.26 kB) |

## Cache Timing Table (node-cache)
Measured across **3 MISS** (cache cleared between requests via `PATCH /api/v1/doctors/:id`) and **3 HIT** `GET /api/v1/doctors` requests (`stdTTL: 60`):

| Request | X-Cache | Response Time |
|---------|---------|---------------|
| MISS #1 (`GET /doctors`) | MISS | 98.12 ms |
| MISS #2 (`GET /doctors`) | MISS | 49.40 ms |
| MISS #3 (`GET /doctors`) | MISS | 100.51 ms |
| **Average MISS** | — | **82.68 ms** |
| HIT #1 (`GET /doctors`) | HIT | 1.38 ms |
| HIT #2 (`GET /doctors`) | HIT | 1.46 ms |
| HIT #3 (`GET /doctors`) | HIT | 2.20 ms |
| **Average HIT** | — | **1.68 ms** |

**Interpretation:** Cache HITs are roughly **49x faster** (`1.68 ms` vs `82.68 ms` average) because `node-cache` serves the doctor list directly from process RAM and eliminates the network round-trip and query execution against MongoDB Atlas.

## Scaling Analysis
When MediSlot runs as 3 instances behind a load balancer, keeping state inside any single Node process breaks horizontal scaling:
- `node-cache` is in-process, so each instance has an isolated cache that can serve stale data or extra misses; replace it with a shared **Redis** cache.
- `EventEmitter` is in-process, so an event emitted on instance A never reaches listeners on B or C; replace it with an external broker such as **RabbitMQ** or **Redis Pub/Sub**.
- The `findOne` slot-clash check has a race condition across concurrent instances; enforce atomicity with a MongoDB partial unique compound index on `{ doctorId, date, timeSlot }` (excluding `cancelled`) or a distributed lock (**Redis Redlock**) so every API instance remains stateless.
