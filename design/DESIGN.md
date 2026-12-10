# DroneSafeFlight — Design Spec (UI phase)

Status: superseded in part by AD-025 (glassy dark, 2026-12-08): palette kept in dark mode, glass chrome, components per AD-025. Direction: **TV Weather Map** (Impeccable roll, seed:01f3a1621ebd231d; contract in `.impeccable/surfaces/src-app-tsx.md`). Product truth: `PRODUCT.md`. This file is the input for Google Stitch and the build; the final token record is regenerated from the built UI at finish.

## 1. Non-negotiables

- Show "Meteorological guidance only — airspace restrictions not verified" with every assessment, and the Open-Meteo attribution (CC BY 4.0).
- Never use these words about a flight, window or aircraft: safe, approved, cleared, authorised/authorized, legal, waterproof, within limits.
- Status is never colour alone: every hour and window shows icon + word (Favourable, Caution, Unfavourable, Insufficient data).
- Assessment altitudes 10, 80, 120 m only. 180 m wind is shown "for information only".
- Missing values read "Unavailable". Offline with no data reads "Offline — no forecast available".
- English UI copy comes from `src/ui/copy.ts`; do not invent new claims.

## 2. Tokens

| Token | Hex | Role |
|---|---|---|
| `broadcast` | `#0B3C8C` | shell: sections bar, hero band, Map tile |
| `broadcast-deep` | `#072A63` | pressed/active nav, hero text shadow-free contrast block |
| `sky` | `#E9F0F7` | page field below the hero |
| `panel` | `#FFFFFF` | cards, roundels |
| `ink` | `#13283A` | body text on light |
| `rule` | `#C5D3E2` | borders, dividers |
| `fav` | `#1F7A4D` | Favourable (icon `CircleCheck`) |
| `caution` | `#9A5B00` | Caution (icon `TriangleAlert`) |
| `unfav` | `#B42318` | Unfavourable (icon `OctagonX`) |
| `nodata` | `#5B6B78` | Insufficient data (icon `CircleHelp`) |
| `focus` | `#FFB000` | focus ring on blue; `#0B3C8C` ring on light |

Contrast: white on `#0B3C8C` ≈ 10:1; `ink` on `sky` ≈ 13:1; each status colour as text on white ≥ 4.5:1.

```css
@import "tailwindcss";
@theme {
  --font-sans: "Rubik", system-ui, sans-serif;
  --color-broadcast: #0b3c8c;
  --color-broadcast-deep: #072a63;
  --color-sky: #e9f0f7;
  --color-panel: #ffffff;
  --color-ink: #13283a;
  --color-rule: #c5d3e2;
  --color-fav: #1f7a4d;
  --color-caution: #9a5b00;
  --color-unfav: #b42318;
  --color-nodata: #5b6b78;
  --radius-card: 0.75rem;
}
```

Type: Rubik (rounded broadcast sans), self-hosted woff2 (400, 500, 700); no font CDN (offline shell, privacy). Numbers use `tabular-nums`. Scale: 14 / 16 / 20 / 28 / 40 px; place name 28 px (40 px ≥1024), body 16 px.

Shape: cards 12 px radius; roundels fully round; buttons and inputs 8 px. Touch targets ≥ 44 px. No gradients, no glass, no drop shadows beyond a 1 px `rule` border.

## 3. Signature move: wind roundels

A white circle (36 px in the strip, 96 px in the Map card) with the 10 m wind number inside (in the active unit) and a small arrow on its rim pointing where the wind blows **to** (data is "from" degrees; rotate by +180°). Roundels carry wind only, never status. Status sits beside them as icon + word.

## 4. Layout (owner sketch)

