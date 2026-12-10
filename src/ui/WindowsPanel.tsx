import { CircleCheck, TriangleAlert } from "lucide-react";
import type { Assessment } from "../domain/assessment/types";
import { copy } from "./copy";
import { localDate, localTime, reasonText } from "./format";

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
    <section className="card-panel windows-panel" aria-label={copy.windows}>
      <div className="card-panel-head">
        <div>
          <h2>{copy.windows}</h2>
          <p>{copy.hourly}</p>
        </div>
      </div>
      <div className="card-panel-body">
        <div className="window-bento">
          <div className="window-stat favourable-stat">
            <CircleCheck aria-hidden="true" />
            <span>{copy.favourableWindows}</span>
            <strong>
              {profileSelected && assessment.noFavourableWindow
                ? copy.noFavourableWindow
                : assessment.favourableWindows.length}
            </strong>
          </div>
          <div className="window-stat pilot-stat">
            <TriangleAlert aria-hidden="true" />
            <span>{copy.pilotWindows}</span>
            <strong>{assessment.pilotReviewWindows.length}</strong>
          </div>
        </div>
        <ul className="window-list" aria-label={copy.windows}>
          {profileSelected && (
            <>
              {assessment.favourableWindows.map((window) => (
                <li
                  key={`f-${window.start}`}
                  className="window-tile favourable-window"
                >
                  <strong>
                    <CircleCheck aria-hidden="true" />
                    {copy.favourableWindow}
                  </strong>
                  <span>
                    {localDate(window.start, timezone)}{" "}
                    {localTime(window.start, timezone)}–
                    {localTime(window.end, timezone)} ·{" "}
                    {copy.hours(window.slotCount)}
                  </span>
                </li>
              ))}
              {assessment.pilotReviewWindows.map((window) => (
                <li
                  key={`p-${window.start}`}
                  className="window-tile pilot-window"
                >
                  <strong>
                    <TriangleAlert aria-hidden="true" />
                    {copy.pilotWindow}
                  </strong>
                  <span>
                    {localDate(window.start, timezone)}{" "}
                    {localTime(window.start, timezone)}–
                    {localTime(window.end, timezone)} ·{" "}
                    {copy.hours(window.slotCount)}
                  </span>
                  <p>{copy.pilotReview}</p>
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
            <p>{copy.noFlightWindows}</p>
          )}
        <p className="panel-guidance">{copy.forecastLimitations}</p>
        <p className="panel-guidance">{copy.guidance}</p>
      </div>
    </section>
  );
}
