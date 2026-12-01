# JanSetu AI — Grievance Root-Cause Intelligence & Repeat-Complaint Prevention Platform

A full-stack civic intelligence platform for **Madhya Pradesh (CM Helpline 181 & Line Departments)** that moves beyond ticket-level classification to **repeat-pattern detection, probable root-cause intelligence, preventive recommendations, action tracking, and post-intervention impact monitoring**.

> **Demo Mode Notice:** All pre-loaded data (1,560 synthetic grievances across 10 departments and 12 MP districts) is visibly labelled **DEMO DATA** and is not official CM Helpline 181 data.

---

## Architecture & Tech Stack
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Recharts, Leaflet + OpenStreetMap, Lucide React
- **Backend APIs:** Next.js REST API Routes + optional **Python FastAPI** ML microservice (`ai_service/`)
- **AI / ML:** Text normalization, TF-IDF + Cosine Similarity (`0.90–1.00`, `0.75–0.89`, `0.60–0.74` configurable bands), DBSCAN clustering, explainable rule-based root-cause inference, and optional Gemini integration
- **Database & Auth:** Supabase PostgreSQL (17-table schema in `supabase/schema.sql`), Supabase Auth, and standalone **Local Demo Mode** (zero paid API keys required)

---

## Quick Setup
1. **Install frontend dependencies:**
   ```bash
   npm install
   npm run dev
   ```
   Open `http://localhost:3000`.

2. **(Optional) Start Python FastAPI AI/ML Service:**
   ```bash
   cd ai_service
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```
   Set `FASTAPI_URL=http://localhost:8000` in `.env.local` to route `/api/analysis/run` through Scikit-learn.

3. **(Optional) Supabase Database:**
   Run `supabase/schema.sql` in Supabase SQL Editor and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SECRET_KEY`.

---

## Demo Login Roles (`/login`)
- **State Administrator:** `admin.psm@mp.demo.gov.in`
- **Department Officer:** `phe.officer@mp.demo.gov.in`
- **District Officer:** `collector.sehore@mp.demo.gov.in`
- **Data Analyst:** `analyst.181@mp.demo.gov.in`

---

## Core REST APIs
- `GET /api/analytics/overview` — Statewide & filtered KPIs + 7 chart datasets
- `GET /api/analytics/prevention-impact` — Comparable 30-day before/after impact metrics
- `GET /api/grievances` — Paginated, searchable, multi-filter grievance explorer
- `GET /api/grievances/[id]` — Masked grievance detail + related recurring tickets
- `POST /api/grievances/import` — Staged CSV import with validation & duplicate flagging
- `POST /api/analysis/run` — Run TF-IDF + Cosine Similarity (or FastAPI Scikit-learn)
- `GET /api/clusters` — Clusters & candidate similarity matches
- `GET /api/root-causes` & `POST /api/root-causes/[id]/verify` — Verify/modify/reject root causes
- `GET /api/recommendations` & `POST /api/recommendations` — Preventive recommendations
- `GET /api/actions` & `PATCH /api/actions/[id]` — Action status & evidence tracking
- `GET /api/alerts` & `PATCH /api/alerts` — System alerts
- `GET /api/audit-logs` — Immutable governance audit log
- `POST /api/demo/reset` — Reset synthetic demo dataset

---

## Future CM Helpline 181 Integration Requirements
- Authorised REST API credentials / SFTP de-identified export (zero citizen PII in analytical tables)
- Scheduled sync window & idempotent `grievance_code` ingestion
- Departmental officer SSO mapping
