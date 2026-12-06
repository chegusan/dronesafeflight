import type { Forecast } from "../domain/weather/types";
import type { Assessment, Status } from "../domain/assessment/types";
import { copy } from "./copy";
import {
  localDate,
  localTime,
  reasonText,
  statusLabel,
  temperatureText,
  windText,
} from "./format";

const heights = [10, 80, 120, 180] as const;
const glyph: Record<Status, string> = {
  favourable: "✓",
  caution: "△",
  unfavourable: "✕",
  insufficient: "?",
};

export default function HourDetail({
  forecast,
  assessment,
  selected,
  unit,
}: {
  forecast: Forecast;
  assessment: Assessment;
  selected: number | null;
  unit: "km/h" | "m/s";
}) {
  const slot = forecast.hourly.find(({ time }) => time === selected);
  const result = assessment.slots.find(({ time }) => time === selected);
  if (!slot || !result)
    return (
      <section className="panel">
        <h2>{copy.hourDetail}</h2>
        <p>{copy.noData}</p>
      </section>
    );
  const reading = (value: { ok: true; value: number } | { ok: false }) =>
    value.ok ? value.value : null;
  return (
    <section className="panel">
      <h2>
        {copy.hourDetail} · {localDate(slot.time, forecast.timezone)}{" "}
        {localTime(slot.time, forecast.timezone)}
      </h2>
      <div className="weather-grid">
        <div>
          <span>{copy.temperature}</span>
          <strong>
            {reading(slot.temperatureC) === null
              ? copy.unavailable
              : temperatureText(reading(slot.temperatureC) ?? 0)}
          </strong>
        </div>
        <div>
          <span>{copy.precipitation}</span>
          <strong>
            {reading(slot.precipitationMm) === null
              ? copy.unavailable
              : `${reading(slot.precipitationMm)} mm`}
          </strong>
        </div>
        <div>
          <span>{copy.visibility}</span>
          <strong>
            {reading(slot.visibilityM) === null
              ? copy.unavailable
              : `${((reading(slot.visibilityM) ?? 0) / 1000).toFixed(1)} km`}
          </strong>
        </div>
      </div>
      <h3>{copy.windByHeight}</h3>
      <table>
        <thead>
          <tr>
            <th>Height</th>
            <th>{copy.wind}</th>
            <th>Direction</th>
            <th>{copy.gust}</th>
          </tr>
        </thead>
        <tbody>
          {heights.map((height) => {
            const speed = slot.windSpeedMps[height];
            const direction = slot.windDirectionDeg[height];
            return (
              <tr key={height}>
                <th>
                  {height} m{height === 180 && <p>{copy.above180}</p>}
                </th>
                <td>
                  {speed.ok ? windText(speed.value, unit) : copy.unavailable}
                </td>
                <td>
                  {direction.ok
                    ? copy.windFrom(direction.value)
                    : copy.unavailable}
                </td>
                <td>
                  {height === 10
                    ? slot.windGusts10mMps.ok
                      ? windText(slot.windGusts10mMps.value, unit)
                      : copy.unavailable
                    : copy.unknownAt(height)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h3>
        {glyph[result.status]} {statusLabel[result.status]}
      </h3>
      <p>{copy.guidance}</p>
      <ul>
        {result.reasons.map((reason, index) => (
          <li key={`${reason.code}-${index}`}>
            {reasonText(reason, assessment.altitudeM)}
          </li>
        ))}
      </ul>
    </section>
  );
}
