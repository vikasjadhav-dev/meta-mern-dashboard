import { META_ERROR_CODES } from '../config/meta.config';
import { MetaApiErrorBody }  from '../types/meta.types';
import { logger }            from './logger';

export class MetaApiException extends Error {
  constructor(
    public readonly code:        number,
    public readonly type:        string,
    message:                     string,
    public readonly fbtrace_id?: string,
  ) {
    super(message);
    this.name = 'MetaApiException';
  }
}

export function parseMetaError(err: unknown): MetaApiException | Error {
  const ax = err as { response?: { data?: { error?: MetaApiErrorBody } } };
  if (ax.response?.data?.error) {
    const e = ax.response.data.error;
    logger.error(`Meta API [${e.code}]: ${e.message}`, { fbtrace_id: e.fbtrace_id });
    return new MetaApiException(e.code, e.type, e.message, e.fbtrace_id);
  }
  return err instanceof Error ? err : new Error('Unknown error');
}

export function isTokenExpiredError(err: unknown): boolean {
  if (!(err instanceof MetaApiException)) return false;
  return [
    META_ERROR_CODES.INVALID_TOKEN,
    META_ERROR_CODES.EXPIRED_TOKEN,
    META_ERROR_CODES.TOKEN_EXPIRED_LONG,
    META_ERROR_CODES.INVALID_SESSION,
  ].includes(err.code as never);
}

export function metaErrorMessage(code: number): string {
  const map: Record<number, string> = {
    [META_ERROR_CODES.INVALID_TOKEN]:           'Access token invalid — re-authenticate.',
    [META_ERROR_CODES.EXPIRED_TOKEN]:           'Session expired — log in again.',
    [META_ERROR_CODES.PERMISSION_DENIED]:       'Permission denied for this action.',
    [META_ERROR_CODES.API_TOO_MANY_CALLS]:      'App rate limit reached. Try later.',
    [META_ERROR_CODES.API_USER_TOO_MANY_CALLS]: 'User rate limit reached. Try later.',
    [META_ERROR_CODES.PAGE_PERMISSIONS]:        'Page action permission denied.',
    [META_ERROR_CODES.API_SESSION]:             'Invalid API session.',
  };
  return map[code] ?? 'Unexpected Meta API error.';
}
