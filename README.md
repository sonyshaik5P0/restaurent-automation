# Dine-in Restaurant Ordering System (starter)

This is a code project, not an AI-generated website. It contains:
- `frontend/`: React + Vite customer ordering screen and staff board
- `backend/`: Express API server
- `database/schema.sql`: Supabase database tables and demo policies

## Important
This is a learning/starter version. Before using it with real customers, add staff authentication, strict table-session access, server-side price calculation, rate limiting, payment verification and reviewed Row Level Security policies. Do not put Supabase service-role keys in frontend code.

## Step 1 — Install the tools on your computer
Install Node.js LTS from https://nodejs.org/ and Git from https://git-scm.com/downloads. Restart your computer after installation if requested.

## Step 2 — Create Supabase database
1. Create a project at https://supabase.com/dashboard.
2. Open SQL Editor in your project.
3. Open `database/schema.sql` from this project, copy all SQL and run it.
4. In Project Settings > API Keys, copy the Project URL and Secret key. The secret key is backend-only.

## Step 3 — Configure backend
1. Open `backend/.env.example`.
2. Make a copy named `backend/.env`.
3. Add your Supabase URL and Secret key.
4. Set a long random `ADMIN_PIN` for the demo staff board.
5. Do not upload `.env` to GitHub.

## Step 4 — Run the project
Open a terminal in the main project folder and run:
```bash
npm install
npm run install:all
npm run dev
```
Open the frontend URL shown by Vite, usually http://localhost:5173.
Backend runs at http://localhost:4000.

## Step 5 — Upload to GitHub
1. Sign in at https://github.com and create a new empty repository.
2. On the repository page choose **Add file > Upload files**.
3. Extract this ZIP on your computer first.
4. Upload the contents of the extracted folder (folders and files), not the ZIP.
5. Make sure `backend/.env` is NOT uploaded. `.gitignore` helps if you use Git locally.
6. Commit the upload.

## Step 6 — Deployment
GitHub stores code; it does not automatically run your full-stack app.
- Deploy `frontend/` to a static hosting provider such as Cloudflare Pages. Build command: `npm run build`; output directory: `dist`. Set `VITE_API_URL` to your deployed backend URL.
- Deploy `backend/` as a Node web service on a provider that supports Express. Set `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `ADMIN_PIN`, and `FRONTEND_ORIGIN` in that provider's environment settings. Set `FRONTEND_ORIGIN` to your deployed frontend URL.
- Free plans and commercial-use terms change. Check current provider terms; a real restaurant may need paid hosting.

## Demo workflow
- Customer selects a table, adds food, and places an order.
- Staff board (demo PIN) can accept orders, set prep minutes, mark preparing, ready and served.
- Staff can mark a bill paid by cash or UPI after independently verifying payment.
- The manager should provide/print the restaurant's real UPI QR separately. This starter does not process payments.

## Customise
Edit `frontend/src/menu.ts` to change sample menu items.
Edit `frontend/src/App.tsx` for restaurant name and contact details.
