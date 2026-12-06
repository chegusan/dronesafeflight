import { useState } from "react";
import { searchPlaces } from "../adapters/openmeteo/geocoding";
import type { Location } from "../domain/location/types";
import { copy } from "./copy";
export default function LocationPanel({
  onSelect,
}: {
  onSelect: (location: Location) => void;
}) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Location[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function search() {
    setBusy(true);
    setMessage("");
    const result = await searchPlaces(query);
    setBusy(false);
    if (result.ok) {
      setPlaces(result.value);
      if (result.value.length === 0) setMessage(copy.noPlaces(query));
    } else setMessage(copy.errors[result.error.kind]);
  }
  function geolocate() {
    if (!navigator.geolocation) {
      setMessage(copy.locationUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => setMessage(copy.locationUnavailable),
      (error) =>
        setMessage(
          error.code === 1 ? copy.locationDenied : copy.locationUnavailable,
        ),
    );
  }
  return (
    <section aria-label="Location">
      <label htmlFor="place-search">{copy.search}</label>
      <div className="search-row">
        <input
          id="place-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button onClick={() => void search()} disabled={busy}>
          {copy.search}
        </button>
        <button onClick={geolocate}>{copy.useLocation}</button>
      </div>
      <div aria-live="polite">{busy ? copy.loading : message}</div>
      <ul>
        {places.map((place, index) => (
          <li key={`${place.latitude}-${place.longitude}-${index}`}>
            <button onClick={() => onSelect(place)}>
              {place.name}
              {place.admin1 ? `, ${place.admin1}` : ""}
              {place.country ? `, ${place.country}` : ""}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
