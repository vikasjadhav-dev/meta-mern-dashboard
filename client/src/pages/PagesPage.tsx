import { useEffect, useState } from 'react';
import { pagesApi } from '../services/api';
import { FileText, Send, RefreshCw, CheckCircle, AlertCircle, X } from 'lucide-react';

interface Page { id: string; name: string; is_published?: boolean; picture?: { data: { url: string } } }
interface Post { id: string; message?: string; story?: string; created_time: string; permalink_url?: string }

export function PagesPage() {
  const [pages,    setPages]    = useState<Page[]>([]);
  const [selected, setSelected] = useState<Page | null>(null);
  const [feed,     setFeed]     = useState<Post[]>([]);
  const [msg,      setMsg]      = useState('');
  const [loading,  setLoading]  = useState(true);
  const [posting,  setPosting]  = useState(false);
  const [alert,    setAlert]    = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try { setPages((await pagesApi.list()).data?.data ?? []); }
    finally { setLoading(false); }
  }

  async function select(p: Page) {
    setSelected(p);
    try { setFeed((await pagesApi.getFeed(p.id)).data?.data ?? []); }
    catch { setFeed([]); }
  }

  async function post() {
    if (!selected || !msg.trim()) return;
    setPosting(true);
    try {
      await pagesApi.createPost(selected.id, msg);
      setAlert({ type: 'success', text: `Posted to ${selected.name}!` });
      setMsg('');
      await select(selected);
    } catch (e: any) {
      setAlert({ type: 'error', text: e.message });
    } finally {
      setPosting(false);
      setTimeout(() => setAlert(null), 4000);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-white">Pages Management</h1>
        <button onClick={load} className="btn-ghost flex items-center gap-2 text-sm">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>
      {alert && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm ${alert.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
          {alert.type === 'success' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
          {alert.text}
          <button onClick={() => setAlert(null)} className="ml-auto"><X size={13} /></button>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          <p className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-3">Test Pages ({pages.length})</p>
          {loading && (
            <div className="glass-card p-8 flex justify-center">
              <div className="w-6 h-6 border-2 border-[#0866FF]/30 border-t-[#0866FF] rounded-full animate-spin" />
            </div>
          )}
          {pages.map(p => (
            <button key={p.id} onClick={() => select(p)}
              className={`w-full glass-card text-left p-4 transition-all hover:border-white/15 ${selected?.id === p.id ? 'border-[#0866FF]/30 bg-[#0866FF]/5' : ''}`}>
              <div className="flex items-center gap-3">
                {p.picture?.data?.url
                  ? <img src={p.picture.data.url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                  : <div className="w-10 h-10 rounded-lg bg-[#222233] flex items-center justify-center"><FileText size={14} className="text-white/30" /></div>}
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium truncate">{p.name}</p>
                  <p className="text-white/30 text-xs font-mono">{p.id}</p>
                </div>
              </div>
              <div className="mt-2">
                {p.is_published ? <span className="badge-active">Published</span> : <span className="badge-paused">Unpublished</span>}
              </div>
            </button>
          ))}
        </div>
        <div className="lg:col-span-2 space-y-4">
          {selected ? (
            <>
              <div className="glass-card p-6">
                <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
                  <Send size={14} className="text-[#0866FF]" /> Post to {selected.name}
                </h3>
                <textarea value={msg} onChange={e => setMsg(e.target.value)} rows={4}
                  placeholder="What's on your mind?" className="input-field resize-none text-sm" />
                <div className="flex justify-end mt-3">
                  <button onClick={post} disabled={posting || !msg.trim()} className="btn-primary flex items-center gap-2 text-sm">
                    {posting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send size={14} />}
                    {posting ? 'Posting…' : 'Post'}
                  </button>
                </div>
              </div>
              <div className="glass-card p-6">
                <h3 className="text-white font-semibold text-sm mb-4">Recent Posts</h3>
                {feed.length === 0
                  ? <p className="text-white/30 text-sm text-center py-4">No posts yet.</p>
                  : feed.map(f => (
                    <div key={f.id} className="p-3 bg-[#1A1A26] rounded-xl mb-2 border border-white/5">
                      <p className="text-white/80 text-sm">{f.message || f.story}</p>
                      <p className="text-white/30 text-xs font-mono mt-1">{new Date(f.created_time).toLocaleString()}</p>
                    </div>
                  ))}
              </div>
            </>
          ) : (
            <div className="glass-card p-16 flex items-center justify-center text-white/20 text-sm">
              ← Select a test page
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
