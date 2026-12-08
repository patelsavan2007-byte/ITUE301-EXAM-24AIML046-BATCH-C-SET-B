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
Measured over 6 consecutive `GET /api/v1/doctors` requests (`stdTTL: 60`):

| Request | X-Cache | Client Response Time | Server Handler Time |
|---------|---------|----------------------|---------------------|
| 1st GET `/doctors` | MISS | 153.66 ms | 103.79 ms |
| 2nd GET `/doctors` | HIT | 4.18 ms | 1.46 ms |
| 3rd GET `/doctors` | HIT | 1.37 ms | 0.42 ms |
| 4th GET `/doctors` | HIT | 1.74 ms | 0.51 ms |
| 5th GET `/doctors` | HIT | 2.31 ms | 0.90 ms |
| 6th GET `/doctors` | HIT | 1.74 ms | 0.75 ms |
| **Average MISS** | — | **153.66 ms** | **103.79 ms** |
| **Average HIT (2nd–6th)** | — | **2.27 ms** | **0.81 ms** |

## Scaling Analysis
When MediSlot runs as 3 instances behind a load balancer:
- `node-cache` is in-process: each instance has its own cache, so a MISS on one instance won't be a HIT on another. Solution: replace with Redis (shared external cache).
- `EventEmitter` is in-process: an event emitted on instance A won't reach listeners on B or C. Solution: use a message broker like RabbitMQ or Redis Pub/Sub.
- Slot-clash check (`findOne` before `insert`) has a race condition: two requests on different instances can both pass the check simultaneously and both book the same slot. Solution: use a MongoDB partial unique compound index on `{ doctorId, date, timeSlot }` (excluding `cancelled`) + handle duplicate key error, or use a distributed lock (Redis Redlock).
