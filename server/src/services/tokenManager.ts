import { TokenModel } from "../models/Token";
import { MetaApiClient, exchangeShortTokenForLong } from "./metaApiClient";
import { logger } from "../utils/logger";
import type {
  StoredToken,
  LongLivedToken,
  TokenDebugResponse,
} from "../types/meta.types";

// ─── Token Manager ────────────────────────────────────────────────────────────
// Responsible for:
// 1. Exchanging short-lived tokens for long-lived tokens
// 2. Storing tokens in MongoDB
// 3. Retrieving and validating stored tokens
// 4. Providing token debug information

export class TokenManager {
  /**
   * Exchange a short-lived user access token for a long-lived one (60 days)
   * and persist to database.
   */
  static async exchangeAndStore(
    userId: string,
    shortToken: string,
    scopes: string[],
  ): Promise<LongLivedToken> {
    logger.info(`Exchanging short-lived token for user ${userId}`);

    try {
      const longLivedToken = await exchangeShortTokenForLong(shortToken);
      // Use a fallback of 60 days if expires_in is missing
      const seconds = longLivedToken.expires_in || 60 * 24 * 60 * 60;
      const expiresAt = new Date(Date.now() + seconds * 1000);

      // const expiresAt = new Date(Date.now() + longLivedToken.expires_in * 1000);

      // Upsert the token in DB
      await TokenModel.findOneAndUpdate(
        { userId, tokenType: "long_lived" },
        {
          userId,
          accessToken: longLivedToken.access_token,
          tokenType: "long_lived",
          expiresAt,
          scopes,
          updatedAt: new Date(),
        },
        { upsert: true, new: true },
      );

      logger.info(
        `Long-lived token stored for user ${userId}. Expires: ${expiresAt.toISOString()}`,
      );
      return longLivedToken;
    } catch (error) {
      logger.error(`Failed to exchange token for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Store a page access token (these are long-lived by default).
   */
  static async storePageToken(
    userId: string,
    pageId: string,
    pageName: string,
    pageToken: string,
  ): Promise<void> {
    await TokenModel.findOneAndUpdate(
      { userId, pageId, tokenType: "page" },
      {
        userId,
        pageId,
        pageName,
        accessToken: pageToken,
        tokenType: "page",
        scopes: ["pages_manage_posts", "pages_read_engagement"],
        updatedAt: new Date(),
      },
      { upsert: true, new: true },
    );
    logger.info(`Page token stored for page ${pageName} (${pageId})`);
  }

  /**
   * Retrieve a user's long-lived access token.
   */
  static async getUserToken(userId: string): Promise<string | null> {
    const tokenDoc = await TokenModel.findOne({
      userId,
      tokenType: "long_lived",
    }).sort({ updatedAt: -1 });

    if (!tokenDoc) return null;

    // Check if expired
    if (tokenDoc.expiresAt && tokenDoc.expiresAt < new Date()) {
      logger.warn(`Token expired for user ${userId}`);
      return null;
    }

    return tokenDoc.accessToken;
  }

  /**
   * Retrieve a specific page's access token.
   */
  static async getPageToken(
    userId: string,
    pageId: string,
  ): Promise<string | null> {
    const tokenDoc = await TokenModel.findOne({
      userId,
      pageId,
      tokenType: "page",
    });
    return tokenDoc?.accessToken || null;
  }

  /**
   * Debug and inspect a token using Graph API.
   */
  static async debugToken(token: string): Promise<TokenDebugResponse> {
    const client = new MetaApiClient(token);
    return client.debugToken(token);
  }

  /**
   * List all stored tokens for a user (for developer tooling).
   */
  static async listUserTokens(
    userId: string,
  ): Promise<Omit<StoredToken, "accessToken">[]> {
    const tokens = await TokenModel.find({ userId })
      .select("-accessToken")
      .lean();
    return tokens as Omit<StoredToken, "accessToken">[];
  }

  /**
   * Revoke and delete all tokens for a user.
   */
  static async revokeAllTokens(userId: string): Promise<void> {
    await TokenModel.deleteMany({ userId });
    logger.info(`All tokens revoked for user ${userId}`);
  }
}
