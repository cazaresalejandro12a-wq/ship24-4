# Ship24 Backend (Tracking API)

A minimal Express API to manage tracking records and delivery status for Ship24.

## Requirements
- Node.js 18+ (includes npm)
  - Download for Windows: https://nodejs.org/en/download

## Quick start (Windows PowerShell)
1. Install Node.js (if not installed), then reopen your terminal/IDE.
2. Navigate to this folder:
   - Path: `c:\Users\maybo\CascadeProjects\personal-website\backend`
3. Install dependencies:
   ```powershell
   npm install
   ```
4. Start the server:
   ```powershell
   npm start
   ```
5. API will run at: http://localhost:4000

## Endpoints
- `GET /api/health` — health check
- `POST /api/track` — create tracking
- `GET /api/track/:id` — get tracking by tracking number
- `PATCH /api/track/:id` — update status/ETA
- `POST /api/track/:id/events` — add tracking event
- `DELETE /api/track/:id` — delete tracking

Data persists to `backend/data/db.json`.

## Example commands (PowerShell)
Create tracking:
```powershell
$body = @{ trackingNumber="S24-ABC123"; origin="Shenzhen, CN"; destination="Berlin, DE"; service="Express" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/track -ContentType "application/json" -Body $body
```

Add event:
```powershell
$ev = @{ text="Picked Up"; code="PICKUP" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/track/S24-ABC123/events -ContentType "application/json" -Body $ev
```

Update status/ETA:
```powershell
$upd = @{ status="In Transit"; eta="2025-11-10" } | ConvertTo-Json
Invoke-RestMethod -Method Patch -Uri http://localhost:4000/api/track/S24-ABC123 -ContentType "application/json" -Body $upd
```

Get tracking:
```powershell
Invoke-RestMethod -Method Get -Uri http://localhost:4000/api/track/S24-ABC123
```

## Frontend config
The site uses `env.js` with:
```js
window.SHIP24_API_BASE = 'http://localhost:4000';
```
Change it when deploying your backend.
