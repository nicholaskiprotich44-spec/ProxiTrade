import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Bell, BellRing, ImageOff, Timer, BadgeCheck, Images } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useWatchlist from '../hooks/useWatchlist';
import { Toaster } from './Toast';

/* One listing card used everywhere (Marketplace, supplier profile, price alerts).
   Self-contained styles that follow the light / dark toggle; the whole card is one link. */
const D = '--c-card:#0E1826;--c-card2:#0b1420;--c-line:rgba(148,163,184,.2);--c-line2:rgba(148,163,184,.12);--c-text:#f1f5f9;--c-muted:#9fb0c3;--c-soft:#6f8197;--c-g:#10b981;--c-g-hi:#34d399;--c-g-ink:#04201a;--c-g-soft:rgba(16,185,129,.14);--c-g-line:rgba(52,211,153,.45);--c-sh:0 1px 2px rgba(0,0,0,.35)';
const L = '--c-card:#ffffff;--c-card2:#f4f8f6;--c-line:#d9e4df;--c-line2:#e6eeea;--c-text:#0f1f1b;--c-muted:#46605a;--c-soft:#7b8f88;--c-g:#0ea371;--c-g-hi:#0c8c62;--c-g-ink:#ffffff;--c-g-soft:#e7f7f0;--c-g-line:rgba(14,163,113,.5);--c-sh:0 1px 2px rgba(15,31,27,.05),0 12px 26px -20px rgba(15,31,27,.3)';
export const IC_CSS = `
.ic{${D};position:relative;display:flex;flex-direction:column;min-width:0;background:var(--c-card);color:var(--c-text);border:1px solid var(--c-line);border-radius:16px;box-shadow:var(--c-sh);overflow:hidden;cursor:pointer;text-align:left;transition:transform .18s,border-color .18s,box-shadow .18s;-webkit-tap-highlight-color:transparent}
.pt-light .ic{${L}}
.ic:hover{transform:translateY(-3px);border-color:var(--c-g-line)}
.ic:focus-visible{outline:2px solid var(--c-g);outline-offset:2px}
.ic:active{transform:scale(.99)}
.ic-img{position:relative;aspect-ratio:4/3;background:var(--c-card2);overflow:hidden;display:flex;align-items:center;justify-content:center;color:var(--c-soft)}
.ic-img img{width:100%;height:100%;object-fit:cover;transition:transform .45s,opacity .3s}
.ic:hover .ic-img img{transform:scale(1.05)}
.ic-img.sold img{filter:grayscale(.7);opacity:.55}
.ic-shade{position:absolute;inset:auto 0 0 0;height:46%;background:linear-gradient(to top,rgba(2,6,23,.55),transparent);pointer-events:none}
.ic-sh{position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(148,163,184,.18) 50%,transparent 70%);background-size:200% 100%;animation:icsh 1.3s linear infinite}
@keyframes icsh{to{background-position:-200% 0}}
.ic-chip{position:absolute;display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:800;letter-spacing:.02em;padding:4px 10px;border-radius:999px;line-height:1.2;box-shadow:0 1px 3px rgba(0,0,0,.22)}
.ic-cond{top:10px;left:10px;background:rgba(255,255,255,.94);color:#0f1f1b}
.ic-cond.new{background:#fbbf24;color:#2b1b00}
.ic-fresh{top:10px;left:10px;background:var(--c-g);color:var(--c-g-ink)}
.ic-off{left:10px;bottom:10px;background:#f59e0b;color:#2b1b00}
.ic-soldtag{top:10px;left:10px;background:#e11d48;color:#fff;text-transform:uppercase;letter-spacing:.06em}
.ic-pics{right:10px;bottom:10px;background:rgba(2,6,23,.68);color:#fff;font-weight:700}
.ic-bell{position:absolute;top:8px;right:8px;width:36px;height:36px;border-radius:999px;border:0;background:rgba(2,6,23,.62);backdrop-filter:blur(6px);color:#e2e8f0;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ic-bell:hover{color:#fbbf24}
.ic-bell.on{background:#fbbf24;color:#2b1b00}
.ic-body{display:flex;flex-direction:column;gap:7px;padding:14px 16px 14px;flex:1}
.ic-cat{font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--c-g-hi);display:flex;align-items:center;gap:6px}
.ic-ver{display:inline-flex;align-items:center;gap:3px;color:var(--c-g);text-transform:none;letter-spacing:0;font-weight:700}
.ic-name{font-size:16.5px;font-weight:700;letter-spacing:-.01em;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ic-desc{font-size:13.5px;line-height:1.5;color:var(--c-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ic-price{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 10px;margin-top:2px}
.ic-price b{font-size:21px;font-weight:800;letter-spacing:-.02em;color:var(--c-g-hi);white-space:nowrap}
.ic-price s{font-size:13.5px;color:var(--c-soft);white-space:nowrap}
.ic-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;margin-top:auto;padding-top:11px;border-top:1px solid var(--c-line2);font-size:12.5px;color:var(--c-muted)}
.ic-foot span{display:inline-flex;align-items:center;gap:5px;min-width:0}
.ic-foot span:last-child{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ic-foot svg{flex:none;color:var(--c-soft)}
.ic-near{color:var(--c-g-hi)!important;font-weight:700}
.ic-near svg{color:var(--c-g-hi)}
@media(max-width:520px){.ic-body{padding:12px 14px}.ic-name{font-size:16px}.ic-price b{font-size:20px}}
@media(prefers-reduced-motion:reduce){.ic,.ic-img img{transition:none}.ic-sh{animation:none}}
`;

