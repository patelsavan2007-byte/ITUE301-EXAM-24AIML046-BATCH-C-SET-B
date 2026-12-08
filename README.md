# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301 | SET B | CHARUSAT | AY 2026-27  
**Student:** 24AIML046 | Batch C

## Run Instructions

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
npm install
npm start
```

## MongoDB Setup
Connect via `MONGO_URI` in `backend/.env`.

## Richardson Maturity Model
*(To be completed in Phase 11)*

## Bundle Size Table
*(To be completed in Phase 10)*

## Cache Timing Table (node-cache)
*(To be completed in Phase 11)*

## Scaling Analysis
When MediSlot runs as 3 instances behind a load balancer:
- `node-cache` is in-process: each instance has its own cache, so a MISS on one instance won't be a HIT on another. Solution: replace with Redis (shared external cache).
- `EventEmitter` is in-process: an event emitted on instance A won't reach listeners on B or C. Solution: use a message broker like RabbitMQ or Redis Pub/Sub.
- Slot-clash check (`findOne` before `insert`) has a race condition: two requests on different instances can both pass the check simultaneously and both book the same slot. Solution: use a MongoDB partial unique compound index on `{ doctorId, date, timeSlot }` (excluding `cancelled`) + handle duplicate key error, or use a distributed lock (Redis Redlock).
