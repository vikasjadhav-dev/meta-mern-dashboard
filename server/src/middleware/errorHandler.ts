import { Request, Response, NextFunction } from 'express';
import { MetaApiException, getMetaErrorMessage } from '../utils/metaErrors';
import { logger } from '../utils/logger';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  logger.error('Unhandled error:', { message: err.message, stack: err.stack });

  if (err instanceof MetaApiException) {
    res.status(400).json({
      error: {
        message: getMetaErrorMessage(err.code),
        detail: err.message,
        code: err.code,
        subcode: err.subcode,
        type: err.type,
        fbtrace_id: err.fbtrace_id,
        is_meta_error: true,
      },
    });
    return;
  }

  res.status(500).json({
    error: {
      message: 'Internal server error',
      detail: process.env.NODE_ENV === 'development' ? err.message : undefined,
    },
  });
}
