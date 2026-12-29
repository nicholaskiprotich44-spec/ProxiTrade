import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Crown, Check, Minus, Loader2, ShoppingBag, Store } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { toast, errorMessage } from '../../components/Toast';
import PageShell from '../../components/PageShell';

const ROWS = [
  ['Price', 'Free', 'Free'],
  ['Active interactions', '5 at a time', 'Unlimited'],
  ['Browse, watch items and price drop alerts', true, true],
  ['Message sellers and buyers', true, true],
  ['Sell items and manage them in your workspace', true, true],
  ['Pro badge on your profile', false, true],
  ['Eligible for Featured Suppliers on the Home page', false, true],
];

const Cell = ({ v }) => (v === true ? <Check className="w-4 h-4 text-emerald-400 mx-auto" aria-label="Included" />
  : v === false ? <Minus className="w-4 h-4 text-slate-600 mx-auto" aria-label="Not included" />
  : <span className="text-slate-200">{v}</span>);

const Upgrade = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const isPro = String(user?.accountType || '').toLowerCase() === 'pro';

  const upgrade = async () => {
    if (!user) { navigate('/login', { state: { from: { pathname: '/upgrade' }, reason: 'Sign in to upgrade your account to Pro.' } }); return; }
    if (busy) return;
    setBusy(true);
    try {
      const res = await api.put('/users/upgrade');
      updateUser(res.data.user || { accountType: 'pro' });
      toast.success('Your account is now Pro. Welcome aboard!', { title: 'Upgraded' });
    } catch (err) {
      toast.error(errorMessage(err, 'We could not upgrade your account. Please try again.'), { title: 'Upgrade failed' });
    } finally { setBusy(false); }
  };

  return (
    <PageShell icon={Crown} eyebrow="Upgrade to Pro" title="Sell without limits" intro="Pro is free on ProxiTrade. Switch whenever you are ready to sell more and be seen as a supplier.">
      {isPro && (
        <div className="mb-8 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-amber-400 font-bold flex items-center gap-2"><Crown className="w-4 h-4" /> You are already on Pro</p>
            <p className="text-sm text-slate-400 mt-1">Everything below is already unlocked on your account.</p>
          </div>
          <Link to="/workspace" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-4 py-2 rounded-lg transition-colors">Go to my workspace</Link>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <ShoppingBag className="w-5 h-5 text-slate-400" />
          <h2 className="mt-3 text-lg font-bold text-slate-100">Casual</h2>
          <p className="text-sm text-slate-400 mt-1">For buying and the occasional sale.</p>
          <p className="mt-4 text-2xl font-bold text-slate-100">Ksh 0</p>
          {user && !isPro && <p className="mt-3 text-xs font-mono text-emerald-400 uppercase tracking-wider">Your current plan</p>}
        </div>
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-6 ring-1 ring-emerald-500/20">
          <Store className="w-5 h-5 text-emerald-400" />
          <h2 className="mt-3 text-lg font-bold text-slate-100">Pro</h2>
          <p className="text-sm text-slate-400 mt-1">For people who sell regularly.</p>
          <p className="mt-4 text-2xl font-bold text-slate-100">Ksh 0</p>
          {isPro
            ? <p className="mt-3 text-xs font-mono text-amber-400 uppercase tracking-wider">Your current plan</p>
            : (
              <button onClick={upgrade} disabled={busy}
                className="mt-4 w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-semibold py-2.5 text-sm transition-colors cursor-pointer">
                {busy ? (<><Loader2 className="w-4 h-4 animate-spin" /> Upgrading...</>) : user ? 'Upgrade to Pro' : 'Sign in to upgrade'}
              </button>
            )}
        </div>
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-900/60 text-slate-400 text-xs uppercase tracking-wider font-mono">
              <th className="text-left font-semibold px-4 py-3">What you get</th>
              <th className="px-4 py-3 w-32">Casual</th>
              <th className="px-4 py-3 w-32 text-emerald-400">Pro</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {ROWS.map(([label, a, b]) => (
              <tr key={label}>
                <td className="px-4 py-3 text-slate-300">{label}</td>
                <td className="px-4 py-3 text-center"><Cell v={a} /></td>
                <td className="px-4 py-3 text-center"><Cell v={b} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
};

export default Upgrade;
