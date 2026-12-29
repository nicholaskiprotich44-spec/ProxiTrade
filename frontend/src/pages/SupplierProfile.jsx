import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Calendar, Clock, MessageCircle, Share2, Star, TrendingUp, Users, Check,
  Package, BadgeCheck, Trash2, Loader2, ShieldCheck, Moon, Sun,
} from 'lucide-react';
import api from '../utils/api';
import ItemCard from '../components/ItemCard';
import { toast, errorMessage, Toaster } from '../components/Toast';
import { useTheme } from '../theme/useTheme';
import { SP_CSS } from '../components/supplierStyles';

const LOGO_DARK = '/logo/proxitrade-dark.svg';   // white wordmark, for the dark theme
const LOGO_LIGHT = '/logo/proxitrade-light.svg'; // dark wordmark, for the light theme

// ---------- small helpers ----------
const fmtMonthYear = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '');
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const fmtCompact = (n) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(n) || 0);
const fmtAge = (days) => {
  if (days < 1) return 'joined today';
  if (days < 30) return `${days} ${days === 1 ? 'day' : 'days'} on ProxiTrade`;
  if (days < 365) { const m = Math.floor(days / 30); return `${m} ${m === 1 ? 'month' : 'months'} on ProxiTrade`; }
  const y = Math.floor(days / 365); const m = Math.floor((days % 365) / 30);
  return `${y} ${y === 1 ? 'year' : 'years'}${m ? ` ${m} mo` : ''} on ProxiTrade`;
};
const fmtReply = (mins) => {
  if (mins === null || mins === undefined) return null;
  if (mins < 1) return 'under a minute';
  if (mins < 60) return `${mins} min`;
  if (mins < 1440) { const h = Math.round(mins / 60); return `${h} ${h === 1 ? 'hr' : 'hrs'}`; }
  const d = Math.round(mins / 1440); return `${d} ${d === 1 ? 'day' : 'days'}`;
};
const initialsOf = (name) => (name ? name.split(/\s+/).map((n) => n[0]).join('').toUpperCase().slice(0, 2) : 'SP');

const Stars = ({ value, size = 'w-4 h-4' }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} className={size} style={value >= n - 0.25 ? { color: '#f59e0b', fill: '#f59e0b' } : value >= n - 0.75 ? { color: '#f59e0b', fill: 'rgba(245,158,11,.4)' } : { color: 'var(--line)' }} />
    ))}
  </span>
);

const SmallAvatar = ({ src, name, px = 36 }) => {
  const [failed, setFailed] = useState(false);
  return (
    <span className="shrink-0 overflow-hidden rounded-full flex items-center justify-center font-extrabold" style={{ width: px, height: px, background: 'var(--card2)', border: '1px solid var(--line)', color: 'var(--g-hi)', fontSize: px * 0.34 }}>
      {src && !failed ? <img src={src} alt={name || 'avatar'} onError={() => setFailed(true)} className="w-full h-full object-cover" /> : initialsOf(name)}
    </span>
  );
};

// drawn empty-state picture: an open box with a magnifier
const EmptyBox = () => (
  <svg width="150" height="120" viewBox="0 0 150 120" fill="none" aria-hidden="true">
    <path d="M26 56 75 72l49-16v34L75 108 26 90z" fill="var(--card2)" stroke="var(--soft)" strokeWidth="2" strokeLinejoin="round" />
    <path d="M26 56 75 40l49 16-49 16z" fill="var(--g-soft)" stroke="var(--soft)" strokeWidth="2" strokeLinejoin="round" />
    <path d="M75 72v36M26 56 8 44l49-14 18 10M124 56l18-12-49-14-18 10" stroke="var(--soft)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="112" cy="86" r="14" fill="var(--card)" stroke="var(--g)" strokeWidth="3" />
    <path d="m122 96 12 12" stroke="var(--g)" strokeWidth="4" strokeLinecap="round" />
    <path d="m96 22 26-10-8 20-5-8z" stroke="var(--g)" strokeWidth="2" strokeLinejoin="round" fill="var(--card)" />
    <path d="M70 34c10-16 22-20 30-14" stroke="var(--soft)" strokeWidth="1.6" strokeDasharray="3 4" strokeLinecap="round" />
  </svg>
);

