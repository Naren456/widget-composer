/**
 * Runtime configuration supplied by the build environment.
 *
 * EXPO_PUBLIC_* values are embedded in the client bundle; never put secrets here.
 */
function positiveInteger(value: string | undefined, fallback: number): number {
  if (!value || !/^\d+$/.test(value.trim())) return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function normalizeApiBaseUrl(value: string | undefined): string | null {
  const candidate = value?.trim();
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return candidate.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export const runtimeConfig = {
  apiBaseUrl: normalizeApiBaseUrl(process.env.EXPO_PUBLIC_API_URL),
  apiRequestTimeoutMs: positiveInteger(process.env.EXPO_PUBLIC_API_REQUEST_TIMEOUT_MS, 20_000),
  apiGenerationTimeoutMs: positiveInteger(process.env.EXPO_PUBLIC_API_GENERATION_TIMEOUT_MS, 180_000),
} as const;
