import {
  CloudRain,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  Thermometer,
} from "lucide-react";
import type { Assessment } from "../domain/assessment/types";
import type { Forecast, Reading } from "../domain/weather/types";
import { copy } from "./copy";
import {
  localDate,
  localTime,
  reasonText,
  temperatureText,
  windText,
} from "./format";
import StatusMark from "./StatusMark";

const heights = [10, 80, 120, 180] as const;
const reading = (value: Reading) => (value.ok ? value.value : null);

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
      <section className="card-panel hour-detail">
        <h2>{copy.hourDetail}</h2>
        <p>{copy.noData}</p>
      </section>
    );

  // SRS-WEA-003: sunrise/sunset for the selected hour's local date.
  const day = forecast.daily.find(
    ({ date }) =>
      localDate(date, forecast.timezone) ===
      localDate(slot.time, forecast.timezone),
  );
  const sunText = (value: Reading | undefined) =>
    value?.ok ? localTime(value.value, forecast.timezone) : copy.unavailable;
  const metrics = [
    {
      label: copy.temperature,
      value:
        reading(slot.temperatureC) === null
          ? copy.unavailable
          : temperatureText(reading(slot.temperatureC) ?? 0),
      Icon: Thermometer,
    },
    {
      label: copy.precipitation,
      value:
        reading(slot.precipitationMm) === null
          ? copy.unavailable
          : `${reading(slot.precipitationMm)} mm`,
      Icon: CloudRain,
    },
    {
      label: copy.visibility,
      value:
        reading(slot.visibilityM) === null
          ? copy.unavailable
          : `${((reading(slot.visibilityM) ?? 0) / 1000).toFixed(1)} km`,
      Icon: Eye,
    },
    {
      label: copy.gustShort,
      value: slot.windGusts10mMps.ok
        ? windText(slot.windGusts10mMps.value, unit)
        : copy.unavailable,
      Icon: Gauge,
    },
    { label: copy.sunrise, value: sunText(day?.sunrise), Icon: Sunrise },
    { label: copy.sunset, value: sunText(day?.sunset), Icon: Sunset },
  ];

  return (
    <section className="card-panel hour-detail">
      <div className="card-panel-head">
        <div>
          <h2>{copy.hourDetail}</h2>
          <p>
            {localDate(slot.time, forecast.timezone)} ·{" "}
            {localTime(slot.time, forecast.timezone)}
          </p>
        </div>
        <StatusMark status={result.status} />
      </div>
      <div className="card-panel-body">
        <div className="metric-grid">
          {metrics.map(({ label, value, Icon }) => (
            <div className="metric-tile" key={label}>
              <span className="metric-label">
                <Icon aria-hidden="true" />
                {label}
              </span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <div className="wind-table-panel">
          <h3>{copy.windByHeight}</h3>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{copy.height}</th>
                  <th>{copy.wind}</th>
                  <th>{copy.direction}</th>
                  <th>{copy.gust}</th>
                </tr>
              </thead>
              <tbody>
                {heights.map((height) => {
                  const speed = slot.windSpeedMps[height];
                  const direction = slot.windDirectionDeg[height];
                  return (
                    <tr key={height}>
                      <th>{height} m</th>
                      <td>
                        {speed.ok
                          ? windText(speed.value, unit)
                          : copy.unavailable}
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
          </div>
          <p className="table-note">{copy.above180}</p>
        </div>
        <div className="assessment-reasons">
          <StatusMark status={result.status} />
          <ul>
            {result.reasons.map((reason, index) => (
              <li key={`${reason.code}-${index}`}>
                {reasonText(reason, assessment.altitudeM)}
              </li>
            ))}
          </ul>
          <p>{copy.guidance}</p>
        </div>
      </div>
    </section>
  );
}
