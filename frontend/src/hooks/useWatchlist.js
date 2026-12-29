// src/hooks/useWatchlist.js
// One shared list of the item ids the signed-in buyer is watching for price drops.
// Every watch button on the page reads from the same list, so they stay in sync.
import { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { toast, errorMessage } from '../components/Toast';

let ids = null;          // Set of item ids, or null until loaded
let owner = null;        // which user the list belongs to
let inflight = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

const load = (userId) => {
  if (owner !== userId) { ids = null; owner = userId; inflight = null; }
  if (ids || inflight) return;
  inflight = api.get('/alerts/watch/ids')
    .then((res) => { ids = new Set(res.data?.ids || []); })
    .catch(() => { ids = new Set(); })
    .finally(() => { inflight = null; emit(); });
};

export default function useWatchlist(userId) {
  const [, force] = useState(0);

  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    if (userId) load(userId);
    return () => listeners.delete(l);
  }, [userId]);

  const isWatching = useCallback((itemId) => !!(userId && owner === userId && ids && ids.has(itemId)), [userId]);

  const toggle = useCallback(async (item) => {
    if (!userId || !ids) return;
    const itemId = item.id || item._id;
    const was = ids.has(itemId);
    // update the screen straight away, undo if the server says no
    if (was) ids.delete(itemId); else ids.add(itemId);
    emit();
    const tid = toast.loading(was ? 'Removing from your watchlist...' : 'Adding to your watchlist...', { title: 'Please wait' });
    try {
      if (was) {
        await api.delete(`/alerts/watch/${itemId}`);
        toast.info(`You will no longer get price alerts for "${item.name}".`, { title: 'Stopped watching', id: tid });
      } else {
        await api.post(`/alerts/watch/${itemId}`);
        toast.success(`We will alert you if "${item.name}" drops in price.`, { title: 'Watching price', id: tid });
      }
    } catch (err) {
      if (was) ids.add(itemId); else ids.delete(itemId);
      emit();
      toast.error(errorMessage(err, 'Could not update your watchlist.'), { title: 'Watchlist failed', id: tid });
    }
  }, [userId]);

  return { ready: !!(ids && owner === userId), isWatching, toggle };
}

// lets the alerts page refresh the shared list after unwatching there
export const syncWatchlist = (itemIds) => { ids = new Set(itemIds); emit(); };
