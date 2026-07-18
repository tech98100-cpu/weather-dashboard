import React, { useState, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip,
  BarChart, Bar,
} from "recharts";
import {
  Search, Droplets, Wind, Gauge, Sun, Sunrise, Sunset,
  CloudRain, Loader2, CloudSun, Cloud, CloudFog, CloudLightning, CloudSnow,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AQI_LABELS = ["Good", "Moderate", "Unhealthy for Sensitive Groups", "Unhealthy", "Very Unhealthy", "Hazardous"];
const AQI_COLORS = ["#3E8B5C", "#8FA83C", "#C9A227", "#C76B3E", "#B54834", "#7A3050"];

function aqiBand(usAqi) {
  if (usAqi == null) return null;
  if (usAqi <= 50) return 0;
  if (usAqi <= 100) return 1;
  if (usAqi <= 150) return 2;
  if (usAqi <= 200) return 3;
  if (usAqi <= 300) return 4;
  return 5;
}

// WMO weather codes -> description + icon
function describeCode(code) {
  const map = {
    0: ["Clear sky", Sun],
    1: ["Mainly clear", CloudSun],
    2: ["Partly cloudy", CloudSun],
    3: ["Overcast", Cloud],
    45: ["Fog", CloudFog],
    48: ["Depositing rime fog", CloudFog],
    51: ["Light drizzle", CloudRain],
    53: ["Moderate drizzle", CloudRain],
    55: ["Dense drizzle", CloudRain],
    61: ["Slight rain", CloudRain],
    63: ["Moderate rain", CloudRain],
    65: ["Heavy rain", CloudRain],
    71: ["Slight snow", CloudSnow],
    73: ["Moderate snow", CloudSnow],
    75: ["Heavy snow", CloudSnow],
    80: ["Rain showers", CloudRain],
    81: ["Moderate showers", CloudRain],
    82: ["Violent showers", CloudRain],
    95: ["Thunderstorm", CloudLightning],
    96: ["Thunderstorm w/ hail", CloudLightning],
    99: ["Severe thunderstorm", CloudLightning],
  };
  return map[code] || ["Unknown", Cloud];
}

function formatDay(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
}

function formatTime(isoStr) {
  return new Date(isoStr).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export default function App() {
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState(null);
  const [weather, setWeather] = useState(null);
  const [air, setAir] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const search = useCallback(async (cityName) => {
    if (!cityName.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const geoRes = await fetch(`${API_URL}/api/geocode?city=${encodeURIComponent(cityName)}`);
      if (!geoRes.ok) throw new Error("City not found");
      const geo = await geoRes.json();
      setPlace(geo);

      const [wRes, aRes] = await Promise.all([
        fetch(`${API_URL}/api/weather?lat=${geo.lat}&lon=${geo.lon}`),
        fetch(`${API_URL}/api/air?lat=${geo.lat}&lon=${geo.lon}`),
      ]);
      if (!wRes.ok) throw new Error("Weather data unavailable");

      setWeather(await wRes.json());
      setAir(aRes.ok ? await aRes.json() : null);
    } catch (err) {
      setError(err.message || "Something went wrong. Try another city.");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const current = weather?.current;
  const daily = weather?.daily;

  const [desc, Icon] = current ? describeCode(current.weather_code) : ["", Sun];

  const forecastData = daily
    ? daily.time.slice(0, 7).map((t, i) => ({
        day: formatDay(t),
        max: Math.round(daily.temperature_2m_max[i]),
        min: Math.round(daily.temperature_2m_min[i]),
      }))
    : [];

  const rainData = daily
    ? daily.time.slice(0, 7).map((t, i) => ({
        day: formatDay(t),
        pop: Math.round(daily.precipitation_probability_max[i] || 0),
      }))
    : [];

  const usAqi = air?.current?.us_aqi;
  const band = aqiBand(usAqi);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(180deg, #0E1420 0%, #16202E 100%)",
      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      color: "#E8ECF1",
      padding: "24px 16px 60px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
        .display-font { font-family: 'Space Grotesk', sans-serif; }
        * { box-sizing: border-box; }
        input:focus { outline: 2px solid #4A7A9C; outline-offset: 1px; }
        .search-btn:hover { background: #2A3B4E !important; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <h1 className="display-font" style={{ fontSize: 26, fontWeight: 700, margin: "0 0 4px", letterSpacing: -0.5 }}>
          Skyline
        </h1>
        <p style={{ fontSize: 12, color: "#7C8A9C", margin: "0 0 20px" }}>weather station</p>

        <form
          onSubmit={(e) => { e.preventDefault(); search(query); }}
          style={{ display: "flex", gap: 8, marginBottom: 24 }}
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a city..."
            style={{
              flex: 1, padding: "12px 14px", background: "#1A2534", border: "1px solid #2A3B4E",
              borderRadius: 6, color: "#E8ECF1", fontSize: 14, fontFamily: "inherit",
            }}
          />
          <button
            type="submit"
            className="search-btn"
            style={{
              padding: "0 18px", background: "#1A2534", border: "1px solid #2A3B4E", borderRadius: 6,
              color: "#E8ECF1", cursor: "pointer", display: "flex", alignItems: "center",
            }}
          >
            {loading ? <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> : <Search size={18} />}
          </button>
        </form>

        {error && (
          <div style={{
            background: "#2A1A1A", border: "1px solid #B54834", color: "#E88A6E",
            padding: "10px 12px", borderRadius: 6, fontSize: 13, marginBottom: 20,
          }}>
            {error}
          </div>
        )}

        {!weather && !error && !loading && (
          <p style={{ fontSize: 13, color: "#7C8A9C", fontStyle: "italic" }}>
            Search any city to see current conditions, a 7-day forecast, and air quality.
          </p>
        )}

        {current && (
          <>
            <div style={{
              background: "linear-gradient(135deg, #C76B3E 0%, #A85030 100%)",
              borderRadius: 10, padding: 20, marginBottom: 16,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div className="display-font" style={{ fontSize: 18, fontWeight: 600 }}>
                    {place?.name}{place?.country ? `, ${place.country}` : ""}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.85, marginTop: 2 }}>
                    Updated {formatTime(current.time)}
                  </div>
                </div>
                <Icon size={40} />
              </div>
              <div className="display-font" style={{ fontSize: 48, fontWeight: 700, marginTop: 4 }}>
                {Math.round(current.temperature_2m)}°C
              </div>
              <div style={{ fontSize: 13, opacity: 0.9 }}>
                {desc} · feels like {Math.round(current.apparent_temperature)}°C
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              <StatCard icon={<Droplets size={15} />} label="Humidity" value={`${current.relative_humidity_2m}%`} />
              <StatCard icon={<Wind size={15} />} label="Wind speed" value={`${current.wind_speed_10m.toFixed(1)} km/h`} />
              <StatCard icon={<Gauge size={15} />} label="Pressure" value={`${Math.round(current.pressure_msl)} hPa`} />
              <StatCard icon={<CloudRain size={15} />} label="Precipitation" value={`${current.precipitation ?? 0} mm`} />
              <StatCard icon={<Sun size={15} />} label="UV index (today)" value={daily?.uv_index_max?.[0]?.toFixed(1) ?? "—"} />
              <StatCard icon={<CloudRain size={15} />} label="Rain chance (today)" value={`${Math.round(daily?.precipitation_probability_max?.[0] || 0)}%`} />
            </div>

            {daily && (
              <div style={{
                display: "flex", justifyContent: "space-around", background: "#1A2534",
                border: "1px solid #2A3B4E", borderRadius: 8, padding: 14, marginBottom: 16,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Sunrise size={18} color="#C9A227" />
                  <div>
                    <div style={{ fontSize: 10, color: "#7C8A9C" }}>Sunrise</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{formatTime(daily.sunrise[0])}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Sunset size={18} color="#C76B3E" />
                  <div>
                    <div style={{ fontSize: 10, color: "#7C8A9C" }}>Sunset</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{formatTime(daily.sunset[0])}</div>
                  </div>
                </div>
              </div>
            )}

            <Panel title="7-day forecast">
              <div style={{ width: "100%", height: 160 }}>
                <ResponsiveContainer>
                  <LineChart data={forecastData}>
                    <CartesianGrid stroke="#2A3B4E" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#7C8A9C" }} axisLine={{ stroke: "#2A3B4E" }} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#7C8A9C" }} axisLine={false} tickLine={false} width={30} />
                    <Tooltip contentStyle={{ background: "#1A2534", border: "1px solid #2A3B4E", fontSize: 12 }} />
                    <Line type="monotone" dataKey="max" stroke="#C76B3E" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="min" stroke="#4A7A9C" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title="Chance of rain">
              <div style={{ width: "100%", height: 140 }}>
                <ResponsiveContainer>
                  <BarChart data={rainData}>
                    <CartesianGrid stroke="#2A3B4E" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#7C8A9C" }} axisLine={{ stroke: "#2A3B4E" }} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#7C8A9C" }} axisLine={false} tickLine={false} width={30} unit="%" />
                    <Tooltip contentStyle={{ background: "#1A2534", border: "1px solid #2A3B4E", fontSize: 12 }} />
                    <Bar dataKey="pop" fill="#4A7A9C" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            {usAqi != null && (
              <Panel title="Air quality overview">
                <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                  <div style={{
                    width: 76, height: 76, borderRadius: "50%", border: `4px solid ${AQI_COLORS[band]}`,
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  }}>
                    <div className="display-font" style={{ fontSize: 20, fontWeight: 700 }}>{Math.round(usAqi)}</div>
                    <div style={{ fontSize: 9, color: "#7C8A9C" }}>AQI</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: AQI_COLORS[band] }}>{AQI_LABELS[band]}</div>
                    <div style={{ fontSize: 11, color: "#7C8A9C", marginTop: 4, display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <span>PM2.5 {air.current.pm2_5?.toFixed(0)}</span>
                      <span>PM10 {air.current.pm10?.toFixed(0)}</span>
                      <span>O₃ {air.current.ozone?.toFixed(0)}</span>
                    </div>
                  </div>
                </div>
              </Panel>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div style={{ background: "#1A2534", border: "1px solid #2A3B4E", borderRadius: 8, padding: "10px 12px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, color: "#7C8A9C" }}>
        {icon}
        <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</span>
      </div>
      <div style={{ fontSize: 16, fontWeight: 600 }}>{value}</div>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div style={{ background: "#1A2534", border: "1px solid #2A3B4E", borderRadius: 8, padding: 16, marginBottom: 16 }}>
      <h2 className="display-font" style={{ fontSize: 14, margin: "0 0 12px", fontWeight: 600, color: "#B8C4D2" }}>
        {title}
      </h2>
      {children}
    </div>
  );
}
