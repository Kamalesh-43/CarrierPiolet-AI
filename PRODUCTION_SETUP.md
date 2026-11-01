# CareerPilot AI – Production Setup & Deployment Guide

This document provides step-by-step instructions for running CareerPilot AI locally and preparing for production deployment on **Cloudflare** (Frontend), **Render** (Backend), and **Neon PostgreSQL** (Database).

---

## Architecture Overview

* **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS
* **Backend**: Node.js, Express.js, TypeScript, Prisma ORM
* **Database**: PostgreSQL (Neon Serverless PostgreSQL in production)
* **Authentication**: JWT & Passport Google OAuth 2.0
* **AI Integration**: Google Gemini API with multi-model fallback resilience
* **Hosting Targets**:
  * Frontend → Cloudflare Pages
  * Backend → Render Web Service
  * Database → Neon PostgreSQL

---

## Environment Configuration

### Frontend (`frontend/.env.local` / Cloudflare Environment Variables)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
*(In production, set `NEXT_PUBLIC_API_URL` to your Render backend API URL, e.g., `https://careerpilot-api.onrender.com/api`)*

### Backend (`backend/.env` / Render Environment Variables)
```env
PORT=5000
NODE_ENV=production
DATABASE_URL=postgresql://user:password@neon-db-host.neon.tech/careerpilot?sslmode=require
JWT_SECRET=your_production_secure_jwt_secret_key_32bytes
GEMINI_API_KEY=your_google_gemini_api_key
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
FRONTEND_URL=https://careerpilot.pages.dev
CORS_ORIGIN=https://careerpilot.pages.dev
STORAGE_PROVIDER=local
CLOUDINARY_URL=cloudinary://key:secret@name
```

---

## Database Management & Prisma Commands

### 1. Generate Prisma Client
```bash
cd backend
npx prisma generate
```

### 2. Baseline & Run Database Migrations
```bash
# Development: Create a migration
npx prisma migrate dev --name init

# Production (Render Build Command / Pre-deploy step):
npx prisma migrate deploy
```

---

## Local Development Workflow

### 1. Start Backend API
```bash
cd backend
npm install
npx prisma generate
npm run dev
```
*(API runs on `http://localhost:5000`)*

### 2. Start Frontend Application
```bash
cd frontend
npm install
npm run dev
```
*(App runs on `http://localhost:3000`)*

---

## Production Build & Verification

### 1. Build Frontend
```bash
cd frontend
npm run build
```

### 2. Build Backend
```bash
cd backend
npm run build
```

---

## API Health Check Endpoint

Verification URL: `GET /api/health`

**Successful Response Format (HTTP 200)**:
```json
{
  "status": "ok",
  "service": "CareerPilot API",
  "environment": "production",
  "database": "connected",
  "timestamp": "2026-09-06T19:45:00.000Z"
}
```

---

## Deployment Steps (Cloudflare & Render)

### Render Deployment (Backend Service)
1. Create a **Web Service** on Render pointing to the `backend` directory.
2. Build Command: `npm install --include=dev && npx prisma generate && npm run build`
3. Start Command: `npm start`
4. Set Environment Variables in Render Dashboard (`DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY`, `CORS_ORIGIN`, `FRONTEND_URL`, `NODE_ENV=production`).

### Cloudflare Deployment (Frontend Pages)
Because this repository is structured as a monorepo (`/frontend` and `/backend`), configure Cloudflare Pages build settings as follows:

1. Connect repository to **Cloudflare Pages**.
2. **Root Directory**: `frontend` *(Important: Cloudflare must build inside the `frontend` subfolder)*
3. **Framework Preset**: `None` or `Next.js (Static HTML Export)`
4. **Build Command**: `npm run build`
5. **Build Output Directory**: `out` *(Next.js with `output: 'export'` generates static files into `out`, not `dist` or `.next`)*
6. **Environment Variables**: Add `NEXT_PUBLIC_API_URL=https://your-render-app.onrender.com/api` under Settings -> Environment variables.
