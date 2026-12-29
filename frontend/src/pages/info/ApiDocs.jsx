import React, { useState } from 'react';
import axios from 'axios';
import { Code2, Play, Loader2, Lock, Globe } from 'lucide-react';
import api from '../../utils/api';
import PageShell from '../../components/PageShell';

const BASE = api.defaults.baseURL || '/api';

// auth: false = public, true = needs a Bearer token. `try` = path the "Try it" button calls (public GETs only).
const GROUPS = [
  { name: 'Marketplace', rows: [
    { m: 'GET', p: '/items', d: 'List items. Filters: search, minPrice, maxPrice, maxAge, condition. Sold items are hidden unless includeSold=true.', try: '/items?search=tv' },
    { m: 'GET', p: '/items/:id', d: 'One item with its details.' },
    { m: 'GET', p: '/items/market-stats', d: 'Marketplace numbers: active listings, deals closed, success rate.', try: '/items/market-stats' },
    { m: 'POST', p: '/items', d: 'Create a listing. multipart/form-data with up to 5 images (JPG, PNG, WEBP, under 5MB each).', auth: true },
    { m: 'PUT', p: '/items/:id', d: 'Edit one of your listings. Lowering the price alerts watchers.', auth: true },
    { m: 'PUT', p: '/items/:id/stock', d: 'Mark one of your listings as sold or back in stock.', auth: true },
    { m: 'DELETE', p: '/items/:id', d: 'Delete one of your listings.', auth: true },
  ] },
  { name: 'Price drops and trending', rows: [
    { m: 'GET', p: '/alerts/recent-drops', d: 'Newest price cuts (falls back to top deals in a quiet week).', try: '/alerts/recent-drops?limit=3' },
    { m: 'GET', p: '/alerts/deals', d: 'In-stock items at least min% below their original price (?min=40&page&limit).', try: '/alerts/deals?min=30&limit=3' },
    { m: 'GET', p: '/alerts/trending', d: 'Items buyers watched or asked about in the last 7 days.', try: '/alerts/trending?limit=3' },
    { m: 'GET', p: '/alerts/watch', d: 'Items you are watching.', auth: true },
    { m: 'POST', p: '/alerts/watch/:itemId', d: 'Start watching an item.', auth: true },
    { m: 'DELETE', p: '/alerts/watch/:itemId', d: 'Stop watching an item.', auth: true },
    { m: 'GET', p: '/alerts', d: 'Your price drop alerts, newest first.', auth: true },
  ] },
  { name: 'Suppliers', rows: [
    { m: 'GET', p: '/users/featured-suppliers', d: 'Top Pro suppliers.', try: '/users/featured-suppliers' },
    { m: 'GET', p: '/users/all-suppliers', d: 'Every supplier, Pro accounts first.', try: '/users/all-suppliers' },
    { m: 'GET', p: '/suppliers/:id', d: 'A supplier profile with stats.' },
    { m: 'GET', p: '/suppliers/:id/items', d: 'A supplier\'s listings.' },
    { m: 'GET', p: '/suppliers/:id/reviews', d: 'A supplier\'s buyer reviews.' },
    { m: 'POST', p: '/suppliers/:id/reviews', d: 'Rate a supplier.', auth: true },
  ] },
  { name: 'Accounts', rows: [
    { m: 'POST', p: '/users/register', d: 'Create an account. Fields: username, email, password, location, phoneNumber, accountType, profileImage (optional).' },
    { m: 'POST', p: '/users/login', d: 'Sign in with email and password. Returns a token.' },
    { m: 'POST', p: '/users/google', d: 'Sign in or sign up with a Google ID token ({ credential }).' },
    { m: 'GET', p: '/users/me', d: 'The signed-in user.', auth: true },
    { m: 'PUT', p: '/users/upgrade', d: 'Switch your account to Pro.', auth: true },
  ] },
];

const COLORS = { GET: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10', POST: 'text-sky-400 border-sky-500/30 bg-sky-500/10', PUT: 'text-amber-400 border-amber-500/30 bg-amber-500/10', DELETE: 'text-rose-400 border-rose-500/30 bg-rose-500/10' };

const Code = ({ children }) => (
  <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 font-mono leading-relaxed">{children}</pre>
);

const Row = ({ r }) => {
  const [state, setState] = useState({ busy: false, out: '', err: '' });
  const run = async () => {
    setState({ busy: true, out: '', err: '' });
    try {
      const res = await axios.get(BASE + r.try, { timeout: 10000 });
      const text = JSON.stringify(res.data, null, 2);
      setState({ busy: false, out: text.length > 1800 ? `${text.slice(0, 1800)}\n... (shortened)` : text, err: '' });
    } catch (e) {
      setState({ busy: false, out: '', err: e.response ? `Request failed with status ${e.response.status}.` : 'Could not reach the server.' });
    }
  };
  return (
    <div className="px-4 py-3.5 min-w-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${COLORS[r.m]}`}>{r.m}</span>
        <code className="text-sm text-slate-100 font-mono break-all">{r.p}</code>
        <span className={`inline-flex items-center gap-1 text-[11px] ${r.auth ? 'text-amber-400' : 'text-slate-500'}`}>{r.auth ? <><Lock className="w-3 h-3" /> Token required</> : <><Globe className="w-3 h-3" /> Public</>}</span>
        {r.try && (
          <button type="button" onClick={run} disabled={state.busy} className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 disabled:opacity-60 cursor-pointer">
            {state.busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />} Try it
          </button>
        )}
      </div>
      <p className="mt-1.5 text-sm text-slate-400">{r.d}</p>
      {state.err && <p className="mt-2 text-xs text-rose-400">{state.err}</p>}
      {state.out && <Code>{state.out}</Code>}
    </div>
  );
};

const ApiDocs = () => (
  <PageShell wide icon={Code2} eyebrow="API documentation" title="Build with the ProxiTrade API"
    intro="A simple JSON API over HTTPS. Public endpoints need nothing. The others need the token you get when you sign in.">
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
      <section className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
        <h2 className="font-bold text-slate-100">Base URL</h2>
        <Code>{BASE}</Code>
      </section>
      <section className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 lg:col-span-2">
        <h2 className="font-bold text-slate-100">Authentication</h2>
        <p className="mt-1.5 text-sm text-slate-400">Sign in to get a token (valid for 30 days), then send it in the Authorization header.</p>
        <Code>{`curl -X POST ${BASE}/users/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"you@example.com","password":"secret1"}'

curl ${BASE}/users/me \\
  -H "Authorization: Bearer YOUR_TOKEN"`}</Code>
        <p className="mt-3 text-xs text-slate-500">Errors come back as JSON with a <code className="font-mono text-slate-400">message</code> field. 401 means the token is missing or has expired.</p>
      </section>
    </div>

    <div className="space-y-8">
      {GROUPS.map((g) => (
        <section key={g.name}>
          <h2 className="mb-3 text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">{g.name}</h2>
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/40 divide-y divide-slate-800/80 overflow-hidden">
            {g.rows.map((r) => <Row key={r.m + r.p} r={r} />)}
          </div>
        </section>
      ))}
    </div>
  </PageShell>
);

export default ApiDocs;
