import { BUILT_IN_PROFILES } from "../domain/drone/profiles";
export const copy = {
  title: "DroneSafeFlight",
  guidance: "Meteorological guidance only — airspace restrictions not verified",
  forecastLimitations:
    "Forecasts are estimates and may differ from conditions at your location. Check current conditions and official guidance before making a decision.",
  hourly:
    "Each result describes an hourly forecast period. Conditions can change within the hour; a displayed window does not guarantee continuous suitable conditions.",
  pilotReview:
    "Pilot review required — one or more hours have caution conditions. Review each listed reason before deciding.",
  above180:
    "180 m wind shown for information only. It is above the 120 m EU Open-category height limit and cannot be selected as an assessment altitude.",
  search: "Search for a place",
  useLocation: "Use my location",
  locationRegion: "Location",
  selected: "Selected:",
  forecastHeading: "forecast",
  refresh: "Refresh",
  refreshFailed: "Refresh failed",
  forecastIncomplete: (hours: number) =>
    `Forecast incomplete: ${hours} hours missing`,
  temperature: "Temperature",
  wind: "Wind",
  visibility: "Visibility",
  precipitation: "Precipitation",
  windDisplay: "Wind display",
  unitKmh: "km/h",
  unitMps: "m/s",
  assessment: "Assessment",
  selectProfile: "Select a drone profile",
  retrieved: "retrieved",
  forecastAge: "Forecast age",
  freshnessUnavailable: "Forecast freshness unavailable",
  freshnessBands: { recent: "Recent", ageing: "Ageing", stale: "Stale" },
  noPlaces: (query: string) => `No places found for "${query}"`,
  loading: "Loading forecast…",
  locationDenied: "Location permission was denied. Search for a place instead.",
  locationUnavailable: "Location is unavailable. Search for a place instead.",
  coordinatePlace: (latitude: number, longitude: number) =>
    `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`,
  refreshError: (message: string) => `Refresh failed: ${message}`,
  attribution: "Weather data by Open-Meteo.com",
  license: "CC BY 4.0",
  unavailable: "Unavailable",
  profiles: BUILT_IN_PROFILES,
  errors: {
    network:
      "The network or browser blocked the request. Check your connection and try again.",
    timeout: "The request timed out. Try again.",
    http: "The weather service returned an HTTP error.",
    provider: "The weather service reported an error.",
    schema: "The weather service returned data in an unexpected format.",
    units: "The weather service returned unexpected units.",
    "invalid-input": "The selected location is invalid.",
  },
} as const;
