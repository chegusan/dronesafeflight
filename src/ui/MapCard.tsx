import { Navigation } from "lucide-react";
import type { Location } from "../domain/location/types";
import type { Forecast } from "../domain/weather/types";
import { copy } from "./copy";
import { windNumber } from "./format";

export default function MapCard({
  location,
  forecast,
  selected,
  unit,
}: {
  location: Location;
  forecast: Forecast;
  selected: number | null;
  unit: "km/h" | "m/s";
}) {
  const slot = forecast.hourly.find(({ time }) => time === selected);
  const speed = slot?.windSpeedMps[10];
  const direction = slot?.windDirectionDeg[10];

  return (
    <section className="card-panel map-card">
      <div className="map-copy">
        <h2>{copy.mapCard}</h2>
        <strong>{location.name}</strong>
        <p className="map-meta">
          <span>
            {copy.coordinatePlace(location.latitude, location.longitude)}
          </span>
          <span>{forecast.timezone.replace("/", "/\u200b")}</span>
        </p>
      </div>
      <div className="map-wind">
        <span className="map-roundel">
          <strong>{speed?.ok ? windNumber(speed.value, unit) : "—"}</strong>
          <small>{unit}</small>
          {direction?.ok && (
            <Navigation
              aria-hidden="true"
              style={{ transform: `rotate(${direction.value + 180}deg)` }}
            />
          )}
        </span>
        <span>
          {direction?.ok ? copy.windFrom(direction.value) : copy.unavailable}
        </span>
      </div>
    </section>
  );
}
