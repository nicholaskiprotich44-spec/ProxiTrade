import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, BellRing, TrendingDown, Tag, Trash2, CheckCheck, Loader2, Settings2, Eye, X, PackageX, ArrowLeft, Moon, Sun } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme/useTheme';
import ItemCard from '../components/ItemCard';
import { syncWatchlist } from '../hooks/useWatchlist';
import { toast, errorMessage, Toaster } from '../components/Toast';

const ksh = (n) => `KSh ${Number(n || 0).toLocaleString()}`;
const pctText = (n) => `${Number.isInteger(Number(n)) ? Number(n) : Number(n).toFixed(1)}%`;
const timeAgo = (d) => {
  const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

const DEAL_STEPS = [20, 30, 40, 50, 60, 70];

const Thumb = ({ item }) => (
  <div className="w-14 h-14 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
    {item?.images?.[0]
      ? <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
      : <span className="text-[8px] font-mono text-slate-600">NO_IMG</span>}
  </div>
);

const SignInPrompt = ({ navigate, what }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
    <Bell className="w-8 h-8 text-slate-600 mx-auto" />
    <p className="text-sm text-slate-300">Sign in to {what}.</p>
    <button onClick={() => navigate('/login')} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl cursor-pointer">Sign in</button>
  </div>
);

const Alerts = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const me = auth?.user;
  const myId = me ? (me.id || me._id) : null;

  const [tab, setTab] = useState('alerts');           // alerts | deals | watching | settings
  // alerts
  const [alerts, setAlerts] = useState([]);
  const [unread, setUnread] = useState(0);
  const [alertsMeta, setAlertsMeta] = useState({ page: 1, pages: 1 });
  const [alertsLoading, setAlertsLoading] = useState(false);
  // deals
  const [dealMin, setDealMin] = useState(40);
  const [deals, setDeals] = useState([]);
  const [dealsMeta, setDealsMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [dealsLoading, setDealsLoading] = useState(false);
  // watching
  const [watching, setWatching] = useState([]);
  const [watchLoading, setWatchLoading] = useState(false);
  // settings
  const [settings, setSettings] = useState({ minDropPercent: 5, dealPercent: 40, dealAlerts: true });
  const [savingSettings, setSavingSettings] = useState(false);

  const loadAlerts = useCallback(async (page = 1) => {
    if (!myId) return;
    setAlertsLoading(true);
    try {
      const res = await api.get('/alerts', { params: { page, limit: 15 } });
      setAlerts((prev) => (page === 1 ? res.data.alerts : [...prev, ...res.data.alerts]));
      setUnread(res.data.unread);
      setAlertsMeta({ page: res.data.page, pages: res.data.pages });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not load your alerts.'), { title: 'Alerts failed' });
    } finally { setAlertsLoading(false); }
  }, [myId]);

  const loadDeals = useCallback(async (page = 1, min = dealMin) => {
    setDealsLoading(true);
    try {
      const res = await api.get('/alerts/deals', { params: { min, page, limit: 9 } });
      setDeals((prev) => (page === 1 ? res.data.items : [...prev, ...res.data.items]));
      setDealsMeta({ total: res.data.total, page: res.data.page, pages: res.data.pages });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not load deals.'), { title: 'Deals failed' });
    } finally { setDealsLoading(false); }
  }, [dealMin]);

  const loadWatching = useCallback(async () => {
    if (!myId) return;
    setWatchLoading(true);
    try {
      const res = await api.get('/alerts/watch');
      setWatching(res.data.watching);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not load your watchlist.'), { title: 'Watchlist failed' });
    } finally { setWatchLoading(false); }
  }, [myId]);

  const loadSettings = useCallback(async () => {
    if (!myId) return;
    try { const res = await api.get('/alerts/settings'); setSettings(res.data); } catch { /* defaults stay */ }
  }, [myId]);

  useEffect(() => { loadAlerts(1); loadSettings(); loadWatching(); }, [loadAlerts, loadSettings, loadWatching]);
  useEffect(() => { loadDeals(1, dealMin); }, [dealMin]); // eslint-disable-line react-hooks/exhaustive-deps

  const openAlert = async (a) => {
    if (!a.seen) {
      setAlerts((prev) => prev.map((x) => (x.id === a.id ? { ...x, seen: true } : x)));
      setUnread((u) => Math.max(0, u - 1));
      api.post('/alerts/read', { ids: [a.id] }).catch(() => {});
    }
    navigate(`/items/${a.itemId}`);
  };

  const markAllRead = async () => {
    const tid = toast.loading('Marking alerts as read...', { title: 'Please wait' });
    try {
      await api.post('/alerts/read', {});
      setAlerts((prev) => prev.map((x) => ({ ...x, seen: true })));
      setUnread(0);
      toast.success('All alerts marked as read.', { title: 'Done', id: tid });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not update your alerts.'), { title: 'Failed', id: tid });
    }
  };

  const removeAlert = async (a) => {
    try {
      await api.delete(`/alerts/${a.id}`);
      setAlerts((prev) => prev.filter((x) => x.id !== a.id));
      if (!a.seen) setUnread((u) => Math.max(0, u - 1));
    } catch (err) {
      toast.error(errorMessage(err, 'Could not remove the alert.'), { title: 'Remove failed' });
    }
  };

  const unwatch = async (w) => {
    try {
      await api.delete(`/alerts/watch/${w.itemId}`);
      setWatching((prev) => {
        const next = prev.filter((x) => x.itemId !== w.itemId);
        syncWatchlist(next.map((x) => x.itemId));
        return next;
      });
      toast.info(`You will no longer get price alerts for "${w.item.name}".`, { title: 'Stopped watching' });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not stop watching this item.'), { title: 'Failed' });
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    const tid = toast.loading('Saving your alert settings...', { title: 'Please wait' });
    try {
      const res = await api.put('/alerts/settings', settings);
      setSettings({ minDropPercent: res.data.minDropPercent, dealPercent: res.data.dealPercent, dealAlerts: res.data.dealAlerts });
      toast.success(res.data?.message || 'Alert settings saved.', { title: 'Settings saved', id: tid });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save your alert settings.'), { title: 'Save failed', id: tid });
    } finally { setSavingSettings(false); }
  };

  const tabBtn = (key, label, badge) => (
    <button
      key={key}
      onClick={() => setTab(key)}
      className={`px-4 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer whitespace-nowrap ${tab === key ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
    >
      {label}{badge > 0 && <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px]">{badge}</span>}
    </button>
  );

  const { isLight, toggleTheme } = useTheme();
  const selectCls = 'bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none';

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <Toaster />

      {/* Phone / tablet bar: Home on the left, logo in the middle */}
      <div className="lg:hidden grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 -mt-2">
        <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 justify-self-start min-h-[40px] pr-2 text-sm font-medium text-slate-300 hover:text-emerald-400 cursor-pointer">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Home
        </button>
        <button type="button" onClick={() => navigate('/')} aria-label="ProxiTrade home" className="cursor-pointer">
          <img src={isLight ? '/logo/proxitrade-light.svg' : '/logo/proxitrade-dark.svg'} alt="ProxiTrade" className="h-7 w-auto select-none" draggable={false} />
        </button>
        <button type="button" onClick={toggleTheme} aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'} className="justify-self-end p-2.5 text-slate-400 hover:text-emerald-400 rounded-lg cursor-pointer">
          {isLight ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8 border-b border-slate-800 pb-5">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="hidden lg:inline-flex self-start md:self-auto items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/60 rounded-xl text-xs font-mono text-slate-400 hover:text-emerald-400 transition-all group cursor-pointer shadow-sm active:scale-[0.98]"
        >
          <span className="transform group-hover:-translate-x-0.5 transition-transform">←</span> Home
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2"><BellRing className="w-5 h-5 text-amber-400" /> Price drop alerts</h1>
          <p className="text-xs text-slate-400 mt-1">Get told when a seller lowers a price, and find listings priced far below their original price.</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="flex px-2 border-b border-slate-800 overflow-x-auto">
          {tabBtn('alerts', 'My alerts', unread)}
          {tabBtn('deals', 'Deals')}
          {tabBtn('watching', `Watching${watching.length ? ` (${watching.length})` : ''}`)}
          {tabBtn('settings', 'Settings')}
        </div>

        <div className="p-4 sm:p-6">
          {/* ---------- MY ALERTS ---------- */}
          {tab === 'alerts' && (!myId ? <SignInPrompt navigate={navigate} what="see your price drop alerts" /> : (
            <div className="space-y-3">
              {alerts.length > 0 && (
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400">{unread > 0 ? `${unread} new` : 'All caught up'}</p>
                  {unread > 0 && (
                    <button onClick={markAllRead} className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 cursor-pointer">
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all as read
                    </button>
                  )}
                </div>
              )}

              {alertsLoading && alerts.length === 0 && <div className="py-10 flex justify-center"><Loader2 className="w-5 h-5 text-slate-500 animate-spin" /></div>}

              {!alertsLoading && alerts.length === 0 && (
                <div className="py-10 text-center space-y-2">
                  <Bell className="w-8 h-8 text-slate-700 mx-auto" />
                  <p className="text-sm text-slate-300">No alerts yet.</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">Tap the bell on any listing, or add it to your cart. When the seller lowers the price you will see it here.</p>
                  <button onClick={() => navigate('/marketplace')} className="mt-2 px-4 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-semibold rounded-xl cursor-pointer">Browse the marketplace</button>
                </div>
              )}

              {alerts.map((a) => (
                <div
                  key={a.id}
                  onClick={() => openAlert(a)}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${a.seen ? 'bg-slate-950/40 border-slate-800 hover:border-slate-700' : 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500/60'}`}
                >
                  <Thumb item={a.item} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      {!a.seen && <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" aria-label="New" />}
                      <p className="text-sm font-bold text-slate-100 truncate">{a.item?.name || 'Listing removed'}</p>
                    </div>
                    {a.type === 'price_drop' ? (
                      <p className="text-xs text-slate-300 flex flex-wrap items-center gap-x-2">
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-bold"><TrendingDown className="w-3.5 h-3.5" /> Price dropped {pctText(a.dropPercent)}</span>
                        <span className="font-mono text-slate-500 line-through">{ksh(a.oldPrice)}</span>
                        <span className="font-mono text-slate-100 font-bold">{ksh(a.newPrice)}</span>
                      </p>
                    ) : (
                      <p className="text-xs text-slate-300 flex flex-wrap items-center gap-x-2">
                        <span className="inline-flex items-center gap-1 text-amber-400 font-bold"><Tag className="w-3.5 h-3.5" /> Deal: {pctText(a.discountPercent)} below original</span>
                        <span className="font-mono text-slate-100 font-bold">{ksh(a.newPrice)}</span>
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500 font-mono flex flex-wrap gap-x-3">
                      {a.type === 'price_drop' && a.discountPercent > 0 && <span>{pctText(a.discountPercent)} below original price</span>}
                      <span>{timeAgo(a.createdAt)}</span>
                      {a.item && !a.stillAvailable && <span className="inline-flex items-center gap-1 text-rose-400"><PackageX className="w-3 h-3" /> Sold</span>}
                    </p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeAlert(a); }}
                    aria-label="Remove alert"
                    className="p-2 text-slate-500 hover:text-rose-400 rounded-lg cursor-pointer"
                  ><X className="w-4 h-4" /></button>
                </div>
              ))}

              {alertsMeta.page < alertsMeta.pages && (
                <div className="text-center pt-1">
                  <button onClick={() => loadAlerts(alertsMeta.page + 1)} disabled={alertsLoading} className="px-4 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50">
                    {alertsLoading ? 'Loading...' : 'Show more'}
                  </button>
                </div>
              )}
            </div>
          ))}

          {/* ---------- DEALS ---------- */}
          {tab === 'deals' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 mr-1">At least</span>
                {DEAL_STEPS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setDealMin(p)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${dealMin === p ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'}`}
                  >{p}% off</button>
                ))}
                <span className="text-xs text-slate-500 ml-auto font-mono">{dealsMeta.total} {dealsMeta.total === 1 ? 'listing' : 'listings'}</span>
              </div>
              <p className="text-[11px] text-slate-500">Discount is the resale price compared with the price the item was originally bought for.</p>

              {dealsLoading && deals.length === 0 && <div className="py-10 flex justify-center"><Loader2 className="w-5 h-5 text-slate-500 animate-spin" /></div>}
              {!dealsLoading && deals.length === 0 && <p className="py-10 text-center text-sm text-slate-400">No listings are {dealMin}% or more below their original price right now. Try a smaller percentage.</p>}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {deals.map((it) => (
                  <div key={it.id} className="relative">
                    <ItemCard item={it} />
                    <span className="absolute top-7 left-7 bg-amber-500 text-slate-950 text-[11px] font-mono font-black px-2 py-1 rounded-md shadow-lg pointer-events-none">
                      -{Math.round(it.discountPercent)}%
                    </span>
                  </div>
                ))}
              </div>

              {dealsMeta.page < dealsMeta.pages && (
                <div className="text-center">
                  <button onClick={() => loadDeals(dealsMeta.page + 1)} disabled={dealsLoading} className="px-4 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50">
                    {dealsLoading ? 'Loading...' : 'Show more'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ---------- WATCHING ---------- */}
          {tab === 'watching' && (!myId ? <SignInPrompt navigate={navigate} what="see the items you are watching" /> : (
            <div className="space-y-3">
              {watchLoading && watching.length === 0 && <div className="py-10 flex justify-center"><Loader2 className="w-5 h-5 text-slate-500 animate-spin" /></div>}
              {!watchLoading && watching.length === 0 && (
                <div className="py-10 text-center space-y-2">
                  <Eye className="w-8 h-8 text-slate-700 mx-auto" />
                  <p className="text-sm text-slate-300">You are not watching any items.</p>
                  <p className="text-xs text-slate-500">Tap the bell on a listing to get an alert when its price drops. Items in your cart are watched automatically.</p>
                </div>
              )}
              {watching.map((w) => (
                <div key={w.id} onClick={() => navigate(`/items/${w.itemId}`)} className="flex items-center gap-3 p-3 rounded-xl border bg-slate-950/40 border-slate-800 hover:border-slate-700 cursor-pointer">
                  <Thumb item={w.item} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-bold text-slate-100 truncate">{w.item.name}</p>
                    <p className="text-xs font-mono flex flex-wrap items-center gap-x-2">
                      <span className="text-slate-100 font-bold">{ksh(w.item.resalePrice)}</span>
                      {w.priceWhenWatched && w.changePercent > 0 && <span className="text-emerald-400">down {pctText(w.changePercent)} since you watched (was {ksh(w.priceWhenWatched)})</span>}
                      {w.priceWhenWatched && w.changePercent < 0 && <span className="text-rose-400">up {pctText(Math.abs(w.changePercent))} since you watched</span>}
                      {(!w.priceWhenWatched || w.changePercent === 0) && <span className="text-slate-500">no change yet</span>}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {pctText(w.discountPercent)} below original price{!w.item.inStock && <span className="text-rose-400"> · Sold</span>}
                    </p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); unwatch(w); }} className="px-3 py-1.5 bg-slate-950 border border-slate-800 hover:border-rose-500/50 text-slate-400 hover:text-rose-400 text-xs rounded-lg cursor-pointer">Stop</button>
                </div>
              ))}
            </div>
          ))}

          {/* ---------- SETTINGS ---------- */}
          {tab === 'settings' && (!myId ? <SignInPrompt navigate={navigate} what="change your alert settings" /> : (
            <form onSubmit={saveSettings} className="max-w-md space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-2"><Settings2 className="w-3.5 h-3.5 text-slate-500" /> Alert me when a price drops by at least</label>
                <select className={selectCls} value={settings.minDropPercent} onChange={(e) => setSettings({ ...settings, minDropPercent: Number(e.target.value) })}>
                  {[1, 5, 10, 15, 20, 30, 50].map((p) => <option key={p} value={p}>{p}%</option>)}
                </select>
                <p className="text-[11px] text-slate-500">Applies to items you watch or have in your cart. Smaller cuts are ignored.</p>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
                  <input type="checkbox" checked={settings.dealAlerts} onChange={(e) => setSettings({ ...settings, dealAlerts: e.target.checked })} className="accent-emerald-500" />
                  Tell me about new deals
                </label>
                <p className="text-[11px] text-slate-500">Get an alert when a listing is posted, or cut, to at least this far below its original price:</p>
                <select disabled={!settings.dealAlerts} className={`${selectCls} disabled:opacity-40`} value={settings.dealPercent} onChange={(e) => setSettings({ ...settings, dealPercent: Number(e.target.value) })}>
                  {[20, 30, 40, 50, 60, 70, 80].map((p) => <option key={p} value={p}>{p}% below original</option>)}
                </select>
              </div>

              <button type="submit" disabled={savingSettings} className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl cursor-pointer">
                {savingSettings ? 'Saving...' : 'Save settings'}
              </button>
            </form>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Alerts;
