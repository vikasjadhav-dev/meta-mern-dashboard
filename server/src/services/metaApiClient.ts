import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { META_CONFIG } from '../config/meta';
import { parseMetaError } from '../utils/metaErrors';
import { logger } from '../utils/logger';
import type {
  MetaUser,
  MetaPage,
  PagesEdge,
  MetaPost,
  CreatePostRequest,
  CreatePostResponse,
  InstagramAccount,
  InstagramMediaEdge,
  TokenDebugResponse,
  LongLivedToken,
  Campaign,
  AdInsights,
  InsightsRequest,
} from '../types/meta.types';

// ─── Meta Graph API Client ────────────────────────────────────────────────────

export class MetaApiClient {
  private client: AxiosInstance;
  private accessToken: string;
  private version: string;

  constructor(accessToken: string, version?: string) {
    this.accessToken = accessToken;
    this.version = version || META_CONFIG.APP_VERSION;

    this.client = axios.create({
      baseURL: `${META_CONFIG.GRAPH_API_BASE_URL}/${this.version}`,
      timeout: 30_000,
    });

    // Request interceptor — attach token
    this.client.interceptors.request.use((config) => {
      config.params = {
        access_token: this.accessToken,
        ...config.params,
      };
      logger.debug(`Graph API → ${config.method?.toUpperCase()} ${config.url}`, {
        params: { ...config.params, access_token: '[REDACTED]' },
      });
      return config;
    });

    // Response interceptor — parse Meta errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        throw parseMetaError(error);
      },
    );
  }

  // ─── Generic Request Methods ────────────────────────────────────────────────

  async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
    const response = await this.client.get<T>(endpoint, { params });
    return response.data;
  }

  async post<T>(endpoint: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(endpoint, data, config);
    return response.data;
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await this.client.delete<T>(endpoint);
    return response.data;
  }

  // ─── User Endpoints ─────────────────────────────────────────────────────────

  async getMe(fields = 'id,name,email,picture'): Promise<MetaUser> {
    return this.get<MetaUser>('/me', { fields });
  }

  // ─── Pages Endpoints ────────────────────────────────────────────────────────

  async getMyPages(): Promise<PagesEdge> {
    return this.get<PagesEdge>('/me/accounts', {
      fields: 'id,name,access_token,category,picture,fan_count,instagram_business_account,is_published',
    });
  }

  async getPage(pageId: string, fields?: string): Promise<MetaPage> {
    return this.get<MetaPage>(`/${pageId}`, {
      fields: fields || 'id,name,about,fan_count,followers_count,picture,website,verification_status',
    });
  }

  async getPageFeed(pageId: string, pageToken: string): Promise<{ data: MetaPost[]; paging: unknown }> {
    const pageClient = new MetaApiClient(pageToken, this.version);
    return pageClient.get(`/${pageId}/feed`, {
      fields: 'id,message,story,created_time,full_picture,permalink_url,likes.summary(true),comments.summary(true)',
      limit: 20,
    });
  }

  async postToPage(
    pageId: string,
    pageToken: string,
    postData: CreatePostRequest,
  ): Promise<CreatePostResponse> {
    const pageClient = new MetaApiClient(pageToken, this.version);
    return pageClient.post<CreatePostResponse>(`/${pageId}/feed`, postData);
  }

  // ─── Instagram Endpoints ─────────────────────────────────────────────────────

  async getInstagramAccount(igAccountId: string): Promise<InstagramAccount> {
    return this.get<InstagramAccount>(`/${igAccountId}`, {
      fields: 'id,username,name,biography,followers_count,follows_count,media_count,profile_picture_url,website',
    });
  }

  async getInstagramMedia(igAccountId: string): Promise<InstagramMediaEdge> {
    return this.get<InstagramMediaEdge>(`/${igAccountId}/media`, {
      fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count',
      limit: 12,
    });
  }

  // ─── Token Endpoints ─────────────────────────────────────────────────────────

  async debugToken(inputToken: string): Promise<TokenDebugResponse> {
    const appToken = `${META_CONFIG.APP_ID}|${META_CONFIG.APP_SECRET}`;
    return this.get<TokenDebugResponse>('/debug_token', {
      input_token: inputToken,
      access_token: appToken,
    });
  }

  async exchangeForLongLivedToken(shortLivedToken: string): Promise<LongLivedToken> {
    const response = await this.get<LongLivedToken>('/oauth/access_token', {
      grant_type: 'fb_exchange_token',
      client_id: META_CONFIG.APP_ID,
      client_secret: META_CONFIG.APP_SECRET,
      fb_exchange_token: shortLivedToken,
    });
    return response;
  }

  // ─── Campaigns Endpoints ─────────────────────────────────────────────────────

  async getCampaigns(adAccountId: string): Promise<{ data: Campaign[] }> {
    return this.get<{ data: Campaign[] }>(`/${adAccountId}/campaigns`, {
      fields:
        'id,name,status,objective,created_time,daily_budget,lifetime_budget,budget_remaining,effective_status,buying_type',
      limit: 25,
    });
  }

  async getInsights(adAccountId: string, insightParams: InsightsRequest): Promise<{ data: AdInsights[] }> {
    return this.get<{ data: AdInsights[] }>(`/${adAccountId}/insights`, {
      ...insightParams,
      fields: insightParams.fields.join(','),
    });
  }
}

// ─── Static Helper: Exchange Short Token ────────────────────────────────────

export async function exchangeShortTokenForLong(shortToken: string): Promise<LongLivedToken> {
  const url = `${META_CONFIG.GRAPH_API_BASE_URL}/oauth/access_token`;
  const response = await axios.get<LongLivedToken>(url, {
    params: {
      grant_type: 'fb_exchange_token',
      client_id: META_CONFIG.APP_ID,
      client_secret: META_CONFIG.APP_SECRET,
      fb_exchange_token: shortToken,
    },
  });
  return response.data;
}

// ─── Generate OAuth URL ────────────────────────────────────────────────────

export function generateOAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: META_CONFIG.APP_ID,
    redirect_uri: META_CONFIG.OAUTH_REDIRECT_URI,
    scope: META_CONFIG.OAUTH_SCOPES.join(','),
    response_type: 'code',
    state,
  });
  return `https://www.facebook.com/dialog/oauth?${params.toString()}`;
}

// ─── Exchange Code for Token ─────────────────────────────────────────────────

export async function exchangeCodeForToken(code: string): Promise<{ access_token: string; token_type: string }> {
  const response = await axios.get(`${META_CONFIG.GRAPH_API_BASE_URL}/${META_CONFIG.APP_VERSION}/oauth/access_token`, {
    params: {
      client_id: META_CONFIG.APP_ID,
      client_secret: META_CONFIG.APP_SECRET,
      redirect_uri: META_CONFIG.OAUTH_REDIRECT_URI,
      code,
    },
  });
  return response.data;
}
