export const MAX_INBOX_CHARACTERS = 1000;

type InboxValidationResult =
  | { valid: true }
  | { valid: false; error: string };

export function validateInboxInput(content: string): InboxValidationResult {
  if (content.length > MAX_INBOX_CHARACTERS) {
    return {
      valid: false,
      error: `Keep it under ${MAX_INBOX_CHARACTERS} characters.`,
    };
  }

  if (content.trim().length === 0) {
    return { valid: false, error: "Inbox cannot be empty." };
  }

  return { valid: true };
}
