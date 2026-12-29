import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Activity, RefreshCw, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import api from '../../utils/api';
import PageShell from '../../components/PageShell';

const BASE = api.defaults.baseURL || '/api';
const SLOW_MS = 1500;

const CHECKS = [
  { name: 'Marketplace', note: 'Listings and market numbers', path: '/items/market-stats' },
  { name: 'Price drop alerts', note: 'Recent price cuts and deals', path: '/alerts/recent-drops?limit=1' },
  { name: 'Trending', note: 'Trending this week', path: '/alerts/trending?limit=1' },
  { name: 'Suppliers', note: 'Supplier directory', path: '/users/featured-suppliers' },
];

const LOOK = {
  ok: { Icon: CheckCircle2, text: 'Operational', cls: 'text-emerald-400' },
  slow: { Icon: AlertTriangle, text: 'Slow', cls: 'text-amber-400' },
  down: { Icon: XCircle, text: 'Not responding', cls: 'text-rose-400' },
  wait: { Icon: RefreshCw, text: 'Checking...', cls: 'text-slate-500' },
};

const probe = async (path) => {
  const t0 = performance.now();
  try {
    await axios.get(BASE + path, { timeout: 8000 });
    const ms = Math.round(performance.now() - t0);
    return { state: ms >= SLOW_MS ? 'slow' : 'ok', ms };
  } catch (e) {
    return { state: 'down', ms: null };
  }
};

const Status = () => {
  const [res, setRes] = useState({});
  const [busy, setBusy] = useState(true);
  const [at, setAt] = useState(null);

  const run = useCallback(async () => {
    setBusy(true);
    const out = await Promise.all(CHECKS.map(async (c) => [c.path, await probe(c.path)]));
    setRes(Object.fromEntries(out));
    setAt(new Date());
    setBusy(false);
  }, []);

  useEffect(() => { run(); const id = setInterval(run, 60000); return () => clearInterval(id); }, [run]);

  const states = CHECKS.map((c) => res[c.path]?.state || 'wait');
  const overall = busy && !at ? 'wait' : states.includes('down') ? (states.every((s) => s === 'down') ? 'down' : 'partial') : states.includes('slow') ? 'slow' : 'ok';
  const banner = {
    wait: { cls: 'border-slate-800 bg-slate-900/40 text-slate-300', Icon: RefreshCw, text: 'Checking our systems...' },
    ok: { cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400', Icon: CheckCircle2, text: 'All systems operational' },
    slow: { cls: 'border-amber-500/30 bg-amber-500/10 text-amber-400', Icon: AlertTriangle, text: 'Some services are slower than usual' },
    partial: { cls: 'border-amber-500/30 bg-amber-500/10 text-amber-400', Icon: AlertTriangle, text: 'Some services are not responding' },
    down: { cls: 'border-rose-500/30 bg-rose-500/10 text-rose-400', Icon: XCircle, text: 'We cannot reach ProxiTrade right now' },
  }[overall];

  return (
    <PageShell icon={Activity} eyebrow="Status page" title="ProxiTrade status" intro="A live check of the main parts of ProxiTrade, run from your browser each time you open this page.">
      <div role="status" className={`rounded-2xl border p-5 flex items-center justify-between gap-4 ${banner.cls}`}>
        <p className="flex items-center gap-3 font-bold text-lg"><banner.Icon className={`w-6 h-6 ${overall === 'wait' ? 'animate-spin' : ''}`} /> {banner.text}</p>
        <button type="button" onClick={run} disabled={busy} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 border border-slate-700 hover:border-emerald-500/50 rounded-lg px-3 py-2 disabled:opacity-60 cursor-pointer transition-colors">
          <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 divide-y divide-slate-800/80">
        {CHECKS.map((c) => {
          const r = res[c.path]; const look = LOOK[r?.state || 'wait']; const L = look.Icon;
          return (
            <div key={c.path} className="flex items-center justify-between gap-4 px-5 py-4">
              <div><p className="text-sm font-semibold text-slate-100">{c.name}</p><p className="text-xs text-slate-500">{c.note}</p></div>
              <div className="text-right">
                <p className={`inline-flex items-center gap-1.5 text-sm font-semibold ${look.cls}`}><L className={`w-4 h-4 ${!r ? 'animate-spin' : ''}`} /> {look.text}</p>
                {r?.ms != null && <p className="text-xs text-slate-500 font-mono">{r.ms} ms</p>}
              </div>
            </div>
          );
        })}
      </div>
      {at && <p className="mt-4 text-xs text-slate-500">Last checked at {at.toLocaleTimeString()}. This page refreshes itself every minute.</p>}
    </PageShell>
  );
};

export default Status;
