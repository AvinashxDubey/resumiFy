# 📝 resumiFy - Resume Builder App
Tired of writing resumes in Word and forgetting to save them?

**resumiFy** lets you build, edit, save, and export beautiful resumes — like a boss.

resumiFy is a modern, full-stack web app that helps you build clean, professional resumes — with none of the Word doc headaches. Create, edit, live-preview, and download your resumes like a boss. Also, yes, it has dark mode.

## Setup for local development

See [the quick local development guide](docs/LOCAL_DEVELOPMENT.md) for the environment files and three startup commands.

Install Node.js 22 with npm and MongoDB Community Server. The commands below use Windows PowerShell, starting from the repository root.

### Install dependencies

```powershell
npm.cmd ci --prefix .\resumiFy-backend
npm.cmd ci --prefix .\resumiFy-frontend
```

### Configure environment files

Create or update `resumiFy-backend/.env`.

```dotenv
PORT=5000
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
MONGO_URI=mongodb://127.0.0.1:27028/resumify
JWT_SECRET=replace-with-your-generated-secret
```

Generate the value for `JWT_SECRET` with this command and paste its output into the file.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Create or update `resumiFy-frontend/.env.development.local`.

```dotenv
VITE_API_URL=http://localhost:5000/api
```

### Start the project

Open three terminals from the repository root.

**Terminal 1 — MongoDB**

```powershell
$mongoDataDir = Join-Path (Get-Location) '.local-dev\mongodb'
New-Item -ItemType Directory -Path $mongoDataDir -Force | Out-Null
mongod --dbpath $mongoDataDir --bind_ip 127.0.0.1 --port 27028
```

If `mongod` is unavailable on PATH, use the full path to your installed `mongod.exe`. To load existing accounts and resumes, use their existing database folder for `--dbpath`.

**Terminal 2 — Backend**

```powershell
cd resumiFy-backend
npm.cmd start
```

Wait for the MongoDB connection message. Check [the backend health page](http://localhost:5000/) for `Backend is running`.

**Terminal 3 — Frontend**

```powershell
cd resumiFy-frontend
npm.cmd run dev -- --port 5173 --strictPort
```

Open [the local app](http://localhost:5173/) or [the demo editor](http://localhost:5173/demo). Create an account and sign in to access the builder, examples, and saved resumes. The landing page can run with the frontend alone.

Restart the relevant server after editing its `.env` file. Press `Ctrl+C` in each terminal to stop its process.

### Check frontend changes

Run these commands from `resumiFy-frontend`.

```powershell
npm.cmd run lint
npm.cmd run build
```

The frontend build is written to `resumiFy-frontend/dist`. On macOS or Linux, use `npm` in place of `npm.cmd` and start MongoDB using your platform's installation.

### Deploy the frontend to Vercel

Set the Vercel project's **Root Directory** to `resumiFy-frontend`, use the **Vite** framework preset, and keep the build command as `npm run build` with output directory `dist`. Set `VITE_API_URL` to your deployed backend URL, including its `/api` suffix.

The frontend's `vercel.json` rewrites requests to `index.html` so React Router can resolve direct visits and refreshes on paths such as `/login`, `/dashboard`, and `/resume-builder/:id`. Existing static files are served normally. Redeploy the frontend after changing this configuration.

## 📚 Features

Form validation uses Formik and Yup for authentication and support messages, with matching server checks. New passwords require 12 characters, uppercase and lowercase letters, a number, and a symbol, with a 72-byte limit for bcrypt. Existing accounts can still sign in with their original passwords.

Resume dates use a styled month-range picker while retaining the existing `duration` string field. Saving and exporting require valid contact details and completed required fields in every added entry. Empty sections can be omitted; remove unwanted blank entries. Save highlights errors and focuses the first field that needs attention. No database migration is required for these changes.

Email delivery is not enabled yet; follow [the email verification setup and rollout guide](docs/EMAIL_VERIFICATION.md) to configure it.

The frontend uses Motion layout transitions for moving cards, editor rows, preview sections, calendars, and disclosures. Animations respect reduced-motion preferences.

- 🔐 **Authentication** – Sign up and log in securely.
- 🎨 **Resume Builder** – Add your contact info, summary, education, projects, internships, and more.
- 🔄 **Live Preview** – See changes in real-time while typing.
- 💾 **Save & Edit** – All your resumes saved under your account.
- 📄 **Download as PDF** – One click and boom, download your resume in pdf format.
- 🌙 **Dark Mode Support** – Because resumes shouldn’t blind you at 2AM.

---

## 🛠️ Tech Stack

### Frontend (React + Vite + TailwindCSS)

- React 19
- Tailwind CSS v4

### Backend (Express + MongoDB)

- Express.js
- MongoDB + Mongoose
