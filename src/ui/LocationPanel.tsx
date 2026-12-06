import { useRef, useState } from "react";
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
  const searchRequest = useRef(0);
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
    } else {
      setMessage(copy.errors[result.error.kind]);
    }
  }
  function geolocate() {
    searchRequest.current += 1;
    setBusy(false);
    if (!navigator.geolocation) {
      setMessage(copy.locationUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const place: Location = {
          name: copy.coordinatePlace(
            position.coords.latitude,
            position.coords.longitude,
          ),
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          source: "device",
        };
        setMessage("");
        onSelect(place);
      },
      (error) =>
        setMessage(
          error.code === 1 ? copy.locationDenied : copy.locationUnavailable,
        ),
    );
  }
  return (
    <section aria-label={copy.locationRegion}>
      <label htmlFor="place-search">{copy.search}</label>
      <div className="search-row">
        <input
          id="place-search"
          value={query}
          onChange={(event) => {
            searchRequest.current += 1;
            setBusy(false);
            setPlaces([]);
            setQuery(event.target.value);
          }}
        />
        <button onClick={() => void search()} disabled={busy}>
          {copy.search}
        </button>
        <button onClick={geolocate}>{copy.useLocation}</button>
      </div>
      <div aria-live="polite">{busy ? copy.loading : message}</div>
      <ul>
        {places.map((place) => (
          <li key={`${place.latitude},${place.longitude}`}>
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
