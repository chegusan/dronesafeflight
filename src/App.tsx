import { useEffect, useRef, useState } from "react";
import { fetchForecast } from "./adapters/openmeteo/forecast";
import type { ProviderError } from "./adapters/openmeteo/errors";
import {
  readPreferences,
  writePreferences,
} from "./adapters/persistence/preferences";
import { assessForecast } from "./domain/assessment/assess";
import { DEFAULT_LIMITS } from "./domain/assessment/limits";
import type { AltitudeM, Assessment } from "./domain/assessment/types";
import {
  BUILT_IN_PROFILES,
  type DroneProfile,
  type UserLimits,
} from "./domain/drone/profiles";
import type { Location } from "./domain/location/types";
import type { Forecast } from "./domain/weather/types";
import CardDeck from "./ui/CardDeck";
import CloudShader from "./ui/CloudShader";
import { copy } from "./ui/copy";
import { localDate, localTime, temperatureText, windText } from "./ui/format";
import Glass from "./ui/Glass";
import HourDetail from "./ui/HourDetail";
import LocationPanel from "./ui/LocationPanel";
import MapCard from "./ui/MapCard";
import Timeline from "./ui/Timeline";
import WindowsPanel from "./ui/WindowsPanel";

const INITIAL_PREFERENCES = readPreferences();
type LoadedForecast = { place: Location; forecast: Forecast };

function errorText(error: ProviderError) {
  return copy.errors[error.kind];
}

function samePlace(first: Location | undefined, second: Location): boolean {
  return (
    first !== undefined &&
    first.latitude === second.latitude &&
    first.longitude === second.longitude
  );
}

