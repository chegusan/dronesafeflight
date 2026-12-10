import {
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Navigation,
} from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import type { Assessment } from "../domain/assessment/types";
import type { Forecast } from "../domain/weather/types";
import { copy } from "./copy";
import {
  localDate,
  localHourLabel,
  localTime,
  statusLabel,
  temperatureText,
  windNumber,
} from "./format";
import StatusMark from "./StatusMark";

export default function Timeline({
  forecast,
  assessment,
  timezone,
  selected,
  unit,
  onSelect,
}: {
  forecast: Forecast;
  assessment: Assessment;
  timezone: string;
  selected: number | null;
  unit: "km/h" | "m/s";
  onSelect: (time: number) => void;
}) {
  const timeline = useRef<HTMLDivElement>(null);
  const start = Math.floor(assessment.now / 3_600_000) * 3_600_000;
  const grid = useMemo(
    () => Array.from({ length: 73 }, (_, index) => start + index * 3_600_000),
    [start],
  );
  const slots = new Map(assessment.slots.map((slot) => [slot.time, slot]));
  const weather = new Map(forecast.hourly.map((slot) => [slot.time, slot]));
  const activeSlots = new Map([...slots].filter(([time]) => time >= start));
  const days = [...new Set(grid.map((time) => localDate(time, timezone)))]
    .slice(0, 4)
    .map((label) => ({
      label,
      time: grid.find((time) => localDate(time, timezone) === label) ?? start,
    }));

  function scrollToHour(time: number) {
    const root = timeline.current;
    const card = document.getElementById(`hour-${time}`);
    if (!root || !card) return;
    root.scrollTo({
      left: card.offsetLeft - (root.clientWidth - card.clientWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  useEffect(() => {
    if (selected !== null) scrollToHour(selected);
  }, [selected]);

  useEffect(() => {
    const root = timeline.current;
    if (!root) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const max = root.scrollWidth - root.clientWidth;
      if (
        max <= 0 ||
        (event.deltaY < 0 && root.scrollLeft <= 0) ||
        (event.deltaY > 0 && root.scrollLeft >= max - 1)
      )
        return;
      event.preventDefault();
      root.scrollLeft += event.deltaY;
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, []);

  function scrollTimeline(direction: -1 | 1) {
    const root = timeline.current;
    if (!root) return;
    root.scrollBy({
      left: root.clientWidth * 0.8 * direction,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  function move(index: number, key: string) {
    const target =
      key === "Home"
        ? 0
        : key === "End"
          ? grid.length - 1
          : index + (key === "ArrowLeft" ? -1 : 1);
    const bounded = Math.max(0, Math.min(grid.length - 1, target));
    for (
      let next = bounded;
      next >= 0 && next < grid.length;
      next += key === "ArrowLeft" ? -1 : 1
    ) {
      const time = grid[next];
      if (time !== undefined && activeSlots.has(time)) {
        onSelect(time);
        document.getElementById(`hour-${time}`)?.focus();
        break;
      }
    }
  }

  return (
    <section className="timeline-section">
      <div className="timeline-heading">
        <h2>{copy.timeline}</h2>
        <div className="day-chips">
          {days.map((day) => (
            <button
              key={day.label}
              type="button"
              onClick={() => scrollToHour(day.time)}
            >
              {day.label}
            </button>
          ))}
        </div>
      </div>
      <div className="timeline-strip-wrap">
        <button
          className="timeline-arrow timeline-arrow-left"
          type="button"
          aria-label={copy.earlierHours}
          onClick={() => scrollTimeline(-1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <div
          ref={timeline}
          className="timeline"
          role="group"
          aria-label={copy.timeline}
          onKeyDown={(event) => {
            const currentIndex = grid.indexOf(selected ?? start);
            if (
              ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
            ) {
              event.preventDefault();
              move(currentIndex, event.key);
            }
          }}
        >
          {grid.map((time, index) => {
            const result = activeSlots.get(time);
            const slot = weather.get(time);
            const label = result ? statusLabel[result.status] : copy.noData;
            const expanded = selected === time;
            const speed = slot?.windSpeedMps[10];
            const direction = slot?.windDirectionDeg[10];
            return (
              <button
                className="timeline-hour"
                id={`hour-${time}`}
                key={time}
                disabled={!result}
                aria-pressed={expanded}
                aria-label={`${localHourLabel(time, timezone)} ${label}`}
                onClick={() => result && onSelect(time)}
                onKeyDown={(event) => {
                  if (
                    ["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                      event.key,
                    )
                  ) {
                    event.preventDefault();
                    move(index, event.key);
                  }
                }}
              >
                <span className="timeline-collapsed-time">
                  {localTime(time, timezone)}
                </span>
                <span className="timeline-collapsed-wind">
                  {speed?.ok ? windNumber(speed.value, unit) : "—"}{" "}
                  <small>{unit}</small>
                </span>
                <div className="timeline-card-content">
                  <div className="timeline-card-head">
                    <span>
                      <strong>{localTime(time, timezone)}</strong>
                      <small>{localDate(time, timezone)}</small>
                    </span>
                    {result ? (
                      <StatusMark status={result.status} compact={!expanded} />
                    ) : (
                      <span className="status-mark" data-status="insufficient">
                        <CircleHelp aria-hidden="true" />
                        <span className="sr-only">{copy.noData}</span>
                      </span>
                    )}
                  </div>
                  <div className="timeline-readings">
                    <span className="wind-roundel">
                      {speed?.ok ? windNumber(speed.value, unit) : "—"}
                      <small>{unit}</small>
                      {direction?.ok && (
                        <Navigation
                          aria-hidden="true"
                          style={{
                            transform: `rotate(${direction.value + 180}deg)`,
                          }}
                        />
                      )}
                    </span>
                    <span>
                      <small>{copy.temperature}</small>
                      <strong>
                        {slot?.temperatureC.ok
                          ? temperatureText(slot.temperatureC.value)
                          : copy.unavailable}
                      </strong>
                    </span>
                    <span>
                      <small>{copy.precipitation}</small>
                      <strong>
                        {slot?.precipitationMm.ok
                          ? `${slot.precipitationMm.value} mm`
                          : copy.unavailable}
                      </strong>
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <button
          className="timeline-arrow timeline-arrow-right"
          type="button"
          aria-label={copy.laterHours}
          onClick={() => scrollTimeline(1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
