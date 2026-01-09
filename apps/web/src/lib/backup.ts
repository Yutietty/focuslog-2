// Local-only data is stored under this prefix to isolate app keys for backup/restore.
const APP_STORAGE_PREFIX = "lifedraft:";
const SCHEMA_VERSION = "v1";

export type BackupEnvelope = {
  schemaVersion: typeof SCHEMA_VERSION;
  exportedAt: string;
  payload: {
    localStorage: Record<string, string>;
  };
};

export type ImportSummary = {
  schemaVersion: string;
  exportedAt: string;
  keyCount: number;
};

export type ValidationResult =
  | { ok: true; summary: ImportSummary }
  | { ok: false; error: string };

export type ImportResult =
  | { ok: true; restoredKeys: string[] }
  | { ok: false; error: string };

type ParseResult =
  | { ok: true; envelope: BackupEnvelope; summary: ImportSummary }
  | { ok: false; error: string };

function getStorage(): Storage {
  if (typeof globalThis.localStorage === "undefined") {
    throw new Error("Local storage is unavailable.");
  }
  return globalThis.localStorage;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseJsonInput(
  input: unknown
): { ok: true; value: unknown } | { ok: false; error: string } {
  if (typeof input === "string") {
    try {
      return { ok: true, value: JSON.parse(input) };
    } catch {
      return { ok: false, error: "Invalid JSON." };
    }
  }
  return { ok: true, value: input };
}

function getPrefixedKeys(storage: Storage): string[] {
  const keys: string[] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key && key.startsWith(APP_STORAGE_PREFIX)) {
      keys.push(key);
    }
  }
  return keys.sort();
}

function getStoragePayload(storage: Storage): Record<string, string> {
  const payload: Record<string, string> = {};
  for (const key of getPrefixedKeys(storage)) {
    const value = storage.getItem(key);
    if (value !== null) {
      payload[key] = value;
    }
  }
  return payload;
}

function parseBackup(input: unknown): ParseResult {
  const parsed = parseJsonInput(input);
  if (!parsed.ok) {
    return parsed;
  }

  if (!isRecord(parsed.value)) {
    return { ok: false, error: "Backup must be an object." };
  }

  const schemaVersion = parsed.value.schemaVersion;
  if (schemaVersion !== SCHEMA_VERSION) {
    return { ok: false, error: "Unsupported schema version." };
  }

  const exportedAt = parsed.value.exportedAt;
  if (typeof exportedAt !== "string") {
    return { ok: false, error: "exportedAt must be a string." };
  }

  const payload = parsed.value.payload;
  if (!isRecord(payload)) {
    return { ok: false, error: "payload must be an object." };
  }

  const localStoragePayload = payload.localStorage;
  if (!isRecord(localStoragePayload)) {
    return { ok: false, error: "payload.localStorage must be an object." };
  }

  const entries: Record<string, string> = {};
  for (const [key, value] of Object.entries(localStoragePayload)) {
    if (!key.startsWith(APP_STORAGE_PREFIX)) {
      return { ok: false, error: "Backup contains unsupported keys." };
    }
    if (typeof value !== "string") {
      return { ok: false, error: "Backup values must be strings." };
    }
    entries[key] = value;
  }

  const summary: ImportSummary = {
    schemaVersion,
    exportedAt,
    keyCount: Object.keys(entries).length,
  };

  return {
    ok: true,
    envelope: {
      schemaVersion: SCHEMA_VERSION,
      exportedAt,
      payload: {
        localStorage: entries,
      },
    },
    summary,
  };
}

export function exportData(): BackupEnvelope {
  const storage = getStorage();
  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    payload: {
      localStorage: getStoragePayload(storage),
    },
  };
}

export function validateImport(json: unknown): ValidationResult {
  const parsed = parseBackup(json);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }
  return { ok: true, summary: parsed.summary };
}

export function importData(json: unknown): ImportResult {
  const parsed = parseBackup(json);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }

  let storage: Storage;
  try {
    storage = getStorage();
  } catch {
    return { ok: false, error: "Local storage is unavailable." };
  }

  for (const key of getPrefixedKeys(storage)) {
    storage.removeItem(key);
  }

  const restoredKeys = Object.keys(parsed.envelope.payload.localStorage).sort();
  for (const key of restoredKeys) {
    storage.setItem(key, parsed.envelope.payload.localStorage[key]);
  }

  return { ok: true, restoredKeys };
}

export function clearData(): number {
  const storage = getStorage();
  const keys = getPrefixedKeys(storage);
  for (const key of keys) {
    storage.removeItem(key);
  }
  return keys.length;
}
