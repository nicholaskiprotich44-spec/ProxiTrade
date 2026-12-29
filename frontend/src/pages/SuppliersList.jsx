import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Search, MapPin, Globe, ArrowRight, Plus, BadgeCheck, Check, SlidersHorizontal, Moon, Sun, Calendar, Package } from 'lucide-react';
import { useTheme } from '../theme/useTheme';
import { SP_CSS } from '../components/supplierStyles';
import { SL_CSS } from '../components/suppliersListStyles';

const LOGO_DARK = '/logo/proxitrade-dark.svg';
const LOGO_LIGHT = '/logo/proxitrade-light.svg';

const initialsOf = (n) => (n ? n.split(/[\s_]+/).filter(Boolean).map((p) => p[0]).join('').toUpperCase().slice(0, 2) : 'SP');
const countyOf = (loc) => (loc ? String(loc).split(',')[0].trim() : '');
const isPro = (s) => String(s.accountType || s.role || '').toLowerCase() === 'pro';
const isGlobal = (loc) => !loc || /global/i.test(loc);
const fmtMonthYear = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '');

const SORTS = [['pro', 'Pro first'], ['az', 'Name A\u2013Z'], ['newest', 'Newest joined']];

const SuppliersList = ({ onViewChange }) => {
  const navigate = useNavigate();
  const { isLight, toggleTheme } = useTheme();

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [failed, setFailed] = useState({});

  const [q, setQ] = useState('');
  const [tier, setTier] = useState('all');      // all | pro | casual
  const [counties, setCounties] = useState([]); // selected county names
  const [sort, setSort] = useState('pro');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/users/all-suppliers');
        if (res.data.success) setSuppliers(res.data.data || []);
      } catch (err) {
        console.error('Error fetching suppliers:', err);
        setError('Failed to load the suppliers directory.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signedIn = (() => { try { return Boolean(localStorage.getItem('token')); } catch { return false; } })();
  const goHome = () => (typeof onViewChange === 'function' ? onViewChange('home') : navigate('/'));

  const proCount = suppliers.filter(isPro).length;
  const casualCount = suppliers.length - proCount;
  const hasJoinDate = suppliers.some((s) => s.createdAt);

  const countyList = useMemo(() => {
    const m = new Map();
    suppliers.forEach((s) => { const c = isGlobal(s.location) ? 'Global' : countyOf(s.location); if (c) m.set(c, (m.get(c) || 0) + 1); });
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [suppliers]);

  const visible = useMemo(() => {
    const t = q.trim().toLowerCase();
    let list = suppliers.filter((s) => {
      if (tier === 'pro' && !isPro(s)) return false;
      if (tier === 'casual' && isPro(s)) return false;
      if (counties.length) {
        const c = isGlobal(s.location) ? 'Global' : countyOf(s.location);
        if (!counties.includes(c)) return false;
      }
      return !t || s.username?.toLowerCase().includes(t) || s.location?.toLowerCase().includes(t);
    });
    list = [...list].sort((a, b) => {
      if (sort === 'az') return (a.username || '').localeCompare(b.username || '');
      if (sort === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      return Number(isPro(b)) - Number(isPro(a)) || (a.username || '').localeCompare(b.username || '');
    });
    return list;
  }, [suppliers, q, tier, counties, sort]);

  const filtersActive = tier !== 'all' || counties.length > 0 || q.trim() !== '';
  const clearAll = () => { setTier('all'); setCounties([]); setQ(''); };
  const toggleCounty = (c) => setCounties((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));

  const sortOptions = SORTS.filter(([k]) => k !== 'newest' || hasJoinDate);

  return (
    <div className="sp">
      <style>{SP_CSS}{SL_CSS}</style>

      <header className="sp-bar">
        <div className="sp-bar-in">
          <button type="button" onClick={goHome} className="sp-btn sp-btn-ghost sp-btn-sm shrink-0"><ArrowLeft className="w-4 h-4" aria-hidden="true" /> <span className="hidden sm:inline">Home</span><span className="sm:hidden">Home</span></button>
          <span className="sp-sep" aria-hidden="true" />
          <button type="button" onClick={() => navigate('/')} aria-label="ProxiTrade home" className="shrink-0 cursor-pointer bg-transparent border-0 p-0">
            <img src={isLight ? LOGO_LIGHT : LOGO_DARK} alt="ProxiTrade" className="h-7 w-auto select-none" draggable={false} />
          </button>
          <p className="sl-crumb">Directory / <b>Suppliers</b></p>
          <button type="button" onClick={toggleTheme} className="sp-iconbtn ml-auto" aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}>
            {isLight ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
          </button>
        </div>
      </header>

      <main className="sp-main">
        <div className="sl-head">
          <h1>Suppliers Directory</h1>
          <p>Browse Pro and Casual traders across Kenya.</p>
        </div>

        {error && <div role="alert" className="mt-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(225,29,72,.1)', border: '1px solid rgba(225,29,72,.3)', color: 'var(--rose)' }}>{error}</div>}

        <div className="sl-layout">
          {/* FILTERS */}
          <aside className={`sl-side ${showFilters ? '' : 'closed'}`} aria-label="Filters">
            <div className="sl-side-h"><span>Filters</span><button type="button" className="sl-clear" onClick={clearAll}>Clear all</button></div>

            <div className="sl-grp">
              <h4>Tier</h4>
              {[['all', 'All', suppliers.length], ['pro', 'Pro suppliers', proCount], ['casual', 'Casual', casualCount]].map(([k, l, n]) => (
                <label key={k} className={`sl-chk ${tier === k ? 'on' : ''}`}>
                  <input type="radio" name="sl-tier" checked={tier === k} onChange={() => setTier(k)} /> {l} <em>({n})</em>
                </label>
              ))}
            </div>

            {countyList.length > 0 && (
              <div className="sl-grp">
                <h4>County / Location</h4>
                <select className="sl-select" aria-label="Pick a county" value="" onChange={(e) => e.target.value && !counties.includes(e.target.value) && toggleCounty(e.target.value)}>
                  <option value="">{counties.length ? `${counties.length} selected` : 'Select county... (All)'}</option>
                  {countyList.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}
                </select>
                <div className="sl-counties mt-3">
                  {countyList.slice(0, 8).map(([c]) => (
                    <label key={c} className={`sl-chk ${counties.includes(c) ? 'on' : ''}`}>
                      <input type="checkbox" checked={counties.includes(c)} onChange={() => toggleCounty(c)} /> <span className="truncate">{c}</span>
                    </label>
                  ))}
                </div>
                {counties.filter((c) => !countyList.slice(0, 8).some(([x]) => x === c)).map((c) => (
                  <label key={c} className="sl-chk on"><input type="checkbox" checked onChange={() => toggleCounty(c)} /> {c}</label>
                ))}
              </div>
            )}

            <div className="sl-grp">
              <h4>Sort by</h4>
              {sortOptions.map(([k, l]) => (
                <label key={k} className={`sl-chk ${sort === k ? 'on' : ''}`}>
                  <input type="radio" name="sl-sort" checked={sort === k} onChange={() => setSort(k)} /> {l}
                </label>
              ))}
            </div>
          </aside>

          {/* RESULTS */}
          <section aria-live="polite">
            <div className="sl-bar">
              <div className="sl-search">
                <Search className="w-4 h-4" aria-hidden="true" />
                <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search suppliers by name or county..." aria-label="Search suppliers" />
              </div>
              <div className="sl-seg" role="group" aria-label="Tier">
                {[['all', 'All'], ['pro', 'Pro'], ['casual', 'Casual']].map(([k, l]) => (
                  <button key={k} type="button" aria-pressed={tier === k} onClick={() => setTier(k)}>{l}</button>
                ))}
              </div>
              <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm sl-ftoggle" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" /> Filters
              </button>
              <span className="sl-count">Showing {visible.length} {visible.length === 1 ? 'supplier' : 'suppliers'}</span>
            </div>

            {loading ? (
              <div className="sl-grid" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="sl-skel" />)}</div>
            ) : (
              <div className="sl-grid">
                {visible.map((s) => {
                  const pro = isPro(s);
                  const hasImg = Boolean(s.profileImage && !failed[s.id]);
                  const loc = s.location || 'Global Node';
                  const listings = s.listingCount ?? s.totalListings;
                  return (
                    <div key={s.id} role="link" tabIndex={0} className="sl-card" onClick={() => navigate(`/suppliers/${s.id}`)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), navigate(`/suppliers/${s.id}`))} aria-label={`${s.username}, ${pro ? 'Pro' : 'Casual'} supplier. View profile`}>
                      <div className="sl-top">
                        <div className="sl-ava">
                          <span className="sl-ava-in">
                            {hasImg ? <img src={s.profileImage} alt="" onError={() => setFailed((p) => ({ ...p, [s.id]: true }))} /> : initialsOf(s.username)}
                          </span>
                          {pro && <span className="sl-ava-v" title="Verified Pro supplier"><Check className="w-3 h-3" strokeWidth={3.5} aria-hidden="true" /></span>}
                        </div>
                        <span className={`sl-tier ${pro ? 'pro' : ''}`}>{pro ? '\u2605 Pro' : 'Casual'}</span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="sl-name"><span>{s.username}</span>{pro && <BadgeCheck className="w-[18px] h-[18px] shrink-0" style={{ color: 'var(--g)' }} aria-label="Verified" />}</h3>
                        <div className="sl-meta">
                          <span>{isGlobal(s.location) ? <Globe className="w-4 h-4" aria-hidden="true" /> : <MapPin className="w-4 h-4" aria-hidden="true" />}{loc}</span>
                          {typeof listings === 'number' && <span><Package className="w-4 h-4" aria-hidden="true" />{listings} {listings === 1 ? 'listing' : 'listings'}</span>}
                          {s.createdAt && <span><Calendar className="w-4 h-4" aria-hidden="true" />Member since {fmtMonthYear(s.createdAt)}</span>}
                        </div>
                      </div>
                      <span className="sp-btn sp-btn-primary sl-go">View Profile <ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
                    </div>
                  );
                })}

                {/* Become a supplier */}
                {!filtersActive && (
                  <div className="sl-card sl-become">
                    <Plus className="w-7 h-7" style={{ color: 'var(--soft)' }} aria-hidden="true" />
                    <b>Become a Supplier</b>
                    <p>List your goods and get a verified badge on ProxiTrade.</p>
                    <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={() => navigate(signedIn ? '/upload' : '/register')}>{signedIn ? 'Create a listing' : 'Apply now'}</button>
                  </div>
                )}
              </div>
            )}

            {!loading && visible.length === 0 && !error && (
              <div className="sl-empty">
                <p className="font-semibold" style={{ color: 'var(--text)' }}>No suppliers match these filters</p>
                <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm mt-3" onClick={clearAll}>Clear filters</button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default SuppliersList;
