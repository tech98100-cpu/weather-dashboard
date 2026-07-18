require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "Weather Dashboard API is running" });
});

// Convert a city name into coordinates (Open-Meteo's free geocoding API)
app.get("/api/geocode", async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) return res.status(400).json({ error: "city is required" });

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city
    )}&count=1&language=en&format=json`;
    const r = await fetch(url);
    const data = await r.json();

    if (!data.results || !data.results.length) {
      return res.status(404).json({ error: "City not found" });
    }

    const { latitude, longitude, name, country, admin1 } = data.results[0];
    res.json({ lat: latitude, lon: longitude, name, country, state: admin1 });
  } catch (err) {
    res.status(500).json({ error: "Geocoding failed" });
  }
});

// Current weather + 7-day forecast (Open-Meteo — no key required)
app.get("/api/weather", async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) return res.status(400).json({ error: "lat and lon are required" });

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,pressure_msl` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset` +
      `&timezone=auto`;

    const r = await fetch(url);
    if (!r.ok) {
      const errBody = await r.text();
      return res.status(r.status).json({ error: "Weather request failed", details: errBody });
    }
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch weather" });
  }
});

// Air quality (Open-Meteo — no key required)
app.get("/api/air", async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) return res.status(400).json({ error: "lat and lon are required" });

    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,pm10,ozone,us_aqi`;
    const r = await fetch(url);
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch air quality" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
