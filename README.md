# HRMS Lite

A lightweight Human Resource Management System for managing employee records and daily attendance. Built as a full-stack web application with a React frontend and Node.js/Express backend.

## Features

- **Employee Management**: Add, view, and delete employees (Employee ID, Full Name, Email, Department)
- **Attendance Management**: Mark attendance (Date, Present/Absent) and view records per employee
- **Dashboard**: Summary of total employees and present today
- **Filter attendance** by date range (bonus)
- **Total present days** per employee on their attendance page (bonus)

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18, Vite, React Router |
| Backend  | Node.js, Express |
| Database | PostgreSQL (Prisma ORM) |
| Styling  | CSS Modules, custom design system |

## Prerequisites

- Node.js 18+
- npm or yarn

## Run Locally

The backend uses **PostgreSQL**. For local development you can:

- **Option A**: Run Postgres via Docker: from `server` run `docker-compose up -d`, then set `DATABASE_URL` in `.env` to `postgresql://postgres:postgres@localhost:5432/hrms?schema=public`.
- **Option B**: Use a free cloud Postgres (e.g. [Neon](https://neon.tech), [Supabase](https://supabase.com)) and set `DATABASE_URL` in `.env`.

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
# Edit .env and set DATABASE_URL (see above)
npx prisma generate
npx prisma db push
npm run dev
```

API runs at **http://localhost:3001**.

Optional: seed sample data:

```bash
npm run db:seed
```

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

App runs at **http://localhost:5173** and proxies `/api` to the backend.

### 3. Production build

**Backend:**

```bash
cd server
npm install --omit=dev
npx prisma generate
npx prisma db push
PORT=3001 node src/index.js
```

**Frontend:**

```bash
cd client
npm install
npm run build
```

Set `VITE_API_URL` to your deployed backend URL when building, e.g.:

```bash
VITE_API_URL=https://your-api.onrender.com npm run build
```

Then serve the `client/dist` folder (e.g. Vercel, Netlify, or `npx serve dist`).

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/employees` | List all employees |
| POST   | `/api/employees` | Create employee |
| GET    | `/api/employees/:id` | Get one employee with attendance |
| DELETE | `/api/employees/:id` | Delete employee |
| GET    | `/api/attendance` | List attendance (optional: `employeeId`, `dateFrom`, `dateTo`) |
| POST   | `/api/attendance` | Mark attendance (body: `employeeId`, `date`, `status`) |
| GET    | `/api/attendance/employee/:employeeId` | Attendance for one employee (optional: `dateFrom`, `dateTo`) |

## Assumptions & Limitations

- Single admin user; no authentication.
- Leave, payroll, and advanced HR features are out of scope.
- PostgreSQL is used (required for deployment on Render; use Docker or a free cloud DB for local dev).

## Deployment (Render + Vercel + GitHub)

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for step-by-step instructions to:

1. Push the repo to **GitHub**
2. Deploy the backend to **Render** (with a Render PostgreSQL database)
3. Deploy the frontend to **Vercel** (with `VITE_API_URL` pointing to your Render API)

## License

MIT
