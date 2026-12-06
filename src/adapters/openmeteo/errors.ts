export type ProviderError = {
  kind:
    | "network"
    | "timeout"
    | "http"
    | "provider"
    | "schema"
    | "units"
    | "invalid-input";
  message: string;
  status?: number;
};
export type Result<T> =
  { ok: true; value: T } | { ok: false; error: ProviderError };
export function errorResult(
  kind: ProviderError["kind"],
  message: string,
  status?: number,
): Result<never> {
  const bounded = message.slice(0, 200);
  return {
    ok: false,
    error:
      status === undefined
        ? { kind, message: bounded }
        : { kind, message: bounded, status },
  };
}
export async function requestJson(
  url: string,
  fetcher: typeof fetch,
  timeoutMs: number,
): Promise<Result<unknown>> {
  let response: Response;
  try {
    response = await fetcher(url, { signal: AbortSignal.timeout(timeoutMs) });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return errorResult(
      error instanceof Error && error.name === "TimeoutError"
        ? "timeout"
        : "network",
      message,
    );
  }
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = undefined;
  }
  if (!response.ok) {
    const obj = typeof body === "object" && body !== null ? body : {};
    const reason =
      "reason" in obj && typeof obj.reason === "string"
        ? obj.reason
        : `HTTP ${response.status}`;
    return errorResult(
      "error" in obj &&
        obj.error === true &&
        "reason" in obj &&
        typeof obj.reason === "string"
        ? "provider"
        : "http",
      reason,
      response.status,
    );
  }
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    body.error === true &&
    "reason" in body &&
    typeof body.reason === "string"
  )
    return errorResult("provider", body.reason);
  if (body === undefined)
    return errorResult("schema", "Response is not valid JSON");
  return { ok: true, value: body };
}
