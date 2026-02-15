# Deployment Guide: Render (Backend) + Vercel (Frontend) + GitHub

Follow these steps in order.

---

## 1. Push your code to GitHub

### 1.1 Create a new repository on GitHub

1. Go to [github.com](https://github.com) and sign in.
2. Click **New repository** (or **+** → **New repository**).
3. Set **Repository name** (e.g. `hrms-lite`).
4. Choose **Public**.
5. Do **not** check "Add a README" (you already have one).
6. Click **Create repository**.

### 1.2 Push from your machine

In a terminal, from your project root (`HR Tool`):

```powershell
cd "c:\Users\Akshansh\OneDrive\Desktop\HR Tool"

# Initialize Git (if not already)
git init

# Add all files
git add .

# First commit
git commit -m "Initial commit: HRMS Lite full-stack app"

# Add your GitHub repo as remote (replace YOUR_USERNAME and YOUR_REPO with your actual repo)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push (main branch)
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` and `YOUR_REPO` with your GitHub username and repository name (e.g. `https://github.com/akshansh/hrms-lite.git`).

---

## 2. Deploy Backend on Render

### 2.1 Create a PostgreSQL database on Render

1. Go to [render.com](https://render.com) and sign in (or sign up).
2. Click **Dashboard** → **New +** → **PostgreSQL**.
3. Set **Name** (e.g. `hrms-lite-db`).
4. Choose **Free** plan.
5. Click **Create Database**.
6. Wait until the DB is **Available**. Open it and copy **Internal Database URL** (you’ll use it in the next section).

### 2.2 Create the Web Service (backend)

1. In Render Dashboard, click **New +** → **Web Service**.
2. **Connect repository**: choose **Connect a repository** and select your GitHub repo (e.g. `hrms-lite`). Authorize GitHub if asked.
3. Configure:
   - **Name**: `hrms-lite-api` (or any name).
   - **Region**: Choose one close to you.
   - **Branch**: `main`.
   - **Root Directory**: `server`.
   - **Runtime**: **Node**.
   - **Build Command**:  
     `npm install && npx prisma generate`
   - **Start Command**:  
     `npx prisma db push && node src/index.js`
4. **Environment**:
   - Click **Add Environment Variable**.
   - **Key**: `DATABASE_URL`  
     **Value**: paste the **Internal Database URL** from the PostgreSQL service you created.
   - **Key**: `NODE_VERSION`  
     **Value**: `18`  
     (optional but recommended)
5. Click **Create Web Service**.
6. Wait for the first deploy to finish. Then open your service URL, e.g.:
   - `https://hrms-lite-api.onrender.com`
7. Test: open `https://YOUR-SERVICE-URL/api/health` in the browser. You should see something like:  
   `{"status":"ok","message":"HRMS Lite API is running"}`

**Copy this backend URL** — you’ll use it for the frontend (e.g. `https://hrms-lite-api.onrender.com`).

---

## 3. Deploy Frontend on Vercel

### 3.1 Import project

1. Go to [vercel.com](https://vercel.com) and sign in (GitHub).
2. Click **Add New…** → **Project**.
3. Import your GitHub repo (e.g. `hrms-lite`).

### 3.2 Configure the project

1. **Root Directory**: set to **client** (so Vercel builds the frontend only).
   - Click **Edit** next to "Root Directory" and choose `client`.
2. **Framework Preset**: Vite (should be auto-detected).
3. **Environment Variable** (required so the app talks to your backend):
   - **Name**: `VITE_API_URL`
   - **Value**: your Render backend URL **with no trailing slash**, e.g.  
     `https://hrms-lite-api.onrender.com`
4. Click **Deploy**.

### 3.3 After deploy

1. Vercel will give you a URL like `https://hrms-lite-xxx.vercel.app`.
2. Open it and test: add an employee, mark attendance. If the frontend was built with the correct `VITE_API_URL`, it will use your Render API.

---

## 4. Optional: Restrict CORS (recommended for production)

To allow only your Vercel frontend to call the API:

1. In **Render** → your **Web Service** → **Environment**.
2. Add:
   - **Key**: `FRONTEND_URL`  
   - **Value**: your Vercel URL, e.g. `https://hrms-lite-xxx.vercel.app`
3. In your backend code, use `FRONTEND_URL` in the CORS config (e.g. `origin: process.env.FRONTEND_URL`).  
   (Currently the server allows all origins; you can tighten this later.)

---

## 5. Summary checklist

- [ ] GitHub repo created and code pushed.
- [ ] Render: PostgreSQL database created; Internal URL copied.
- [ ] Render: Web Service created with **Root Directory** = `server`, build/start commands and `DATABASE_URL` set.
- [ ] Backend health check works: `https://YOUR-BACKEND-URL/api/health`.
- [ ] Vercel: Project imported with **Root Directory** = `client`, `VITE_API_URL` = your Render backend URL.
- [ ] Frontend deployed and tested (employees, attendance).

---

## Troubleshooting

- **Backend 503 / doesn’t start**: Check Render **Logs**. Ensure `DATABASE_URL` is the **Internal** URL from the Render Postgres service (same Render account).
- **Frontend can’t load data**: Confirm `VITE_API_URL` in Vercel is exactly your Render URL (no trailing slash). Redeploy the frontend after changing env vars.
- **Local dev**: Backend now uses PostgreSQL. Use `server/docker-compose.yml` (`docker-compose up -d`) and set `DATABASE_URL` in `server/.env` to `postgresql://postgres:postgres@localhost:5432/hrms?schema=public`, then `npx prisma db push` and `npm run dev`.
