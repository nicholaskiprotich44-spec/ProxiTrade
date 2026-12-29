import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Sun, Moon } from 'lucide-react';
import { Toaster } from './Toast';
import { useTheme } from '../theme/useTheme';

// Logos live in /public/logo/ (transparent SVGs, one per theme)
export const LOGO_DARK = '/logo/proxitrade-dark.svg';
export const LOGO_LIGHT = '/logo/proxitrade-light.svg';

// Split-screen layout shared by Login and Register.
//   panelSide="left"  -> information panel on the left, form on the right (Sign up)
//   panelSide="right" -> form on the left, information panel on the right (Log in)
// The panel is always dark (pt-keep-dark) so it looks the same in both themes.
// Small sun/moon switch (kept here so this file has no extra dependency)
const ThemeSwitch = () => {
  const { isLight, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      title={isLight ? 'Dark mode' : 'Light mode'}
      className="p-2.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-900/60 rounded-lg border border-transparent hover:border-slate-800/60 transition-all cursor-pointer flex items-center justify-center"
    >
      {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
    </button>
  );
};

const readPrev = () => { try { return sessionStorage.getItem('pt-auth-tab'); } catch (e) { return null; } };

// Sliding "Sign in | Create account" switch. The pill starts where it was on the previous page and glides across.
const AuthTabs = ({ active, shown }) => (
  <div className="relative grid grid-cols-2 p-1 rounded-xl border border-slate-800 bg-slate-900/50 text-sm font-semibold" role="tablist">
    <span
      aria-hidden="true"
      className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-emerald-500 shadow-lg shadow-emerald-500/20"
      style={{ transform: `translateX(${shown === 'register' ? '100%' : '0'})`, transition: 'transform .45s cubic-bezier(.65,0,.25,1)' }}
    />
    {[['login', 'Sign in', '/login'], ['register', 'Create account', '/register']].map(([id, label, to]) => (
      <Link key={id} to={to} role="tab" aria-selected={active === id}
        className={`relative z-10 text-center py-2 rounded-lg transition-colors duration-300 ${shown === id ? 'text-slate-950' : 'text-slate-400 hover:text-slate-200'}`}>
        {label}
      </Link>
    ))}
  </div>
);

// Phone / tablet version of the info panel: a compact dark card above the form (the big panel needs a wide screen)
const CompactPanel = ({ badge, title, accent, chips = [] }) => (
  <div className="pt-keep-dark lg:hidden">
    <div className="relative overflow-hidden rounded-2xl bg-slate-950 text-slate-100 border border-emerald-500/15 px-5 py-5">
      <div aria-hidden="true" className="absolute -top-16 -left-10 w-48 h-48 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
      <div className="relative">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">{badge}</span>
        <p className="mt-1.5 text-lg sm:text-xl font-bold leading-snug text-white">{title} <span className="text-emerald-400">{accent}</span></p>
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map(({ Icon, text }) => (
            <span key={text} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-slate-200">
              <Icon className="w-3.5 h-3.5 text-emerald-400" /> {text}
            </span>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const AuthShell = ({ panelSide = 'left', panel, compact, active, children }) => {
  const { isLight } = useTheme();
  const [prev] = useState(readPrev);
  const [shown, setShown] = useState(prev && prev !== active ? prev : active);
  const enter = prev === 'login' && active === 'register' ? 'pt-in-right' : prev === 'register' && active === 'login' ? 'pt-in-left' : 'pt-in-up';

  useEffect(() => {
    let a; const b = requestAnimationFrame(() => { a = requestAnimationFrame(() => setShown(active)); });
    try { sessionStorage.setItem('pt-auth-tab', active); } catch (e) { /* ignore */ }
    return () => { cancelAnimationFrame(b); cancelAnimationFrame(a); };
  }, [active]);

  const aside = (
    <aside className="pt-keep-dark hidden lg:block lg:w-[46%] xl:w-1/2 shrink-0 lg:sticky lg:top-0 lg:h-screen self-start">
     {/* the dark background sits on a child of .pt-keep-dark so the light theme never remaps it */}
     <div className="relative flex w-full h-full overflow-hidden bg-slate-950 text-slate-100">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 w-[30rem] h-[30rem] rounded-full bg-teal-500/15 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right,#fff 1px,transparent 1px),linear-gradient(to bottom,#fff 1px,transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />
      </div>
      <div className="relative z-10 flex flex-col gap-6 w-full h-full overflow-y-auto px-10 xl:px-12 py-8">
        <Link to="/" aria-label="ProxiTrade home" className="inline-block self-start shrink-0">
          <img src={LOGO_DARK} alt="ProxiTrade" className="h-8 w-auto" />
        </Link>
        <div className="max-w-md my-auto pt-in-up" key={active}>{panel}</div>
        <p className="text-xs text-slate-500 shrink-0">© {new Date().getFullYear()} ProxiTrade · Trade close to home</p>
      </div>
     </div>
    </aside>
  );

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {panelSide === 'left' && aside}
      <main className="flex-1 min-w-0 flex flex-col">
        <div className="grid grid-cols-[1fr_auto_1fr] lg:flex lg:justify-between items-center gap-2 px-4 sm:px-8 pt-3 sm:pt-5">
          <Link
            to="/"
            aria-label="Back to home"
            className="inline-flex items-center gap-1.5 justify-self-start min-h-[40px] pr-2 text-sm lg:text-xs font-medium text-slate-300 lg:text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
            <span className="lg:hidden">Home</span>
            <span className="hidden lg:inline">Back to marketplace</span>
          </Link>
          <Link to="/" className="lg:hidden justify-self-center" aria-label="ProxiTrade home">
            <img src={isLight ? LOGO_LIGHT : LOGO_DARK} alt="ProxiTrade" className="h-7 w-auto" />
          </Link>
          <div className="justify-self-end"><ThemeSwitch /></div>
        </div>
        <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-6 sm:py-8">
          <div className="w-full max-w-md space-y-7">
            {compact && <CompactPanel {...compact} />}
            {active && <AuthTabs active={active} shown={shown} />}
            <div className={enter}>{children}</div>
          </div>
        </div>
      </main>
      {panelSide === 'right' && aside}
      <style>{`
        @keyframes ptInR{from{opacity:0;transform:translateX(36px)}to{opacity:1;transform:none}}
        @keyframes ptInL{from{opacity:0;transform:translateX(-36px)}to{opacity:1;transform:none}}
        @keyframes ptInU{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
        .pt-in-right{animation:ptInR .5s cubic-bezier(.2,.8,.2,1) both}
        .pt-in-left{animation:ptInL .5s cubic-bezier(.2,.8,.2,1) both}
        .pt-in-up{animation:ptInU .5s cubic-bezier(.2,.8,.2,1) both}
        @media (prefers-reduced-motion: reduce){.pt-in-right,.pt-in-left,.pt-in-up{animation:none}}
      `}</style>
      <Toaster />
    </div>
  );
};

export default AuthShell;
