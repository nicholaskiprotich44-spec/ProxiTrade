import React, { useEffect, useMemo, useState } from 'react';
import { MapPin, ChevronDown, ArrowRight, ImageOff } from 'lucide-react';
import { HOME_CATEGORIES, HOME_AREAS } from './HomeSections';

/* "Recent Listings" block: title, Area + Sort dropdowns, category pills, area pills (with counts) and a card grid.
   Category and area state live in Home.jsx so the big category cards above stay in sync with these pills.
   Props: listings (already filtered), loading, categoryId/onCategory, areaId/onArea, areaCounts, onExploreAll, onOpen(item) */

const SORTS = [
  { id: 'new', label: 'Newest' },
  { id: 'low', label: 'Price: low to high' },
  { id: 'high', label: 'Price: high to low' },
];

const priceOf = (it) => Number(it.resalePrice ?? it.price ?? 0) || 0;
const money = (n) => `Ksh ${Number(n).toLocaleString('en-KE')}`;

const km = (a, b) => { // straight-line distance in km
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
const fmtKm = (d) => (d < 1 ? `${Math.round(d * 10) * 100} m` : `${d < 10 ? d.toFixed(1) : Math.round(d)} km`);

// The browser's position, only if the person already allowed it. This never opens a permission prompt on its own.
function useGrantedPosition() {
  const [pos, setPos] = useState(null);
  useEffect(() => {
    let off = false;
    try {
      if (!navigator.geolocation || !navigator.permissions) return undefined;
      navigator.permissions.query({ name: 'geolocation' }).then((p) => {
        if (p.state === 'granted') navigator.geolocation.getCurrentPosition((g) => !off && setPos({ lat: g.coords.latitude, lng: g.coords.longitude }), () => {}, { maximumAge: 600000, timeout: 8000 });
      }).catch(() => {});
    } catch { /* no geolocation here */ }
    return () => { off = true; };
  }, []);
  return pos;
}

const placeOf = (it) => [it.pickupLocation, it.location, it.User?.location].find((v) => typeof v === 'string' && v.trim()) || 'Kenya';

function ListingCard({ it, pos, onOpen }) {
  const lat = Number(it.latitude), lng = Number(it.longitude);
  const dist = pos && Number.isFinite(lat) && Number.isFinite(lng) && (lat || lng) ? fmtKm(km(pos, { lat, lng })) : null;
  const img = it.images?.[0] || it.image || it.imageUrl;
  const name = it.name || it.title || 'Listing';
  const isNew = String(it.condition || '').toLowerCase() === 'new';
  const price = priceOf(it), orig = Number(it.originalPrice) || 0;
  const save = !isNew && orig > price && price > 0 ? Math.round((1 - price / orig) * 100) : 0;
  const fresh = it.createdAt && Date.now() - new Date(it.createdAt).getTime() < 48 * 3600 * 1000;
  const photos = Array.isArray(it.images) ? it.images.length : 0;
  return (
    <button type="button" onClick={() => onOpen(it)} className="hx-lc" aria-label={`${name}, ${money(price)}`}>
      <span className="hx-lc-img">
        {img ? <img src={img} alt="" loading="lazy" /> : <span className="hx-lc-none"><ImageOff className="w-7 h-7" aria-hidden="true" /></span>}
        {(fresh || it.condition) && <span className={`hx-lc-chip tl ${fresh ? 'fresh' : isNew ? 'new' : ''}`}>{fresh ? 'Just listed' : it.condition}</span>}
        {save > 0 && <span className="hx-lc-chip bl off">-{save}%</span>}
        {dist ? <span className="hx-lc-km">{dist} away</span> : photos > 1 ? <span className="hx-lc-chip br pics">{photos} photos</span> : null}
      </span>
      {it.category && <span className="hx-lc-cat">{it.category}</span>}
      <span className="hx-lc-name">{name}</span>
      <span className="hx-lc-price">{money(price)}{save > 0 && <s>{money(orig)}</s>}</span>
      <span className="hx-lc-meta"><MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /><span>{placeOf(it)}</span></span>
    </button>
  );
}

export default function RecentListingsGrid({ listings = [], loading = false, categoryId = 'all', onCategory, areaId = null, onArea, areaCounts = {}, onExploreAll, onOpen, limit = 8 }) {
  const [sort, setSort] = useState('new');
  const pos = useGrantedPosition();
  const shown = useMemo(() => {
    const a = [...listings];
    if (sort === 'low') a.sort((x, y) => priceOf(x) - priceOf(y));
    else if (sort === 'high') a.sort((x, y) => priceOf(y) - priceOf(x));
    else a.sort((x, y) => (new Date(y.createdAt || 0) - new Date(x.createdAt || 0)));
    return a.slice(0, limit);
  }, [listings, sort, limit]);
  const clear = () => { onCategory?.('all'); onArea?.(null); };

  return (
    <div className="hx-rl">
      <div className="hx-rl-head">
        <div>
          <h2 className="hx-sec-title hx-big">Recent Listings</h2>
          <p className="hx-sec-sub">Fresh local deals posted right around you</p>
        </div>
        <div className="hx-rl-tools">
          <label className="hx-dd">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hx-dd-lb">Area:</span>
            <select value={areaId || ''} onChange={(e) => onArea?.(e.target.value || null)} aria-label="Area">
              <option value="">All Areas</option>
              {HOME_AREAS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
            </select>
            <ChevronDown className="w-4 h-4 shrink-0 hx-dd-ch" aria-hidden="true" />
          </label>
          <label className="hx-dd">
            <span className="hx-dd-lb">Sort:</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort listings">
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <ChevronDown className="w-4 h-4 shrink-0 hx-dd-ch" aria-hidden="true" />
          </label>
          <button type="button" className="hx-viewall" onClick={onExploreAll}>Explore all <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>
        </div>
      </div>

      <div className="hx-pills" role="group" aria-label="Filter listings by category">
        {HOME_CATEGORIES.map(({ id, label, Icon }) => (
          <button key={id} type="button" aria-pressed={id === categoryId} onClick={() => onCategory?.(id)} className={`hx-pill ${id === categoryId ? 'on solid' : ''}`}>
            <Icon className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />{label}
          </button>
        ))}
      </div>

      <div className="hx-pills hx-pills-area" role="group" aria-label="Filter listings by area">
        <span className="hx-pills-lb">Area:</span>
        <button type="button" aria-pressed={!areaId} onClick={() => onArea?.(null)} className={`hx-pill ${!areaId ? 'on' : ''}`}>All Areas</button>
        {HOME_AREAS.map((a) => (
          <button key={a.id} type="button" aria-pressed={a.id === areaId} onClick={() => onArea?.(a.id === areaId ? null : a.id)} className={`hx-pill ${a.id === areaId ? 'on' : ''}`}>
            {a.label} ({areaCounts[a.id] ?? 0})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="hx-lgrid" aria-busy="true">{[0, 1, 2, 3].map((i) => <div key={i} className="hx-lc hx-skel" style={{ minHeight: 260 }} />)}</div>
      ) : shown.length === 0 ? (
        <div className="hx-empty">
          <p className="font-semibold" style={{ color: 'var(--text)' }}>No listings match these filters yet</p>
          <p className="mt-1 text-[14px]">Try another category or area, or list the first item yourself.</p>
          <button type="button" className="hx-viewall mt-3" onClick={clear}>Clear filters</button>
        </div>
      ) : (
        <div className="hx-lgrid">{shown.map((it) => <ListingCard key={it.id || it._id} it={it} pos={pos} onOpen={onOpen} />)}</div>
      )}
    </div>
  );
}