const PAGE = 9;

const SupplierProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLight, toggleTheme } = useTheme();
  const tabsRef = useRef(null);

  const [data, setData] = useState(null);        // { supplier, stats, viewer }
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [tab, setTab] = useState('listings');    // listings | reviews | about
  const [filter, setFilter] = useState('all');   // all | active | sold

  const [items, setItems] = useState([]);
  const [itemsMeta, setItemsMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [itemsLoading, setItemsLoading] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewsMeta, setReviewsMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // review form
  const [myRating, setMyRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [myComment, setMyComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  // ---------- loaders ----------
  const loadProfile = useCallback(async () => {
    try {
      const res = await api.get(`/suppliers/${id}`);
      setData(res.data);
      setNotFound(false);
      const mine = res.data?.viewer?.myReview;
      if (mine) { setMyRating(mine.rating); setMyComment(mine.comment || ''); }
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else toast.error(errorMessage(err, 'Could not load this supplier.'), { title: 'Could not load profile' });
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadItems = useCallback(async (page = 1, status = filter) => {
    setItemsLoading(true);
    try {
      const res = await api.get(`/suppliers/${id}/items`, { params: { status, page, limit: PAGE } });
      setItems((prev) => (page === 1 ? res.data.items : [...prev, ...res.data.items]));
      setItemsMeta({ total: res.data.total, page: res.data.page, pages: res.data.pages });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not load the listings.'), { title: 'Listings failed' });
    } finally {
      setItemsLoading(false);
    }
  }, [id, filter]);

  const loadReviews = useCallback(async (page = 1) => {
    setReviewsLoading(true);
    try {
      const res = await api.get(`/suppliers/${id}/reviews`, { params: { page, limit: 8 } });
      setReviews((prev) => (page === 1 ? res.data.reviews : [...prev, ...res.data.reviews]));
      setReviewsMeta({ total: res.data.total, page: res.data.page, pages: res.data.pages });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not load the reviews.'), { title: 'Reviews failed' });
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  useEffect(() => { setLoading(true); setData(null); loadProfile(); loadReviews(1); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { loadItems(1, filter); }, [id, filter]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- actions ----------
  const scrollToTabs = () => setTimeout(() => tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  const openListings = (status) => { setFilter(status); setTab('listings'); scrollToTabs(); };
  const openReviews = () => { setTab('reviews'); scrollToTabs(); };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: `${data?.supplier?.username} on ProxiTrade`, url }); return; }
      await navigator.clipboard.writeText(url);
      toast.success('Profile link copied to your clipboard.');
    } catch (e) {
      if (e?.name !== 'AbortError') toast.error('Could not copy the link. Copy it from the address bar.');
    }
  };

  const handleMessage = () => {
    const firstActive = items.find((i) => i.inStock !== false);
    if (firstActive) navigate(`/items/${firstActive.id}`);
    else toast.info('This supplier has nothing in stock to chat about yet.', { title: 'No active listings' });
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!myRating) { toast.error('Please tap a star rating from 1 to 5 first.', { title: 'Rating missing' }); return; }
    setSaving(true);
    const tid = toast.loading('Saving your review...', { title: 'Please wait' });
    try {
      const res = await api.post(`/suppliers/${id}/reviews`, { rating: myRating, comment: myComment });
      toast.success(res.data?.message || 'Your review has been saved.', { title: 'Review saved', id: tid });
      await Promise.all([loadProfile(), loadReviews(1)]);
    } catch (err) {
      toast.error(errorMessage(err, 'Your review could not be saved.'), { title: 'Review failed', id: tid });
    } finally {
      setSaving(false);
    }
  };

  const removeReview = async () => {
    setConfirmRemove(false);
    const tid = toast.loading('Removing your review...', { title: 'Please wait' });
    try {
      await api.delete(`/suppliers/${id}/reviews/mine`);
      setMyRating(0); setMyComment('');
      toast.success('Your review has been removed.', { title: 'Review removed', id: tid });
      await Promise.all([loadProfile(), loadReviews(1)]);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not remove your review.'), { title: 'Remove failed', id: tid });
    }
  };

  // ---------- page frame (top bar with the Suppliers back button) ----------
  const Frame = ({ children }) => (
    <div className="sp">
      <style>{SP_CSS}</style>
      <Toaster />
      <header className="sp-bar">
        <div className="sp-bar-in">
          <button type="button" onClick={() => navigate('/supplierslist')} className="sp-btn sp-btn-ghost sp-btn-sm shrink-0"><ArrowLeft className="w-4 h-4" aria-hidden="true" /> <span className="hidden sm:inline">Suppliers</span><span className="sm:hidden">Back</span></button>
          <span className="sp-sep" aria-hidden="true" />
          <button type="button" onClick={() => navigate('/')} aria-label="ProxiTrade home" className="shrink-0 cursor-pointer bg-transparent border-0 p-0">
            <img src={isLight ? LOGO_LIGHT : LOGO_DARK} alt="ProxiTrade" className="h-7 w-auto select-none" draggable={false} />
          </button>
          <button type="button" onClick={toggleTheme} className="sp-iconbtn ml-auto" aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}>
            {isLight ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
          </button>
        </div>
      </header>
      {children}
    </div>
  );

  // ---------- states ----------
  if (loading) {
    return (
      <Frame>
        <main className="sp-main"><div className="sp-card" style={{ minHeight: 320 }} aria-busy="true"><div className="sp-cover" /><p className="text-center text-sm animate-pulse" style={{ color: 'var(--soft)', paddingTop: 80 }}>Loading supplier profile...</p></div></main>
      </Frame>
    );
  }
  if (notFound || !data) {
    return (
      <Frame>
        <main className="sp-main text-center" style={{ maxWidth: '40rem' }}>
          <h1 className="text-2xl font-extrabold">Supplier not found</h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>This profile does not exist or was removed.</p>
          <button type="button" onClick={() => navigate('/supplierslist')} className="sp-btn sp-btn-ghost mt-5"><ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to suppliers</button>
        </main>
      </Frame>
    );
  }

  const { supplier, stats, viewer } = data;
  const reply = fmtReply(stats.medianReplyMinutes);
  const maxBar = Math.max(1, ...Object.values(stats.ratingBreakdown || {}));
  const verified = Boolean(supplier.isPro); // Pro suppliers carry the verified badge

  const Stat = ({ value, label, sub, subUp, onClick, extra }) => {
    const Tag = onClick ? 'button' : 'div';
    return (
      <Tag type={onClick ? 'button' : undefined} onClick={onClick} className="sp-stat">
        <b>{value}{extra}</b>
        <span className="l">{label}</span>
        <span className={`s ${subUp ? 'up' : ''}`}>{sub}</span>
      </Tag>
    );
  };

  return (
    <Frame>
      {confirmRemove && (
        <div className="sp-modal" onClick={() => setConfirmRemove(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="sp-rm-h" onClick={(e) => e.stopPropagation()} className="sp-modal-box">
            <h3 id="sp-rm-h" className="text-base font-extrabold">Remove your review?</h3>
            <p className="text-sm mt-1.5" style={{ color: 'var(--muted)' }}>Your rating and comment will be deleted and the supplier's average rating will update.</p>
            <div className="flex gap-2 mt-5">
              <button type="button" onClick={() => setConfirmRemove(false)} className="sp-btn sp-btn-ghost flex-1">Cancel</button>
              <button type="button" onClick={removeReview} className="sp-btn sp-btn-danger flex-1">Remove review</button>
            </div>
          </div>
        </div>
      )}

      <main className="sp-main">
        <section className="sp-card" aria-label={`${supplier.username} profile`}>
          <div className="sp-cover" aria-hidden="true" />
          <div className="sp-head">
            <div className="sp-ava">
              <span className="sp-ava-in">
                {supplier.profileImage ? <img src={supplier.profileImage} alt={supplier.username} onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : initialsOf(supplier.username)}
              </span>
              {verified && <span className="sp-ava-v" title="Verified Pro supplier"><Check className="w-3.5 h-3.5" strokeWidth={3.5} aria-hidden="true" /></span>}
            </div>

            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mt-3">
              <div className="min-w-0">
                <h1 className="sp-name">
                  <span>{supplier.username}</span>
                  {verified && <BadgeCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--g)' }} aria-label="Verified supplier" />}
                </h1>
                <div className="sp-badges">
                  <span className={`sp-tag ${supplier.isPro ? 'pro' : ''}`}>{supplier.isPro ? 'Pro Supplier' : 'Casual Supplier'}</span>
                  {verified && <span className="sp-tag ver"><BadgeCheck className="w-4 h-4" aria-hidden="true" /> Verified Partner</span>}
                </div>
                <div className="sp-meta">
                  <span><MapPin className="w-4 h-4" aria-hidden="true" />{supplier.location || 'Kenya'}</span>
                  <span><Users className="w-4 h-4" aria-hidden="true" />Member since {fmtMonthYear(supplier.memberSince)}</span>
                  <span><Calendar className="w-4 h-4" aria-hidden="true" />{fmtAge(supplier.daysOnPlatform)}</span>
                  <span><Clock className="w-4 h-4" aria-hidden="true" />{reply ? `Usually replies in ${reply}` : 'No chat history yet'}</span>
                </div>
              </div>
              <div className="sp-actions">
                {!viewer.isOwner && (
                  <button type="button" onClick={handleMessage} className="sp-btn sp-btn-primary"><MessageCircle className="w-4 h-4" aria-hidden="true" /> Message</button>
                )}
                <button type="button" onClick={handleShare} aria-label="Share this profile" className="sp-iconbtn"><Share2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          <div className="sp-stats">
            <Stat value={stats.totalListings} label="Total listings" onClick={() => openListings('all')} subUp sub={`+${stats.listingsThisMonth} this month`} />
            <Stat value={stats.reviewCount ? stats.avgRating.toFixed(1) : '\u2013'} extra={<Star className="w-[18px] h-[18px]" style={{ color: '#f59e0b' }} />} label="Avg. rating" onClick={openReviews} sub={`${stats.reviewCount} ${stats.reviewCount === 1 ? 'review' : 'reviews'}`} />
            <Stat value={stats.responseRate === null ? '\u2013' : `${stats.responseRate}%`} label="Response rate" sub={reply ? `~${reply} reply` : 'No chats yet'} />
            <Stat value={stats.dealsClosed} label="Deals closed" onClick={() => openListings('sold')} subUp sub={`+${stats.dealsThisMonth} this month`} />
            <Stat value={`Ksh ${fmtCompact(stats.totalGmv)}`} label="Total GMV" sub={`From ${stats.dealsClosed} sold ${stats.dealsClosed === 1 ? 'item' : 'items'}`} />
          </div>
        </section>

        {/* TABS */}
        <div ref={tabsRef} className="sp-tabs" role="tablist" aria-label="Supplier sections">
          {[['listings', `Listings (${stats.totalListings})`], ['reviews', `Reviews (${stats.reviewCount})`], ['about', 'About']].map(([key, label]) => (
            <button key={key} type="button" role="tab" id={`sp-tab-${key}`} aria-selected={tab === key} aria-controls="sp-panel" onClick={() => setTab(key)} className="sp-tab">{label}</button>
          ))}
        </div>

        <div id="sp-panel" role="tabpanel" aria-labelledby={`sp-tab-${tab}`} style={{ minHeight: 220 }}>
          {/* ---------- LISTINGS ---------- */}
          {tab === 'listings' && (
            <div>
              <div className="sp-pills" role="group" aria-label="Filter listings">
                {[['all', `All (${stats.totalListings})`], ['active', `In stock (${stats.activeListings})`], ['sold', `Sold (${stats.dealsClosed})`]].map(([key, label]) => (
                  <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className="sp-pill">{label}</button>
                ))}
              </div>

              {itemsLoading && items.length === 0 ? (
                <div className="sp-empty"><p className="animate-pulse" style={{ marginTop: 0 }}>Loading listings...</p></div>
              ) : items.length === 0 ? (
                <div className="sp-empty">
                  <EmptyBox />
                  <h3>{filter === 'sold' ? 'No deals closed yet' : filter === 'active' ? 'Nothing in stock right now' : 'No listings yet'}</h3>
                  <p>{filter === 'sold' ? 'Sold items will show up here once this supplier closes a deal.' : 'This supplier has not listed anything yet. Check back soon or browse other suppliers.'}</p>
                  <div className="flex flex-wrap justify-center gap-2.5 mt-5">
                    <button type="button" onClick={() => navigate('/supplierslist')} className="sp-btn sp-btn-ghost sp-btn-sm"><Package className="w-4 h-4" aria-hidden="true" /> Browse suppliers</button>
                    {filter !== 'all' && <button type="button" onClick={() => setFilter('all')} className="sp-btn sp-btn-ghost sp-btn-sm">Show all listings</button>}
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.map((item) => <ItemCard key={item.id} item={item} />)}
                  </div>
                  {itemsMeta.page < itemsMeta.pages && (
                    <div className="text-center mt-5">
                      <button type="button" onClick={() => loadItems(itemsMeta.page + 1, filter)} disabled={itemsLoading} className="sp-btn sp-btn-ghost">
                        {itemsLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />} Show more ({itemsMeta.total - items.length} left)
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ---------- REVIEWS ---------- */}
          {tab === 'reviews' && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mt-5">
              <div className="md:col-span-2 space-y-5">
                <div className="sp-panel space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-4xl font-extrabold">{stats.reviewCount ? stats.avgRating.toFixed(1) : '\u2013'}</span>
                    <div className="space-y-1">
                      <Stars value={stats.avgRating} size="w-5 h-5" />
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>{stats.reviewCount} {stats.reviewCount === 1 ? 'review' : 'reviews'} from buyers</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {[5, 4, 3, 2, 1].map((n) => {
                      const count = stats.ratingBreakdown?.[n] || 0;
                      return (
                        <div key={n} className="flex items-center gap-2 text-[12px]" style={{ color: 'var(--muted)' }}>
                          <span className="w-3 text-right">{n}</span>
                          <Star className="w-3 h-3" style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                          <div className="sp-bar1"><i style={{ width: `${(count / maxBar) * 100}%` }} /></div>
                          <span className="w-6 text-right">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="sp-panel">
                  {viewer.isOwner ? (
                    <p className="text-sm" style={{ color: 'var(--muted)' }}>This is your own profile. Buyers can rate you here after dealing with you.</p>
                  ) : !viewer.canReview ? (
                    <div className="space-y-3 text-center">
                      <p className="text-sm" style={{ color: 'var(--muted)' }}>Sign in to rate this supplier.</p>
                      <button type="button" onClick={() => navigate('/login')} className="sp-btn sp-btn-primary">Sign in</button>
                    </div>
                  ) : (
                    <form onSubmit={submitReview} className="space-y-3">
                      <h4 className="sp-h4">{viewer.myReview ? 'Your review' : 'Rate this supplier'}</h4>
                      <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button key={n} type="button" onMouseEnter={() => setHoverRating(n)} onClick={() => setMyRating(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`} className="sp-star">
                            <Star className="w-7 h-7 transition-colors" style={(hoverRating || myRating) >= n ? { color: '#f59e0b', fill: '#f59e0b' } : { color: 'var(--line)' }} />
                          </button>
                        ))}
                        <span className="ml-2 text-xs" style={{ color: 'var(--muted)' }}>{['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][hoverRating || myRating] || 'Tap to rate'}</span>
                      </div>
                      <textarea rows="3" maxLength={1000} value={myComment} onChange={(e) => setMyComment(e.target.value)} placeholder="How was your experience? (optional)" aria-label="Your review" className="sp-in" />
                      <div className="flex items-center gap-2">
                        <button type="submit" disabled={saving} className="sp-btn sp-btn-primary flex-1">{saving ? 'Saving...' : viewer.myReview ? 'Update review' : 'Post review'}</button>
                        {viewer.myReview && (
                          <button type="button" onClick={() => setConfirmRemove(true)} aria-label="Remove my review" className="sp-iconbtn" style={{ borderRadius: 10 }}><Trash2 className="w-4 h-4" /></button>
                        )}
                      </div>
                    </form>
                  )}
                </div>
              </div>

              <div className="md:col-span-3 space-y-3">
                {reviewsLoading && reviews.length === 0 ? (
                  <div className="sp-empty"><p className="animate-pulse" style={{ marginTop: 0 }}>Loading reviews...</p></div>
                ) : reviews.length === 0 ? (
                  <div className="sp-empty">
                    <Star className="w-7 h-7" style={{ color: 'var(--soft)' }} aria-hidden="true" />
                    <h3>No reviews yet</h3>
                    <p>Be the first to rate this supplier.</p>
                  </div>
                ) : (
                  <>
                    {reviews.map((r) => (
                      <div key={r.id} className="sp-panel space-y-2" style={{ padding: 16 }}>
                        <div className="flex items-center gap-3">
                          <SmallAvatar src={r.reviewer?.profileImage} name={r.reviewer?.username} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold truncate flex items-center gap-1.5">
                              {r.reviewer?.username || 'Anonymous'}
                              {r.verified && <span className="sp-vbadge" title="This buyer dealt with the seller"><BadgeCheck className="w-3 h-3" aria-hidden="true" /> Dealt with seller</span>}
                            </p>
                            <p className="text-[11px]" style={{ color: 'var(--soft)' }}>{fmtDate(r.updatedAt || r.createdAt)}</p>
                          </div>
                          <Stars value={r.rating} />
                        </div>
                        {r.comment && <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--muted)' }}>{r.comment}</p>}
                      </div>
                    ))}
                    {reviewsMeta.page < reviewsMeta.pages && (
                      <div className="text-center pt-1">
                        <button type="button" onClick={() => loadReviews(reviewsMeta.page + 1)} disabled={reviewsLoading} className="sp-btn sp-btn-ghost">Show more reviews</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* ---------- ABOUT ---------- */}
          {tab === 'about' && (
            <div className="space-y-4 max-w-2xl mt-5">
              <p className="text-[15px] leading-relaxed" style={{ color: 'var(--muted)' }}>
                {supplier.username} is a {supplier.isPro ? 'Pro' : 'Casual'} supplier based in {supplier.location || 'Kenya'}.
                They joined ProxiTrade in {fmtMonthYear(supplier.memberSince)} and have listed {stats.totalListings} {stats.totalListings === 1 ? 'item' : 'items'},
                closing {stats.dealsClosed} {stats.dealsClosed === 1 ? 'deal' : 'deals'} worth Ksh {Number(stats.totalGmv).toLocaleString()}.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['Member since', fmtDate(supplier.memberSince)],
                  ['Time on platform', fmtAge(supplier.daysOnPlatform).replace(' on ProxiTrade', '')],
                  ['In stock now', stats.activeListings],
                  ['Account', supplier.isPro ? 'Pro supplier (verified)' : 'Casual supplier'],
                ].map(([k, v]) => (
                  <div key={k} className="sp-panel" style={{ padding: 14 }}>
                    <p className="sp-h4" style={{ fontSize: 10.5 }}>{k}</p>
                    <p className="font-bold mt-1">{v}</p>
                  </div>
                ))}
              </div>
              <p className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--soft)' }}><ShieldCheck className="w-4 h-4" aria-hidden="true" /> Ratings come only from ProxiTrade buyers.</p>
            </div>
          )}
        </div>
      </main>
    </Frame>
  );
};

export default SupplierProfile;
