// =============================================================================
//  TokenManager.ts
//  Exchanges short-lived tokens for long-lived ones (~60 days).
//  Persists and retrieves tokens from MongoDB.
// =============================================================================
import { TokenModel }    from '../models/Token';
import { MetaApiClient } from './MetaApiClient';
import { logger }        from '../utils/logger';
import type { LongLivedToken, TokenDebugResponse } from '../types/meta.types';

export class TokenManager {
  /**
   * Exchange a short-lived user token → long-lived (~60 days) and store it.
   */
  static async exchangeAndStore(
    userId:     string,
    shortToken: string,
    scopes:     string[],
  ): Promise<LongLivedToken> {
    logger.info(`Exchanging token for user ${userId}`);
    const client    = new MetaApiClient(shortToken);
    const longToken = await client.exchangeForLongLived(shortToken);
    const expiresAt = new Date(Date.now() + longToken.expires_in * 1000);

    await TokenModel.findOneAndUpdate(
      { userId, tokenType: 'long_lived' },
      { userId, accessToken: longToken.access_token,
        tokenType: 'long_lived', expiresAt, scopes, updatedAt: new Date() },
      { upsert: true, new: true },
    );
    logger.info(`Long-lived token stored for ${userId} — expires ${expiresAt.toISOString()}`);
    return longToken;
  }

  /** Store a page-scoped access token (page tokens do not expire). */
  static async storePageToken(
    userId:    string,
    pageId:    string,
    pageName:  string,
    token:     string,
  ): Promise<void> {
    await TokenModel.findOneAndUpdate(
      { userId, pageId, tokenType: 'page' },
      { userId, pageId, pageName, accessToken: token,
        tokenType: 'page',
        scopes: ['pages_manage_posts', 'pages_read_engagement'],
        updatedAt: new Date() },
      { upsert: true, new: true },
    );
    logger.info(`Page token stored: ${pageName} (${pageId})`);
  }

  static async getUserToken(userId: string): Promise<string | null> {
    const doc = await TokenModel
      .findOne({ userId, tokenType: 'long_lived' })
      .sort({ updatedAt: -1 });
    if (!doc) return null;
    if (doc.expiresAt && doc.expiresAt < new Date()) return null; // expired
    return doc.accessToken;
  }

  static async getPageToken(userId: string, pageId: string): Promise<string | null> {
    const doc = await TokenModel.findOne({ userId, pageId, tokenType: 'page' });
    return doc?.accessToken ?? null;
  }

  static async debugToken(token: string): Promise<TokenDebugResponse> {
    return new MetaApiClient(token).debugToken(token);
  }

  static async revokeAllTokens(userId: string): Promise<void> {
    await TokenModel.deleteMany({ userId });
    logger.info(`All tokens revoked for user ${userId}`);
  }
}
