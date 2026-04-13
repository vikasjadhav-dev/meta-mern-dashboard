import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, ArrowRight } from 'lucide-react';

export function LandingPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex flex-col items-center justify-center px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0866FF] to-[#7C3AED] flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(8,102,255,0.4)]">
        <Zap size={30} className="text-white" />
      </div>
      <h1 className="font-display text-5xl font-bold text-white mb-4">Meta Dev Dashboard</h1>
      <p className="text-white/50 text-lg max-w-md mb-10 leading-relaxed">
        Master Facebook, Instagram &amp; Marketing APIs using Test Users and Sandbox Accounts.
      </p>
      <button
        onClick={login}
        className="flex items-center gap-3 bg-[#0866FF] hover:bg-[#0559D9] text-white font-semibold px-8 py-4 rounded-2xl transition-all group text-base"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
        Login with Facebook
        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
      </button>
      <p className="text-white/20 text-xs font-mono mt-6">App must be in Development Mode · Test Users only</p>
    </div>
  );
}
