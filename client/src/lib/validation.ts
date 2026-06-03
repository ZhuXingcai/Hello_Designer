/**
 * Client-side image file validation.
 * Validates mime type and file size before upload.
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
 * Validates an image file for upload.
 * Checks that the file has a supported mime type and is within the size limit.
 */
export function validateImageFile(file: File): ValidationResult {
  if (!ACCEPTED_MIME_TYPES.includes(file.type as typeof ACCEPTED_MIME_TYPES[number])) {
    return { valid: false, error: '不支持的格式，请使用 JPEG、PNG、GIF 或 WebP' };
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
    return { valid: false, error: '文件超过 10MB 限制，请使用更小的图片' };
  }

  return { valid: true };
}
