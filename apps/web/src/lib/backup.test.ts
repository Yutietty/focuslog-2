import { beforeEach, describe, expect, it } from "vitest";
import { clearData, exportData, importData, validateImport } from "./backup";

const APP_PREFIX = "lifedraft:";

function createStorage(initial: Record<string, string> = {}): Storage {
  let store = { ...initial };
  return {
    get length() {
      return Object.keys(store).length;
    },
    clear() {
      store = {};
    },
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    removeItem(key: string) {
      delete store[key];
    },
    setItem(key: string, value: string) {
      store[key] = value;
    },
  };
}

function setLocalStorage(storage: Storage) {
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
}

beforeEach(() => {
  setLocalStorage(createStorage());
});

describe("exportData", () => {
  it("returns the expected envelope fields", () => {
    setLocalStorage(
      createStorage({
        [`${APP_PREFIX}inbox`]: "entry-1",
        "other:key": "ignore",
      })
    );

    const result = exportData();

    expect(result.schemaVersion).toBe("v1");
    expect(result.exportedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(result.payload.localStorage).toEqual({
      [`${APP_PREFIX}inbox`]: "entry-1",
    });
  });
});

describe("validateImport", () => {
  it("rejects malformed JSON", () => {
    const result = validateImport("{bad json");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("Invalid JSON.");
    }
  });

  it("rejects the wrong schemaVersion", () => {
    const result = validateImport({
      schemaVersion: "v2",
      exportedAt: new Date().toISOString(),
      payload: { localStorage: {} },
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("Unsupported schema version.");
    }
  });
});

describe("importData", () => {
  it("writes storage from the backup and removes existing keys", () => {
    setLocalStorage(
      createStorage({
        [`${APP_PREFIX}old`]: "stale",
        "other:key": "keep",
      })
    );

    const backup = {
      schemaVersion: "v1",
      exportedAt: "2024-01-01T00:00:00.000Z",
      payload: {
        localStorage: {
          [`${APP_PREFIX}fresh`]: "new-value",
        },
      },
    };

    const result = importData(backup);

    expect(result.ok).toBe(true);
    expect(globalThis.localStorage.getItem(`${APP_PREFIX}old`)).toBeNull();
    expect(globalThis.localStorage.getItem(`${APP_PREFIX}fresh`)).toBe(
      "new-value"
    );
    expect(globalThis.localStorage.getItem("other:key")).toBe("keep");
  });

  it("handles missing fields safely", () => {
    setLocalStorage(
      createStorage({
        [`${APP_PREFIX}old`]: "stale",
      })
    );

    const result = importData({ schemaVersion: "v1" });

    expect(result.ok).toBe(false);
    expect(globalThis.localStorage.getItem(`${APP_PREFIX}old`)).toBe("stale");
  });
});

describe("clearData", () => {
  it("clears only app namespace keys", () => {
    setLocalStorage(
      createStorage({
        [`${APP_PREFIX}one`]: "1",
        "other:key": "keep",
      })
    );

    const cleared = clearData();

    expect(cleared).toBe(1);
    expect(globalThis.localStorage.getItem(`${APP_PREFIX}one`)).toBeNull();
    expect(globalThis.localStorage.getItem("other:key")).toBe("keep");
  });
});
