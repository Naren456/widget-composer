import Constants from "expo-constants";

import { clearSession, loadSession, saveSession } from "@/features/session/session-store";
import { homeScreenWidgets } from "../../modules/widget-runtime";
import type { WidgetSpec } from "./widget-contract.generated";

export type { WidgetAction, WidgetNode, WidgetPalette, WidgetSpec } from "./widget-contract.generated";

/**
 * Client for the WidgetComposer API (the Express backend in
 * `~/Documents/widget-composer-backend/apps/api`).
 *
 * Base URL: `EXPO_PUBLIC_API_URL` when set — required for release builds. In
 * development it falls back to the machine running the Expo dev server, port 3000, so a
 * phone on the same network (or over `adb reverse`) reaches the backend.
 *
 * Auth: the app creates one anonymous device account per install and sends its
 * short-lived access token with every call; the refresh token is persisted on device.
 */

const TIMEOUT_MS = 20_000;
/** Generation runs a model and can repair its output, so it gets far longer. */
const GENERATE_TIMEOUT_MS = 180_000;
const DEV_API_PORT = 3000;

export function apiBaseUrl(): string | null {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/+$/, "");
  if (!__DEV__) return null;
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:${DEV_API_PORT}` : null;
}

export type ApiFailure = {
  ok: false;
  /** Server error code (e.g. GENERATION_INVALID) or a client-side reason. */
  code: string;
  message: string;
  details: string[];
};

type ApiResult<T> = { ok: true; data: T } | ApiFailure;

const failure = (code: string, message: string, details: string[] = []): ApiFailure => ({ ok: false, code, message, details });

let accessToken: string | null = null;

type SessionResponse = { accessToken: string; expiresIn: number; refreshToken: string; userId: string };

function saveRefreshCredentials(baseUrl: string | null, session: SessionResponse): void {
  if (!baseUrl || !homeScreenWidgets) return;
  homeScreenWidgets.setBackgroundRefreshCredentials(baseUrl, session.userId, session.accessToken, session.refreshToken);
}

type SendResponse = { response: Response; body: unknown } | { error: ApiFailure };

async function send(path: string, init: { method: string; body?: unknown; token?: string | null; timeoutMs?: number }): Promise<SendResponse> {
  const base = apiBaseUrl();
  if (!base) return { error: failure("UNCONFIGURED", "The WidgetComposer API address isn't set (EXPO_PUBLIC_API_URL).") };
  // AbortSignal.timeout is not available on every JS runtime the app ships to, so
  // drive the abort from a timer and treat any abort here as a timeout.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), init.timeoutMs ?? TIMEOUT_MS);
  try {
    const response = await fetch(`${base}${path}`, {
      method: init.method,
      headers: {
        ...(init.body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);
    return { response, body };
  } catch {
    if (controller.signal.aborted) {
      return { error: failure("API_TIMEOUT", `The WidgetComposer API at ${base} didn't respond in time. Check that the backend is running.`) };
    }
    return { error: failure("UNREACHABLE", `Couldn't reach the WidgetComposer API at ${base}. Make sure the backend is running and this device is on the same Wi-Fi network.`) };
  } finally {
    clearTimeout(timer);
  }
}

function asFailure(status: number, body: unknown): ApiFailure {
  const error = (body as { error?: { code?: unknown; message?: unknown; details?: unknown } } | null)?.error;
  const rawDetails = Array.isArray(error?.details) ? error.details : [];
  const details = rawDetails
    .map((detail) => {
      if (typeof detail === "string") return detail;
      if (typeof detail !== "object" || detail === null) return "";
      const entry = detail as { path?: unknown; field?: unknown; message?: unknown };
      const location = typeof entry.path === "string" ? entry.path : typeof entry.field === "string" ? entry.field : undefined;
      const message = typeof entry.message === "string" ? entry.message : undefined;
      return [location, message].filter(Boolean).join(": ");
    })
    .filter(Boolean);
  const code = typeof error?.code === "string" ? error.code : `HTTP_${status}`;
  const message = typeof error?.message === "string" ? error.message : `The API returned ${status}.`;
  return failure(code, message, details);
}

/** Rejects malformed auth responses instead of persisting undefined credentials. */
function readSession(body: unknown): SessionResponse | null {
  if (typeof body !== "object" || body === null) return null;
  const candidate = body as Record<string, unknown>;
  const { accessToken, refreshToken, userId } = candidate;
  if (typeof accessToken !== "string" || !accessToken) return null;
  if (typeof refreshToken !== "string" || !refreshToken) return null;
  if (typeof userId !== "string" || !userId) return null;
  return {
    accessToken,
    refreshToken,
    userId,
    expiresIn: typeof candidate.expiresIn === "number" ? candidate.expiresIn : 0,
  };
}

