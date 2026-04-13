// =============================================================================
//  MetaApiClient.ts
//  Core Axios-based client for the Meta Graph API.
//  All route handlers instantiate this class.
// =============================================================================
import axios, { AxiosInstance } from 'axios';
import { META_CONFIG }    from '../config/meta.config';
import { parseMetaError } from '../utils/metaErrors';
import { logger }         from '../utils/logger';
import type {
  MetaUser, PagesEdge, MetaPage, MetaPost,
  CreatePostRequest, CreatePostResponse,
  InstagramAccount, InstagramMediaEdge,
  Campaign, AdInsights,
  LongLivedToken, TokenDebugResponse,
} from '../types/meta.types';

export class MetaApiClient {
  private readonly http: AxiosInstance;

  constructor(
    private readonly accessToken: string,
    private readonly version = META_CONFIG.APP_VERSION,
  ) {
    this.http = axios.create({
      baseURL: `${META_CONFIG.GRAPH_API_BASE_URL}/${this.version}`,
      timeout: 30_000,
    });

    // Inject token into every request
    this.http.interceptors.request.use((cfg) => ({
      ...cfg,
      params: { access_token: this.accessToken, ...cfg.params },
    }));

    // Normalise Meta API errors
    this.http.interceptors.response.use(
      (r) => r,
      (e) => { throw parseMetaError(e); },
    );
  }

  private async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    logger.debug(`GET ${path}`);
    const r = await this.http.get<T>(path, { params });
    return r.data;
  }

  private async post<T>(path: string, body?: unknown): Promise<T> {
    const r = await this.http.post<T>(path, body);
    return r.data;
  }

  // ── User ────────────────────────────────────────────────────────────────────
  getMe(fields = 'id,name,email,picture') {
    return this.get<MetaUser>('/me', { fields });
  }

  // ── Pages ───────────────────────────────────────────────────────────────────
  getMyPages() {
    return this.get<PagesEdge>('/me/accounts', {
      fields: 'id,name,access_token,category,picture,fan_count,instagram_business_account,is_published',
    });
  }

  getPage(pageId: string, fields?: string) {
    return this.get<MetaPage>(`/${pageId}`, {
      fields: fields ?? 'id,name,about,instagram_business_account',
    });
  }

  getPageFeed(pageId: string, pageToken: string) {
    return new MetaApiClient(pageToken, this.version).get<{ data: MetaPost[] }>(
      `/${pageId}/feed`,
      { fields: 'id,message,story,created_time,permalink_url,full_picture', limit: 20 },
    );
  }

  postToPage(pageId: string, pageToken: string, body: CreatePostRequest) {
    return new MetaApiClient(pageToken, this.version)
      .post<CreatePostResponse>(`/${pageId}/feed`, body);
  }

  // ── Instagram ───────────────────────────────────────────────────────────────
  getInstagramAccount(igId: string) {
    return this.get<InstagramAccount>(`/${igId}`, {
      fields: 'id,username,name,biography,followers_count,follows_count,media_count,profile_picture_url',
    });
  }

  getInstagramMedia(igId: string) {
    return this.get<InstagramMediaEdge>(`/${igId}/media`, {
      fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count',
      limit: 12,
    });
  }

  // ── Marketing ───────────────────────────────────────────────────────────────
  getCampaigns(adAccountId: string) {
    return this.get<{ data: Campaign[] }>(`/${adAccountId}/campaigns`, {
      fields: 'id,name,status,objective,daily_budget,effective_status,created_time',
      limit: 25,
    });
  }

  getInsights(adAccountId: string, extra: Record<string, unknown> = {}) {
    return this.get<{ data: AdInsights[] }>(`/${adAccountId}/insights`, {
      fields: 'impressions,clicks,spend,reach,ctr,cpc,cpm,actions',
      ...extra,
    });
  }

  // ── Token utilities ─────────────────────────────────────────────────────────
  exchangeForLongLived(shortToken: string) {
    return this.get<LongLivedToken>('/oauth/access_token', {
      grant_type:        'fb_exchange_token',
      client_id:         META_CONFIG.APP_ID,
      client_secret:     META_CONFIG.APP_SECRET,
      fb_exchange_token: shortToken,
    });
  }

  debugToken(inputToken: string) {
    return this.get<TokenDebugResponse>('/debug_token', {
      input_token:  inputToken,
      access_token: `${META_CONFIG.APP_ID}|${META_CONFIG.APP_SECRET}`,
    });
  }
}
