import { describe, expect, it } from "vitest";
import { MAX_INBOX_CHARACTERS, validateInboxInput } from "./inbox";

describe("validateInboxInput", () => {
  it("rejects empty input", () => {
    const result = validateInboxInput("\n  \t");
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toBe("Inbox cannot be empty.");
    }
  });

  it("rejects input over the max length", () => {
    const longInput = "a".repeat(MAX_INBOX_CHARACTERS + 1);
    const result = validateInboxInput(longInput);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toBe(
        `Keep it under ${MAX_INBOX_CHARACTERS} characters.`,
      );
    }
  });

  it("accepts input at the max length", () => {
    const input = "a".repeat(MAX_INBOX_CHARACTERS);
    const result = validateInboxInput(input);
    expect(result.valid).toBe(true);
  });

  it("accepts non-empty input under the max length", () => {
    const result = validateInboxInput("Seminar prep\nPart-time shift");
    expect(result.valid).toBe(true);
  });
});
