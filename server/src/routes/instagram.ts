import { Router, Request, Response } from 'express';
import { MetaApiClient }  from '../services/MetaApiClient';
import { TokenManager }   from '../services/TokenManager';
import { parseMetaError } from '../utils/metaErrors';

const router = Router();

router.get('/from-page/:pageId', async (req: Request, res: Response) => {
  const { pageId } = req.params;
  const { access_token: at, user_id: uid } = req.headers as Record<string, string>;
  const token = at || (uid ? await TokenManager.getUserToken(uid) : null);
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const client = new MetaApiClient(token);
    const page   = await client.getPage(pageId, 'id,name,instagram_business_account');
    if (!page.instagram_business_account?.id)
      return res.status(404).json({
        error: 'No Instagram account linked to this page',
        hint:  'Link an Instagram Professional account via Meta Business Suite',
      });
    const igId = page.instagram_business_account.id;
    const [account, media] = await Promise.all([
      client.getInstagramAccount(igId),
      client.getInstagramMedia(igId),
    ]);
    res.json({ account, media });
  } catch (e) { res.status(400).json({ error: parseMetaError(e).message }); }
});

export default router;
