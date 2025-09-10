# E‑Government Citizen Services Portal

Node.js + Express + PostgreSQL (Prisma) + EJS + Bootstrap + AOS animations

## Quick Start

1) Install PostgreSQL and create a database called `egov_portal`.
2) Copy `.env.example` to `.env` and adjust `DATABASE_URL` and `SESSION_SECRET`.
3) Install deps:

```bash
npm install
```

4) Initialize DB & seed:

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

5) Run the server:

```bash
npm run dev
```

- Open http://localhost:3000
- Login as:
  - Admin: `admin@egov.local` / `admin123`
  - Officer (Interior): `officer@interior.local` / `officer123`
  - Citizen: `citizen@example.com` / `citizen123`

## Features Implemented (MVP)

- User roles: Citizen, Officer, Admin (Dept Head can be added similarly)
- Auth with sessions + bcrypt hashes
- Citizen: dashboard, apply for service, upload documents (multer), list requests, fake payment success
- Officer: dashboard, request details, status change (Under Review / Approve / Reject)
- Admin: manage departments, services, create officers, dashboard stats, simple reports per department
- Notifications: in-app list for citizens upon status/payment changes
- Search/filters (basic) via query params for officer dashboard
- EJS templates with Bootstrap and AOS animations on sections/cards
- Public `/uploads` folder for served documents

## Project Structure

```
src/
  controllers/       # route handlers
  middleware/        # auth + role guards
  routes/            # express routers
  views/             # EJS templates (layouts/partials/pages)
  public/            # CSS/JS
  app.js             # express app
  server.js          # entry
prisma/
  schema.prisma      # DB schema
  seed.js            # seed data
uploads/             # uploaded docs
```

## Notes

- This is an MVP scaffold; extend with validation, email notifications, audit logs, and stronger access checks.
- For production, configure HTTPS, secure cookies, helmet, CSRF protection, and file scanning for uploads.
