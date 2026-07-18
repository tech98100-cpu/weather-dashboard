# Weather Dashboard — Full Stack (React + Node.js + Open-Meteo API)

Search any city and see current conditions, a 7-day forecast, chance of rain,
sunrise/sunset, and air quality. Uses **Open-Meteo** — completely free,
no API key, no card required.

```
weather-dashboard/
  backend/     ← Node.js + Express (proxies Open-Meteo)
  frontend/    ← React app (Vite)
```

---

## 1. Run the backend

No API key needed at all — this step is just installing and starting it.

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

You should see `Server running on port 5000`. Leave this terminal running.

---

## 2. Run the frontend

New terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the printed URL (usually `http://localhost:5173`) and search a city.

---

## 3. Deploying it for a client

Same pattern as the expense tracker:

- **Backend** → Railway.app. No environment variables needed this time —
  it works out of the box.
- **Frontend** → Vercel.com. Set `VITE_API_URL` to your deployed backend URL
  (e.g. `https://your-backend.up.railway.app`).

Remember: set the **Root Directory** to `backend` on Railway and `frontend`
on Vercel, same as last time.

---

## What each part does

- **`backend/server.js`** — three endpoints: `/api/geocode` (city name →
  coordinates), `/api/weather` (current + 7-day forecast), and `/api/air`
  (air quality) — all proxied through Open-Meteo's free API.
- **`frontend/src/App.jsx`** — the whole UI: search bar, current conditions
  panel, stat grid, sunrise/sunset, 7-day temperature chart, rain-chance
  chart, and air quality gauge.

If anything errors out, paste the exact message here and I'll help you fix it.
