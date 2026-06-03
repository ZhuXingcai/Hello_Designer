import type { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';

/**
 * Structured error response body.
 */
interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}

/**
 * Global error handling middleware.
 * Catches all unhandled errors and returns a consistent JSON response.
 * Handles Multer-specific errors with user-friendly messages.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log errors in development
  if (process.env.NODE_ENV !== 'production') {
    console.error('[Error]', err.message, err.stack);
  }

  let statusCode = 500;
  let message = '服务器内部错误，请稍后重试';

  // Handle Multer errors
  if (err instanceof MulterError) {
    statusCode = 400;
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        message = '文件超过 10MB 限制，请使用更小的图片';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = '意外的文件字段';
        break;
      case 'LIMIT_FILE_COUNT':
        message = '文件数量超出限制';
        break;
      case 'LIMIT_FIELD_KEY':
      case 'LIMIT_FIELD_VALUE':
      case 'LIMIT_FIELD_COUNT':
      case 'LIMIT_PART_COUNT':
        message = '请求数据超出限制';
        break;
      default:
        message = '文件上传失败';
    }
  }
  // Handle file filter rejection (thrown as a regular Error by multer fileFilter)
  else if (err.message === '不支持的格式，请使用 JPEG、PNG、GIF 或 WebP') {
    statusCode = 400;
    message = err.message;
  }

  const response: ErrorResponse = {
    error: statusCode >= 500 ? 'Internal Server Error' : 'Bad Request',
    message,
    statusCode,
  };

  res.status(statusCode).json(response);
}
