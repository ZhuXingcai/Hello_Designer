import multer from 'multer';
import type { Request } from 'express';

/**
 * Accepted image MIME types for upload.
 */
const ACCEPTED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
] as const;

/** Maximum file size: 10 MB in bytes */
const MAX_FILE_SIZE = 10_485_760;

/**
 * Multer configuration for image uploads.
 * Uses memory storage so files are available as Buffer for processing
 * before being saved to disk by the storage service.
 */
const storage = multer.memoryStorage();

/**
 * File filter that only accepts supported image formats.
 */
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  if (ACCEPTED_MIME_TYPES.includes(file.mimetype as typeof ACCEPTED_MIME_TYPES[number])) {
    cb(null, true);
  } else {
    cb(new Error('不支持的格式，请使用 JPEG、PNG、GIF 或 WebP'));
  }
};

/**
 * Configured multer instance with memory storage, size limit, and file filter.
 */
export const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
  fileFilter,
});

/**
 * Single-file upload middleware for the "file" field.
 * Use in route handlers: router.post('/images', uploadSingle, handler)
 */
export const uploadSingle = upload.single('file');
