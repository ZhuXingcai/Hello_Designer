import { describe, it, expect } from 'vitest';
import { validateImageUpload } from './validation';

describe('validateImageUpload', () => {
  it('accepts valid JPEG with valid size', () => {
    expect(validateImageUpload('image/jpeg', 1024)).toEqual({ valid: true });
  });

  it('accepts valid PNG with valid size', () => {
    expect(validateImageUpload('image/png', 5_000_000)).toEqual({ valid: true });
  });

  it('accepts valid GIF with valid size', () => {
    expect(validateImageUpload('image/gif', 100)).toEqual({ valid: true });
  });

  it('accepts valid WebP with valid size', () => {
    expect(validateImageUpload('image/webp', 10_485_760)).toEqual({ valid: true });
  });

  it('rejects unsupported mime type', () => {
    expect(validateImageUpload('application/pdf', 1024)).toEqual({
      valid: false,
      error: '不支持的格式，请使用 JPEG、PNG、GIF 或 WebP',
    });
  });

  it('rejects text/plain mime type', () => {
    expect(validateImageUpload('text/plain', 500)).toEqual({
      valid: false,
      error: '不支持的格式，请使用 JPEG、PNG、GIF 或 WebP',
    });
  });

  it('rejects file exceeding 10MB', () => {
    expect(validateImageUpload('image/png', 10_485_761)).toEqual({
      valid: false,
      error: '文件超过 10MB 限制，请使用更小的图片',
    });
  });

  it('rejects zero-size file', () => {
    expect(validateImageUpload('image/png', 0)).toEqual({
      valid: false,
      error: '文件超过 10MB 限制，请使用更小的图片',
    });
  });

  it('rejects negative file size', () => {
    expect(validateImageUpload('image/png', -1)).toEqual({
      valid: false,
      error: '文件超过 10MB 限制，请使用更小的图片',
    });
  });
});
