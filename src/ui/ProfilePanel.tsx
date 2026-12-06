import type { DroneProfile, UserLimits } from "../domain/drone/profiles";
import { validateProfile } from "../domain/drone/profiles";
import type { AltitudeM, EffectiveLimits } from "../domain/assessment/types";
import { DEFAULT_LIMITS, effectiveLimits } from "../domain/assessment/limits";
import { copy } from "./copy";
import { useState } from "react";

export default function ProfilePanel({
  profiles,
  profile,
  onProfile,
  altitude,
  onAltitude,
  daylight,
  onDaylight,
  onLimits,
  defaults,
}: {
  profiles: readonly DroneProfile[];
  profile: DroneProfile | null;
  onProfile: (value: DroneProfile | null) => void;
  altitude: AltitudeM;
  onAltitude: (value: AltitudeM) => void;
  daylight: boolean;
  onDaylight: (value: boolean) => void;
  onLimits: (value: UserLimits) => void;
  defaults: EffectiveLimits;
}) {
  const validation = profile ? validateProfile(profile) : { ok: true as const };
  const [values, setValues] = useState<Record<string, string>>({});
  const update = (key: keyof UserLimits, raw: string, factor = 1) => {
    if (!profile) return;
    const value = raw === "" ? undefined : Number(raw) / factor;
    onLimits({ ...profile.userLimits, [key]: value });
  };
  return (
    <section className="panel">
      <h2>{copy.profile}</h2>
      <label>
        {copy.profile}
        <select
          aria-label={copy.profile}
          value={profile?.id ?? ""}
          onChange={(event) => {
            setValues({});
            onProfile(
              profiles.find(({ id }) => id === event.target.value) ?? null,
            );
          }}
        >
          <option value="">{copy.selectProfile}</option>
          {profiles.map(({ id, model }) => (
            <option key={id} value={id}>
              {model}
            </option>
          ))}
        </select>
      </label>
      <label>
        {copy.altitude}
        <select
          aria-label={copy.altitude}
          value={altitude}
          onChange={(event) => {
            const value = Number(event.target.value);
            if (value === 10 || value === 80 || value === 120)
              onAltitude(value);
          }}
        >
          <option value="10">10 m</option>
          <option value="80">80 m</option>
          <option value="120">120 m</option>
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={daylight}
          onChange={(event) => onDaylight(event.target.checked)}
        />
        {copy.daylight}
      </label>
      {profile && (
        <>
          <section>
            <h3>{copy.manufacturerFacts}</h3>
            {profile.facts.map((fact) => (
              <p key={fact.label}>
                {fact.label}: {fact.value} ·{" "}
                <a href={fact.sourceUrl} target="_blank" rel="noreferrer">
                  Manufacturer source
                </a>{" "}
                · reviewed {fact.reviewed}
              </p>
            ))}
            <p>Water resistance: {profile.waterResistance}</p>
          </section>
          <section>
            <h3>{copy.productDefaults}</h3>
            <p>{copy.defaultsDescription}</p>
            <p>
              Wind: {20} km/h caution, {30} km/h unfavourable; gust: {25} km/h
              caution, {35} km/h unfavourable.
            </p>
            <p>
              Current effective bounds: wind{" "}
              {effectiveLimits(profile.userLimits).windUnfavMps.toFixed(2)} m/s;
              gust {effectiveLimits(profile.userLimits).gustUnfavMps.toFixed(2)}{" "}
              m/s. Default wind bound: {DEFAULT_LIMITS.windUnfavMps.toFixed(2)}{" "}
              m/s.
            </p>
            <p>
              Effective bounds: wind {defaults.windUnfavMps.toFixed(2)} m/s;
              gust {defaults.gustUnfavMps.toFixed(2)} m/s; temperature{" "}
              {defaults.tempUnfavBelowC} to {defaults.tempUnfavAboveC} °C.
            </p>
          </section>
          <section>
            <h3>{copy.yourLimits}</h3>
            <label>
              {copy.limitWind}
              <input
                type="number"
                value={
                  values.sustainedWindMaxMps ??
                  (profile.userLimits.sustainedWindMaxMps === undefined
                    ? ""
                    : String(profile.userLimits.sustainedWindMaxMps * 3.6))
                }
                onChange={(event) => {
                  setValues({
                    ...values,
                    sustainedWindMaxMps: event.target.value,
                  });
                  update("sustainedWindMaxMps", event.target.value, 3.6);
                }}
              />
            </label>
            <label>
              {copy.limitGust}
              <input
                type="number"
                value={
                  values.gustMaxMps ??
                  (profile.userLimits.gustMaxMps === undefined
                    ? ""
                    : String(profile.userLimits.gustMaxMps * 3.6))
                }
                onChange={(event) => {
                  setValues({ ...values, gustMaxMps: event.target.value });
                  update("gustMaxMps", event.target.value, 3.6);
                }}
              />
            </label>
            <label>
              {copy.limitMinTemp}
              <input
                type="number"
                value={profile.userLimits.minTempC ?? ""}
                onChange={(event) => update("minTempC", event.target.value)}
              />
            </label>
            <label>
              {copy.limitMaxTemp}
              <input
                type="number"
                value={profile.userLimits.maxTempC ?? ""}
                onChange={(event) => update("maxTempC", event.target.value)}
              />
            </label>
            {!validation.ok && (
              <div role="alert">
                <p>{copy.profileInvalid}</p>
                <ul>
                  {validation.problems.map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </>
      )}
    </section>
  );
}
