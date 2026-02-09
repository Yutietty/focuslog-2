import { describe, expect, it } from "vitest";
import {
  MAX_INBOX_CHARACTERS,
  MAX_INBOX_FILE_BYTES,
  validateInboxFiles,
  validateInboxInput,
} from "./inbox";

describe("validateInboxInput", () => {
  it("rejects empty input", () => {
    const result = validateInboxInput("\n  \t");
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toBe("受信箱は空にできません。");
    }
  });

  it("rejects input over the max length", () => {
    const longInput = "a".repeat(MAX_INBOX_CHARACTERS + 1);
    const result = validateInboxInput(longInput);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toBe(
        `${MAX_INBOX_CHARACTERS}文字以内にしてください。`,
      );
    }
  });

  it("accepts input at the max length", () => {
    const input = "a".repeat(MAX_INBOX_CHARACTERS);
    const result = validateInboxInput(input);
    expect(result.valid).toBe(true);
  });

  it("accepts non-empty input under the max length", () => {
    const result = validateInboxInput("セミナー準備\nアルバイト");
    expect(result.valid).toBe(true);
  });
});

describe("validateInboxFiles", () => {
  it("rejects files over the size limit", () => {
    const result = validateInboxFiles([
      {
        name: "big.pdf",
        size: MAX_INBOX_FILE_BYTES + 1,
        type: "application/pdf",
      },
    ]);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toBe("添付ファイルは1件あたり10MBまでにしてください。");
    }
  });

  it("accepts files under the size limit", () => {
    const result = validateInboxFiles([
      { name: "note.txt", size: MAX_INBOX_FILE_BYTES, type: "text/plain" },
    ]);
    expect(result.valid).toBe(true);
  });
});
