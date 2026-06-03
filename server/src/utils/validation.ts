/**
 * Server-side image upload validation.
 * Validates mime type and file size.
 */

const ACCEPTED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
] as const;

/** Maximum file size: 10 MB in bytes */
const MAX_FILE_SIZE = 10_485_760;

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates an image upload by checking mime type and file size.
 * Used server-side to re-validate after the client-side check.
 */
export function validateImageUpload(mimeType: string, fileSize: number): ValidationResult {
  if (!ACCEPTED_MIME_TYPES.includes(mimeType as typeof ACCEPTED_MIME_TYPES[number])) {
    return { valid: false, error: '不支持的格式，请使用 JPEG、PNG、GIF 或 WebP' };
  }

  if (fileSize <= 0 || fileSize > MAX_FILE_SIZE) {
    return { valid: false, error: '文件超过 10MB 限制，请使用更小的图片' };
  }

  return { valid: true };
}
