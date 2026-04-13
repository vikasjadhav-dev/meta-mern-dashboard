import { Router } from 'express';
import { META_CONFIG } from '../config/meta.config';

const router = Router();

router.get('/config', (_req, res) => res.json({
  appId:               META_CONFIG.APP_ID,
  appVersion:          META_CONFIG.APP_VERSION,
  redirectUri:         META_CONFIG.OAUTH_REDIRECT_URI,
  sandboxAdAccountId:  META_CONFIG.SANDBOX_AD_ACCOUNT_ID,
  requiredScopes:      META_CONFIG.OAUTH_SCOPES,
  hasAppSecret:        !!META_CONFIG.APP_SECRET,
  hasWebhookToken:     !!META_CONFIG.WEBHOOK_VERIFY_TOKEN,
  nodeEnv:             process.env.NODE_ENV,
}));

router.get('/permissions', (_req, res) => res.json([
  { scope: 'public_profile',            description: 'Basic profile info',             required: true  },
  { scope: 'email',                     description: 'Access email address',           required: true  },
  { scope: 'pages_show_list',           description: 'List managed pages',            required: true  },
  { scope: 'pages_read_engagement',     description: 'Read page posts and metrics',   required: true  },
  { scope: 'pages_manage_posts',        description: 'Publish and delete page posts', required: true  },
  { scope: 'instagram_basic',           description: 'Read IG profile and media',     required: false },
  { scope: 'instagram_manage_insights', description: 'Access IG insights',            required: false },
  { scope: 'ads_read',                  description: 'Read ad account data',          required: false },
  { scope: 'ads_management',            description: 'Manage campaigns and ads',      required: false },
]));

export default router;
