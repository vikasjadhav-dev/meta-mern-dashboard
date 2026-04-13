// =============================================================================
//  webhooks.ts — /api/webhooks
//  Meta webhook receiver with HMAC-SHA256 signature verification.
// =============================================================================
import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { META_CONFIG }       from '../config/meta.config';
import { WebhookEventModel } from '../models/WebhookEvent';
import { logger }            from '../utils/logger';

const router = Router();
export const recentEvents: unknown[] = [];  // in-memory ring buffer (last 100)

function verifySignature(rawBody: Buffer, sig: string): boolean {
  if (!META_CONFIG.APP_SECRET) return true;  // skip in bare dev
  const expected = crypto
    .createHmac('sha256', META_CONFIG.APP_SECRET)
    .update(rawBody).digest('hex');
  return crypto.timingSafeEqual(
    Buffer.from(`sha256=${expected}`),
    Buffer.from(sig),
  );
}

// GET — Meta verification challenge
router.get('/', (req: Request, res: Response) => {
  const { 'hub.mode': mode, 'hub.verify_token': vt, 'hub.challenge': ch } =
    req.query as Record<string, string>;
  if (mode === 'subscribe' && vt === META_CONFIG.WEBHOOK_VERIFY_TOKEN)
    return res.status(200).send(ch);
  logger.warn('Webhook verification failed — token mismatch');
  res.sendStatus(403);
});

// POST — receive real-time events
router.post('/', async (req: Request, res: Response) => {
  const sig = req.headers['x-hub-signature-256'] as string;
  if (sig && !verifySignature(req.body as Buffer, sig)) return res.sendStatus(403);

  res.sendStatus(200);  // respond immediately (Meta requires < 5 s)

  try {
    const payload = JSON.parse((req.body as Buffer).toString());
    for (const entry of payload.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const evt = {
          id:        `${entry.id}_${entry.time}_${change.field}`,
          timestamp: new Date(entry.time * 1000).toISOString(),
          object:    payload.object,
          field:     change.field,
          payload:   change.value,
        };
        recentEvents.unshift(evt);
        if (recentEvents.length > 100) recentEvents.pop();

        await WebhookEventModel.create({
          eventType:   `${payload.object}.${change.field}`,
          object:      payload.object,
          field:       change.field,
          payload:     change.value as Record<string, unknown>,
          pageId:      entry.id,
          processedAt: new Date(),
        }).catch(() => {});  // non-fatal if DB unavailable
      }
    }
  } catch (e) { logger.error('Webhook parse error', e); }
});

router.get('/events', async (_req, res) => {
  const db = await WebhookEventModel
    .find().sort({ createdAt: -1 }).limit(50).lean().catch(() => []);
  res.json({ events: db, recent: recentEvents.slice(0, 20) });
});

router.delete('/events', async (_req, res) => {
  recentEvents.length = 0;
  await WebhookEventModel.deleteMany({}).catch(() => {});
  res.json({ success: true });
});

export default router;