export default function App() {
  const [location, setLocation] = useState<Location | null>(
    INITIAL_PREFERENCES.lastLocation,
  );
  const [loaded, setLoaded] = useState<LoadedForecast | null>(null);
  const [message, setMessage] = useState("");
  const [refreshError, setRefreshError] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(0);
  const [unit, setUnit] = useState<"km/h" | "m/s">(INITIAL_PREFERENCES.unit);
  const [profile, setProfile] = useState<DroneProfile | null>(
    BUILT_IN_PROFILES.find(({ id }) => id === INITIAL_PREFERENCES.profileId) ??
      null,
  );
  const [altitude, setAltitude] = useState<AltitudeM>(10);
  const [daylight, setDaylight] = useState(INITIAL_PREFERENCES.daylight);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const forecastRequest = useRef(0);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  async function load(place: Location, refreshing = false) {
    const requestId = ++forecastRequest.current;
    setBusy(true);
    setMessage(copy.loading);
    setRefreshError("");
    if (loaded === null) setLocation(place);
    const result = await fetchForecast(place);
    if (requestId !== forecastRequest.current) return;
    setBusy(false);
    if (result.ok) {
      setNow(Date.now());
      setLocation(place);
      setLoaded({ place, forecast: result.value });
      setMessage("");
    } else {
      const error = errorText(result.error);
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      if (refreshing && loaded !== null) {
        setMessage("");
        setRefreshError(error);
      } else {
        setMessage(offline ? copy.offlineNoForecast : error);
        if (refreshing) setRefreshError(error);
      }
    }
  }

  useEffect(() => {
    const initialLast = INITIAL_PREFERENCES.lastLocation;
    if (!initialLast) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const requestId = ++forecastRequest.current;
      setBusy(true);
      setMessage(copy.loading);
      void fetchForecast(initialLast).then((result) => {
        if (cancelled || requestId !== forecastRequest.current) return;
        setBusy(false);
        if (result.ok) {
          setNow(Date.now());
          setLocation(initialLast);
          setLoaded({ place: initialLast, forecast: result.value });
          setMessage("");
        } else {
          const offline = typeof navigator !== "undefined" && !navigator.onLine;
          setMessage(
            offline ? copy.offlineNoForecast : errorText(result.error),
          );
        }
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    writePreferences({
      lastLocation: location,
      profileId:
        profile?.id === "dji-neo-2" || profile?.id === "dji-mini-5-pro"
          ? profile.id
          : null,
      unit,
      daylight,
    });
  }, [location, profile, unit, daylight]);

  const forecast =
    loaded && location && samePlace(loaded.place, location)
      ? loaded.forecast
      : null;
  const assessment: Assessment | null = forecast
    ? assessForecast(forecast, {
        now,
        altitudeM: altitude,
        profile,
        daylightFilter: daylight,
      })
    : null;
  const activeHour = selectedHour ?? assessment?.slots[0]?.time ?? null;
  const current = forecast?.current;
  const locationCoordinates = location
    ? copy.coordinatePlace(location.latitude, location.longitude)
    : "";

  function updateLimits(userLimits: UserLimits) {
    if (!profile) return;
    const nextProfile = { ...profile, userLimits };
    const probe = forecast
      ? assessForecast(forecast, {
          now,
          altitudeM: altitude,
          profile: nextProfile,
          daylightFilter: daylight,
        })
      : null;
    setProfile(nextProfile);
    if (
      probe?.slots.some(({ reasons }) =>
        reasons.some(({ code }) => code === "profile-invalid"),
      )
    )
      setMessage(copy.profileInvalid);
  }

  return (
    <main className="app-shell">
      <Glass className="nav-frame">
        <nav className="sections-nav" aria-label={copy.title}>
          <a className="brand" href="#forecast">
            <h1>{copy.title}</h1>
          </a>
          <div>
            <a href="#forecast">{copy.navForecast}</a>
            <a href="#day">{copy.navDay}</a>
            <a href="#windows">{copy.navWindows}</a>
            <a href="#map">{copy.navMap}</a>
          </div>
        </nav>
      </Glass>

      <section id="forecast" className="hero">
        <CloudShader className="hero-clouds" />
        <div className="hero-inner">
          <p className="hero-place">{location?.name ?? copy.forecastByPlace}</p>
          <LocationPanel
            onSelect={(place) => void load(place)}
            profiles={BUILT_IN_PROFILES}
            profile={profile}
            onProfile={(next) => {
              setProfile(next);
              setSelectedHour(null);
            }}
            altitude={altitude}
            onAltitude={setAltitude}
            unit={unit}
            onUnit={setUnit}
            daylight={daylight}
            onDaylight={setDaylight}
            onLimits={updateLimits}
            defaults={DEFAULT_LIMITS}
          />
          <p className="guidance">{copy.guidance}</p>
          {location && (
            <p className="selected">
              {copy.selected} {location.name}
              {location.admin1 ? `, ${location.admin1}` : ""}
              {location.country ? `, ${location.country}` : ""}
              {location.source === "device" ? "" : ` · ${locationCoordinates}`}
              {forecast ? ` · ${forecast.timezone}` : ""}
            </p>
          )}
          <p className="live" aria-live="polite">
            {busy
              ? copy.loading
              : loaded === null &&
                  typeof navigator !== "undefined" &&
                  !navigator.onLine &&
                  location
                ? copy.offlineNoForecast
                : message}
          </p>

          {forecast && (
            <>
              <section
                aria-label={copy.currentConditions}
                className="current-conditions"
              >
                <h2>{copy.currentConditions}</h2>
                <div className="weather-grid">
                  <div>
                    <span>{copy.temperature}</span>
                    <strong>
                      {current?.temperatureC.ok
                        ? temperatureText(current.temperatureC.value)
                        : copy.unavailable}
                    </strong>
                  </div>
                  <div>
                    <span>{copy.wind}</span>
                    <strong>
                      {current?.windSpeed10mMps.ok
                        ? windText(current.windSpeed10mMps.value, unit)
                        : copy.unavailable}
                    </strong>
                  </div>
                  <div>
                    <span>{copy.visibility}</span>
                    <strong>
                      {current?.visibilityM.ok
                        ? `${(current.visibilityM.value / 1000).toFixed(1)} km`
                        : copy.unavailable}
                    </strong>
                  </div>
                  <div>
                    <span>{copy.precipitation}</span>
                    <strong>
                      {current?.precipitationMm.ok
                        ? `${current.precipitationMm.value} mm`
                        : copy.unavailable}
                    </strong>
                  </div>
                </div>
              </section>
              <div className="forecast-meta">
                <button
                  type="button"
                  onClick={() => location && void load(location, true)}
                  disabled={busy}
                >
                  {copy.refresh}
                </button>
                <span>
                  {copy.forecastAge}:{" "}
                  {assessment?.freshness.band === "recent" ||
                  assessment?.freshness.band === "ageing" ||
                  assessment?.freshness.band === "stale"
                    ? `${assessment.freshness.ageMin} min · ${copy.freshnessBands[assessment.freshness.band]}`
                    : copy.freshnessUnavailable}
                </span>
              </div>
              {refreshError && (
                <p className="hero-alert" role="status">
                  {copy.refreshError(refreshError)}
                </p>
              )}
              {assessment?.coverage.complete === false && (
                <p className="hero-alert" role="status">
                  {copy.forecastIncomplete(assessment.coverage.missing.length)}
                </p>
              )}
            </>
          )}
        </div>
      </section>

      {forecast && assessment && location && (
        <div className="dashboard-content">
          <Timeline
            forecast={forecast}
            assessment={assessment}
            timezone={forecast.timezone}
            selected={activeHour}
            unit={unit}
            onSelect={setSelectedHour}
          />
          <CardDeck
            items={[
              {
                id: "map",
                label: copy.mapCard,
                content: (
                  <MapCard
                    location={location}
                    forecast={forecast}
                    selected={activeHour}
                    unit={unit}
                  />
                ),
              },
              {
                id: "day",
                label: copy.hourDetail,
                content: (
                  <HourDetail
                    forecast={forecast}
                    assessment={assessment}
                    selected={activeHour}
                    unit={unit}
                  />
                ),
              },
              {
                id: "windows",
                label: copy.windows,
                content: (
                  <WindowsPanel
                    assessment={assessment}
                    timezone={forecast.timezone}
                    profileSelected={profile !== null}
                  />
                ),
              },
            ]}
          />
        </div>
      )}

      <footer>
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          {copy.attribution}
        </a>{" "}
        · {copy.license}
        <span className="footer-links">
          {" "}
          · <a href="/privacy.html">{copy.privacy}</a> ·{" "}
          <a href="/cookies.html">{copy.cookies}</a> ·{" "}
          <a href="/terms.html">{copy.terms}</a>
        </span>
        {forecast && (
          <span>
            {" "}
            · {copy.retrieved}{" "}
            {localDate(forecast.retrievedAt, forecast.timezone)}{" "}
            {localTime(forecast.retrievedAt, forecast.timezone)}
          </span>
        )}
      </footer>
    </main>
  );
}
