import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Package, User, Loader2, CornerDownLeft } from 'lucide-react';
import api from '../utils/api';

// ---------- data (one fetch, cached for 60s, shared by every search box) ----------
let cache = { at: 0, items: [], promise: null };
const loadItems = async () => {
  if (Date.now() - cache.at < 60000 && cache.items.length) return cache.items;
  if (cache.promise) return cache.promise;
  cache.promise = api.get('/items')
    .then((res) => {
      const list = Array.isArray(res.data) ? res.data : (res.data?.data || res.data?.items || []);
      cache = { at: Date.now(), items: list, promise: null };
      return list;
    })
    .catch((err) => { cache.promise = null; throw err; });
  return cache.promise;
};

// ---------- matching ----------
const norm = (v) => String(v ?? '').toLowerCase();
const itemText = (it) => norm([it.name, it.title, it.category, it.description, it.location, it.condition, it.User?.username, it.User?.name].join(' '));
const isPro = (u) => norm(u?.role) === 'pro' || norm(u?.accountType) === 'pro';

export const searchAll = (items, query) => {
  const q = norm(query).trim();
  if (!q) return { items: [], traders: [] };
  const words = q.split(/\s+/).filter(Boolean);

  const scored = [];
  for (const it of items) {
    const hay = itemText(it);
    if (!words.every((w) => hay.includes(w))) continue;
    const name = norm(it.name || it.title);
    let score = 1;
    if (name === q) score = 100;
    else if (name.startsWith(q)) score = 80;
    else if (name.includes(q)) score = 60;
    else if (words.every((w) => name.includes(w))) score = 40;
    else if (norm(it.category).includes(q)) score = 20;
    scored.push([score, it]);
  }
  scored.sort((a, b) => b[0] - a[0]);

  // traders = the people behind the items (by username), with how many items they have listed
  const byUser = new Map();
  for (const it of items) {
    const u = it.User;
    const uname = u?.username || u?.name;
    if (!uname) continue;
    const key = norm(uname);
    if (!byUser.has(key)) byUser.set(key, { id: u.id ?? it.userId, username: uname, pro: isPro(u), image: u.profileImage, count: 0 });
    byUser.get(key).count += 1;
  }
  const traders = [...byUser.values()]
    .filter((t) => words.every((w) => norm(t.username).includes(w)))
    .sort((a, b) => (norm(a.username).startsWith(q) ? 0 : 1) - (norm(b.username).startsWith(q) ? 0 : 1) || b.count - a.count);

  return { items: scored.map((s) => s[1]), traders };
};

const Mark = ({ text, query }) => {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length || !text) return <>{text}</>;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'ig');
  return <>{String(text).split(re).map((part, i) => (i % 2 ? <mark key={i} className="bg-emerald-500/20 text-emerald-400 rounded-sm px-0.5">{part}</mark> : <span key={i}>{part}</span>))}</>;
};

const imageOf = (it) => it.image || it.imageUrl || it.images?.[0]?.url || (typeof it.images?.[0] === 'string' ? it.images[0] : null) || it.photos?.[0] || null;

