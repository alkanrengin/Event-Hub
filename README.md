# EventHub (Full‑Stack) — Next.js + Node.js (Express) + Postgres (Prisma)

A portfolio-ready mini event ticketing app:
- Auth (JWT) with roles: `ADMIN`, `ORGANIZER`, `CUSTOMER`
- Events CRUD (organizers can manage their own events)
- Orders create → Tickets generate
- Ticket QR generation endpoint
- Check-in endpoint (mark ticket as used)
- Docker compose for Postgres

## Monorepo
- `apps/web` → Next.js (App Router, TypeScript, Tailwind)
- `apps/api` → Node.js (Express, TypeScript) + Prisma
- `docker-compose.yml` → Postgres

---

## Quick start

### 1) Start Postgres
```bash
docker compose up -d
```

### 2) API
```bash
cd apps/api
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```
API runs on http://localhost:4000

### 3) Web
```bash
cd apps/web
cp .env.local.example .env.local
npm install
npm run dev
```
Web runs on http://localhost:3000

---

## Default flow
1. Register as `ORGANIZER` → create events
2. Register as `CUSTOMER` → buy tickets
3. Open **My Tickets** → see tickets and QR payload
4. Use check-in endpoint to mark ticket as used

---

## Useful endpoints (API)
- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /events`
- `POST /events` (organizer)
- `POST /orders` (customer)
- `GET /tickets/my` (customer)
- `GET /tickets/:id/qr` (customer)
- `POST /checkin` (organizer/admin)

---

## Notes
- For MVP simplicity, "payment" is simulated on order creation.
- QR endpoint returns a **data URL** (PNG) + the encoded payload.
