import { Router, Request, Response } from 'express';
import { MetaApiClient }  from '../services/MetaApiClient';
import { TokenManager }   from '../services/TokenManager';
import { parseMetaError } from '../utils/metaErrors';

const router = Router();

const getToken = async (req: Request): Promise<string | null> => {
  const { access_token: at, user_id: uid } = req.headers as Record<string, string>;
  return at || (uid ? await TokenManager.getUserToken(uid) : null);
};

// GET /api/pages
router.get('/', async (req, res) => {
  const token = await getToken(req);
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const pages = await new MetaApiClient(token).getMyPages();
    const uid   = req.headers['user_id'] as string;
    // Auto-store each page's access token for later use
    if (uid) for (const p of pages.data)
      if (p.access_token) await TokenManager.storePageToken(uid, p.id, p.name, p.access_token);
    res.json(pages);
  } catch (e) { res.status(400).json({ error: parseMetaError(e).message }); }
});

// GET /api/pages/:pageId/feed
router.get('/:pageId/feed', async (req, res) => {
  const { pageId } = req.params;
  const uid     = req.headers['user_id'] as string;
  const token   = await getToken(req);
  const pgToken = uid ? await TokenManager.getPageToken(uid, pageId) : null;
  if (!token && !pgToken) return res.status(401).json({ error: 'No token' });
  try {
    const feed = await new MetaApiClient(token || pgToken!)
      .getPageFeed(pageId, pgToken || token!);
    res.json(feed);
  } catch (e) { res.status(400).json({ error: parseMetaError(e).message }); }
});

// POST /api/pages/:pageId/posts
router.post('/:pageId/posts', async (req, res) => {
  const { pageId } = req.params;
  const { message } = req.body as { message?: string };
  const uid     = req.headers['user_id'] as string;
  const token   = await getToken(req);
  const pgToken = uid ? await TokenManager.getPageToken(uid, pageId) : null;
  if (!message) return res.status(400).json({ error: 'message is required' });
  if (!token && !pgToken) return res.status(401).json({ error: 'No token' });
  try {
    const r = await new MetaApiClient(token || pgToken!)
      .postToPage(pageId, pgToken || token!, { message });
    res.json({ success: true, postId: r.id });
  } catch (e) { res.status(400).json({ error: parseMetaError(e).message }); }
});

export default router;
