import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from '../../components/Toast';
import PageShell from '../../components/PageShell';

const safe = (fn, d) => { try { return fn(); } catch (e) { return d; } };

const ITEMS = [
  { key: 'token', where: 'local', name: 'token', why: 'Keeps you signed in.', life: 'Until you sign out or 30 days pass', need: true },
  { key: 'user_node', where: 'local', name: 'user_node', why: 'Remembers your name and photo so pages load faster.', life: 'Until you sign out', need: true },
  { key: 'pt-theme', where: 'local', name: 'pt-theme', why: 'Remembers whether you chose the light or dark theme.', life: 'Until you clear it', need: false },
  { key: 'pt-auth-tab', where: 'session', name: 'pt-auth-tab', why: 'Used for the sliding animation between Sign in and Create account.', life: 'Until you close the tab', need: false },
];

const present = (it) => safe(() => (it.where === 'local' ? localStorage : sessionStorage).getItem(it.key) !== null, false);

const Cookies = () => {
  const { logout } = useAuth();
  const [stored, setStored] = useState({});
  const [sure, setSure] = useState(false);

  const refresh = useCallback(() => setStored(Object.fromEntries(ITEMS.map((i) => [i.key, present(i)]))), []);
  useEffect(() => { refresh(); }, [refresh]);

  const clearAll = () => {
    logout(); // removes token and user_node and signs you out
    safe(() => localStorage.removeItem('pt-theme'));
    safe(() => sessionStorage.removeItem('pt-auth-tab'));
    setSure(false);
    refresh();
    toast.success('The data ProxiTrade stored on this device has been cleared and you are signed out.', { title: 'Cleared' });
  };

  return (
    <PageShell icon={Cookie} eyebrow="Cookie settings" title="What ProxiTrade stores on your device"
      intro="ProxiTrade only keeps the small pieces of information it needs to work. We do not use advertising or tracking cookies.">
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-5 flex gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-300 leading-relaxed">Everything below is needed to sign you in or to remember a choice you made. Because there are no optional cookies, there is nothing to switch on or off. You can remove all of it at any time.</p>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-900/60 text-slate-400 text-xs uppercase tracking-wider font-mono">
              <th className="text-left font-semibold px-4 py-3">Name</th>
              <th className="text-left font-semibold px-4 py-3">What it is for</th>
              <th className="text-left font-semibold px-4 py-3 whitespace-nowrap">How long</th>
              <th className="text-left font-semibold px-4 py-3">On this device</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {ITEMS.map((i) => (
              <tr key={i.key}>
                <td className="px-4 py-3 font-mono text-slate-200 whitespace-nowrap">{i.name}</td>
                <td className="px-4 py-3 text-slate-400 min-w-[220px]">{i.why} <span className="text-slate-500">{i.need ? '(essential)' : '(preference)'}</span></td>
                <td className="px-4 py-3 text-slate-400 min-w-[150px]">{i.life}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold ${stored[i.key] ? 'text-emerald-400' : 'text-slate-500'}`}>{stored[i.key] ? 'Stored' : 'Not stored'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="font-bold text-slate-100">Google sign-in</h2>
        <p className="mt-2 text-sm text-slate-400 leading-relaxed">If you choose "Continue with Google", the Google sign-in window is run by Google and may use its own cookies, which are covered by Google's privacy policy. If you would rather avoid that, sign in with your email and password instead.</p>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="font-bold text-slate-100">Clear my data</h2>
        <p className="mt-2 text-sm text-slate-400 leading-relaxed">This removes everything in the table from this device. You will be signed out and your theme goes back to the default.</p>
        {!sure ? (
          <button type="button" onClick={() => setSure(true)} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 text-sm font-semibold px-4 py-2.5 transition-colors cursor-pointer">
            <Trash2 className="w-4 h-4" /> Clear data on this device
          </button>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-3" role="alertdialog" aria-label="Confirm clearing data">
            <span className="text-sm text-slate-300">This will sign you out. Continue?</span>
            <button type="button" onClick={clearAll} className="rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-sm font-semibold px-4 py-2 transition-colors cursor-pointer">Yes, clear it</button>
            <button type="button" onClick={() => setSure(false)} className="rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 text-sm font-semibold px-4 py-2 transition-colors cursor-pointer">Cancel</button>
          </div>
        )}
      </section>

      <p className="mt-6 text-sm text-slate-500">More about how we handle your information is in our <Link to="/privacy" className="text-emerald-400 hover:text-emerald-300 font-semibold">Privacy policy</Link>.</p>
    </PageShell>
  );
};

export default Cookies;
