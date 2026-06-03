import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** Base directory for uploaded files */
const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

/**
 * Extracts the file extension from the original filename.
 * Falls back to empty string if no extension is found.
 */
function getExtension(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase();
  return ext; // includes the dot, e.g. ".png"
}

/**
 * Saves an image buffer to the filesystem.
 *
 * Files are stored at: /uploads/{weekId}/{date}/{uuid}.{ext}
 *
 * @param file - The image file buffer
 * @param weekId - ISO week identifier, e.g. "2025-W03"
 * @param date - ISO date string, e.g. "2025-01-13"
 * @param originalName - Original filename (used to extract extension)
 * @returns Relative path from the uploads root (e.g. "2025-W03/2025-01-13/abc123.png")
 */
export async function saveImage(
  file: Buffer,
  weekId: string,
  date: string,
  originalName: string
): Promise<string> {
  const ext = getExtension(originalName);
  const filename = `${uuidv4()}${ext}`;
  const relativePath = path.posix.join(weekId, date, filename);
  const absolutePath = path.join(UPLOADS_DIR, weekId, date, filename);

  // Create directories recursively if they don't exist
  await fs.mkdir(path.dirname(absolutePath), { recursive: true });

  // Write the file
  await fs.writeFile(absolutePath, file);

  return relativePath;
}

/**
 * Returns the URL path for serving an uploaded image.
 *
 * @param relativePath - Relative path as stored in the database (e.g. "2025-W03/2025-01-13/abc123.png")
 * @returns URL path for the static file server (e.g. "/uploads/2025-W03/2025-01-13/abc123.png")
 */
export function getImageUrl(relativePath: string): string {
  // Normalize to forward slashes for URL
  const normalized = relativePath.split(path.sep).join('/');
  return `/uploads/${normalized}`;
}

/**
 * Deletes an image file from the filesystem.
 *
 * @param relativePath - Relative path as stored in the database (e.g. "2025-W03/2025-01-13/abc123.png")
 */
export async function deleteImage(relativePath: string): Promise<void> {
  const absolutePath = path.join(UPLOADS_DIR, relativePath);
  await fs.unlink(absolutePath);
}
