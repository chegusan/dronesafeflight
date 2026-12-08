---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface brief: DroneSafeFlight dashboard (src/App.tsx)

Scope: the single dashboard screen. Mode: Operate. Build path: code-led.

Audience/task: one recreational pilot, phone or tablet, often outdoors; decide whether and when to fly in the next 72 h.

Layout (owner sketch, pinned): sticky sections bar → hero with place search → compact drone + Settings bar (Settings open by default) → 3-day hourly strip → swipeable cards Map | Hourly day | Flight windows (3 columns ≥1280 px).

## Direction contract

THESIS: The evening TV weather forecast, made personal: your spot, your hours, your drone. Refuses the category default of grey cards with a blue accent.

OWN-WORLD: Broadcast blue #0B3C8C owns the shell (sections bar, hero band); pale sky field #E9F0F7 below; white wind roundels carrying the 10 m wind number; rounded broadcast sans; status colours (green / amber / red / slate) appear only on status, always with icon + word.

STORY: The pilot sees where they are and the current wind in the hero, picks a drone, scans the strip for Favourable hours, opens an hour to read why, checks windows.

FIRST VIEWPORT: Blue sections bar; blue hero with place name large, search input + submit button, current conditions row with one big wind roundel; drone select + Settings directly under; strip begins above the fold on a 390×844 phone.

FORM: TV Weather Map, position 4 of 7 on the grounded list; seed:01f3a1621ebd231d. Signature move: wind roundels (strip hours and Map card arrow + roundel).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
