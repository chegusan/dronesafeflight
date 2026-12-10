import { ChevronDown, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { searchPlaces } from "../adapters/openmeteo/geocoding";
import type { AltitudeM, EffectiveLimits } from "../domain/assessment/types";
import type { DroneProfile, UserLimits } from "../domain/drone/profiles";
import { validateProfile } from "../domain/drone/profiles";
import type { Location } from "../domain/location/types";
import { copy } from "./copy";
import Glass from "./Glass";

export default function LocationPanel({
  onSelect,
  profiles,
  profile,
  onProfile,
  altitude,
  onAltitude,
  unit,
  onUnit,
  daylight,
  onDaylight,
  onLimits,
  defaults,
}: {
  onSelect: (location: Location) => void;
  profiles: readonly DroneProfile[];
  profile: DroneProfile | null;
  onProfile: (value: DroneProfile | null) => void;
  altitude: AltitudeM;
  onAltitude: (value: AltitudeM) => void;
  unit: "km/h" | "m/s";
  onUnit: (value: "km/h" | "m/s") => void;
  daylight: boolean;
  onDaylight: (value: boolean) => void;
  onLimits: (value: UserLimits) => void;
  defaults: EffectiveLimits;
}) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Location[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const searchRequest = useRef(0);
  const validation = profile ? validateProfile(profile) : { ok: true as const };

  async function search() {
    const requestId = ++searchRequest.current;
    const submittedQuery = query;
    setBusy(true);
    setMessage("");
    const result = await searchPlaces(submittedQuery);
    if (requestId !== searchRequest.current) return;
    setBusy(false);
    if (result.ok) {
      setPlaces(result.value);
      if (result.value.length === 0) setMessage(copy.noPlaces(submittedQuery));
    } else setMessage(copy.errors[result.error.kind]);
  }

  function select(place: Location) {
    setPlaces([]);
    setMessage("");
    onSelect(place);
  }

  function geolocate() {
    searchRequest.current += 1;
    setBusy(false);
    setPlaces([]);
    if (!navigator.geolocation) {
      setMessage(copy.locationUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // ponytail: keep device coordinates at roughly 1 km precision.
        const latitude = Number(position.coords.latitude.toFixed(2));
        const longitude = Number(position.coords.longitude.toFixed(2));
        select({
          name: copy.coordinatePlace(latitude, longitude),
          latitude,
          longitude,
          source: "device",
        });
      },
      (error) =>
        setMessage(
          error.code === 1 ? copy.locationDenied : copy.locationUnavailable,
        ),
    );
  }

  function update(key: keyof UserLimits, raw: string, factor = 1) {
    if (!profile) return;
    setValues((current) => ({ ...current, [key]: raw }));
    onLimits({
      ...profile.userLimits,
      [key]: raw === "" ? undefined : Number(raw) / factor,
    });
  }

  function shown(key: keyof UserLimits, factor = 1) {
    if (!profile) return "";
    return (
      values[key] ??
      (profile.userLimits[key] === undefined
        ? ""
        : String(profile.userLimits[key] * factor))
    );
  }

  function sheen(event: PointerEvent<HTMLFormElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--mx",
      `${((event.clientX - box.left) / box.width) * 100}%`,
    );
    event.currentTarget.style.setProperty(
      "--my",
      `${((event.clientY - box.top) / box.height) * 100}%`,
    );
  }

  return (
    <section className="location-panel" aria-label={copy.locationRegion}>
      <Glass className="composer-frame">
        <form
          className="composer"
          onSubmit={(event) => {
            event.preventDefault();
            void search();
          }}
          onPointerMove={sheen}
        >
          <span className="composer-sheen" aria-hidden="true" />
          <label className="sr-only" htmlFor="place-search">
            {copy.search}
          </label>
          <div className="composer-search">
            <Search aria-hidden="true" />
            <input
              id="place-search"
              placeholder={copy.searchPlaceholder}
              value={query}
              onChange={(event) => {
                searchRequest.current += 1;
                setBusy(false);
                setPlaces([]);
                setQuery(event.target.value);
              }}
            />
          </div>
          <div className="composer-controls">
            <label className="control-chip select-chip">
              <span>{copy.profile}</span>
              <select
                aria-label={copy.profile}
                value={profile?.id ?? ""}
                onChange={(event) => {
                  setValues({});
                  onProfile(
                    profiles.find(({ id }) => id === event.target.value) ??
                      null,
                  );
                }}
              >
                <option value="">{copy.selectProfile}</option>
                {profiles.map(({ id, model }) => (
                  <option key={id} value={id}>
                    {model}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" />
            </label>
            <label className="control-chip select-chip">
              <span>{copy.altitude}</span>
              <select
                aria-label={copy.altitude}
                value={altitude}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (value === 10 || value === 80 || value === 120)
                    onAltitude(value);
                }}
              >
                <option value="10">{copy.altitudeOptions[10]}</option>
                <option value="80">{copy.altitudeOptions[80]}</option>
                <option value="120">{copy.altitudeOptions[120]}</option>
              </select>
              <ChevronDown aria-hidden="true" />
            </label>
            <label className="control-chip select-chip">
              <span>{copy.windDisplay}</span>
              <select
                aria-label={copy.windDisplay}
                value={unit}
                onChange={(event) =>
                  onUnit(
                    event.target.value === copy.unitMps
                      ? copy.unitMps
                      : copy.unitKmh,
                  )
                }
              >
                <option>{copy.unitKmh}</option>
                <option>{copy.unitMps}</option>
              </select>
              <ChevronDown aria-hidden="true" />
            </label>
            <label className="control-chip toggle-chip">
              <input
                type="checkbox"
                aria-label={copy.daylight}
                checked={daylight}
                onChange={(event) => onDaylight(event.target.checked)}
              />
              <span aria-hidden="true" />
              {copy.daylight}
            </label>
            <details className="settings">
              <summary className="control-chip">
                <SlidersHorizontal aria-hidden="true" />
                {copy.settings}
              </summary>
              <div className="settings-panel">
                {profile ? (
                  <>
                    <section>
                      <h3>{copy.manufacturerFacts}</h3>
                      <ul>
                        {profile.facts.map((fact) => (
                          <li key={fact.label}>
                            <strong>{fact.label}</strong>: {fact.value} ·{" "}
                            <a
                              href={fact.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {copy.manufacturerSource}
                            </a>{" "}
                            · {copy.reviewed(fact.reviewed)}
                          </li>
                        ))}
                      </ul>
                      <p>
                        {copy.waterResistance}: {profile.waterResistance}
                      </p>
                    </section>
                    <section>
                      <h3>{copy.productDefaults}</h3>
                      <p>{copy.defaultsDescription}</p>
                      <p>
                        {copy.defaultBounds(
                          defaults.windUnfavMps,
                          defaults.gustUnfavMps,
                          defaults.tempUnfavBelowC,
                          defaults.tempUnfavAboveC,
                        )}
                      </p>
                    </section>
                    <section className="limit-grid">
                      <h3>{copy.yourLimits}</h3>
                      <label>
                        {copy.limitWind}
                        <input
                          type="number"
                          value={shown("sustainedWindMaxMps", 3.6)}
                          onChange={(event) =>
                            update(
                              "sustainedWindMaxMps",
                              event.target.value,
                              3.6,
                            )
                          }
                        />
                      </label>
                      <label>
                        {copy.limitGust}
                        <input
                          type="number"
                          value={shown("gustMaxMps", 3.6)}
                          onChange={(event) =>
                            update("gustMaxMps", event.target.value, 3.6)
                          }
                        />
                      </label>
                      <label>
                        {copy.limitMinTemp}
                        <input
                          type="number"
                          value={shown("minTempC")}
                          onChange={(event) =>
                            update("minTempC", event.target.value)
                          }
                        />
                      </label>
                      <label>
                        {copy.limitMaxTemp}
                        <input
                          type="number"
                          value={shown("maxTempC")}
                          onChange={(event) =>
                            update("maxTempC", event.target.value)
                          }
                        />
                      </label>
                    </section>
                    {!validation.ok && (
                      <div className="profile-alert" role="alert">
                        <p>{copy.profileInvalid}</p>
                        <ul>
                          {validation.problems.map((problem) => (
                            <li key={problem}>{problem}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <span>{copy.selectProfile}</span>
                )}
              </div>
            </details>
            <button
              className="geo-button"
              type="button"
              aria-label={copy.useLocation}
              onClick={geolocate}
            >
              <MapPin aria-hidden="true" />
            </button>
            <button className="send-button" type="submit" disabled={busy}>
              <Search aria-hidden="true" />
              <span className="sr-only">{copy.search}</span>
            </button>
          </div>
        </form>
      </Glass>
      {!profile && <p className="profile-prompt">{copy.selectProfile}</p>}
      <div className="location-message" aria-live="polite">
        {busy ? copy.loading : message}
      </div>
      {places.length > 0 && (
        <ul className="results-list">
          {places.map((place) => (
            <li key={`${place.latitude},${place.longitude}`}>
              <Glass className="result-frame">
                <button type="button" onClick={() => select(place)}>
                  {place.name}
                  {place.admin1 ? `, ${place.admin1}` : ""}
                  {place.country ? `, ${place.country}` : ""}
                </button>
              </Glass>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
