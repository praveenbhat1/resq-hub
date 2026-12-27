# ResQConnect — Disaster Management System

A premium, full-stack **disaster management platform** that unifies **citizens, rescue
responders and administrators** on one real-time system — for faster incident reporting,
smarter resource allocation and clearer emergency communication.

Built from the ResQConnect / Disaster Management System project reports, with all nine
core modules fully working end-to-end (real database, real auth, real APIs).

---

## ✨ Features

**Nine coordinated modules:**

| Module | What it does |
| --- | --- |
| **Incident Reporting** | Citizens report emergencies with type, severity, description & location. Responders update status. |
| **Disaster Tracking** | Track active / monitoring / resolved disasters with a 1–10 severity scale and linked stats. |
| **Rescue Operations** | Coordinate teams, track people rescued, update mission status in real time. |
| **Shelter Management** | Live occupancy vs. capacity, facilities, status, one-click occupancy adjustments. |
| **Resource Management** | Inventory of food, water, medical supplies etc. with low-stock alerts and allocation. |
| **Alerts & Broadcasts** | Targeted evacuation / weather / all-clear alerts to citizens & responders. |
| **Feedback & Grievances** | Two-way channel — citizens submit, staff review & respond. |
| **User Management** | Admins manage roles (Citizen / Responder / Admin) and account status. |
| **Analytics** | KPIs, 7-day report trends, severity/status/type breakdowns. |

**Role-based access** — Citizens, Responders and Administrators each get a tailored dashboard.

---

## 🧱 Tech Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS** design system (light + dark, premium components — no external UI kit)
- **Prisma ORM** + **SQLite** (zero external database setup — runs instantly)
- **JWT session auth** (httpOnly cookies via `jose`) + **bcrypt** password hashing
- **Recharts** for analytics, **Zod** for validation, **sonner** for toasts

The schema mirrors the ER model from the project report (9 entities: User, Location,
Disaster, IncidentReport, Shelter, Resource, ResourceAllocation, RescueOperation, Alert,
Feedback).

---

## 🚀 Getting started

```bash
# 1. Install dependencies
npm install

# 2. Create the database + seed demo data (one command)
npm run setup

# 3. Start the dev server
npm run dev
```

Then open **http://localhost:3000**.

> If `prisma` ever hangs on your machine, it's the version check phoning home.
> Prefix commands with `CHECKPOINT_DISABLE=1` (e.g. `CHECKPOINT_DISABLE=1 npm run setup`).

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| **Administrator** | `admin@resq.io` | `admin123` |
| **Responder** | `responder@resq.io` | `responder123` |
| **Citizen** | `citizen@resq.io` | `citizen123` |

The sign-in page also has **one-click demo login** buttons.

---

## 📜 Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run setup` | Push schema + seed data |
| `npm run db:seed` | Re-seed demo data |
| `npm run db:reset` | Wipe + recreate + re-seed the database |
| `npm run db:generate` | Regenerate the Prisma client |

---

## 🗂️ Project structure

```
app/
  api/            # REST API routes (auth + 9 modules)
  dashboard/      # Role-aware dashboard pages
  login, register # Auth pages
  page.tsx        # Landing page
components/
  ui/             # Design-system primitives (button, card, modal, table…)
  dashboard/      # Shell, sidebar, topbar, charts, stat cards
  modules/        # Feature clients (incidents, shelters, resources…)
lib/
  db.ts           # Prisma client
  auth.ts         # Sessions, hashing, role guards
  constants.ts    # Enum values, labels, badge colors
  validation.ts   # Zod schemas
prisma/
  schema.prisma   # Database schema
  seed.ts         # Demo data
```

---

## 🔐 How auth works

- Passwords are hashed with **bcrypt** and never returned to the client.
- On login/register a **signed JWT** is stored in an **httpOnly cookie**.
- `middleware.ts` protects `/dashboard/*`; API routes enforce roles server-side
  (`requireUser` / `requireRole`).

---

## 🔄 Swapping SQLite for PostgreSQL (optional)

1. In `prisma/schema.prisma`, change `provider = "sqlite"` → `"postgresql"`.
2. Set `DATABASE_URL` in `.env` to your Postgres/Neon/Supabase connection string.
3. Run `npm run db:generate && npm run setup`.

The `String[]`/JSON fields were adapted for SQLite; they work on Postgres as-is.

---

Built as a DBMS & Software Engineering project — ResQConnect.
