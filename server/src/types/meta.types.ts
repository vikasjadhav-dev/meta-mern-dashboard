// =============================================================================
//  meta.types.ts
//  TypeScript interfaces for every Meta Graph API Node, Edge, and Field.
// =============================================================================

// ── Paging & envelope ─────────────────────────────────────────────────────────
export interface MetaPaging {
  cursors?: { before: string; after: string };
  next?: string;
}
export interface MetaEdge<T> {
  data: T[];
  paging?: MetaPaging;
}
export interface MetaApiErrorBody {
  message: string; type: string; code: number;
  error_subcode?: number; fbtrace_id?: string; error_user_msg?: string;
}

// ── Tokens ────────────────────────────────────────────────────────────────────
export interface ShortLivedToken  { access_token: string; token_type: string }
export interface LongLivedToken   { access_token: string; token_type: string; expires_in: number }
export interface TokenDebugData   {
  app_id: string; type: string; application: string;
  is_valid: boolean; scopes: string[];
  expires_at: number; issued_at: number;
  data_access_expires_at: number; user_id: string;
}
export interface TokenDebugResponse { data: TokenDebugData }

// ── User ──────────────────────────────────────────────────────────────────────
export interface MetaUser {
  id: string; name: string; email?: string;
  picture?: { data: { url: string; width: number; height: number } };
}

// ── Page ──────────────────────────────────────────────────────────────────────
export interface MetaPage {
  id: string; name: string; access_token?: string;
  category?: string; fan_count?: number; is_published?: boolean;
  instagram_business_account?: { id: string };
  picture?: { data: { url: string } };
}
export type PagesEdge = MetaEdge<MetaPage>;

// ── Post ──────────────────────────────────────────────────────────────────────
export interface MetaPost {
  id: string; message?: string; story?: string;
  created_time: string; permalink_url?: string; full_picture?: string;
}
export interface CreatePostRequest  { message: string; link?: string }
export interface CreatePostResponse { id: string }

// ── Instagram ─────────────────────────────────────────────────────────────────
export interface InstagramAccount {
  id: string; username: string; name?: string; biography?: string;
  followers_count?: number; follows_count?: number;
  media_count?: number; profile_picture_url?: string;
}
export interface InstagramMedia {
  id: string; caption?: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url?: string; thumbnail_url?: string;
  permalink: string; timestamp: string;
  like_count?: number; comments_count?: number;
}
export type InstagramMediaEdge = MetaEdge<InstagramMedia>;

// ── Marketing ─────────────────────────────────────────────────────────────────
export type CampaignStatus    = 'ACTIVE' | 'PAUSED' | 'DELETED' | 'ARCHIVED';
export type CampaignObjective =
  | 'OUTCOME_AWARENESS' | 'OUTCOME_LEADS'   | 'OUTCOME_TRAFFIC'
  | 'OUTCOME_ENGAGEMENT'| 'OUTCOME_SALES'   | 'OUTCOME_APP_PROMOTION';

export interface Campaign {
  id: string; name: string;
  status: CampaignStatus; objective: CampaignObjective;
  daily_budget?: string; lifetime_budget?: string;
  effective_status?: string; created_time?: string;
}
export interface AdInsights {
  impressions: string; clicks: string; spend: string; reach: string;
  ctr?: string; cpc?: string; cpm?: string;
  date_start: string; date_stop: string;
  actions?: Array<{ action_type: string; value: string }>;
}

// ── Webhooks ──────────────────────────────────────────────────────────────────
export interface WebhookPayload { object: string; entry: WebhookEntry[] }
export interface WebhookEntry   { id: string; time: number; changes?: WebhookChange[] }
export interface WebhookChange  { value: Record<string, unknown>; field: string }

// ── DB token document ─────────────────────────────────────────────────────────
export interface StoredToken {
  userId: string; accessToken: string;
  tokenType: 'short_lived' | 'long_lived' | 'page';
  expiresAt?: Date; scopes: string[];
  pageId?: string; pageName?: string;
}
