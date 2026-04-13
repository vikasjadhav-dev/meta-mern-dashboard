import { Outlet, NavLink } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, FileText, BarChart3, Instagram,
  Webhook, Code2, LogOut, Zap, Menu, X, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import clsx from 'clsx';

const NAV = [
  { to: '/dashboard',           label: 'Overview',  icon: LayoutDashboard, end: true },
  { to: '/dashboard/pages',     label: 'Pages',     icon: FileText                   },
  { to: '/dashboard/marketing', label: 'Marketing', icon: BarChart3                  },
  { to: '/dashboard/instagram', label: 'Instagram', icon: Instagram                  },
  { to: '/dashboard/webhooks',  label: 'Webhooks',  icon: Webhook                    },
  { to: '/dashboard/developer', label: 'Dev Tools', icon: Code2                      },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen]   = useState(false);

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex">
      {open && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />
      )}
      <aside className={clsx(
        'fixed top-0 left-0 h-full z-40 w-64 flex flex-col',
        'bg-[#12121A] border-r border-white/5 transition-transform duration-300',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      )}>
        <div className="px-6 py-5 border-b border-white/5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0866FF] to-[#7C3AED] flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-white text-sm">Meta Dev</p>
            <p className="text-white/30 text-xs font-mono">Dashboard v1.0</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
                isActive
                  ? 'bg-[#0866FF]/10 text-white border border-[#0866FF]/20'
                  : 'text-white/50 hover:text-white hover:bg-white/5',
              )}>
              {({ isActive }) => (
                <>
                  <Icon size={16} className={isActive ? 'text-[#0866FF]' : 'text-white/40 group-hover:text-white/60'} />
                  {label}
                  {isActive && <ChevronRight size={12} className="ml-auto text-[#0866FF]/50" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-white/5 space-y-2">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#1A1A26]">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0866FF] to-[#7C3AED] flex items-center justify-center text-white text-xs font-bold shrink-0">
              {user?.name?.[0]?.toUpperCase() ?? 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-semibold truncate">{user?.name}</p>
              <p className="text-white/30 text-xs font-mono truncate">ID: {user?.id}</p>
            </div>
            <button onClick={logout} className="text-white/30 hover:text-rose-400 transition-colors p-1">
              <LogOut size={14} />
            </button>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/5 border border-amber-500/20">
            <span className="dot-live bg-amber-400" />
            <span className="text-amber-400 text-xs font-mono">Dev Mode</span>
          </div>
        </div>
      </aside>
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 flex items-center gap-4 px-6 py-4 bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-white/5">
          <button className="lg:hidden text-white/50 hover:text-white" onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-xs font-mono text-white/30 bg-[#1A1A26] px-3 py-1.5 rounded-lg border border-white/5">
            <span className="dot-live" /> Connected
          </div>
        </header>
        <div className="flex-1 p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
