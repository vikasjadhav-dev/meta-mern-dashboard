import { useEffect, useState, useCallback } from 'react';
import { webhookApi } from '../services/api';
import { Webhook, RefreshCw, Trash2, Copy, CheckCheck, Terminal } from 'lucide-react';

export function WebhooksPage() {
  const [events,  setEvents]  = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied,  setCopied]  = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await webhookApi.getEvents(); setEvents(r.data.events || []); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    const i = setInterval(load, 10_000);
    return () => clearInterval(i);
  }, [load]);

  const copy = (t: string, k: string) => {
    navigator.clipboard.writeText(t);
    setCopied(k);
    setTimeout(() => setCopied(''), 2000);
  };

  const whUrl = `${window.location.origin.replace('5173', '5000')}/api/webhooks`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-white">Webhooks Listener</h1>
        <div className="flex items-center gap-2">
          <button onClick={load} disabled={loading} className="btn-ghost flex items-center gap-2 text-sm">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          {events.length > 0 && (
            <button
              onClick={async () => { await webhookApi.clearEvents(); setEvents([]); }}
              className="flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-sm px-4 py-2 rounded-xl border border-rose-500/20 transition-all">
              <Trash2 size={14} /> Clear
            </button>
          )}
        </div>
      </div>
      <div className="glass-card p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm flex items-center gap-2">
          <Terminal size={14} className="text-[#00D4FF]" /> Setup with ngrok
        </h3>
        {[
          { label: '1 — Expose your server',  val: 'ngrok http 5000',                         key: 'ngrok' },
          { label: '2 — Callback URL',         val: whUrl,                                     key: 'url'   },
          { label: '3 — Verify Token (.env)',  val: 'META_WEBHOOK_VERIFY_TOKEN value',          key: 'tok'   },
        ].map(({ label, val, key }) => (
          <div key={key}>
            <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-1.5">{label}</p>
            <div className="code-block flex items-center justify-between gap-3">
              <code className="text-[#00D4FF] break-all text-xs">{val}</code>
              <button onClick={() => copy(val, key)} className="shrink-0 text-white/30 hover:text-white transition-colors">
                {copied === key ? <CheckCheck size={13} className="text-emerald-400" /> : <Copy size={13} />}
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="glass-card p-6">
        <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
          <span className="dot-live" /> Live Events ({events.length})
          <span className="text-white/20 text-xs font-mono ml-auto">auto-refresh 10s</span>
        </h3>
        {events.length === 0 ? (
          <div className="py-12 flex flex-col items-center text-center">
            <Webhook size={36} className="text-white/10 mb-3" />
            <p className="text-white/30 text-sm">No events yet — configure ngrok and subscribe in Meta dashboard</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {events.map((e: any, i: number) => (
              <div key={e._id || i} className="p-3 bg-[#1A1A26] rounded-xl border border-white/5">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="badge-info">{e.object}</span>
                    <span className="text-xs bg-[#222233] text-white/50 px-2 py-0.5 rounded-lg border border-white/5">{e.field}</span>
                  </div>
                  <span className="text-white/25 text-xs font-mono">
                    {new Date(e.createdAt || Date.now()).toLocaleTimeString()}
                  </span>
                </div>
                <details className="cursor-pointer">
                  <summary className="text-white/30 text-xs hover:text-white/60">View payload</summary>
                  <pre className="code-block mt-2 text-xs text-[#00D4FF] max-h-32 overflow-auto">
                    {JSON.stringify(e.payload, null, 2)}
                  </pre>
                </details>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
