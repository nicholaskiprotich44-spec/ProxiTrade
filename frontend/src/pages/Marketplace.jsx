import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, MapPin, Timer, Box, RotateCcw, ImageOff, ArrowLeft, AlertTriangle, Settings2, Moon, Sun } from 'lucide-react';
import api from '../utils/api';
import { useNavigate, useSearchParams } from 'react-router-dom'; // Add this at the top with your imports
import ItemCard from '../components/ItemCard'; // shared listing card
import { toast, errorMessage, Toaster } from '../components/Toast';
import { MK_CSS } from '../components/marketStyles';
import { useTheme } from '../theme/useTheme';

const LOGO_DARK = '/logo/proxitrade-dark.svg';
const LOGO_LIGHT = '/logo/proxitrade-light.svg';

const Marketplace = () => {
  const navigate = useNavigate(); // Initialize the navigate function
  const { isLight, toggleTheme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams(); // lets the navbar search open this page with ?search=...

  // Core Marketplace Layout State Parameters
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [loadedImages, setLoadedImages] = useState({}); // Tracks lazy-loading image states

  // Core Search & Filtering Matrix States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [maxDistance, setMaxDistance] = useState('');
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || ''); // e.g. Furniture
  const [categories, setCategories] = useState([]); // [{ name, count }] for the category chips
  const [showFilters, setShowFilters] = useState(false); // phone: filters panel open/closed

  // Toggles array selection conditions parameters cleanly
  const handleConditionToggle = (cond) => {
    setSelectedConditions(prev => 
      prev.includes(cond) ? prev.filter(c => c !== cond) : [...prev, cond]
    );
  };

  // Browser Geolocation coordination parser
  const handleGetBrowserLocation = () => {
    setLocLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLocLoading(false);
          toast.success('Location attached. Showing items near you.');
        },
        (error) => {
          toast.error('Could not get your location. Allow location access in your browser and try again.', { title: 'Location failed' });
          setLocLoading(false);
        }
      );
    } else {
      toast.error('Your browser does not support location services.', { title: 'Location failed' });
      setLocLoading(false);
    }
  };

  // Asynchronous content dispatcher query engine
  const fetchMarketplaceItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (maxAge) params.append('maxAge', maxAge);
      if (selectedConditions.length > 0) params.append('condition', selectedConditions.join(','));
      if (selectedCategory) params.append('category', selectedCategory);
      
      // Inject geospatial values if user tracking parameters are active
      if (userLocation) {
        params.append('lat', userLocation.lat);
        params.append('lng', userLocation.lng);
        if (maxDistance) params.append('maxDistance', maxDistance);
      }

      const response = await api.get(`/items?${params.toString()}`);
      setItems(response.data || []);
    } catch (error) {
      console.error("Marketplace fetch transaction failure:", error);
      toast.error(errorMessage(error, 'Could not load items. Please try again.'), { title: 'Could not load items' });
    } // 💡 FIXED: Spelling mistake corrected from 'finaly' to 'finally'
    finally {
      setLoading(false);
    }
  }, [search, minPrice, maxPrice, maxAge, selectedConditions, selectedCategory, userLocation, maxDistance]);

  // Navbar search: when the URL carries ?search=..., show those results
  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setSelectedCategory(searchParams.get('category') || '');
  }, [searchParams]);

  // Keep the URL in step with the search box, so the page can be refreshed or shared
  useEffect(() => {
    const current = searchParams.get('search') || '';
    if (current === search) return;
    const next = new URLSearchParams(searchParams);
    if (search) next.set('search', search); else next.delete('search');
    setSearchParams(next, { replace: true });
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  // Category chips: which categories have items right now, and how many
  useEffect(() => {
    let alive = true;
    api.get('/items/categories').then((r) => { if (alive) setCategories(r.data || []); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  // Keep ?category=... in the address bar, so a category page can be refreshed or shared
  useEffect(() => {
    if ((searchParams.get('category') || '') === selectedCategory) return;
    const next = new URLSearchParams(searchParams);
    if (selectedCategory) next.set('category', selectedCategory); else next.delete('category');
    setSearchParams(next, { replace: true });
  }, [selectedCategory]); // eslint-disable-line react-hooks/exhaustive-deps

  // Refreshes data elements whenever core parameters change
  useEffect(() => {
    fetchMarketplaceItems();
  }, [fetchMarketplaceItems]);

  const handleResetFilters = () => {
    setSearch('');
    setMinPrice('');
    setMaxPrice('');
    setMaxAge('');
    setMaxDistance('');
    setSelectedConditions([]);
    setSelectedCategory('');
    setSearchParams({}, { replace: true }); // clear ?search= and ?category= in one step so the URL can't put them back
  };

  const handleImageLoadComplete = (itemId) => {
    setLoadedImages(prev => ({ ...prev, [itemId]: true }));
  };

  return (
    <div className="mk">
      <style>{MK_CSS}</style>
      <Toaster />
      <div className="mk-wrap">

        {/* Phone / tablet bar: Home on the left, logo in the middle */}
        <div className="mk-bar">
          <button type="button" onClick={() => navigate('/')} className="mk-btn mk-btn-ghost mk-btn-sm justify-self-start">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Home
          </button>
          <button type="button" onClick={() => navigate('/')} aria-label="ProxiTrade home" className="cursor-pointer bg-transparent border-0 p-0">
            <img src={isLight ? LOGO_LIGHT : LOGO_DARK} alt="ProxiTrade" className="h-7 w-auto select-none" draggable={false} />
          </button>
          <button type="button" onClick={toggleTheme} className="mk-iconbtn justify-self-end" aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}>
            {isLight ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
          </button>
        </div>

        {/* Header */}
        <div className="mk-top">
          <button type="button" onClick={() => navigate('/')} className="mk-home mk-btn mk-btn-ghost mk-btn-sm justify-self-start">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Home
          </button>
          <div className="mk-titlebox">
            <h1 className="mk-title">Explore <b>Open Marketplace</b></h1>
            <p className="mk-sub">Verified local listings across Kenya, near you</p>
          </div>
          <div className="mk-loc">
            <button type="button" onClick={handleGetBrowserLocation} disabled={locLoading} className={`mk-btn ${userLocation ? 'mk-btn-ghost' : 'mk-btn-primary'}`}>
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>{locLoading ? 'Finding you...' : userLocation ? 'Location attached' : 'Attach Current Location'}</span>
            </button>
          </div>
        </div>

        <div className="mk-layout">
          {/* Filters */}
          <aside className={`mk-side ${showFilters ? '' : 'closed'}`} aria-label="Filters">
            <div className="mk-side-h">
              <span><Settings2 className="w-4 h-4" aria-hidden="true" /> Filters</span>
              <button type="button" onClick={handleResetFilters} className="mk-reset"><RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Reset All</button>
            </div>

            <div className="mk-fg">
              <label className="l" htmlFor="mk-search">Item text search</label>
              <div className="mk-in-ic">
                <Search className="w-4 h-4" aria-hidden="true" />
                <input id="mk-search" type="text" className="mk-in" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tables, chairs, cars..." />
              </div>
            </div>

            <div className="mk-fg">
              <span className="l">Resale budget window (KSh)</span>
              <div className="mk-two">
                <input type="number" className="mk-in" aria-label="Minimum price" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="Min" />
                <input type="number" className="mk-in" aria-label="Maximum price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max" />
              </div>
            </div>

            <div className="mk-fg">
              <label className="l" htmlFor="mk-dist">Max proximity threshold</label>
              <select id="mk-dist" className="mk-in" value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} disabled={!userLocation}>
                <option value="">Any distance away</option>
                <option value="2">Within 2 km radius</option>
                <option value="5">Within 5 km radius</option>
                <option value="10">Within 10 km radius</option>
                <option value="25">Within 25 km radius</option>
              </select>
              {!userLocation && <p className="mk-warn"><AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" /> Requires GPS sync validation</p>}
            </div>

            <div className="mk-fg">
              <label className="l" htmlFor="mk-age">Maximum lifespan (months)</label>
              <input id="mk-age" type="number" className="mk-in" value={maxAge} onChange={(e) => setMaxAge(e.target.value)} placeholder="e.g. 12 months" />
            </div>

            <div className="mk-fg" style={{ marginBottom: 0 }}>
              <span className="l">Condition categories</span>
              <div className="mk-conds">
                {['New', 'Like New', 'Good', 'Fair'].map((cond) => {
                  const isActive = selectedConditions.includes(cond);
                  return (
                    <label key={cond} className={`mk-chk ${isActive ? 'on' : ''}`}>
                      <input type="checkbox" checked={isActive} onChange={() => handleConditionToggle(cond)} /> {cond}
                    </label>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Results */}
          <section aria-live="polite" style={{ minWidth: 0 }}>
            <div className="flex items-start gap-3">
              <div className="mk-pills flex-1 min-w-0" role="group" aria-label="Filter by category">
                {[{ name: '', label: 'All' }, ...categories.map((c) => ({ name: c.name, label: c.name, count: c.count }))].map((c) => (
                  <button key={c.name || 'all'} type="button" className="mk-pill" onClick={() => setSelectedCategory(c.name)} aria-pressed={selectedCategory === c.name}>
                    {c.label}{c.count !== undefined && <em>({c.count})</em>}
                  </button>
                ))}
              </div>
              <button type="button" className="mk-btn mk-btn-ghost mk-btn-sm mk-ftoggle shrink-0" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" /> Filters
              </button>
            </div>

            {loading ? (
              <div className="mk-grid" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="mk-skel" />)}</div>
            ) : items.length === 0 ? (
              <div className="mk-empty">
                <Box className="w-9 h-9 mx-auto mb-3" style={{ color: 'var(--soft)' }} aria-hidden="true" />
                <p className="font-semibold" style={{ color: 'var(--text)' }}>No items match these filters</p>
                <button type="button" onClick={handleResetFilters} className="mk-btn mk-btn-ghost mk-btn-sm mt-3">Reset filters</button>
              </div>
            ) : (
              <div className="mk-grid">
                {items.map((item) => <ItemCard key={item.id || item._id} item={item} />)}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default Marketplace;