async function authenticate(): Promise<ApiFailure | null> {
  try {
    const stored = loadSession();
    if (stored) {
      const refreshed = await send("/v1/auth/refresh", {
        method: "POST",
        body: { refreshToken: stored.refreshToken },
      });
      if ("error" in refreshed) return refreshed.error!;
      if (refreshed.response.ok) {
        const session = readSession(refreshed.body);
        if (session) {
          accessToken = session.accessToken;
          saveSession({ userId: session.userId, refreshToken: session.refreshToken });
          saveRefreshCredentials(apiBaseUrl(), session);
          return null;
        }
        // A malformed refresh response means the stored session is unusable.
        await clearSession();
      } else if (refreshed.response.status !== 401) {
        return asFailure(refreshed.response.status, refreshed.body);
      } else {
        await clearSession();
      }
    }

    const created = await send("/v1/auth/device", { method: "POST" });
    if ("error" in created) return created.error!;
    if (!created.response.ok) return asFailure(created.response.status, created.body);

    const session = readSession(created.body);
    if (!session) return failure("AUTH_FAILED", "The WidgetComposer API returned an invalid session.");
    accessToken = session.accessToken;
    saveSession({ userId: session.userId, refreshToken: session.refreshToken });
    saveRefreshCredentials(apiBaseUrl(), session);
    return null;
  } catch (error) {
    return failure("AUTH_FAILED", error instanceof Error ? error.message : "Couldn't sign in to the WidgetComposer API.");
  }
}

let authenticationRequest: Promise<ApiFailure | null> | null = null;

function ensureAuthenticated(): Promise<ApiFailure | null> {
  authenticationRequest ??= authenticate().finally(() => {
    authenticationRequest = null;
  });
  return authenticationRequest;
}

/** Authenticated request. Retries once with a renewed token on 401. Never throws. */
async function call<T>(path: string, init: { method: string; body?: unknown; timeoutMs?: number }): Promise<ApiResult<T>> {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (!accessToken) {
      const authError = await ensureAuthenticated();
      if (authError) return authError;
    }
    const token = accessToken;
    const r = await send(path, { ...init, token });
    if ("error" in r) return r.error!;
    if (r.response.status === 401 && attempt === 0) {
      if (accessToken === token) accessToken = null;
      continue;
    }
    if (!r.response.ok) return asFailure(r.response.status, r.body);
    return { ok: true, data: r.body as T };
  }
  return failure("UNAUTHENTICATED", "Couldn't sign in to the WidgetComposer API.");
}

export type WidgetDataItem = {
  title?: string;
  url?: string;
  repo?: string;
  number?: number;
  author?: string;
  updatedAt?: string;
  imageUrl?: string;
  imageData?: string;
  imageMimeType?: string;
  summary?: string;
  publishedAt?: string;
  sourceName?: string;
};

export type GitHubContributionDay = { date: string; count: number; level: number };
export type GitHubContributionSummary = { total: number; currentStreak: number; longestStreak: number; days: GitHubContributionDay[] };
export type WidgetDataSource = {
  count: number;
  items: WidgetDataItem[];
  contributions?: GitHubContributionSummary;
  metadata?: {
    title: string;
    description: string;
    canonicalUrl: string;
    logoUrl: string;
    headings: string[];
    paragraphs: string[];
    pageText: string;
    truncated?: boolean;
    links: { title: string; url: string; imageUrl?: string }[];
    images: { url: string; alt: string; title: string }[];
    structuredData: { type: string; name: string; headline: string; description: string; url: string; author: string; datePublished: string; keywords: string; imageUrl: string }[];
  };
};
export type WidgetDataMap = Record<string, WidgetDataSource>;

export type WidgetReferenceImage = { mediaType: "image/jpeg" | "image/png" | "image/webp"; base64: string };
export type ImageAsset = {
  id: string;
  prompt: string;
  model: string;
  style: string;
  mediaType: string;
  width: number | null;
  height: number | null;
  createdAt: string;
  imageUrl: string;
};
export type ImageGenerationRequest = {
  prompt: string;
  style: "minimal" | "abstract" | "illustration" | "gradient" | "cyberpunk";
  aspectRatio: "square" | "portrait" | "landscape";
  referenceImage?: WidgetReferenceImage;
};

/** Generates and saves widget-ready artwork without exposing the provider key. */
export function generateImageAsset(input: ImageGenerationRequest): Promise<ApiResult<{ asset: ImageAsset; imageUrl: string; imageData: string }>> {
  return call("/v1/image-generation/generate", {
    method: "POST",
    body: input,
    timeoutMs: GENERATE_TIMEOUT_MS,
  });
}

export function listImageAssets(): Promise<ApiResult<{ assets: ImageAsset[] }>> {
  return call("/v1/image-assets", { method: "GET" });
}

export function getImageAsset(assetId: string): Promise<ApiResult<{ asset: ImageAsset; imageData: string; imageUrl: string }>> {
  return call(`/v1/image-assets/${encodeURIComponent(assetId)}`, { method: "GET" });
}

export function deleteImageAsset(assetId: string): Promise<ApiResult<void>> {
  return call(`/v1/image-assets/${encodeURIComponent(assetId)}`, { method: "DELETE" });
}

export function generateWidget(prompt: string, widgetId?: string, image?: WidgetReferenceImage): Promise<ApiResult<{ spec: WidgetSpec; generationRunId: string }>> {
  return call("/v1/widgets/generate", {
    method: "POST",
    body: { prompt, ...(widgetId ? { widgetId } : {}), ...(image ? { image } : {}) },
    timeoutMs: GENERATE_TIMEOUT_MS,
  });
}

