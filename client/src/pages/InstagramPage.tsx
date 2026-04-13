import { useState } from 'react';
import { instagramApi } from '../services/api';
import { Instagram, Search, Image, Video, Grid, Heart, MessageCircle, AlertTriangle } from 'lucide-react';

interface IgAccount { id: string; username: string; biography?: string; followers_count?: number; follows_count?: number; media_count?: number; profile_picture_url?: string }
interface IgMedia   { id: string; media_type: 'IMAGE'|'VIDEO'|'CAROUSEL_ALBUM'; media_url?: string; thumbnail_url?: string; permalink: string; like_count?: number; comments_count?: number }

const TYPE_ICONS = { IMAGE: Image, VIDEO: Video, CAROUSEL_ALBUM: Grid };

export function InstagramPage() {
  const [pageId,  setPageId]  = useState('');
  const [account, setAccount] = useState<IgAccount | null>(null);
  const [media,   setMedia]   = useState<IgMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  async function fetch() {
    if (!pageId.trim()) return;
    setLoading(true); setError(null); setAccount(null); setMedia([]);
    try {
      const r = await instagramApi.getFromPage(pageId.trim());
      setAccount(r.data.account);
      setMedia(r.data.media?.data || []);
    } catch (e: any) { setError(e.message || 'Failed to fetch Instagram data'); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white">Instagram Integration</h1>
      <div className="flex items-start gap-3 px-4 py-3 bg-amber-500/5 border border-amber-500/20 rounded-xl text-xs text-amber-400">
        <AlertTriangle size={13} className="mt-0.5 shrink-0" />
        <span><b>Prerequisite:</b> Link an Instagram Professional account to your test Facebook Page, then enter the Page ID.</span>
      </div>
      <div className="glass-card p-6">
        <h3 className="text-white font-semibold text-sm mb-4">Load Instagram from Test Page</h3>
        <div className="flex gap-3">
          <input value={pageId} onChange={e => setPageId(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetch()}
            placeholder="Test Page ID (e.g. 12345678)" className="input-field text-sm" />
          <button onClick={fetch} disabled={loading || !pageId.trim()} className="btn-primary flex items-center gap-2 shrink-0">
            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Search size={14} />}
            Fetch
          </button>
        </div>
      </div>
      {error && (
        <div className="glass-card p-4 border-rose-500/20 flex items-start gap-3">
          <AlertTriangle size={14} className="text-rose-400 mt-0.5 shrink-0" />
          <p className="text-rose-400 text-sm">{error}</p>
        </div>
      )}
      {account && (
        <div className="space-y-6">
          <div className="glass-card p-6 flex items-center gap-6">
            {account.profile_picture_url
              ? <img src={account.profile_picture_url} alt="" className="w-20 h-20 rounded-2xl object-cover border-2 border-white/10" />
              : <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#0866FF] to-[#7C3AED] flex items-center justify-center"><Instagram size={32} className="text-white" /></div>}
            <div>
              <h2 className="text-white font-display font-bold text-xl">@{account.username}</h2>
              {account.biography && <p className="text-white/40 text-sm mt-1 max-w-sm">{account.biography}</p>}
              <div className="flex gap-6 mt-3">
                {([['Followers', account.followers_count], ['Following', account.follows_count], ['Posts', account.media_count]] as [string, number | undefined][]).map(([l, v]) => (
                  <div key={l} className="text-center">
                    <p className="text-white font-bold">{Number(v ?? 0).toLocaleString()}</p>
                    <p className="text-white/30 text-xs">{l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {media.map(m => {
              const Icon = TYPE_ICONS[m.media_type] || Image;
              return (
                <a key={m.id} href={m.permalink} target="_blank" rel="noreferrer"
                  className="group relative aspect-square rounded-xl overflow-hidden bg-[#1A1A26] border border-white/5 hover:border-white/15">
                  {(m.media_url || m.thumbnail_url)
                    ? <img src={m.media_url || m.thumbnail_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    : <div className="w-full h-full flex items-center justify-center"><Icon size={24} className="text-white/20" /></div>}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all flex items-center justify-center gap-4 text-white text-xs opacity-0 group-hover:opacity-100">
                    <span className="flex items-center gap-1"><Heart size={11} />{m.like_count ?? 0}</span>
                    <span className="flex items-center gap-1"><MessageCircle size={11} />{m.comments_count ?? 0}</span>
                  </div>
                  <div className="absolute top-2 right-2 bg-black/40 rounded-lg p-1"><Icon size={10} className="text-white" /></div>
                </a>
              );
            })}
          </div>
        </div>
      )}
      {!account && !loading && !error && (
        <div className="glass-card p-16 flex flex-col items-center text-center">
          <Instagram size={36} className="text-white/10 mb-3" />
          <p className="text-white/30 text-sm">Enter a Test Page ID to load the linked Instagram media</p>
        </div>
      )}
    </div>
  );
}
