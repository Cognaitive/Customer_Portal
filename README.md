# Samay Customer Data Portal (mock UI)

Boutique walk-in CRM prototype. Uses the **same stack and visual language** as `IMS_17_FEB/store-frontend` (Vite, React 19, Tailwind, Framer Motion, Lucide, react-hot-toast, Account-style dashboard layout).

Data is **mock only** (`localStorage`). IMS auth, products, and inventory will be wired later.

## Run

```bash
npm install
npm run dev
```

## Demo sign-in

| Role | Credentials |
|------|-------------|
| Staff | IMS staff email e.g. `shabnam1@samaywatch.com` / password `staff` |
| Owner | `hitesh@samaywatch.in` / password `owner` |

Product names and staff names in mock data are synced from **IMS** (`src/mock/imsCatalog.js`, 56 watches). Refresh with `node scripts/sync-ims-catalog.mjs`.
| Customer | Name `Aman Verma` + mobile `9876543210` |

Use **Reset mock data** on the login screen to restore the sample customers and visits.

## Deploy on Vercel

This app is a static Vite build. `vercel.json` sets the build and SPA routing (so `/login`, `/staff`, `/owner`, etc. work on refresh).

### Option A — Vercel CLI (fastest)

1. Install the CLI once: `npm i -g vercel` (or use `npx vercel`).
2. Log in: `vercel login`
3. From this folder:

   ```bash
   npm install
   vercel          # preview URL
   vercel --prod   # production URL
   ```

4. When prompted: **framework** Vite, **build** `npm run build`, **output** `dist` (defaults match `vercel.json`).

### Option B — GitHub + Vercel dashboard

1. Create a Git repo, push this project to GitHub.
2. In [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. Leave **Build Command** `npm run build` and **Output Directory** `dist`.
4. Deploy. Every push to `main` can auto-deploy if you enable that.

### After deploy

- Open `https://<your-project>.vercel.app/login`
- Mock data still lives in each visitor’s **browser** (`localStorage`), not on the server.

**Note:** Do not commit `.env` files with secrets. This mock portal has no server-side env vars required.