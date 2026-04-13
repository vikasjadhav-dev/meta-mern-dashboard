// =============================================================================
//  meta.config.ts
//  Central configuration for all Meta Platform API constants.
// =============================================================================
export const META_CONFIG = {
  APP_ID:               process.env.META_APP_ID      || '',
  APP_SECRET:           process.env.META_APP_SECRET   || '',
  APP_VERSION:          process.env.META_APP_VERSION  || 'v19.0',
  OAUTH_REDIRECT_URI:   process.env.META_OAUTH_REDIRECT_URI
                        || 'http://localhost:5000/api/auth/callback',
  WEBHOOK_VERIFY_TOKEN: process.env.META_WEBHOOK_VERIFY_TOKEN || '',
  SANDBOX_AD_ACCOUNT_ID:process.env.META_SANDBOX_AD_ACCOUNT_ID || '',
  GRAPH_API_BASE_URL:   'https://graph.facebook.com',

  /** OAuth scopes requested during Facebook Login for Business flow */
  OAUTH_SCOPES: [
    'public_profile',
    'email',
    'pages_show_list',
    'pages_read_engagement',
    'pages_manage_posts',
    'instagram_basic',
    'instagram_manage_insights',
    'ads_read',
    'ads_management',
    'read_insights',
  ],
} as const;

// ---------------------------------------------------------------------------
//  Meta Graph API error codes — referenced in MetaApiClient error handling
// ---------------------------------------------------------------------------
export const META_ERROR_CODES = {
  INVALID_TOKEN:           190,
  EXPIRED_TOKEN:           102,
  APP_NOT_INSTALLED:       458,
  PASSWORD_CHANGED:        460,
  TOKEN_EXPIRED_LONG:      463,
  UNCONFIRMED_USER:        464,
  INVALID_SESSION:         467,
  PERMISSION_DENIED:       10,
  API_TOO_MANY_CALLS:      4,
  API_USER_TOO_MANY_CALLS: 17,
  PAGE_PERMISSIONS:        200,
  API_SESSION:             2500,
} as const;

export type MetaErrorCode = typeof META_ERROR_CODES[keyof typeof META_ERROR_CODES];
