import { useEffect, useState } from "react";
import { fetchForecast } from "./adapters/openmeteo/forecast";
import type { ProviderError } from "./adapters/openmeteo/errors";
import type { Assessment } from "./domain/assessment/types";
import { assessForecast } from "./domain/assessment/assess";
import type { Forecast } from "./domain/weather/types";
import type { Location } from "./domain/location/types";
import { copy } from "./ui/copy";
import { localDate, localTime, windText } from "./ui/format";
import LocationPanel from "./ui/LocationPanel";
function errorText(error: ProviderError) {
  return copy.errors[error.kind];
}
export default function App() {
  const [location, setLocation] = useState<Location | null>(null);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [message, setMessage] = useState("");
  const [refreshError, setRefreshError] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(0);
  const [unit, setUnit] = useState<"km/h" | "m/s">("km/h");
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  async function load(place: Location) {
    setLocation(place);
    setBusy(true);
    setMessage(copy.loading);
    setRefreshError("");
    const result = await fetchForecast(place);
    setBusy(false);
    if (result.ok) {
      setNow(Date.now());
      setForecast(result.value);
      setMessage("");
    } else {
      setMessage(errorText(result.error));
      if (forecast) setRefreshError(errorText(result.error));
    }
  }
  const assessment: Assessment | null = forecast
    ? assessForecast(forecast, {
        now,
        altitudeM: 10,
        profile: null,
        daylightFilter: true,
      })
    : null;
  const current = forecast?.current;
  return (
    <main className="shell">
      <header>
        <p className="kicker">VFR · METEOROLOGY</p>
        <h1>{copy.title}</h1>
        <p className="guidance">{copy.guidance}</p>
      </header>
      <LocationPanel onSelect={(place) => void load(place)} />
      {location && (
        <p className="selected">
          Selected: {location.name}
          {location.admin1 ? `, ${location.admin1}` : ""}
          {location.country ? `, ${location.country}` : ""} ·{" "}
          {location.latitude.toFixed(2)}, {location.longitude.toFixed(2)}
          {forecast ? ` · ${forecast.timezone}` : ""}
        </p>
      )}
      <p className="live" aria-live="polite">
        {busy ? copy.loading : message}
      </p>
      {forecast && (
        <>
          <section className="panel">
            <div className="section-head">
              <div>
                <h2>{location?.name} forecast</h2>
                <p>{copy.guidance}</p>
              </div>
              <button onClick={() => location && void load(location)}>
                Refresh
              </button>
            </div>
            {refreshError && (
              <p role="status">
                {copy.refreshFailed}: {refreshError}
              </p>
            )}
            {forecast.coverage.complete === false && (
              <p role="status">
                Forecast incomplete:{" "}
                {
                  forecast.coverage.problems.filter(
                    (problem) => problem.kind === "missing",
                  ).length
                }{" "}
                hours missing
              </p>
            )}
            <div className="weather-grid">
              <div>
                <span>Temperature</span>
                <strong>
                  {current?.temperatureC.ok
                    ? `${current.temperatureC.value} °C`
                    : copy.unavailable}
                </strong>
              </div>
              <div>
                <span>Wind</span>
                <strong>
                  {current?.windSpeed10mMps.ok
                    ? windText(current.windSpeed10mMps.value, unit)
                    : copy.unavailable}
                </strong>
              </div>
              <div>
                <span>Visibility</span>
                <strong>
                  {current?.visibilityM.ok
                    ? `${(current.visibilityM.value / 1000).toFixed(1)} km`
                    : copy.unavailable}
                </strong>
              </div>
              <div>
                <span>Precipitation</span>
                <strong>
                  {current?.precipitationMm.ok
                    ? `${current.precipitationMm.value} mm`
                    : copy.unavailable}
                </strong>
              </div>
            </div>
            <label className="unit-label">
              Wind display{" "}
              <select
                value={unit}
                onChange={(event) =>
                  setUnit(event.target.value === "m/s" ? "m/s" : "km/h")
                }
              >
                <option>km/h</option>
                <option>m/s</option>
              </select>
            </label>
          </section>
          <section className="panel">
            <h2>Assessment</h2>
            <p>Select a drone profile</p>
            <p>{copy.forecastLimitations}</p>
            <p>{copy.hourly}</p>
            <p>{copy.guidance}</p>
            <p>
              {assessment?.freshness.band === "recent" ||
              assessment?.freshness.band === "ageing" ||
              assessment?.freshness.band === "stale"
                ? `${localDate(forecast.retrievedAt, forecast.timezone)} ${localTime(forecast.retrievedAt, forecast.timezone)} · ${assessment.freshness.ageMin} min · ${assessment.freshness.band}`
                : "Forecast freshness unavailable"}
            </p>
          </section>
        </>
      )}
      <footer>
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Weather data by Open-Meteo.com
        </a>{" "}
        · CC BY 4.0
        {forecast && (
          <span>
            {" "}
            · retrieved {localTime(forecast.retrievedAt, forecast.timezone)}
          </span>
        )}
      </footer>
    </main>
  );
}