export type DesignReview = { score: number; summary: string; strengths: string[]; improvements: string[] };

/** AI review of a structurally valid widget spec for glanceability, fit, and readability. */
export function validateWidgetDesign(spec: WidgetSpec): Promise<ApiResult<{ valid: true; review: DesignReview }>> {
  return call("/v1/widgets/validate-design", { method: "POST", body: { spec }, timeoutMs: GENERATE_TIMEOUT_MS });
}

export type WidgetComponent = { type: string; description: string; properties: string[] };
export type WidgetDataProvider = { id: string; kind: string; description: string; queries?: string[]; metrics?: string[] };

/** The same allowlisted component registry used by generation and spec validation. */
export function getWidgetComponents(): Promise<ApiResult<{
  schemaVersion: number;
  supportedSchemaVersions: number[];
  components: WidgetComponent[];
  providers: WidgetDataProvider[];
  sizes: ("small" | "medium" | "large")[];
  themes: ("light" | "dark" | "system")[];
  fontFamilies: ("sans" | "serif" | "monospace")[];
  actions: ("open_url" | "open_app" | "refresh")[];
}>> {
  return call("/v1/widgets/components", { method: "GET" });
}

export type SavedWidget = {
  id: string;
  name: string;
  status: "draft" | "published" | "archived";
  currentVersionId: string | null;
  latestVersion: { id: string; versionNumber: number; spec: WidgetSpec } | null;
};
export type WidgetInstance = {
  id: string;
  deviceId: string;
  platformWidgetId: number;
  renderer: string;
  createdAt: string;
};
export type ConnectedAccount = {
  id: string;
  provider: "github";
  status: "active" | "pending" | "failed" | "expired";
  createdAt: string;
};

/** Connected accounts contain status only; provider credentials never reach the app. */
export function listConnectors(): Promise<ApiResult<{ connectors: ConnectedAccount[] }>> {
  return call("/v1/connectors", { method: "GET" });
}

/** Requests a one-time authorization URL from the backend for GitHub OAuth. */
export function connectGitHub(): Promise<ApiResult<{ authorizeUrl: string }>> {
  return call("/v1/connectors/github/connect", { method: "POST" });
}

export function disconnectConnector(connectorId: string): Promise<ApiResult<void>> {
  return call(`/v1/connectors/${encodeURIComponent(connectorId)}`, { method: "DELETE" });
}

/** Saves a generated spec as a new widget (version 1). */
export function saveWidget(spec: WidgetSpec, generationRunId?: string): Promise<ApiResult<SavedWidget>> {
  return call("/v1/widgets", { method: "POST", body: { spec, generationRunId } });
}

/** Saves a generated follow-up as a new version of the active widget. */
export function saveWidgetVersion(widgetId: string, spec: WidgetSpec, generationRunId?: string): Promise<ApiResult<{ id: string; versionNumber: number }>> {
  return call(`/v1/widgets/${encodeURIComponent(widgetId)}/versions`, { method: "POST", body: { spec, generationRunId } });
}

export function getWidget(widgetId: string): Promise<ApiResult<SavedWidget>> {
  return call(`/v1/widgets/${encodeURIComponent(widgetId)}`, { method: "GET" });
}

export function listWidgets(): Promise<ApiResult<{ widgets: SavedWidget[] }>> {
  return call("/v1/widgets", { method: "GET" });
}

export function publishWidgetVersion(widgetId: string, versionId: string): Promise<ApiResult<SavedWidget>> {
  return call(`/v1/widgets/${encodeURIComponent(widgetId)}/publish`, { method: "POST", body: { versionId } });
}

/** Live data when an account is connected, otherwise sample data flagged `sample: true`. */
export function previewData(spec: WidgetSpec): Promise<ApiResult<{ data: WidgetDataMap; sample: boolean }>> {
  return call("/v1/widgets/preview-data", { method: "POST", body: { spec } });
}

/** Cached data for a saved widget; fails with CONNECTOR_REQUIRED until GitHub is connected. */
export function widgetData(widgetId: string, options: { refresh?: boolean } = {}): Promise<ApiResult<{ data: WidgetDataMap | null; lastError: string | null }>> {
  const query = options.refresh ? "?refresh=true" : "";
  return call(`/v1/widgets/${widgetId}/data${query}`, { method: "GET" });
}

export function registerWidgetInstance(
  widgetId: string,
  input: { deviceId: string; platformWidgetId: number; renderer: string },
): Promise<ApiResult<WidgetInstance>> {
  return call(`/v1/widgets/${encodeURIComponent(widgetId)}/instances`, { method: "POST", body: input });
}

/** Removes a placement by its stable installation and platform IDs; repeated calls are safe. */
export function removeWidgetInstance(
  widgetId: string,
  input: { deviceId: string; platformWidgetId: number },
): Promise<ApiResult<void>> {
  return call(`/v1/widgets/${encodeURIComponent(widgetId)}/instances`, { method: "DELETE", body: input });
}