// ---------- component ----------
const GlobalSearch = ({ className = '', placeholder = 'Search items, traders...' }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(cache.items);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 150);
    return () => clearTimeout(t);
  }, [query]);

  // load the data when the box is first used
  useEffect(() => {
    if (!open) return;
    let live = true;
    setLoading(true); setFailed(false);
    loadItems().then((list) => { if (live) setItems(list); })
      .catch(() => { if (live) setFailed(true); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [open]);

  useEffect(() => {
    const onDown = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const results = useMemo(() => searchAll(items, debounced), [items, debounced]);
  const shownItems = results.items.slice(0, 6);
  const shownTraders = results.traders.slice(0, 4);
  // one flat list so the arrow keys can move through traders then items
  const flat = useMemo(() => [
    ...shownTraders.map((t) => ({ type: 'trader', data: t })),
    ...shownItems.map((i) => ({ type: 'item', data: i })),
  ], [shownTraders, shownItems]);
  useEffect(() => { setActive(-1); }, [debounced]);

  const close = () => { setOpen(false); inputRef.current?.blur(); };
  const go = (entry) => {
    close();
    if (entry.type === 'item') navigate(`/items/${entry.data.id}`);
    else navigate(`/supplierslist?search=${encodeURIComponent(entry.data.username)}`);
    setQuery('');
  };
  const seeAll = () => {
    const q = query.trim();
    if (!q) return;
    close();
    navigate(`/marketplace?search=${encodeURIComponent(q)}`);
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(flat.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (active >= 0 && flat[active]) go(flat[active]); else seeAll(); }
  };

  const hasQuery = debounced.trim().length > 0;
  const total = results.items.length + results.traders.length;
  const rowCls = (i) => `w-full flex items-center gap-3 px-3 py-2 text-left cursor-pointer transition-colors ${active === i ? 'bg-slate-800' : 'hover:bg-slate-800/60'}`;

  return (
    <div ref={boxRef} className={`relative group ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 group-focus-within:text-emerald-400 transition-colors pointer-events-none" />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-label="Search the marketplace"
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className="w-full bg-slate-900/60 border border-slate-800 rounded-md pl-9 pr-8 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 focus:bg-slate-900 transition-all font-mono"
      />
      {query && (
        <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); inputRef.current?.focus(); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 cursor-pointer">
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-full mt-2 min-w-[300px] bg-slate-950 border border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden font-mono text-xs">
          {loading && !items.length ? (
            <div className="p-5 flex items-center justify-center gap-2 text-slate-500"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Searching...</div>
          ) : failed && !items.length ? (
            <div className="p-5 text-center text-rose-400">Could not reach the server. Try again.</div>
          ) : hasQuery && total === 0 ? (
            <div className="p-5 text-center text-slate-400">No results for “{debounced}”.<br /><span className="text-[10px] text-slate-500">Try a different word, a category or a trader name.</span></div>
          ) : (
            <div className="max-h-[70vh] overflow-y-auto">
              {shownTraders.length > 0 && (
                <div>
                  <div className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Traders</div>
                  {shownTraders.map((t, i) => (
                    <button key={t.username} type="button" onMouseEnter={() => setActive(i)} onClick={() => go({ type: 'trader', data: t })} className={rowCls(i)}>
                      <span className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                        {t.image ? <img src={t.image} alt="" className="w-full h-full object-cover" /> : <User className="w-4 h-4 text-slate-500" />}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-slate-200 font-semibold truncate"><Mark text={t.username} query={debounced} /></span>
                        <span className="block text-[10px] text-slate-500">{t.count} {t.count === 1 ? 'listing' : 'listings'}</span>
                      </span>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${t.pro ? 'text-amber-400 border-amber-500/30 bg-amber-500/10' : 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'}`}>{t.pro ? 'Pro' : 'Casual'}</span>
                    </button>
                  ))}
                </div>
              )}
              {shownItems.length > 0 && (
                <div>
                  <div className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Items</div>
                  {shownItems.map((it, j) => {
                    const i = shownTraders.length + j;
                    const img = imageOf(it);
                    return (
                      <button key={it.id} type="button" onMouseEnter={() => setActive(i)} onClick={() => go({ type: 'item', data: it })} className={rowCls(i)}>
                        <span className="w-9 h-9 rounded-md bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
                          {img ? <img src={img} alt="" className="w-full h-full object-cover" /> : <Package className="w-4 h-4 text-slate-500" />}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-slate-200 font-semibold truncate"><Mark text={it.name || it.title} query={debounced} /></span>
                          <span className="block text-[10px] text-slate-500 truncate">{[it.category, it.User?.username && `by ${it.User.username}`, it.location].filter(Boolean).join(' · ')}</span>
                        </span>
                        {it.price != null && <span className="text-emerald-400 font-bold shrink-0">Ksh {Number(it.price).toLocaleString()}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
              <button type="button" onClick={seeAll} className="w-full flex items-center justify-between gap-2 px-3 py-2.5 mt-1 border-t border-slate-800 text-slate-400 hover:text-emerald-400 hover:bg-slate-900/60 cursor-pointer transition-colors">
                <span>See all results for “{query.trim()}”</span>
                <span className="flex items-center gap-1 text-[10px] text-slate-500"><CornerDownLeft className="w-3 h-3" /> Enter</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;