import type { Assessment, Status } from "../domain/assessment/types";
import { localHourLabel, statusLabel } from "./format";
import { copy } from "./copy";

const glyph: Record<Status, string> = {
  favourable: "✓",
  caution: "△",
  unfavourable: "✕",
  insufficient: "?",
};

export default function Timeline({
  assessment,
  timezone,
  selected,
  onSelect,
}: {
  assessment: Assessment;
  timezone: string;
  selected: number | null;
  onSelect: (time: number) => void;
}) {
  const slots = new Map(assessment.slots.map((slot) => [slot.time, slot]));
  const start = Math.floor(assessment.now / 3_600_000) * 3_600_000;
  const grid = Array.from(
    { length: 73 },
    (_, index) => start + index * 3_600_000,
  );
  const activeSlots = new Map([...slots].filter(([time]) => time >= start));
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
      <h2>{copy.timeline}</h2>
      <div
        className="timeline"
        role="group"
        aria-label={copy.timeline}
        onKeyDown={(event) => {
          const currentIndex = grid.indexOf(selected ?? start);
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            move(currentIndex, event.key);
          }
        }}
      >
        {grid.map((time, index) => {
          const slot = activeSlots.get(time);
          const label = slot ? statusLabel[slot.status] : copy.noData;
          return (
            <button
              className="timeline-hour"
              id={`hour-${time}`}
              key={time}
              disabled={!slot}
              aria-pressed={selected === time}
              aria-label={`${localHourLabel(time, timezone)} ${label}`}
              onClick={() => slot && onSelect(time)}
              onKeyDown={(event) => {
                if (
                  ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
                ) {
                  event.preventDefault();
                  move(index, event.key);
                }
              }}
            >
              <span>{glyph[slot?.status ?? "insufficient"]}</span>
              <span>{label}</span>
              <small>{localHourLabel(time, timezone)}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
