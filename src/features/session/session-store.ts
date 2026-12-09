import { File, Paths } from "expo-file-system";

/**
 * Persists the API refresh token in the platform keystore via expo-secure-store
 * (Android Keystore / iOS Keychain). Builds made before that native module existed fall
 * back to the app's private documents directory, and any token found there is migrated
 * into the keystore on first read.
 */
const KEY = "widgetcomposer.session";

type SecureStoreModule = typeof import("expo-secure-store");

/** The native module is absent in builds predating expo-secure-store, so load it lazily. */
function loadSecureStore(): SecureStoreModule | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require("expo-secure-store") as SecureStoreModule;
  } catch {
    return null;
  }
}

const secureStore = loadSecureStore();
const file = () => new File(Paths.document, "api-session.json");

export type StoredSession = { userId: string; refreshToken: string };

function parseSession(value: string | null | undefined): StoredSession | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as Partial<StoredSession>;
    return typeof parsed.userId === "string" && typeof parsed.refreshToken === "string"
      ? { userId: parsed.userId, refreshToken: parsed.refreshToken }
      : null;
  } catch {
    return null;
  }
}

function readLegacy(): { session: StoredSession; raw: string } | null {
  try {
    const legacy = file();
    if (!legacy.exists) return null;
    const raw = legacy.textSync();
    const session = parseSession(raw);
    return session ? { session, raw } : null;
  } catch {
    return null;
  }
}

function dropLegacy(): void {
  try {
    const legacy = file();
    if (legacy.exists) legacy.delete();
  } catch {
    // Nothing to clean up.
  }
}

export function loadSession(): StoredSession | null {
  if (secureStore) {
    try {
      const stored = parseSession(secureStore.getItem(KEY));
      if (stored) return stored;
    } catch {
      // Fall back to the plaintext file (and try to migrate it).
    }
    const legacy = readLegacy();
    if (legacy) {
      try {
        secureStore.setItem(KEY, legacy.raw);
      } catch {
        return legacy.session;
      }
      dropLegacy();
      return legacy.session;
    }
    return null;
  }
  return readLegacy()?.session ?? null;
}

export function saveSession(session: StoredSession): void {
  const raw = JSON.stringify(session);
  if (secureStore) {
    try {
      secureStore.setItem(KEY, raw);
      dropLegacy();
      return;
    } catch (error) {
      // A new anonymous account on next launch is preferable to losing the session now.
      if (__DEV__) console.warn("[session] could not save to the keystore; using a file", error);
    }
  }
  try {
    const target = file();
    if (!target.exists) target.create();
    target.write(raw);
  } catch (error) {
    if (__DEV__) console.warn("[session] could not save", error);
  }
}

export async function clearSession(): Promise<void> {
  if (secureStore) {
    try {
      // Only the async delete is exposed, so await it before a new token is saved.
      await secureStore.deleteItemAsync(KEY);
    } catch {
      // Nothing stored, or the keystore is unavailable.
    }
  }
  dropLegacy();
}
