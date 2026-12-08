# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One recreational drone pilot (the owner) flying a DJI Neo 2 or DJI Mini 5 Pro. Checks the app on a phone (Galaxy S26 Ultra) or tablet (Xiaomi Pad 7 Pro), often outdoors in daylight, sometimes at a desk. The job: decide whether and when to go out and fly in the next 72 hours.

## Product Purpose

Shows Open-Meteo weather for a chosen place and a conservative, rule-based meteorological assessment per hour for the selected drone. Success: in one glance the pilot sees current conditions, which upcoming hours are Favourable / Caution / Unfavourable / Insufficient data, wind at 10/80/120 m, and the reason behind every non-favourable hour.

## Positioning

Decision support, not permission. Every assessment is conservative (missing or stale data never reads Favourable), explains its reasons, and separates meteorological suitability from legal authorisation.

## Operating Context

Before a flight: search a place or use device location, pick the drone, optionally tighten limits, scan the 72-hour strip, open an hour for detail, check flight windows. Served privately on the owner's home server over Tailscale; no public exposure.

## Capabilities and Constraints

- Frontend only (React + TypeScript + Vite). No backend, accounts, paid or extra data providers. No map tiles (owner decision: coordinates + wind compass instead).
- Data: Open-Meteo forecast + geocoding, attribution required (CC BY 4.0).
- Assessment altitudes 10, 80, 120 m; 180 m wind is information only. Gusts only at 10 m.
- Preferences only in LocalStorage; offline shows "Offline — no forecast available".
- Approved requirements in `URS.md`, `SysRS.md`, `SRS.md`; owner decisions in `DECISIONS.md`.

## Brand Commitments

- Name: DroneSafeFlight.
- Required line with every assessment: "Meteorological guidance only — airspace restrictions not verified".
- Never call a flight, window or aircraft safe, approved, cleared, authorised, legal or waterproof.

## Evidence on Hand

Real Open-Meteo fixtures in `src/adapters/openmeteo/__fixtures__/` (Cork, DST, Kolkata). No testimonials, users or benchmarks exist; never invent them.

## Product Principles

1. Conservative first: unknown is never good news.
2. Every status says why.
3. Status is readable without colour (text + symbol).
4. Glanceable outdoors on a phone.

## Accessibility & Inclusion

Status distinguishable without colour (SRS-UI-004); touch and keyboard navigation of the forecast (SRS-UI-006); no horizontal page overflow at 390 px.