let styleInjected = false;
function useIcStyles() {
  useEffect(() => {
    if (styleInjected || typeof document === 'undefined') return;
    if (!document.getElementById('ic-styles')) {
      const el = document.createElement('style');
      el.id = 'ic-styles';
      el.textContent = IC_CSS;
      document.head.appendChild(el);
    }
    styleInjected = true;
  }, []);
}

const isFresh = (d) => d && Date.now() - new Date(d).getTime() < 48 * 3600 * 1000;

const ItemCard = ({ item }) => {
  useIcStyles();
  const navigate = useNavigate();
  const auth = useAuth();
  const myId = auth?.user ? (auth.user.id || auth.user._id) : null;
  const itemId = item.id || item._id;
  const { ready, isWatching, toggle } = useWatchlist(myId);
  const [loaded, setLoaded] = useState(false);

  const sold = item.inStock === false;
  const canWatch = !!myId && ready && !sold && String(item.userId) !== String(myId);
  const watching = isWatching(itemId);
  const img = item.images?.[0];
  const isNew = String(item.condition || '').toLowerCase() === 'new';
  const price = Number(item.resalePrice);
  const orig = Number(item.originalPrice);
  const save = !isNew && orig > price && price > 0 ? Math.round((1 - price / orig) * 100) : 0;
  const hasDist = item.distance !== undefined && item.distance !== null && item.distance !== '';
  const dist = hasDist ? Number(item.distance) : null;
  const place = item.location || item.pickupLocation || item.User?.location;
  const pro = String(item.User?.accountType || item.User?.role || '').toLowerCase() === 'pro';
  const go = () => navigate(`/marketplace/item/${itemId}`);

  return (
    <>
      {canWatch && <Toaster />}
      <article
        className="ic"
        role="link"
        tabIndex={0}
        onClick={go}
        onKeyDown={(e) => e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go())}
        aria-label={`${item.name}, KSh ${price.toLocaleString()}${sold ? ', sold' : ''}`}
      >
        <div className={`ic-img ${sold ? 'sold' : ''}`}>
          {img ? (
            <>
              {!loaded && <span className="ic-sh" />}
              <img src={img} alt={item.name || 'Listing photo'} loading="lazy" onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} style={{ opacity: loaded ? undefined : 0 }} />
            </>
          ) : (
            <span style={{ textAlign: 'center', fontSize: 12.5 }}><ImageOff className="w-7 h-7 mx-auto" aria-hidden="true" />No photo</span>
          )}
          {img && <span className="ic-shade" />}
          {sold ? <span className="ic-chip ic-soldtag">Sold</span>
            : isFresh(item.createdAt) ? <span className="ic-chip ic-fresh">Just listed</span>
            : item.condition ? <span className={`ic-chip ic-cond ${isNew ? 'new' : ''}`}>{item.condition}</span> : null}
          {save > 0 && !sold && <span className="ic-chip ic-off">-{save}%</span>}
          {item.images?.length > 1 && <span className="ic-chip ic-pics"><Images className="w-3 h-3" aria-hidden="true" />{item.images.length}</span>}
          {canWatch && (
            <button type="button" className={`ic-bell ${watching ? 'on' : ''}`} onClick={(e) => { e.stopPropagation(); toggle(item); }}
              aria-pressed={watching} aria-label={watching ? 'Stop watching this price' : 'Alert me if the price drops'}>
              {watching ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
            </button>
          )}
        </div>

        <div className="ic-body">
          <span className="ic-cat">
            {item.category || 'Listing'}
            {pro && <span className="ic-ver"><BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />Verified</span>}
          </span>
          <h3 className="ic-name" title={item.name}>{item.name}</h3>
          {item.description && <p className="ic-desc">{item.description}</p>}
          <div className="ic-price">
            <b>KSh {price.toLocaleString()}</b>
            {save > 0 && <s>KSh {orig.toLocaleString()}</s>}
          </div>
          <div className="ic-foot">
            <span><Timer className="w-3.5 h-3.5" aria-hidden="true" />{isNew ? 'Brand new' : item.ageInMonths !== undefined && item.ageInMonths !== null ? `Used ${item.ageInMonths} mo` : 'Pre-owned'}</span>
            <span className={Number.isFinite(dist) ? 'ic-near' : ''}>
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              {Number.isFinite(dist) ? `${dist.toFixed(1)} km away` : (place || 'Kenya')}
            </span>
          </div>
        </div>
      </article>
    </>
  );
};

export default ItemCard;
