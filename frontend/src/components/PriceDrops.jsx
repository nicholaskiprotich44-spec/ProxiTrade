import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Tag, TrendingDown, Eye } from 'lucide-react';
import api from '../utils/api';
import WatchBell from './WatchBell';

const ksh = (n) => `KSh ${Number(n || 0).toLocaleString()}`;
const num = (n) => Number(n || 0).toLocaleString();
const pctText = (n) => `${Math.round(Number(n))}%`;
const timeAgo = (d) => {
  if (!d) return '';
  const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
  if (s < 3600) return `cut ${Math.max(1, Math.floor(s / 60))} min ago`;
  if (s < 86400) return `cut ${Math.floor(s / 3600)} hr ago`;
  return `cut ${Math.floor(s / 86400)} d ago`;
};

const Photo = ({ item, className }) => (
  <div className={`bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center ${className}`}>
    {item.images?.[0]
      ? <img src={item.images[0]} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
      : <Tag className="w-8 h-8 text-slate-700" />}
  </div>
);

const Bar = ({ value }) => (
  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
    <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-400" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>
);

// Home page section: the newest seller price cuts, with what they dropped from, the amount saved and the % below original.
// Falls back to the best deals when no seller has cut a price recently. Renders nothing while empty.
const PriceDrops = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api.get('/alerts/recent-drops', { params: { limit: 5 } })
      .then((res) => { if (alive) setData(res.data); })
      .catch(() => { if (alive) setData(null); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  if (loading) {
    return (
      <section className="bg-slate-950 px-6 py-12 border-t border-slate-900 w-full">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 animate-pulse">
          <div className="lg:col-span-5 h-96 rounded-2xl bg-slate-900/60" />
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">{[0, 1, 2, 3].map((i) => <div key={i} className="h-44 rounded-2xl bg-slate-900/60" />)}</div>
        </div>
      </section>
    );
  }
  if (!data) return null; // the server could not be reached: show nothing rather than an error on the home page
  if (!data.items?.length) {
    // nothing cut or discounted yet: keep the section visible (also for visitors who are not signed in)
    return (
      <section className="bg-slate-950 px-6 py-12 border-t border-slate-900 w-full">
        <div className="max-w-6xl mx-auto rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center space-y-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-800 bg-emerald-950/60 text-[11px] font-mono font-bold tracking-widest text-emerald-300 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Live price cuts
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-100 tracking-tight">Price drops</h2>
          <p className="text-sm text-slate-400 font-sans max-w-md mx-auto">No seller has lowered a price yet. When one does, you will see what it dropped from and how much you save, right here.</p>
          <button type="button" onClick={() => navigate('/marketplace')} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm cursor-pointer transition-colors">
            Browse the marketplace <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    );
  }

  const isDrops = data.mode === 'drops';
  const [top, ...rest] = data.items;
  const open = (id) => navigate(`/items/${id}`);

  return (
    <section className="bg-slate-950 px-6 py-12 border-t border-slate-900 w-full">
      <div className="max-w-6xl mx-auto space-y-7">
        {/* header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-800 bg-emerald-950/60 text-[11px] font-mono font-bold tracking-widest text-emerald-300 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {isDrops ? 'Live price cuts' : 'Best deals right now'}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100 tracking-tight">{isDrops ? 'Price drops' : 'Top deals'}</h2>
            <p className="text-sm text-slate-400 font-sans leading-relaxed">
              {isDrops
                ? 'Sellers just lowered these. See what each one dropped from, how much you save, and how far below the original price it now sits.'
                : 'No sellers have cut prices recently, so here are the listings priced furthest below their original price.'}
            </p>
          </div>
          <div className="flex flex-wrap items-stretch gap-3">
            <div className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 min-w-[100px]">
              <div className="text-xl font-extrabold text-slate-100 font-mono">{data.stats.count}</div>
              <div className="text-[11px] text-slate-400 font-sans">{isDrops ? 'cuts live now' : 'deals'}</div>
            </div>
            <div className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 min-w-[100px]">
              <div className="text-xl font-extrabold text-emerald-400 font-mono">-{pctText(data.stats.biggest)}</div>
              <div className="text-[11px] text-slate-400 font-sans">biggest {isDrops ? 'cut' : 'discount'}</div>
            </div>
            <div className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 min-w-[100px]">
              <div className="text-xl font-extrabold text-amber-400 font-mono">-{pctText(data.stats.average)}</div>
              <div className="text-[11px] text-slate-400 font-sans">average</div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/alerts')}
              className="inline-flex items-center gap-2 px-5 min-h-[52px] rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm cursor-pointer transition-colors"
            >
              See all alerts <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* biggest drop */}
          <div
            onClick={() => open(top.id)}
            className="lg:col-span-5 relative flex flex-col gap-4 p-5 rounded-2xl bg-slate-900 border border-emerald-700/60 cursor-pointer hover:border-emerald-500/70 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold tracking-widest text-amber-300 bg-amber-950 border border-amber-800 px-2.5 py-1 rounded-lg uppercase">
                {isDrops ? 'Biggest drop' : 'Best deal'}
              </span>
              <WatchBell item={top} className="!p-2.5" />
            </div>
            <Photo item={top} className="h-52 rounded-xl" />
            <div>
              <h3 className="text-xl font-bold text-slate-100 leading-tight">{top.name}</h3>
              <p className="text-xs text-slate-400 font-sans mt-1">{[top.condition, isDrops && timeAgo(top.droppedAt)].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="flex items-end flex-wrap gap-x-4 gap-y-2">
              <span className="text-3xl font-extrabold text-slate-100 font-mono leading-none">{ksh(top.resalePrice)}</span>
              <span className="text-sm text-slate-400 line-through font-mono pb-0.5">{num(top.previousPrice)}</span>
              <span className="ml-auto text-lg font-extrabold text-emerald-950 bg-emerald-400 rounded-lg px-3 py-1 font-mono">-{pctText(top.dropPercent)}</span>
            </div>
            <div className="space-y-2 mt-auto">
              <div className="flex justify-between gap-3 text-xs text-slate-300 font-sans">
                <span>You save <strong className="text-emerald-300 font-mono">{ksh(top.saveAmount)}</strong></span>
                {top.originalPrice > 0 && <span>{pctText(top.discountPercent)} below original ({ksh(top.originalPrice)})</span>}
              </div>
              <Bar value={top.discountPercent} />
              {top.watchers > 0 && (
                <p className="text-xs text-slate-400 font-sans flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> {top.watchers} {top.watchers === 1 ? 'person is' : 'people are'} watching this price</p>
              )}
            </div>
          </div>

          {/* the rest */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {rest.map((it) => (
              <div
                key={it.id}
                onClick={() => open(it.id)}
                className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-600 cursor-pointer transition-colors"
              >
                <div className="relative">
                  <Photo item={it} className="h-24 rounded-xl" />
                  <span className="absolute top-2 right-2 text-sm font-extrabold text-emerald-950 bg-emerald-400 rounded-md px-2 py-0.5 font-mono">-{pctText(it.dropPercent)}</span>
                  <WatchBell item={it} className="absolute top-2 left-2" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100 leading-tight truncate">{it.name}</h3>
                  <p className="text-xs text-slate-400 font-sans mt-0.5 truncate">{[it.condition, isDrops && timeAgo(it.droppedAt)].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-lg font-extrabold text-slate-100 font-mono">{ksh(it.resalePrice)}</span>
                  <span className="text-xs text-slate-400 line-through font-mono">{num(it.previousPrice)}</span>
                </div>
                <div className="space-y-1.5 mt-auto">
                  <div className="flex justify-between gap-2 text-xs text-slate-300 font-sans">
                    <span>Save <strong className="text-emerald-300 font-mono">{ksh(it.saveAmount)}</strong></span>
                    {it.originalPrice > 0 && <span>{pctText(it.discountPercent)} below original</span>}
                  </div>
                  <Bar value={it.discountPercent} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PriceDrops;