import type { Assessment } from "../domain/assessment/types";
import { copy } from "./copy";
import { localTime, reasonText } from "./format";

export default function WindowsPanel({
  assessment,
  timezone,
  profileSelected,
}: {
  assessment: Assessment;
  timezone: string;
  profileSelected: boolean;
}) {
  return (
    <section className="panel" aria-label={copy.windows}>
      <h2>{copy.windows}</h2>
      <p>{copy.hourly}</p>
      <p>{copy.forecastLimitations}</p>
      {profileSelected && assessment.noFavourableWindow && (
        <p>{copy.noFavourableWindow}</p>
      )}
      <ul aria-label={copy.windows}>
        {profileSelected && (
          <>
            {assessment.favourableWindows.map((window) => (
              <li key={`f-${window.start}`}>
                <strong>{copy.favourableWindow}</strong> ·{" "}
                {localTime(window.start, timezone)}–
                {localTime(window.end, timezone)} · {window.slotCount} hours
              </li>
            ))}
            {assessment.pilotReviewWindows.map((window) => (
              <li key={`p-${window.start}`}>
                <strong>{copy.pilotWindow}</strong> ·{" "}
                {localTime(window.start, timezone)}–
                {localTime(window.end, timezone)} · {window.slotCount} hours ·{" "}
                {copy.pilotReview}
                <ul>
                  {window.reasons.map((reason, index) => (
                    <li key={`${reason.code}-${index}`}>
                      {reasonText(reason, assessment.altitudeM)}
                    </li>
                  ))}
                </ul>
                <p>{copy.guidance}</p>
              </li>
            ))}
          </>
        )}
      </ul>
      {profileSelected &&
        assessment.noFavourableWindow &&
        assessment.pilotReviewWindows.length === 0 && (
          <p>No flight windows identified.</p>
        )}
      <p>{copy.guidance}</p>
    </section>
  );
}
