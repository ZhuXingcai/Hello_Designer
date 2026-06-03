import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { saveImage, getImageUrl, deleteImage } from './storage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

// Track created files/dirs for cleanup
const createdPaths: string[] = [];

describe('storage service', () => {
  afterEach(async () => {
    // Clean up created test files and directories
    for (const p of createdPaths.reverse()) {
      try {
        const stat = await fs.stat(p);
        if (stat.isDirectory()) {
          await fs.rmdir(p);
        } else {
          await fs.unlink(p);
        }
      } catch {
        // ignore cleanup errors
      }
    }
    createdPaths.length = 0;
  });

  describe('saveImage', () => {
    it('should save a file and return a relative path', async () => {
      const buffer = Buffer.from('fake image data');
      const weekId = '2025-W03';
      const date = '2025-01-13';
      const originalName = 'screenshot.png';

      const relativePath = await saveImage(buffer, weekId, date, originalName);

      // Track for cleanup
      const absolutePath = path.join(UPLOADS_DIR, relativePath);
      createdPaths.push(absolutePath);
      createdPaths.push(path.join(UPLOADS_DIR, weekId, date));
      createdPaths.push(path.join(UPLOADS_DIR, weekId));

      // Verify path structure
      expect(relativePath).toMatch(/^2025-W03\/2025-01-13\/[a-f0-9-]+\.png$/);

      // Verify file exists and has correct content
      const content = await fs.readFile(absolutePath);
      expect(content.toString()).toBe('fake image data');
    });

    it('should preserve the original file extension', async () => {
      const buffer = Buffer.from('fake jpeg data');
      const weekId = '2025-W03';
      const date = '2025-01-14';
      const originalName = 'photo.jpeg';

      const relativePath = await saveImage(buffer, weekId, date, originalName);

      // Track for cleanup
      const absolutePath = path.join(UPLOADS_DIR, relativePath);
      createdPaths.push(absolutePath);
      createdPaths.push(path.join(UPLOADS_DIR, weekId, date));
      createdPaths.push(path.join(UPLOADS_DIR, weekId));

      expect(relativePath).toMatch(/\.jpeg$/);
    });

    it('should generate unique filenames (UUID)', async () => {
      const buffer = Buffer.from('data');
      const weekId = '2025-W03';
      const date = '2025-01-13';

      const path1 = await saveImage(buffer, weekId, date, 'a.png');
      const path2 = await saveImage(buffer, weekId, date, 'b.png');

      // Track for cleanup
      createdPaths.push(path.join(UPLOADS_DIR, path1));
      createdPaths.push(path.join(UPLOADS_DIR, path2));
      createdPaths.push(path.join(UPLOADS_DIR, weekId, date));
      createdPaths.push(path.join(UPLOADS_DIR, weekId));

      expect(path1).not.toBe(path2);
    });

    it('should create directories recursively', async () => {
      const buffer = Buffer.from('data');
      const weekId = '2025-W99';
      const date = '2025-12-31';

      const relativePath = await saveImage(buffer, weekId, date, 'test.webp');

      // Track for cleanup
      const absolutePath = path.join(UPLOADS_DIR, relativePath);
      createdPaths.push(absolutePath);
      createdPaths.push(path.join(UPLOADS_DIR, weekId, date));
      createdPaths.push(path.join(UPLOADS_DIR, weekId));

      // Verify directory was created
      const dirStat = await fs.stat(path.join(UPLOADS_DIR, weekId, date));
      expect(dirStat.isDirectory()).toBe(true);
    });
  });

  describe('getImageUrl', () => {
    it('should return a URL path prefixed with /uploads/', () => {
      const url = getImageUrl('2025-W03/2025-01-13/abc123.png');
      expect(url).toBe('/uploads/2025-W03/2025-01-13/abc123.png');
    });

    it('should handle different file extensions', () => {
      const url = getImageUrl('2025-W10/2025-03-05/def456.webp');
      expect(url).toBe('/uploads/2025-W10/2025-03-05/def456.webp');
    });
  });

  describe('deleteImage', () => {
    it('should delete an existing file', async () => {
      // First create a file to delete
      const buffer = Buffer.from('to be deleted');
      const weekId = '2025-W03';
      const date = '2025-01-15';
      const relativePath = await saveImage(buffer, weekId, date, 'delete-me.png');

      // Track directory for cleanup (file will be deleted by the test)
      createdPaths.push(path.join(UPLOADS_DIR, weekId, date));
      createdPaths.push(path.join(UPLOADS_DIR, weekId));

      // Verify file exists
      const absolutePath = path.join(UPLOADS_DIR, relativePath);
      const stat = await fs.stat(absolutePath);
      expect(stat.isFile()).toBe(true);

      // Delete it
      await deleteImage(relativePath);

      // Verify file no longer exists
      await expect(fs.stat(absolutePath)).rejects.toThrow();
    });

    it('should throw when file does not exist', async () => {
      await expect(
        deleteImage('nonexistent/path/file.png')
      ).rejects.toThrow();
    });
  });
});
