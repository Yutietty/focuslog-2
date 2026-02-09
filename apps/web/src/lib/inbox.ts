export const MAX_INBOX_CHARACTERS = 1000;
export const MAX_INBOX_FILE_BYTES = 10 * 1024 * 1024;

export type AttachmentLike = {
  name: string;
  size: number;
  type?: string | null;
};

type InboxValidationResult =
  | { valid: true }
  | { valid: false; error: string };

export function validateInboxInput(content: string): InboxValidationResult {
  if (content.length > MAX_INBOX_CHARACTERS) {
    return {
      valid: false,
      error: `${MAX_INBOX_CHARACTERS}文字以内にしてください。`,
    };
  }

  if (content.trim().length === 0) {
    return { valid: false, error: "受信箱は空にできません。" };
  }

  return { valid: true };
}

export function validateInboxFiles(
  files: AttachmentLike[],
): InboxValidationResult {
  for (const file of files) {
    if (file.size > MAX_INBOX_FILE_BYTES) {
      return {
        valid: false,
        error: `添付ファイルは1件あたり${Math.floor(
          MAX_INBOX_FILE_BYTES / (1024 * 1024),
        )}MBまでにしてください。`,
      };
    }
  }

  return { valid: true };
}
