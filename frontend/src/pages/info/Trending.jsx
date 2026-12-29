import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Eye, MessageSquare, Loader2 } from 'lucide-react';
import api from '../../utils/api';
import ItemCard from '../../components/ItemCard';
import PageShell from '../../components/PageShell';

const Trending = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api.get('/alerts/trending?limit=12')
      .then((r) => { if (alive) setData(r.data); })
      .catch(() => { if (alive) setError('We could not load trending listings right now. Please try again in a moment.'); });
    return () => { alive = false; };
  }, []);

  const quiet = data && data.mode !== 'trending';

  return (
    <PageShell
      wide
      icon={Flame}
      eyebrow="Trending this week"
      title="What people are after right now"
      intro="Listings ranked by how many buyers started watching them or messaged the seller over the last 7 days."
    >
      {!data && !error && (
        <div className="flex items-center gap-3 text-slate-400 text-sm py-16 justify-center"><Loader2 className="w-5 h-5 animate-spin" /> Loading trending listings...</div>
      )}
      {error && <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-sm p-4">{error}</div>}

      {data && data.items.length === 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-10 text-center">
          <p className="text-slate-200 font-semibold">Nothing is listed yet.</p>
          <p className="text-slate-400 text-sm mt-1">Be the first to list an item in your county.</p>
          <Link to="/upload" className="inline-block mt-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-4 py-2 rounded-lg transition-colors">Create a listing</Link>
        </div>
      )}

      {quiet && data.items.length > 0 && (
        <p className="mb-5 text-sm text-slate-400 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3">
          It has been a quiet week, so we are also showing the newest listings.
        </p>
      )}

      {data && data.items.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {data.items.map((it, i) => (
            <div key={it.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
                <span className={i < 3 && it.score > 0 ? 'text-amber-400 font-bold' : ''}>{it.score > 0 ? `#${i + 1} trending` : 'New'}</span>
                <span className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1" title="Buyers watching this week"><Eye className="w-3.5 h-3.5" />{it.watchers}</span>
                  <span className="inline-flex items-center gap-1" title="Buyers who messaged this week"><MessageSquare className="w-3.5 h-3.5" />{it.inquiries}</span>
                </span>
              </div>
              <ItemCard item={it} />
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
};

export default Trending;
