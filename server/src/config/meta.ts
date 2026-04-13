export const META_CONFIG = {
  APP_ID: process.env.META_APP_ID || '',
  APP_SECRET: process.env.META_APP_SECRET || '',
  APP_VERSION: process.env.META_APP_VERSION || 'v19.0',
  OAUTH_REDIRECT_URI: process.env.META_OAUTH_REDIRECT_URI || 'http://localhost:5000/api/auth/callback',
  WEBHOOK_VERIFY_TOKEN: process.env.META_WEBHOOK_VERIFY_TOKEN || '',
  SANDBOX_AD_ACCOUNT_ID: process.env.META_SANDBOX_AD_ACCOUNT_ID || '',

  // Graph API
  GRAPH_API_BASE_URL: 'https://graph.facebook.com',

  // OAuth Scopes required for this dashboard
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
    'pages_manage_ads',
  ],

  // Token Exchange URLs
  LONG_LIVED_TOKEN_URL: (appId: string, appSecret: string, shortToken: string) =>
    `https://graph.facebook.com/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${shortToken}`,

  // Token inspection
  DEBUG_TOKEN_URL: (inputToken: string, accessToken: string) =>
    `https://graph.facebook.com/debug_token?input_token=${inputToken}&access_token=${accessToken}`,
};


console.log('meta config appid', META_CONFIG.APP_ID);

// Meta API Error Codes Reference
export const META_ERROR_CODES = {
  INVALID_TOKEN: 190,
  EXPIRED_TOKEN: 102,
  APP_NOT_INSTALLED: 458,
  USER_CHECKPOINTED: 459,
  PASSWORD_CHANGED: 460,
  EXPIRED: 463,
  UNCONFIRMED_USER: 464,
  INVALID_SESSION: 467,
  PERMISSION_DENIED: 10,
  API_TOO_MANY_CALLS: 4,
  API_USER_TOO_MANY_CALLS: 17,
  API_SESSION: 2500,
  PAGE_NOT_PUBLISHED: 200,
  PERMISSIONS: 200,
} as const;

export type MetaErrorCode = typeof META_ERROR_CODES[keyof typeof META_ERROR_CODES];
