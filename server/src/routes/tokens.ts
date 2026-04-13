import { Router, Request, Response } from 'express';
import { TokenManager }   from '../services/TokenManager';
import { parseMetaError } from '../utils/metaErrors';

const router = Router();

// POST /api/tokens/debug
router.post('/debug', async (req: Request, res: Response) => {
  const { token } = req.body as { token?: string };
  if (!token) return res.status(400).json({ error: 'token required' });
  try { res.json(await TokenManager.debugToken(token)); }
  catch (e) { res.status(400).json({ error: parseMetaError(e).message }); }
});

// POST /api/tokens/exchange
router.post('/exchange', async (req: Request, res: Response) => {
  const { short_token, user_id } = req.body as Record<string, string>;
  if (!short_token || !user_id)
    return res.status(400).json({ error: 'short_token and user_id required' });
  try { res.json(await TokenManager.exchangeAndStore(user_id, short_token, [])); }
  catch (e) { res.status(400).json({ error: parseMetaError(e).message }); }
});

// GET /api/tokens/list/:userId  (developer tooling — no accessToken field)
router.get('/list/:userId', async (req: Request, res: Response) => {
  const { TokenModel } = await import('../models/Token');
  const tokens = await TokenModel.find({ userId: req.params.userId })
    .select('-accessToken').lean();
  res.json({ tokens });
});

export default router;
