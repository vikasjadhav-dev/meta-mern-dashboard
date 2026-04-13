// =============================================================================
//  auth.ts — /api/auth/facebook routes
//  Implements Facebook Login for Business OAuth2 flow.
// =============================================================================
import { Router, Request, Response } from 'express';
import axios   from 'axios';
import crypto  from 'crypto';
import { META_CONFIG }    from '../config/meta.config';
import { TokenManager }   from '../services/TokenManager';
import { MetaApiClient }  from '../services/MetaApiClient';
import { parseMetaError } from '../utils/metaErrors';

const router = Router();

// In-memory CSRF state store (use Redis in production)
const stateStore = new Map<string, Date>();

function buildOAuthUrl(state: string): string {
  return 'https://www.facebook.com/dialog/oauth?' + new URLSearchParams({
    client_id:     META_CONFIG.APP_ID,
    redirect_uri:  META_CONFIG.OAUTH_REDIRECT_URI,
    scope:         META_CONFIG.OAUTH_SCOPES.join(','),
    response_type: 'code',
    state,
  }).toString();
}

// GET /api/auth/facebook/url
router.get('/url', (_req: Request, res: Response) => {
  const state = crypto.randomBytes(16).toString('hex');
  stateStore.set(state, new Date());
  // Prune states older than 10 minutes
  for (const [k, v] of stateStore)
    if (Date.now() - v.getTime() > 600_000) stateStore.delete(k);
  res.json({ authUrl: buildOAuthUrl(state), state });
});

// GET /api/auth/facebook/callback
router.get('/callback', async (req: Request, res: Response) => {
  const { code, state, error } = req.query as Record<string, string>;
  if (error)
    return res.redirect(`${process.env.CLIENT_URL}/?auth_error=${encodeURIComponent(error)}`);
  if (!state || !stateStore.has(state)) return res.sendStatus(403);
  stateStore.delete(state);

  try {
    // 1. Exchange code → short-lived token
    const { data: td } = await axios.get(
      `${META_CONFIG.GRAPH_API_BASE_URL}/${META_CONFIG.APP_VERSION}/oauth/access_token`,
      { params: { client_id: META_CONFIG.APP_ID, client_secret: META_CONFIG.APP_SECRET,
                  redirect_uri: META_CONFIG.OAUTH_REDIRECT_URI, code } },
    );
    // 2. Fetch user profile
    const user = await new MetaApiClient(td.access_token).getMe('id,name,email');
    // 3. Exchange short-lived → long-lived (60 days) and persist
    const long = await TokenManager.exchangeAndStore(user.id, td.access_token, []);
    // 4. Redirect client with credentials
    const p = new URLSearchParams({
      user_id: user.id, user_name: user.name,
      access_token: long.access_token, auth_success: 'true',
    });
    res.redirect(`${process.env.CLIENT_URL}/dashboard?${p}`);
  } catch (e) {
    const err = parseMetaError(e);
    res.redirect(`${process.env.CLIENT_URL}/?auth_error=${encodeURIComponent(err.message)}`);
  }
});

// POST /api/auth/facebook/token  (client-side JS SDK flow)
router.post('/token', async (req: Request, res: Response) => {
  const { access_token, user_id } = req.body as Record<string, string>;
  if (!access_token || !user_id)
    return res.status(400).json({ error: 'access_token and user_id required' });
  try {
    const long = await TokenManager.exchangeAndStore(user_id, access_token, []);
    res.json(long);
  } catch (e) { res.status(400).json({ error: parseMetaError(e).message }); }
});

// POST /api/auth/facebook/logout
router.post('/logout', async (req: Request, res: Response) => {
  if (req.body?.user_id) await TokenManager.revokeAllTokens(req.body.user_id);
  res.json({ success: true });
});

export default router;
