import { Navigation } from "lucide-react";
import { useEffect, useRef } from "react";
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
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<import("leaflet").Map | null>(null);
  const marker = useRef<import("leaflet").Marker | null>(null);
  const initialPoint = useRef<[number, number]>([
    location.latitude,
    location.longitude,
  ]);
  const slot = forecast.hourly.find(({ time }) => time === selected);
  const speed = slot?.windSpeedMps[10];
  const direction = slot?.windDirectionDeg[10];

  useEffect(() => {
    let cancelled = false;
    void import("leaflet").then((L) => {
      if (cancelled || !container.current) return;
      const point: import("leaflet").LatLngExpression = initialPoint.current;
      const options = {
        center: point,
        zoom: 11,
        dragging: !L.Browser.mobile,
        scrollWheelZoom: false,
        fadeAnimation: false,
        tap: false,
      } satisfies import("leaflet").MapOptions & { tap: boolean };
      const instance = L.map(container.current, options);
      instance.attributionControl.setPrefix(false);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(instance);
      const pin = L.marker(point, {
        icon: L.divIcon({
          className: "map-marker",
          html: '<span aria-hidden="true"></span>',
          iconAnchor: [12, 12],
          iconSize: [24, 24],
        }),
      }).addTo(instance);
      map.current = instance;
      marker.current = pin;
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
  }, []);

  useEffect(() => {
    const point: import("leaflet").LatLngExpression = [
      location.latitude,
      location.longitude,
    ];
    map.current?.setView(point, 11);
    marker.current?.setLatLng(point);
  }, [location.latitude, location.longitude]);

  return (
    <section className="card-panel map-card">
      <div
        ref={container}
        className="map-canvas"
        aria-label={`${copy.mapCard}: ${location.name}`}
      />
      <div className="map-overlay map-place">
        <h2>{location.name}</h2>
        <span>
          {copy.coordinatePlace(location.latitude, location.longitude)}
        </span>
        <span>{forecast.timezone.replace("/", "/\u200b")}</span>
      </div>
      <div className="map-overlay map-wind">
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