```
┌ sections bar (broadcast, sticky) ─────────────────────────┐
│ DroneSafeFlight        Forecast  Day  Windows  Map         │
├ hero (broadcast band) ────────────────────────────────────┤
│ Cork, Munster, Ireland · Europe/Dublin                     │
│ [ Search for a place .................... ] [Search] [⌖]  │
│ ( 18 ) km/h  14 °C  Vis 10.0 km  Precip 0 mm               │
│ Meteorological guidance only — airspace restrictions not verified │
├ config bar (sky) ─────────────────────────────────────────┤
│ Drone profile [DJI Mini 5 Pro ▾]   ▾ Settings (open)       │
│   Assessment altitude [10 m ▾]  Wind display [km/h ▾]      │
│   [x] Daylight filter   Your limits …                      │
├ 3-day strip ──────────────────────────────────────────────┤
│ [Today] [Tue] [Wed]                                        │
│ 10:00 (12) ✓ Favourable | 11:00 (14) ✓ Favourable | 12:00 (22) ⚠ Caution … │
├ cards (swipe < 1280 px, 3 columns ≥ 1280 px) ──────────────┤
│ [ Map ]        [ Hour detail ]        [ Flight windows ]   │
└ footer: Open-Meteo attribution · CC BY 4.0 · retrieved … ─┘
```

- **390 px:** nav shows title + 4 short links (wrap allowed, no overflow); hero stacks; current conditions in a 2×2 grid with the wind roundel first; strip scrolls horizontally inside itself; cards at 88% width with the next card peeking; default card = Hour detail.
- **820 px:** current conditions in one row; cards at 60% width.
- **≥1280 px:** max content width 1200 px; cards become a 3-column grid, no swipe.

## 5. Blocks and states

| Block | Code | States |
|---|---|---|
| Sections bar | new `<nav>` in `App.tsx` | always |
| Hero + search | `LocationPanel.tsx`, `App.tsx` | empty ("Search for a place"), searching, no results, location denied/unavailable, loaded |
| Current conditions | `App.tsx` | loaded, "Unavailable" per value |
| Config bar | `ProfilePanel.tsx` + unit select | no profile ("Select a drone profile"), profile-invalid alert |
| 3-day strip | `Timeline.tsx` | loading, incomplete coverage banner, stale/ageing freshness line |
| Map card | new, in `App.tsx` | coordinates, timezone, wind roundel + arrow for selected hour |
| Hour detail | `HourDetail.tsx` | wind by height table (10/80/120 m + 180 m info row), reasons list |
| Flight windows | `WindowsPanel.tsx` | Favourable windows, Pilot-review windows, "No favourable window identified" |
| Global | `App.tsx` | offline no forecast, refresh failed (keeps last forecast + age) |

## 6. Stitch mockups (reference, not code)

Stitch project `453604835278010830`, design system `assets/453604835278011652`. Files in `design/stitch/`: `mobile-loaded.{png,html}`, `desktop-loaded.{png,html}`, grayscale checks `*-gray.png`. Where the mockups disagree with this spec, this spec wins:

- Drone options are only DJI Neo 2 and DJI Mini 5 Pro (mockups invent others).
- Wind display options are only km/h and m/s (mockups add knots/mph).
- Icons are `lucide-react`, Rubik self-hosted; no Google Fonts / Material Symbols / Tailwind CDN.
- Settings is a native `<details open>` at every width (desktop mockup uses a JS button).
- Window sub-lines ("10 m wind 14–16 km/h …") only if derived from real assessment data; otherwise omit.
- Clipped tiles at the strip/card edge are the intended scroll affordance.

## 7. Accessibility contract (from `e2e/dashboard.spec.ts`)

Labels stay exactly: "Search for a place" (input + button), "Use my location", "Drone profile", "Assessment altitude" (3 options), "Daylight filter", "Wind display", "Sustained wind limit (km/h)", "Gust limit (km/h)", list "Flight windows". Hour buttons keep class `timeline-hour`, `aria-pressed`, ArrowLeft/ArrowRight, and names like "6 Dec 2026 10:00 Favourable". Settings is a native `<details open>`. No document horizontal overflow at 390 px. Visible focus everywhere; `prefers-reduced-motion` disables smooth scroll.
