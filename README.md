# Klyvanta Tax & Legal Consultancy

Full-stack web application built from scratch for **Klyvanta Tax & Legal Consultancy** using **React 18, TypeScript, Tailwind CSS v4, Vite, Express, Zod, and SQLite (`sql.js`)**.

> **Complete Taxation, Accounting & Legal Solutions Under One Roof**

## Tech Stack

- **Frontend (`client/`)**: React 18, TypeScript, React Router, Tailwind CSS v4, Lucide Icons, Vite
  - Typography: `Cormorant Garamond` (editorial display serif) + `Inter` (clean sans-serif UI)
  - Palette: Royal Navy (`#0B1D35`), Champagne Gold (`#C9A24B` / `#DFC06E`), Warm Ivory (`#FAF8F4` / `#FDFCF9`), Forest Green (`#165E3A`), Deep Crimson (`#7A1C24`)
- **Backend (`server/`)**: Node.js, Express, TypeScript (`tsx`), Zod validation, scrypt + HMAC-SHA256 session authentication
- **Database (`server/data/klyvanta.sqlite`)**: Pure-WASM SQLite (`sql.js`) — zero native C++ compilation required on Windows/Mac/Linux, automatically initialized & seeded on server start

## Project Structure

```
├── package.json              # Root scripts (install:all, dev, build, start)
├── client/                   # React + TypeScript + Vite frontend
│   ├── public/images/        # Advocate portraits & editorial chamber photography
│   └── src/
│       ├── components/       # Navbar, Hero, EntitySupport, ServicesSection, Modals, Team, Insights, FAQ, Booking, Footer
│       ├── pages/            # HomePage (/) & AdminPage (/admin)
│       ├── data/fallback.ts  # Brand details, leadership profiles & graceful fallback data
│       └── lib/api.ts        # Typed REST API client
└── server/                   # Express + TypeScript + SQLite backend
    ├── .env.example          # Environment configuration template
    └── src/
        ├── db.ts             # SQLite schema & persistence layer
        ├── auth.ts           # scrypt password hashing & HMAC token auth
        ├── validation.ts     # Zod request schemas
        ├── seed.ts           # Seeds 21 services, 4 articles, 8 FAQs & admin account
        └── routes/
            ├── public.ts     # Public catalog, consultation booking, status tracking, newsletter
            └── admin.ts      # Protected inquiry management & stats API
```

## Quick Start

1. **Ensure Node.js (v20+ LTS) is installed**: https://nodejs.org/
2. **Install dependencies**:
   ```bash
   npm run install:all
   ```
3. **Configure environment variables (optional for local dev)**:
   Copy `server/.env.example` to `server/.env` and update `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
   - Default local admin login: `admin@klyvanta.local` / `ChangeMe@Klyvanta2026`
4. **Run in development mode (Frontend + API together)**:
   ```bash
   npm run dev
   ```
   - Website: `http://localhost:5173`
   - Staff Portal: `http://localhost:5173/admin`
   - API Health: `http://localhost:5000/api/health`
5. **Production build & single-server start**:
   ```bash
   npm run build
   npm start
   ```
   Express automatically serves the compiled `client/dist` bundle alongside `/api/*`.

## API Endpoints

### Public
- `GET /api/health` — API health check
- `GET /api/services?category=taxation|accounting|legal` — Practice areas & checklists
- `GET /api/articles` — Legal & tax insight briefings
- `GET /api/faqs` — Frequently asked questions
- `POST /api/consultations` — Submit consultation request (returns `KLV-YYYY-XXXXXX` ref code)
- `GET /api/consultations/status/:refCode` — Look up booking status by reference code
- `POST /api/newsletter` — Subscribe to compliance due-date updates

### Admin (`/api/admin/*`, Bearer token required)
- `POST /api/admin/login` — Authenticate staff portal user
- `GET /api/admin/me` — Verify active token
- `GET /api/admin/stats` — KPI counts
- `GET /api/admin/consultations?status=...` — List/filter consultation requests
- `PATCH /api/admin/consultations/:id` — Update booking status & internal notes
- `DELETE /api/admin/consultations/:id` — Delete booking
- `GET /api/admin/newsletter` — List newsletter subscribers

## Switching to PostgreSQL / MySQL / MongoDB

All SQL logic is isolated in `server/src/db.ts` and the route handlers use parameterized queries. You can replace `sql.js` with `pg` (PostgreSQL), `mysql2`, or Prisma using the same table definitions (`admin_users`, `services`, `articles`, `faqs`, `consultations`, `newsletter_subscribers`).
