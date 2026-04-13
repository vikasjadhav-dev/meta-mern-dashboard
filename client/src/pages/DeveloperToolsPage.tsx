import { useState, useEffect } from 'react';
import { tokenApi, debugApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Code2, Search, Shield, CheckCircle, XCircle, Clock, Copy, CheckCheck } from 'lucide-react';

export function DeveloperToolsPage() {
  const { user }                     = useAuth();
  const [token,   setToken]          = useState('');
  const [result,  setResult]         = useState<any>(null);
  const [loading, setLoading]        = useState(false);
  const [error,   setError]          = useState<string | null>(null);
  const [perms,   setPerms]          = useState<any[]>([]);
  const [copied,  setCopied]         = useState('');

  useEffect(() => {
    if (user?.accessToken) setToken(user.accessToken);
    debugApi.getPermissions().then(r => setPerms(r.data)).catch(() => {});
  }, [user]);

  async function debug() {
    if (!token.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try { const r = await tokenApi.debug(token.trim()); setResult(r.data); }
    catch (e: any) { setError(e.message || 'Failed to inspect token'); }
    finally { setLoading(false); }
  }

  const copy = (t: string, k: string) => {
    navigator.clipboard.writeText(t);
    setCopied(k);
    setTimeout(() => setCopied(''), 2000);
  };

  const td = result?.data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white">Developer Tooling</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="glass-card p-6">
            <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
              <Code2 size={14} className="text-[#0866FF]" /> Token Debugger
            </h3>
            <div className="relative mb-3">
              <textarea value={token} onChange={e => setToken(e.target.value)} rows={3}
                placeholder="Paste a Meta access token…" className="input-field text-xs font-mono resize-none pr-10" />
              {token && (
                <button onClick={() => copy(token, 'tin')} className="absolute top-3 right-3 text-white/20 hover:text-white">
                  {copied === 'tin' ? <CheckCheck size={13} className="text-emerald-400" /> : <Copy size={13} />}
                </button>
              )}
            </div>
            <button onClick={debug} disabled={loading || !token.trim()} className="btn-primary w-full flex items-center justify-center gap-2 text-sm">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Search size={14} />}
              {loading ? 'Inspecting…' : 'Debug Token'}
            </button>
            {error && <div className="mt-3 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs">{error}</div>}
            {td && (
              <div className="mt-4 space-y-3">
                <div className={`flex items-center gap-3 p-3 rounded-xl border ${td.is_valid ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`}>
                  {td.is_valid ? <CheckCircle size={16} className="text-emerald-400" /> : <XCircle size={16} className="text-rose-400" />}
                  <span className={`font-semibold text-sm ${td.is_valid ? 'text-emerald-400' : 'text-rose-400'}`}>
                    Token is {td.is_valid ? 'Valid' : 'Invalid'}
                  </span>
                </div>
                {([['Type', td.type],['App ID', td.app_id],['User ID', td.user_id],['Expires', td.expires_at ? new Date(td.expires_at * 1000).toLocaleString() : 'Never']] as [string, string][]).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <span className="text-white/40 text-xs font-mono">{k}</span>
                    <span className="text-white/80 text-xs font-mono bg-[#222233] px-2 py-1 rounded-lg">{v}</span>
                  </div>
                ))}
                {td.scopes?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {td.scopes.map((s: string) => <span key={s} className="badge-info text-[10px] font-mono">{s}</span>)}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="glass-card p-6">
            <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
              <Clock size={14} className="text-amber-400" /> Token Lifecycle
            </h3>
            {[
              { type: 'Short-lived User',  ttl: '~2 hours',   note: 'From FB JS SDK / code exchange',       c: 'text-rose-400'    },
              { type: 'Long-lived User',   ttl: '~60 days',   note: 'Exchanged by TokenManager on server', c: 'text-amber-400'   },
              { type: 'Page Access',       ttl: 'Never',      note: 'From /me/accounts — stored per page', c: 'text-emerald-400' },
              { type: 'App Access',        ttl: 'Never',      note: 'APP_ID|APP_SECRET — server-only',     c: 'text-[#0866FF]'   },
            ].map(({ type, ttl, note, c }) => (
              <div key={type} className="p-3 bg-[#1A1A26] rounded-xl mb-2 last:mb-0 border border-white/5">
                <div className="flex justify-between mb-0.5">
                  <p className="text-white text-xs font-semibold">{type}</p>
                  <span className={`text-xs font-mono ${c}`}>{ttl}</span>
                </div>
                <p className="text-white/30 text-xs">{note}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="glass-card p-6">
            <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
              <Shield size={14} className="text-[#7C3AED]" /> Permissions Reference
            </h3>
            <div className="space-y-1.5">
              {perms.map((p: any) => (
                <div key={p.scope} className="flex items-start gap-3 p-3 bg-[#1A1A26] rounded-xl border border-white/5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${p.required ? 'bg-[#0866FF]/20' : 'bg-white/5'}`}>
                    {p.required ? <CheckCircle size={10} className="text-[#0866FF]" /> : <span className="text-white/20 text-[8px]">○</span>}
                  </div>
                  <div className="flex-1">
                    <code className="text-xs text-[#0866FF] font-mono">{p.scope}</code>
                    <p className="text-white/40 text-xs mt-0.5">{p.description}</p>
                  </div>
                  {p.required && <span className="badge-info text-[10px] shrink-0">Required</span>}
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card p-6">
            <h3 className="text-white font-semibold text-sm mb-3">Meta Error Code Reference</h3>
            {([[190,'Invalid Access Token'],[102,'Session Expired'],[4,'App Rate Limit'],[17,'User Rate Limit'],[10,'Permission Denied'],[200,'Page Permissions'],[2500,'Invalid API Session']] as [number, string][]).map(([c, l]) => (
              <div key={c} className="flex items-center gap-3 text-xs py-1.5 border-b border-white/5 last:border-0">
                <span className="font-mono text-amber-400 w-10 shrink-0">{c}</span>
                <span className="text-white/50">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
