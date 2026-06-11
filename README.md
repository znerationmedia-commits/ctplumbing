# Project Tracker

Multi-project BOQ progress tracker for sewerage / sanitary / drainage contracting.
Import an Excel claim form, then track **qty done vs qty total** per line item.
Rollups give you % progress per section and per project, so you can see all your
live sites at a glance.

## Stack
- Next.js 14 (App Router, TypeScript)
- Supabase (Postgres + Auth)
- Tailwind CSS
- SheetJS (`xlsx`) for Excel parsing — runs entirely in the browser

## One-time setup

### 1. Install
```bash
npm install
```

### 2. Create a Supabase project
Go to https://supabase.com → New project. Copy the **Project URL** and **anon key**
from Settings → API.

### 3. Configure env
Copy `.env.local.example` → `.env.local` and fill in:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### 4. Create the schema
In Supabase → SQL Editor, paste & run the contents of `supabase/schema.sql`.

### 5. Run locally
```bash
npm run dev
```
Open http://localhost:3000, click **Login**, create your account, then
**+ New from Excel** to import your first claim form.

## Excel format expected

A worksheet with a header row containing these columns (in any order):

| ITEM | DESCRIPTION | UNIT | QTY | TOTAL UNIT | TOTAL QTY |
|------|-------------|------|-----|------------|-----------|

Rows where **DESCRIPTION** has text but **ITEM/UNIT/QTY** are all empty are
treated as section headers (e.g. *Roof Drainage*, *Internal Cold Water
Plumbing*). The first non-empty cell above the header row is used as the
project name (you can edit it before saving).

## Deploy to Vercel
1. Push this repo to GitHub.
2. Import in Vercel → set the two `NEXT_PUBLIC_*` env vars → deploy.

## Data model
- `projects` — name, client, location, owner_id
- `sections` — one project has many sections
- `line_items` — one section has many items, with `qty_total` and `qty_done`

Row-Level Security restricts every row to its owner — only you see your data.
