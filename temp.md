# Rerun frontend development

The local frontend is configured to use the hosted backend.

## Start the frontend

Open PowerShell and run the following commands.

```powershell
cd 'C:\Users\Avinash Dubey\projects\resumiFy\resumiFy-frontend'
npm.cmd run dev -- --host localhost --port 5173 --strictPort
```

Open [the app](http://localhost:5173/) or [the demo editor](http://localhost:5173/demo). Keep the terminal open while developing. Press `Ctrl+C` to stop Vite.

## Frontend environment

The following value is already set in `resumiFy-frontend/.env`.

```dotenv
VITE_API_URL=https://resumify-backend-9r14.onrender.com/api
```

Restart Vite after editing `.env`. Account and saved-resume requests use the hosted backend and its database.

## Install dependencies when needed

For a fresh checkout or after dependency changes, run this command from `resumiFy-frontend` before starting Vite.

```powershell
npm.cmd ci
```

## Connection check

During setup on December 9, 2026, Vite served the hosted API URL successfully. The hosted backend's health and CORS preflight requests timed out without returning HTTP headers, so its CORS allowance remains unconfirmed.

To check again from PowerShell, run the following command.

```powershell
curl.exe --include --max-time 45 --request OPTIONS --header 'Origin: http://localhost:5173' --header 'Access-Control-Request-Method: POST' --header 'Access-Control-Request-Headers: content-type,authorization' https://resumify-backend-9r14.onrender.com/api/login
```

A successful preflight must allow `http://localhost:5173`, credentials, the requested method, and both request headers. The response should include `Access-Control-Allow-Origin: http://localhost:5173` and `Access-Control-Allow-Credentials: true`.

If the server responds with a CORS rejection, add `http://localhost:5173` to the hosted backend's `ALLOWED_ORIGINS` setting and restart or redeploy that backend. If the request times out, check the service status and logs in Render.
