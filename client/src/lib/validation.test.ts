import { describe, it, expect } from 'vitest';
import { validateImageFile } from './validation';

function createMockFile(type: string, size: number): File {
  const buffer = new ArrayBuffer(size > 0 ? size : 0);
  return new File([buffer], 'test-image.png', { type });
}

describe('validateImageFile', () => {
  it('accepts a valid JPEG file', () => {
    const file = createMockFile('image/jpeg', 1024);
    expect(validateImageFile(file)).toEqual({ valid: true });
  });

  it('accepts a valid PNG file', () => {
    const file = createMockFile('image/png', 5_000_000);
    expect(validateImageFile(file)).toEqual({ valid: true });
  });

  it('accepts a valid GIF file', () => {
    const file = createMockFile('image/gif', 100);
    expect(validateImageFile(file)).toEqual({ valid: true });
  });

  it('accepts a valid WebP file', () => {
    const file = createMockFile('image/webp', 10_485_760);
    expect(validateImageFile(file)).toEqual({ valid: true });
  });

  it('rejects unsupported mime type', () => {
    const file = createMockFile('application/pdf', 1024);
    expect(validateImageFile(file)).toEqual({
      valid: false,
      error: '不支持的格式，请使用 JPEG、PNG、GIF 或 WebP',
    });
  });

  it('rejects file exceeding 10MB', () => {
    const file = createMockFile('image/png', 10_485_761);
    expect(validateImageFile(file)).toEqual({
      valid: false,
      error: '文件超过 10MB 限制，请使用更小的图片',
    });
  });

  it('rejects zero-size file', () => {
    const file = createMockFile('image/png', 0);
    expect(validateImageFile(file)).toEqual({
      valid: false,
      error: '文件超过 10MB 限制，请使用更小的图片',
    });
  });
});
