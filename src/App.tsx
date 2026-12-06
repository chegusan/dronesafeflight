import { useEffect, useRef, useState } from "react";
import { fetchForecast } from "./adapters/openmeteo/forecast";
import type { ProviderError } from "./adapters/openmeteo/errors";
import type { Assessment } from "./domain/assessment/types";
import type { AltitudeM } from "./domain/assessment/types";
import { DEFAULT_LIMITS } from "./domain/assessment/limits";
import {
  BUILT_IN_PROFILES,
  validateProfile,
  type DroneProfile,
  type UserLimits,
} from "./domain/drone/profiles";
import { assessForecast } from "./domain/assessment/assess";
import type { Forecast } from "./domain/weather/types";
import type { Location } from "./domain/location/types";
import { copy } from "./ui/copy";
import { localDate, localTime, temperatureText, windText } from "./ui/format";
import LocationPanel from "./ui/LocationPanel";
import Timeline from "./ui/Timeline";
import HourDetail from "./ui/HourDetail";
import WindowsPanel from "./ui/WindowsPanel";
import ProfilePanel from "./ui/ProfilePanel";
import {
  readPreferences,
  writePreferences,
} from "./adapters/persistence/preferences";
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
  const activeInvalid =
    assessment?.slots.some(({ reasons }) =>
      reasons.some(({ code }) => code === "profile-invalid"),
    ) ?? false;
  const activeProfileProblemTexts = profile
    ? validateProfile(profile)
    : { ok: true as const };
  const profileProblems = activeInvalid
    ? activeProfileProblemTexts.ok
      ? ["Profile limits are invalid."]
      : activeProfileProblemTexts.problems
    : [];
  const activeProfileInvalid = activeInvalid;
  const activeHour = selectedHour ?? assessment?.slots[0]?.time ?? null;
  const current = forecast?.current;
  const locationCoordinates = location
    ? copy.coordinatePlace(location.latitude, location.longitude)
    : "";
  return (
    <main className="shell">
      <header>
        <h1>{copy.title}</h1>
        <p className="guidance">{copy.guidance}</p>
      </header>
      <LocationPanel onSelect={(place) => void load(place)} />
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
          <label className="unit-label">
            {copy.windDisplay}{" "}
            <select
              aria-label={copy.windDisplay}
              value={unit}
              onChange={(event) =>
                setUnit(
                  event.target.value === copy.unitMps
                    ? copy.unitMps
                    : copy.unitKmh,
                )
              }
            >
              <option>{copy.unitKmh}</option>
              <option>{copy.unitMps}</option>
            </select>
          </label>
          <ProfilePanel
            profiles={BUILT_IN_PROFILES}
            profile={profile}
            onProfile={(next) => {
              setProfile(next);
              setSelectedHour(null);
            }}
            altitude={altitude}
            onAltitude={setAltitude}
            daylight={daylight}
            onDaylight={setDaylight}
            onLimits={(userLimits: UserLimits) => {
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
            }}
            defaults={DEFAULT_LIMITS}
          />
          <section aria-label="Current conditions" className="panel">
            <h2>Current conditions</h2>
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
          <section className="panel">
            <div className="section-head">
              <div>
                <h2>
                  {location?.name} {copy.forecastHeading}
                </h2>
                <p>{copy.guidance}</p>
              </div>
              <button
                onClick={() => location && void load(location, true)}
                disabled={busy}
              >
                {copy.refresh}
              </button>
            </div>
            {refreshError && (
              <p role="status">{copy.refreshError(refreshError)}</p>
            )}
            {assessment?.coverage.complete === false && (
              <p role="status">
                {copy.forecastIncomplete(assessment.coverage.missing.length)}
              </p>
            )}
          </section>
          <section className="panel">
            <h2>{copy.assessment}</h2>
            <p>
              {copy.forecastAge}:{" "}
              {assessment?.freshness.band === "recent" ||
              assessment?.freshness.band === "ageing" ||
              assessment?.freshness.band === "stale"
                ? `${assessment.freshness.ageMin} min · ${copy.freshnessBands[assessment.freshness.band]}`
                : copy.freshnessUnavailable}
            </p>
          </section>
          {assessment && (
            <>
              {!profile && <p>{copy.selectProfile}</p>}
              <p>{copy.forecastLimitations}</p>
              <Timeline
                assessment={assessment}
                timezone={forecast.timezone}
                selected={activeHour}
                onSelect={setSelectedHour}
              />
              <HourDetail
                forecast={forecast}
                assessment={assessment}
                selected={activeHour}
                unit={unit}
              />
              {activeProfileInvalid && (
                <div role="alert">
                  <p>{copy.profileInvalid}</p>
                  <ul>
                    {profileProblems.map((problem) => (
                      <li key={problem}>{problem}</li>
                    ))}
                  </ul>
                </div>
              )}
              <WindowsPanel
                assessment={assessment}
                timezone={forecast.timezone}
                profileSelected={profile !== null}
              />
            </>
          )}
        </>
      )}
      <footer>
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          {copy.attribution}
        </a>{" "}
        · {copy.license}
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
