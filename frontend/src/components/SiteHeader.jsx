import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Sun, Moon, ChevronDown, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme/useTheme';
import GlobalSearch from './GlobalSearch';

const LOGO_DARK = '/logo/proxitrade-dark.svg';
const LOGO_LIGHT = '/logo/proxitrade-light.svg';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/upload', label: 'List Items' },
  { to: '/marketplace', label: 'Explore Marketplace' },
  { to: '/workspace', label: 'My Workspace' },
  { to: '/supplierslist', label: 'Suppliers' },
];

// Header used on the footer pages (Trending, About, Blog ...). Same look as the Home header.
const SiteHeader = () => {
  const { user, logout } = useAuth();
  const { isLight, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const isPro = String(user?.accountType || '').toLowerCase() === 'pro';

  return (
    <nav className="pt-nav sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800/80 px-6 py-3 flex flex-col gap-3 shrink-0">
      <div className="flex items-center justify-between w-full">
        <Link to="/" className="flex items-center gap-3" aria-label="ProxiTrade home">
          <img src={isLight ? LOGO_LIGHT : LOGO_DARK} alt="ProxiTrade" className="h-9 w-auto select-none" draggable={false} />
        </Link>

        <GlobalSearch className="hidden sm:block w-48 md:w-80 mx-4" />

        <div className="flex items-center gap-4">
          <button type="button" onClick={toggleTheme} aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
            title={isLight ? 'Dark mode' : 'Light mode'}
            className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-slate-900/60 rounded-lg border border-transparent hover:border-slate-800/60 transition-all cursor-pointer flex items-center justify-center">
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {!user ? (
            <div className="flex gap-4 items-center">
              <Link to="/login" className="text-slate-400 hover:text-slate-200 text-xs font-mono tracking-wide transition-colors">Sign In</Link>
              <Link to="/register" className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-mono font-bold tracking-wider px-3 py-1.5 rounded transition-all">
                <span className="hidden sm:inline">Start Sourcing &amp; Selling</span><span className="sm:hidden">Join</span>
              </Link>
            </div>
          ) : (
            <div className="relative" ref={box}>
              <div onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 pl-2 border-l border-slate-800 cursor-pointer group select-none">
                <div className={`w-8 h-8 rounded-full bg-slate-900 border overflow-hidden flex items-center justify-center shrink-0 ${isPro ? 'border-amber-500/50' : 'border-slate-700 group-hover:border-emerald-500/50'}`}>
                  {user.profileImage
                    ? <img src={user.profileImage} alt={user.username || 'User'} className="w-full h-full object-cover rounded-full" />
                    : <User className={`w-4 h-4 ${isPro ? 'text-amber-400' : 'text-slate-400'}`} />}
                </div>
                <div className="hidden lg:block text-left font-mono">
                  <span className={`text-[9px] font-bold uppercase tracking-wider block leading-none mb-0.5 ${isPro ? 'text-amber-400' : 'text-emerald-400'}`}>{isPro ? 'Pro' : 'Casual'} Tier</span>
                  <p className="text-xs text-slate-300 font-semibold leading-tight group-hover:text-white transition-colors">{user.username || user.name}</p>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-500 group-hover:text-slate-300 transition-colors" />
              </div>
              {menu && (
                <div className="absolute right-0 top-11 w-44 bg-slate-900 border border-slate-800 rounded-lg shadow-xl py-1 z-50 font-mono text-xs">
                  <button onClick={() => { setMenu(false); navigate(`/suppliers/${user.id || user._id}`); }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer">View Profile</button>
                  <button onClick={() => { setMenu(false); navigate('/workspace'); }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer">My Workspace</button>
                  <button onClick={() => { setMenu(false); logout(); navigate('/'); }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 text-rose-400 hover:text-rose-300 transition-colors border-t border-slate-800/60 cursor-pointer">Log Out</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <GlobalSearch className="sm:hidden w-full" />

      <div className="flex items-center justify-start gap-6 sm:gap-10 pt-1.5 border-t border-slate-900 font-mono text-xs w-full overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center lg:justify-start lg:pl-[15%]">
        {LINKS.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `font-medium transition-colors ${isActive ? 'text-emerald-400' : 'text-slate-400 hover:text-emerald-400'}`}>{label}</NavLink>
        ))}
      </div>
    </nav>
  );
};

export default SiteHeader;
