# Competitor Analysis Thesis — Fullstack App

This workspace contains a frontend (Vite/Hono template) and a simple Node/Express backend. The project is scaffolded for development and demo purposes.

## Prerequisites
- Node.js (>=18)
- npm

## Start backend
Open a terminal and run:

```powershell
cd "c:\Users\Imad Cherri\Downloads\competitor-analysis-thesis\backend"
npm install
npm run dev
```

The backend runs on `http://localhost:5000` by default. Environment variables are in `backend/.env`. For development a default `JWT_SECRET` is provided but change it for production.

## Start frontend
Open a separate terminal and run:

```powershell
cd "c:\Users\Imad Cherri\Downloads\competitor-analysis-thesis\webapp"
npm install --legacy-peer-deps
npm run dev
```

The frontend dev server runs on `http://localhost:5173`.

## Quick test
- Open `http://localhost:5173` in your browser
- Use the navigation to open `Login` / `Sign up` pages
- Sign up creates an in-memory user on the backend (data resets when backend restarts)

API endpoints (demo):
- `GET /api/dashboard/stats`
- `GET /api/competitors`
- `GET /api/alerts`
- `GET /api/analytics/trends`
- `POST /api/auth/register` (body: `{name,email,password}`)
- `POST /api/auth/login` (body: `{email,password}`)

## Notes
- The backend uses an in-memory user store. For production, replace with a real database (MongoDB/Postgres) and store hashed passwords there.
- Set `JWT_SECRET` in `backend/.env` before deploying to production.
- If you'd like, I can: add DB integration, protect routes with JWT middleware, add refresh tokens, or improve frontend UX.
