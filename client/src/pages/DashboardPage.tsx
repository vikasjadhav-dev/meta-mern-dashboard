import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FileText, BarChart3, Instagram, Webhook, Code2, ArrowRight, Zap } from 'lucide-react';

const CARDS = [
  { to: '/dashboard/pages',     label: 'Pages',     desc: 'Post to test pages',  icon: FileText,  c: '#0866FF' },
  { to: '/dashboard/marketing', label: 'Marketing', desc: 'Sandbox ad reports',  icon: BarChart3, c: '#7C3AED' },
  { to: '/dashboard/instagram', label: 'Instagram', desc: 'Test IG media feed',  icon: Instagram, c: '#F43F5E' },
  { to: '/dashboard/webhooks',  label: 'Webhooks',  desc: 'Real-time events',    icon: Webhook,   c: '#00D4FF' },
  { to: '/dashboard/developer', label: 'Dev Tools', desc: 'Token debugger',      icon: Code2,     c: '#10B981' },
];

export function DashboardPage() {
  const { user } = useAuth();
  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/40 text-sm font-mono">Welcome back,</p>
          <h1 className="text-3xl font-display font-bold text-white mt-0.5">{user?.name} 👋</h1>
        </div>
        <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl">
          <span className="dot-live bg-amber-400" />
          <span className="text-amber-400 text-xs font-mono font-semibold">DEV MODE</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {CARDS.map(({ to, label, desc, icon: Icon, c }) => (
          <Link key={to} to={to} className="glass-card-hover p-5 group flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${c}18`, border: `1px solid ${c}30` }}>
              <Icon size={18} style={{ color: c }} />
            </div>
            <div>
              <p className="text-white text-sm font-semibold">{label}</p>
              <p className="text-white/30 text-xs mt-0.5">{desc}</p>
            </div>
            <ArrowRight size={14} className="text-white/20 group-hover:text-white/50 group-hover:translate-x-1 transition-all mt-auto" />
          </Link>
        ))}
      </div>
      <div className="glass-card p-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#0866FF]/10 border border-[#0866FF]/20 flex items-center justify-center shrink-0">
          <Zap size={18} className="text-[#0866FF]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-semibold">
            App ID: <span className="font-mono text-[#0866FF]">{import.meta.env.VITE_META_APP_ID || 'Not configured'}</span>
          </p>
          <p className="text-white/30 text-xs mt-0.5 font-mono">
            Graph API {import.meta.env.VITE_META_APP_VERSION || 'v19.0'} · User: {user?.id}
          </p>
        </div>
      </div>
    </div>
  );
}
