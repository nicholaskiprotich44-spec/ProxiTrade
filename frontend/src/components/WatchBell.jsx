import { Bell, BellRing } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useWatchlist from '../hooks/useWatchlist';

// Bell button that turns price drop alerts on/off for one listing.
// Shows nothing when signed out, on your own listings, or on sold items.
// The page that uses it must render a <Toaster /> (Marketplace already does).
const WatchBell = ({ item, className = '' }) => {
  const auth = useAuth();
  const me = auth?.user;
  const myId = me ? (me.id || me._id) : null;
  const itemId = item.id || item._id;
  const { ready, isWatching, toggle } = useWatchlist(myId);

  if (!myId || !ready || item.inStock === false || String(item.userId) === String(myId)) return null;
  const watching = isWatching(itemId);

  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); toggle(item); }}
      aria-label={watching ? 'Stop watching this price' : 'Alert me if the price drops'}
      title={watching ? 'Watching: click to stop' : 'Alert me if the price drops'}
      className={`p-1.5 rounded-lg border backdrop-blur-md transition-colors cursor-pointer ${watching ? 'bg-amber-500/90 border-amber-300 text-slate-950' : 'bg-slate-950/70 border-slate-700 text-slate-300 hover:text-amber-300 hover:border-amber-500/60'} ${className}`}
    >
      {watching ? <BellRing className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
    </button>
  );
};

export default WatchBell;