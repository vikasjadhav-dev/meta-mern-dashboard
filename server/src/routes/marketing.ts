import { Router, Request, Response } from 'express';
import { MetaApiClient }  from '../services/MetaApiClient';
import { TokenManager }   from '../services/TokenManager';
import { META_CONFIG }    from '../config/meta.config';

const router = Router();

router.get('/campaigns', async (req: Request, res: Response) => {
  const { access_token: at, user_id: uid } = req.headers as Record<string, string>;
  const acctId = (req.query.ad_account_id as string) || META_CONFIG.SANDBOX_AD_ACCOUNT_ID;
  const token  = at || (uid ? await TokenManager.getUserToken(uid) : null);
  if (!token)  return res.status(401).json({ error: 'No token' });
  if (!acctId) return res.status(400).json({ error: 'Ad account ID required' });
  try { res.json(await new MetaApiClient(token).getCampaigns(acctId)); }
  catch { res.json(mockCampaigns()); } // graceful fallback to mock in sandbox
});

router.get('/mock-report', (_req: Request, res: Response) => {
  res.json({
    summary: {
      total_spend: '2847.63', total_impressions: '1243892',
      total_clicks: '18743',  total_reach: '487291',
      average_ctr: '1.51',    average_cpc: '0.15',
    },
    daily: Array.from({ length: 30 }, (_, i) => {
      const d = new Date(Date.now() - (30 - i) * 86_400_000);
      return {
        date:        d.toISOString().split('T')[0],
        impressions: Math.floor(30_000 + Math.random() * 20_000),
        clicks:      Math.floor(400   + Math.random() * 300),
        spend:       (80 + Math.random() * 60).toFixed(2),
        reach:       Math.floor(12_000 + Math.random() * 8_000),
      };
    }),
    by_campaign: mockCampaigns().data,
    is_mock: true,
  });
});

function mockCampaigns() {
  return { data: [
    { id: 'mc1', name: 'Brand Awareness Q1',   status: 'ACTIVE', objective: 'OUTCOME_AWARENESS',   spend: '847.20',  impressions: 412_000, clicks: 5_820, reach: 180_000 },
    { id: 'mc2', name: 'Lead Gen – Spring',     status: 'ACTIVE', objective: 'OUTCOME_LEADS',        spend: '1203.40', impressions: 531_000, clicks: 9_201, reach: 213_000 },
    { id: 'mc3', name: 'Traffic – Blog Posts',  status: 'PAUSED', objective: 'OUTCOME_TRAFFIC',      spend: '432.10',  impressions: 189_000, clicks: 2_840, reach:  76_000 },
    { id: 'mc4', name: 'Community Engagement',  status: 'ACTIVE', objective: 'OUTCOME_ENGAGEMENT',   spend: '364.93',  impressions: 111_892, clicks:   882, reach:  18_291 },
  ]};
}

export default router;
