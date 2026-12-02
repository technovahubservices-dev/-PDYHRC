# Puducherry Human Resource Circle

Full-stack association website with a React/Vite public site and a Node/Express API. The API runs with MongoDB when `MONGODB_URI` is supplied and has a memory-backed local development mode otherwise. Admin access is initialized through the `seed:admin` command; public event registration and inquiry forms are connected to the API.

## Local setup

1. Install Node.js 20+ and MongoDB (or create an Atlas database).
2. In PowerShell, run:

   ```powershell
   cd C:\Users\Admin\Desktop\PDYHRC\backend
   Copy-Item .env.example .env
   ```

3. Edit `backend/.env` and set `MONGODB_URI` and the other service configuration you use. Admin email and password are entered interactively; they are not stored in `.env`.
4. From the backend folder run `npm install`, then `npm run setup:local` to generate `JWT_SECRET` once if it is missing. The command keeps an existing secret and stores the generated value in `backend/.env`.
5. Run `npm run seed:admin` from the backend folder. Enter the Super Admin email, password and confirmation in the terminal; password characters are hidden. The seed will not replace an existing Super Admin.
6. From the backend folder run `npm run reset:admin` to interactively reset an existing admin password. This revokes that account’s active sessions.
7. From the project root run `npm install`, `npm install --prefix frontend`, and `npm run dev`. Visit `http://localhost:5173/admin/login`, then open `http://localhost:5173/admin/dashboard` after signing in.

Passwords must be 8–128 characters. No uppercase, lowercase, number or special-character mix is required. First-login password changes are not required; admins can change their password from the dashboard.

Password recovery sends a one-time link to the admin email only when the SMTP settings are configured. Password-reset tokens are hashed in MongoDB and expire after 15 minutes. Sign-out, password changes, resets and the reset command increment the account's token version so existing JWTs stop working immediately.

## Deployment

- **Frontend (Vercel):** Set the project root to `frontend`, build command `npm run build`, output directory `dist`, and `VITE_API_URL` to the deployed API URL (without trailing slash). Add a rewrite to `/index.html` for SPA routes.
- **Backend (Render):** Create a Node web service rooted at `backend`, build command `npm install`, start command `npm start`; set the variables in `.env.example`, including a MongoDB Atlas URI, strong JWT secret, and frontend origin in `CORS_ORIGIN`.
- **MongoDB Atlas:** Create a database user, restrict network access to the API host where possible, and use the SRV connection string as `MONGODB_URI`.
- **Cloudinary:** Set the Cloudinary server-side credentials in the backend environment. The media endpoint validates image type and size; credentials are never sent to the browser.
- Razorpay, WhatsApp and push delivery remain inactive until credentials are configured. Password recovery emails require SMTP settings. Payment requires server-side verification before marking a registration paid.

## Content and safety

The initial convention details and contact information come from the supplied brief. Leadership, past chairpersons, awards, albums and videos are intentionally empty until verified information is supplied. Admin content endpoints require a database-backed JWT session and role. The initial Super Admin is created only by the explicit seed command. Replace the text brand monogram with the organization's original logo asset when provided.
