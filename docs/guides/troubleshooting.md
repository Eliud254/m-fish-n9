# M-Fish Platform Troubleshooting Guide

## 1. Frontend ChunkLoadError (`Loading chunk app/layout failed`)

### Root Cause
This error occurs when the Next.js dev server hot-reloads chunks during development while the browser tab has cached old chunk URLs that were invalidated.

### Resolution Steps
1. **Hard refresh your browser**:
   - Windows/Linux: `Ctrl + Shift + R` or `Ctrl + F5`
   - Mac: `Cmd + Shift + R`
2. **If that does not resolve it, restart the dev server and clear `.next` cache**:
   - Stop the running process (`Ctrl + C`).
   - Clear `.next` directories:
     ```powershell
     Get-ChildItem -Path frontend/apps -Recurse -Directory -Filter ".next" | Remove-Item -Recurse -Force
     ```
   - Restart dev server: `npm run dev`

---

## 2. CORS Errors

### Resolution
If you encounter CORS errors calling the Django REST API from a frontend app, verify that `CORS_ALLOWED_ORIGINS` in `backend/mfish_backend/settings.py` includes the frontend origin:
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
    "http://localhost:3003",
]
```

---

## 3. M-Pesa STK Push Callback Testing (Local Dev)

### Requirement
Safaricom Daraja callbacks require a publicly accessible HTTPS endpoint URL (`MPESA_CALLBACK_URL`).

### Setup using ngrok
1. Start ngrok tunnel on port 8000:
   ```bash
   ngrok http 8000
   ```
2. Update `backend/.env`:
   ```env
   MPESA_CALLBACK_URL=https://<your-ngrok-subdomain>.ngrok-free.app/api/payments/mpesa-callback/
   ```
3. Restart Django server (`python manage.py runserver`).
