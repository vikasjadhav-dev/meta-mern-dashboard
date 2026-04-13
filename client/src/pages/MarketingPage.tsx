import { useEffect, useState } from 'react';
import { marketingApi } from '../services/api';
import { BarChart3, DollarSign, Eye, MousePointer, Users, RefreshCw, AlertTriangle } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export function MarketingPage() {
  const [report,    setReport]    = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const [r, c] = await Promise.allSettled([marketingApi.getMockReport(), marketingApi.getCampaigns()]);
    if (r.status === 'fulfilled') setReport(r.value.data);
    setCampaigns(
      c.status === 'fulfilled' ? (c.value.data?.data || [])
      : r.status === 'fulfilled' ? (r.value.data?.by_campaign || [])
      : [],
    );
    setLoading(false);
  }

  const s = report?.summary;
  const chartData = report?.daily?.slice(-14).map((d: any) => ({
    ...d, spend: parseFloat(d.spend), date: d.date.slice(5),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-display font-bold text-white">Marketing API</h1>
        <button onClick={load} disabled={loading} className="btn-ghost flex items-center gap-2 text-sm">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
      <div className="flex items-start gap-3 px-4 py-3 bg-amber-500/5 border border-amber-500/20 rounded-xl text-xs text-amber-400">
        <AlertTriangle size={13} className="mt-0.5 shrink-0" />
        <span><b>Sandbox Mode</b> — mock data shown. Add a real Sandbox Ad Account ID to <code>.env</code> for live data.</span>
      </div>
      {loading ? (
        <div className="glass-card p-16 flex justify-center">
          <div className="w-8 h-8 border-2 border-[#0866FF]/30 border-t-[#0866FF] rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: DollarSign,   label: 'Total Spend',  value: `$${s?.total_spend || 0}`,                         c: 'text-emerald-400' },
              { icon: Eye,          label: 'Impressions',  value: Number(s?.total_impressions || 0).toLocaleString(), c: 'text-[#0866FF]'   },
              { icon: MousePointer, label: 'Clicks',       value: Number(s?.total_clicks || 0).toLocaleString(),      c: 'text-[#7C3AED]'   },
              { icon: Users,        label: 'Reach',        value: Number(s?.total_reach || 0).toLocaleString(),       c: 'text-[#00D4FF]'   },
            ].map(({ icon: Icon, label, value, c }) => (
              <div key={label} className="stat-card">
                <div className="flex items-center justify-between">
                  <p className="text-white/40 text-xs">{label}</p><Icon size={14} className={c} />
                </div>
                <p className="text-xl font-display font-bold text-white mt-1">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="glass-card p-5">
              <p className="text-white font-semibold text-sm mb-4 flex items-center gap-2"><Eye size={14} className="text-[#0866FF]" /> Impressions (14d)</p>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#0866FF" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0866FF" stopOpacity={0}   />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1A1A26', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                  <Area type="monotone" dataKey="impressions" stroke="#0866FF" fill="url(#ig)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="glass-card p-5">
              <p className="text-white font-semibold text-sm mb-4 flex items-center gap-2"><DollarSign size={14} className="text-emerald-400" /> Daily Spend ($)</p>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1A1A26', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                  <Bar dataKey="spend" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="glass-card p-6">
            <p className="text-white font-semibold text-sm mb-4 flex items-center gap-2"><BarChart3 size={14} className="text-[#7C3AED]" /> Campaigns</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-white/30 text-xs">{['Campaign','Status','Objective','Spend','Impressions','Clicks'].map(h => <th key={h} className="text-left pb-3 pr-6 font-medium">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-white/5">
                  {campaigns.map((c: any) => (
                    <tr key={c.id} className="text-white/70 hover:text-white transition-colors">
                      <td className="py-3 pr-6 font-medium text-white">{c.name}</td>
                      <td className="py-3 pr-6"><span className={c.status === 'ACTIVE' ? 'badge-active' : 'badge-paused'}>{c.status}</span></td>
                      <td className="py-3 pr-6 text-white/40 text-xs">{c.objective?.replace('OUTCOME_', '')}</td>
                      <td className="py-3 pr-6 font-mono text-emerald-400">${c.spend || '—'}</td>
                      <td className="py-3 pr-6 font-mono">{c.impressions?.toLocaleString() || '—'}</td>
                      <td className="py-3 font-mono">{c.clicks?.toLocaleString() || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
