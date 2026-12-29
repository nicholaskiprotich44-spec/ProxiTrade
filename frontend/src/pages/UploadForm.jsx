import { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft, ArrowRight, Check, Crosshair, ImagePlus, Images, Lock, MapPin, Moon, Plus, Sparkles, Sun, Tag, UploadCloud, User, X,
} from 'lucide-react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { toast, errorMessage, Toaster } from '../components/Toast';
import { useTheme } from '../theme/useTheme';
import { UF_CSS } from '../components/listingStyles';

const LOGO_DARK = '/logo/proxitrade-dark.svg';   // white wordmark, for the dark theme
const LOGO_LIGHT = '/logo/proxitrade-light.svg'; // dark wordmark, for the light theme

// A user is Pro when either field says so (Home.jsx checks both too)
const tierOf = (u) =>
  u?.role?.toString().toLowerCase() === 'pro' || u?.accountType?.toString().toLowerCase() === 'pro' ? 'pro' : 'casual';

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
const QUICK_CATEGORIES = ['Electronics', 'Phones & Tablets', 'Furniture', 'Fashion'];
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_MB = 5;
const MAX_IMAGES = 5;
const MAX_CASUAL = 5;

const money = (n) => `Ksh ${Number(n).toLocaleString('en-KE')}`;
const inRange = (v, lim) => v !== '' && Number.isFinite(Number(v)) && Math.abs(Number(v)) <= lim;

const UploadForm = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const { isLight, toggleTheme } = useTheme();

  // Listing count comes from the database; Casual accounts are capped
  const [listingsCount, setListingsCount] = useState(0);
  const maxCasualListings = MAX_CASUAL;
  const userRole = tierOf(user);
  const isLimitReached = userRole === 'casual' && listingsCount >= maxCasualListings;

  // --- account tier modal ---
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [editForm, setEditForm] = useState({
    username: user?.username || user?.name || '',
    email: user?.email || '',
    role: userRole,
  });
  useEffect(() => {
    if (user) setEditForm({ username: user.username || user.name || '', email: user.email || '', role: tierOf(user) });
  }, [user]);

  // How many listings this seller already has (sold items no longer count)
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const response = await api.get('/items/user/me?includeDeleted=true');
        if (response.data && Array.isArray(response.data)) {
          setListingsCount(response.data.filter((it) => it.inStock !== false).length);
        }
      } catch (err) {
        console.error('Failed to read listing count:', err);
      }
    })();
  }, [user]);

  // --- form state (same fields the backend expects) ---
  const [name, setName] = useState('');
  const [category, setCategory] = useState(''); // '' = let the server work it out from the name
  const [autoCategory, setAutoCategory] = useState(null);
  const [categoryList, setCategoryList] = useState([]);
  const [originalPrice, setOriginalPrice] = useState('');
  const [resalePrice, setResalePrice] = useState('');
  const [ageInMonths, setAgeInMonths] = useState('');
  const [condition, setCondition] = useState('Good');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState({ latitude: '', longitude: '' });
  const [publishing, setPublishing] = useState(false);

  // --- photos ---
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);
  useEffect(() => {
    const generated = images.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setImagePreviews(generated);
    return () => generated.forEach((item) => URL.revokeObjectURL(item.url));
  }, [images]);

  const addFiles = (list) => {
    const picked = Array.from(list || []);
    if (!picked.length) return;
    const accepted = [];
    const problems = [];
    picked.forEach((file) => {
      const ext = (file.name.split('.').pop() || 'unknown').toUpperCase();
      if (!ALLOWED_TYPES.includes(file.type)) {
        problems.push(`"${file.name}" is a ${ext} file. Only JPG, PNG or WEBP photos are allowed.`);
      } else if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
        problems.push(`"${file.name}" is ${(file.size / 1024 / 1024).toFixed(1)}MB. Each photo must be under ${MAX_IMAGE_MB}MB.`);
      } else {
        accepted.push(file);
      }
    });
    const room = Math.max(MAX_IMAGES - images.length, 0);
    if (accepted.length > room) {
      problems.push(`You can add up to ${MAX_IMAGES} photos per listing, so ${accepted.length - room} extra ${accepted.length - room === 1 ? 'photo was' : 'photos were'} skipped.`);
    }
    if (problems.length) toast.error(problems.join(' '), { title: 'Photo not added' });
    if (accepted.length && room > 0) setImages((prev) => [...prev, ...accepted.slice(0, room)]);
  };
  const handleImageChange = (e) => {
    const files = e.target.files;
    addFiles(files);
    e.target.value = '';
  };
  const handleRemoveImage = (i) => setImages((prev) => prev.filter((_, idx) => idx !== i));
  const makeCover = (i) => setImages((prev) => [prev[i], ...prev.filter((_, idx) => idx !== i)]);
  const openPicker = () => fileRef.current?.click();

  // --- location ---
  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({ latitude: position.coords.latitude.toFixed(6), longitude: position.coords.longitude.toFixed(6) });
          toast.success('Location detected. Coordinates filled in.');
        },
        () => toast.error('Could not get your location. Allow location access in your browser or type the coordinates yourself.', { title: 'Location failed' })
      );
    } else {
      toast.error('Your browser does not support location detection. Please type the coordinates yourself.', { title: 'Location failed' });
    }
  };
  const validCoords = inRange(location.latitude, 90) && inRange(location.longitude, 180);

  // --- category suggestion from the item name ---
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const { data } = await api.get('/items/detect-category', { params: { name, description } });
        if (cancelled) return;
        setAutoCategory(data.category);
        if (Array.isArray(data.categories)) setCategoryList(data.categories);
      } catch { /* the server still picks a category when you publish */ }
    }, 250);
    return () => { cancelled = true; clearTimeout(t); };
  }, [name, description]);
  const chosenCategory = category || autoCategory || '';
  const quickChips = useMemo(() => {
    const list = [autoCategory, ...QUICK_CATEGORIES].filter(Boolean);
    return [...new Set(list)].filter((c) => !categoryList.length || categoryList.includes(c)).slice(0, 4);
  }, [autoCategory, categoryList]);

  // --- drafts: saved on this device (photos cannot be kept) ---
  const draftKey = `pt-listing-draft-${user?.id || user?._id || 'guest'}`;
  const [draftAt, setDraftAt] = useState(null);
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const d = JSON.parse(raw);
      setName(d.name || ''); setCategory(d.category || ''); setOriginalPrice(d.originalPrice || ''); setResalePrice(d.resalePrice || '');
      setAgeInMonths(d.ageInMonths || ''); setCondition(CONDITIONS.includes(d.condition) ? d.condition : 'Good'); setDescription(d.description || '');
      setLocation({ latitude: d.location?.latitude || '', longitude: d.location?.longitude || '' });
      setDraftAt(d.savedAt || null);
      toast.info('Your saved draft was restored. Add your photos again before publishing.', { title: 'Draft restored' });
    } catch { /* ignore a broken draft */ }
  }, [draftKey]);
  const hasContent = Boolean(name || originalPrice || resalePrice || ageInMonths || description || location.latitude || location.longitude);
  const saveDraft = () => {
    if (!hasContent) { toast.info('Fill in a few details first, then save your draft.', { title: 'Nothing to save' }); return; }
    const savedAt = new Date().toISOString();
    try {
      localStorage.setItem(draftKey, JSON.stringify({ name, category, originalPrice, resalePrice, ageInMonths, condition, description, location, savedAt }));
      setDraftAt(savedAt);
      toast.success(`Draft saved on this device.${images.length ? ' Photos are not included, so add them again later.' : ''}`, { title: 'Draft saved' });
    } catch {
      toast.error('Could not save the draft in this browser.', { title: 'Draft not saved' });
    }
  };
  const clearDraft = () => { try { localStorage.removeItem(draftKey); } catch { /* ignore */ } setDraftAt(null); };

  // --- derived values for the page ---
  const orig = Number(originalPrice);
  const resale = Number(resalePrice);
  const savings = orig > 0 && resale > 0 && resale < orig ? Math.round((1 - resale / orig) * 100) : null;
  const resaleTooHigh = orig > 0 && resale > orig;
  const complete = Boolean(name.trim() && orig > 0 && resale > 0 && ageInMonths !== '' && Number(ageInMonths) >= 0 && description.trim() && validCoords);
  const step = publishing ? 3 : complete ? 2 : 1;
  const previewPlace = user?.location || (validCoords ? `${Number(location.latitude).toFixed(3)}, ${Number(location.longitude).toFixed(3)}` : 'Location not set yet');
  const sellerName = user?.username || user?.name || 'You';
  const initials = sellerName.trim().slice(0, 1).toUpperCase();
  const timeOf = (iso) => { try { return new Date(iso).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };

  // --- account tier switch (unchanged behaviour) ---
  const openTierModal = (role) => { setEditForm((prev) => ({ ...prev, role })); setUpdateError(''); setIsUpgradeModalOpen(true); };
  const handleUpdateTier = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    setUpdateError('');
    const tierToast = toast.loading('Updating your account...', { title: 'Please wait' });
    try {
      const targetEndpoint = editForm.role === 'pro' ? '/users/upgrade' : '/users/profile';
      const payload = { ...editForm, role: editForm.role === 'pro' ? 'Pro' : 'Casual', accountType: editForm.role === 'pro' ? 'pro' : 'casual' };
      const response = await api.put(targetEndpoint, payload);
      if (response.status === 200 || response.ok) {
        const updatedData = response.data;
        const fresh = updatedData.user || updatedData.data || updatedData;
        const mergedUser = { ...user, ...(fresh && typeof fresh === 'object' ? fresh : {}), role: payload.role, accountType: payload.accountType };
        if (updateUser) {
          updateUser(mergedUser);
        } else {
          try { localStorage.setItem('user_node', JSON.stringify(mergedUser)); } catch (err) { /* ignore */ }
          window.location.reload();
        }
        setIsUpgradeModalOpen(false);
        toast.success(
          editForm.role === 'pro' ? 'You are now on the Pro tier. Unlimited listings unlocked.' : 'Your account is now on the Casual tier.',
          { title: 'Account updated', id: tierToast }
        );
      } else {
        const failMsg = 'Could not update your account tier. Please try again.';
        setUpdateError(failMsg);
        toast.error(failMsg, { title: 'Update failed', id: tierToast });
      }
    } catch (err) {
      console.error('Tier configuration switch error:', err);
      const failMsg = errorMessage(err, 'Could not update your account tier. Please try again.');
      setUpdateError(failMsg);
      toast.error(failMsg, { title: 'Update failed', id: tierToast });
    } finally {
      setUpdateLoading(false);
    }
  };

  // --- publish (same request as before) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (publishing) return;
    if (isLimitReached) {
      toast.error(`Casual accounts can list up to ${maxCasualListings} items. Upgrade to Pro to list more.`, { title: 'Listing limit reached' });
      openTierModal('pro');
      return;
    }
    const formData = new FormData();
    formData.append('name', name);
    formData.append('originalPrice', Number(originalPrice));
    formData.append('resalePrice', Number(resalePrice));
    formData.append('ageInMonths', Number(ageInMonths));
    formData.append('condition', condition);
    formData.append('description', description);
    if (category) formData.append('category', category); // otherwise the server works it out from the name
    formData.append('latitude', Number(location.latitude));
    formData.append('longitude', Number(location.longitude));
    images.forEach((file) => formData.append('images', file));

    setPublishing(true);
    const tid = toast.loading(`Publishing "${name}"${images.length ? ` and uploading ${images.length} ${images.length === 1 ? 'photo' : 'photos'}` : ''}...`, { title: 'Publishing' });
    try {
      const response = await api.post('/items', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (response.status === 201 || response.status === 200) {
        toast.success(
          `"${name}" is now live${response.data?.category ? ` under ${response.data.category}` : ' on the marketplace'}${images.length ? ` with ${images.length} ${images.length === 1 ? 'photo' : 'photos'}` : ''}.`,
          { title: 'Listing published', id: tid }
        );
        setListingsCount((prev) => prev + 1);
        clearDraft();
        setName(''); setCategory(''); setAutoCategory(null); setOriginalPrice(''); setResalePrice('');
        setAgeInMonths(''); setDescription(''); setLocation({ latitude: '', longitude: '' }); setImages([]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        toast.error('Your listing could not be saved. Please try again.', { title: 'Listing failed', id: tid });
      }
    } catch (error) {
      console.error('Publish failed:', error);
      const hitLimit = error.response?.data?.error === 'LIMIT_REACHED' || error.response?.status === 403;
      if (hitLimit && userRole === 'pro') {
        toast.error('The server still sees your account as Casual. Open Update Profile, switch to Pro and save, then try again.', { title: 'Tier not synced', id: tid });
      } else if (hitLimit) {
        toast.error('You have reached your listing limit. Upgrade to Pro to keep listing.', { title: 'Listing limit reached', id: tid });
        openTierModal('pro');
      } else {
        toast.error(errorMessage(error, 'Your listing could not be published. Please try again.'), { title: 'Listing failed', id: tid });
      }
    } finally {
      setPublishing(false);
    }
  };

  const onSegKey = (e) => {
    const i = CONDITIONS.indexOf(condition);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setCondition(CONDITIONS[(i + 1) % 4]); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setCondition(CONDITIONS[(i + 3) % 4]); }
  };

  const slotCount = Math.max(3, Math.min(MAX_IMAGES, imagePreviews.length + 1));
  const publishBtn = userRole === 'pro' ? 'uf-btn-pro' : 'uf-btn-primary';
  const stepCls = (n) => (step === n ? 'on' : step > n ? 'done' : '');

  return (
    <div className="uf">
      <style>{UF_CSS}</style>
      <Toaster />

      {/* top bar */}
      <header className="uf-bar">
        <div className="uf-bar-in">
          <button type="button" onClick={() => navigate('/')} className="uf-back uf-btn uf-btn-ghost uf-btn-sm shrink-0"><ArrowLeft className="w-4 h-4" aria-hidden="true" /> Home</button>
          <span className="uf-sep hidden sm:block" />
          <button type="button" onClick={() => navigate('/')} aria-label="ProxiTrade home" className="uf-lg shrink-0 cursor-pointer bg-transparent border-0 p-0">
            <img src={isLight ? LOGO_LIGHT : LOGO_DARK} alt="ProxiTrade" className="h-8 w-auto select-none" draggable={false} />
          </button>
          <nav className="uf-crumb" aria-label="Breadcrumb">
            <button type="button" className="uf-link" style={{ color: 'var(--soft)', fontWeight: 500 }} onClick={() => navigate('/marketplace')}>Listings</button>
            <span aria-hidden="true">/</span><b aria-current="page">New Listing</b>
          </nav>

          <ol className="uf-steps" aria-label="Listing progress" style={{ listStyle: 'none', padding: 0 }}>
            <li className={`uf-step ${stepCls(1)}`} aria-current={step === 1 ? 'step' : undefined}><span className="dot">{step > 1 && <Check className="w-2 h-2 text-white" strokeWidth={4} aria-hidden="true" />}</span>1. Details</li>
            <li aria-hidden="true" className={`uf-stepline ${step > 1 ? 'done' : ''}`} />
            <li className={`uf-step ${stepCls(2)}`} aria-current={step === 2 ? 'step' : undefined}><span className="dot">{step > 2 && <Check className="w-2 h-2 text-white" strokeWidth={4} aria-hidden="true" />}</span>2. Review</li>
            <li aria-hidden="true" className={`uf-stepline ${step > 2 ? 'done' : ''}`} />
            <li className={`uf-step ${stepCls(3)}`} aria-current={step === 3 ? 'step' : undefined}><span className="dot" />3. Publish</li>
          </ol>

          <div className="uf-right ml-auto flex items-center gap-2.5">
            <button type="button" onClick={toggleTheme} className="uf-iconbtn" aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}>
              {isLight ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
            </button>
            <button type="button" onClick={saveDraft} className="uf-btn uf-btn-ghost hidden md:inline-flex">Save Draft</button>
            <button type="submit" form="uf-form" disabled={publishing || isLimitReached} className={`uf-btn ${publishBtn} hidden md:inline-flex`}>
              {publishing ? 'Publishing...' : <>Publish Listing <ArrowRight className="w-4 h-4" aria-hidden="true" /></>}
            </button>
            <button type="button" onClick={() => navigate('/workspace')} className="uf-user hidden lg:inline-flex" aria-label="Open my workspace">
              <span className="uf-ava">{user?.profileImage ? <img src={user.profileImage} alt="" /> : initials}</span>
              <span className="uf-uname truncate">{sellerName}</span>
            </button>
          </div>
        </div>
        <span className="uf-mini" aria-hidden="true"><i style={{ width: `${step * 33.4}%` }} /></span>
      </header>

      <main className="uf-main">
        <div className="mb-6">
          <h1 className="uf-title">Create New Listing</h1>
          <p className="uf-sub">List a second-hand item for sale on the marketplace</p>
        </div>

        <div className="uf-grid">
          {/* LEFT: the form */}
          <form id="uf-form" onSubmit={handleSubmit} className={`grid gap-5 min-w-0 ${isLimitReached ? 'uf-locked' : ''}`} aria-busy={publishing}>
            {/* photos */}
            <section className="uf-card" aria-labelledby="uf-photos">
              <div className="uf-card-h">
                <h2 id="uf-photos" className="uf-h2">Product Image Gallery</h2>
                <span className="uf-pill" aria-live="polite">{images.length} of {MAX_IMAGES} photos</span>
              </div>
              <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="uf-sr" tabIndex={-1} aria-hidden="true" />
              <div className="uf-gal">
                <div className="uf-slots">
                  {Array.from({ length: slotCount }).map((_, i) => {
                    const item = imagePreviews[i];
                    return item ? (
                      <div key={`${item.file.name}-${item.file.lastModified}-${i}`} className="uf-slot full">
                        <img src={item.url} alt={`Photo ${i + 1}: ${item.file.name}`} />
                        {i === 0 && <span className="uf-cover">Cover</span>}
                        {i > 0 && <button type="button" className="uf-mkcover" onClick={() => makeCover(i)}>Make cover</button>}
                        <button type="button" className="uf-x" onClick={() => handleRemoveImage(i)} aria-label={`Remove ${item.file.name}`}><X className="w-3.5 h-3.5" /></button>
                      </div>
                    ) : (
                      <button key={`empty-${i}`} type="button" className="uf-slot" onClick={openPicker} aria-label="Add a photo"><Plus className="w-6 h-6" aria-hidden="true" /></button>
                    );
                  })}
                </div>
                <div
                  className={`uf-drop ${dragOver ? 'over' : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
                >
                  <UploadCloud className="w-7 h-7" style={{ color: 'var(--g-hi)' }} aria-hidden="true" />
                  <p className="t">Click or drag to drop product image snapshots.</p>
                  <p className="s">JPG, PNG or WEBP, up to {MAX_IMAGE_MB}MB each, max {MAX_IMAGES} photos</p>
                  <button type="button" onClick={openPicker} className="uf-btn uf-btn-ghost uf-btn-sm mt-1"><ImagePlus className="w-4 h-4" aria-hidden="true" /> Choose Files</button>
                </div>
              </div>
            </section>

            {/* details */}
            <section className="uf-card" aria-labelledby="uf-details">
              <div className="uf-card-h"><h2 id="uf-details" className="uf-h2">Item Details</h2></div>
              <div className="uf-fld">
                <div>
                  <label htmlFor="uf-name" className="uf-lbl">Item Name<i>*</i></label>
                  <input id="uf-name" className="uf-in" type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Sony WH-1000XM4 Wireless Headphones" autoComplete="off" />
                  <p className="uf-hint">Brand, model, or descriptive asset title</p>
                </div>

                <div>
                  <label htmlFor="uf-cat" className="uf-lbl">Category<i>*</i></label>
                  <select id="uf-cat" className="uf-sel" value={chosenCategory} onChange={(e) => setCategory(e.target.value)}>
                    <option value="" disabled>Select item category</option>
                    {categoryList.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <p className="uf-hint" aria-live="polite">
                    {category ? `Your listing will be filed under ${category}.` : autoCategory ? <>Filed under <b style={{ color: 'var(--g-hi)' }}>{autoCategory}</b> for now. Change it above if that is wrong.</> : 'Type the item name and we will pick the category for you.'}
                  </p>
                  {quickChips.length > 0 && (
                    <div className="uf-chips" role="group" aria-label="Quick category picks">
                      {quickChips.map((c) => (
                        <button key={c} type="button" className={`uf-chip ${chosenCategory === c ? 'on' : ''}`} aria-pressed={chosenCategory === c} onClick={() => setCategory(c)}>
                          {c === autoCategory && <Sparkles className="w-3 h-3" aria-hidden="true" />}{c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="uf-two">
                  <div>
                    <label htmlFor="uf-orig" className="uf-lbl">Original Price (Ksh)<i>*</i></label>
                    <div className="uf-adorn"><span className="pre">Ksh</span><input id="uf-orig" className="uf-in" type="number" inputMode="decimal" min="1" step="any" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} required placeholder="35,000" /></div>
                  </div>
                  <div>
                    <label htmlFor="uf-resale" className="uf-lbl">Resale Price (Ksh)<i>*</i></label>
                    <div className="uf-adorn">
                      <span className="pre">Ksh</span>
                      <input id="uf-resale" className="uf-in" type="number" inputMode="decimal" min="1" step="any" value={resalePrice} onChange={(e) => setResalePrice(e.target.value)} required placeholder="22,000" aria-describedby="uf-resale-h" />
                      {savings !== null && <span className="uf-save">{savings}% savings</span>}
                    </div>
                    <p id="uf-resale-h" className={`uf-hint ${resaleTooHigh ? 'uf-warn' : ''}`} aria-live="polite">{resaleTooHigh ? 'Resale price is higher than the original price. Please double-check it.' : 'What you want to be paid.'}</p>
                  </div>
                </div>

                <div className="uf-two">
                  <div>
                    <label htmlFor="uf-age" className="uf-lbl">Age (in Months)<i>*</i></label>
                    <input id="uf-age" className="uf-in" type="number" inputMode="numeric" min="0" step="1" value={ageInMonths} onChange={(e) => setAgeInMonths(e.target.value)} required placeholder="6" />
                    <p className="uf-hint">0 for brand new</p>
                  </div>
                  <div>
                    <span id="uf-cond" className="uf-lbl">Condition<i>*</i></span>
                    <div className="uf-seg" role="radiogroup" aria-labelledby="uf-cond" onKeyDown={onSegKey}>
                      {CONDITIONS.map((c) => (
                        <button key={c} type="button" role="radio" aria-checked={condition === c} tabIndex={condition === c ? 0 : -1} onClick={() => setCondition(c)}>{c}</button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="uf-desc" className="uf-lbl">Physical Location &amp; Usage Context<i>*</i></label>
                  <textarea id="uf-desc" className="uf-ta" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Where the item is, how it was used, what is included, and where you can meet buyers." />
                </div>
              </div>
            </section>

            {/* geo */}
            <section className="uf-card" aria-labelledby="uf-geo">
              <div className="uf-card-h">
                <h2 id="uf-geo" className="uf-h2">Geospatial Sync Location</h2>
                <button type="button" onClick={handleGetLocation} className="uf-btn uf-btn-ghost uf-btn-sm" style={{ color: 'var(--g-hi)', borderColor: 'var(--g-line)' }}><Crosshair className="w-4 h-4" aria-hidden="true" /> Auto-Detect Coordinates</button>
              </div>
              <div className="uf-two">
                <div>
                  <label htmlFor="uf-lat" className="uf-lbl">Latitude<i>*</i></label>
                  <input id="uf-lat" className="uf-in" type="number" step="any" min="-90" max="90" value={location.latitude} required onChange={(e) => setLocation((p) => ({ ...p, latitude: e.target.value }))} placeholder="-1.2863" />
                  <p className="uf-hint">e.g. -1.2863</p>
                </div>
                <div>
                  <label htmlFor="uf-lng" className="uf-lbl">Longitude<i>*</i></label>
                  <input id="uf-lng" className="uf-in" type="number" step="any" min="-180" max="180" value={location.longitude} required onChange={(e) => setLocation((p) => ({ ...p, longitude: e.target.value }))} placeholder="36.8219" />
                  <p className="uf-hint">e.g. 36.8219</p>
                </div>
              </div>
              <div className="uf-map">
                <svg className="bg" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <g fill="none" stroke="var(--line)" strokeWidth="6" strokeLinecap="round"><path d="M-10 150 C120 120 200 170 330 110 S520 60 620 90" /><path d="M90 -10 C110 60 70 120 130 210" /><path d="M300 -10 C280 70 360 120 340 210" /><path d="M480 -10 C500 50 460 120 520 210" /></g>
                  <g fill="none" stroke="var(--line2)" strokeWidth="3"><path d="M-10 60 L620 40" /><path d="M-10 190 L620 170" /><path d="M200 -10 L230 210" /><path d="M410 -10 L400 210" /></g>
                </svg>
                {validCoords ? (
                  <iframe
                    title="Pickup location map"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(location.longitude) - 0.01}%2C${Number(location.latitude) - 0.006}%2C${Number(location.longitude) + 0.01}%2C${Number(location.latitude) + 0.006}&layer=mapnik&marker=${location.latitude}%2C${location.longitude}`}
                  />
                ) : (
                  <div className="ph"><span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" aria-hidden="true" /> Enter coordinates or use Auto-Detect to preview the pickup spot</span></div>
                )}
              </div>
              {draftAt && <p className="uf-hint" style={{ marginTop: 12 }}>Draft saved at {timeOf(draftAt)}. Photos are not kept in drafts.</p>}
            </section>

            <div className="flex justify-end">
              <button type="submit" disabled={publishing || isLimitReached} className={`uf-btn uf-btn-lg ${publishBtn} w-full sm:w-auto`}>
                {publishing ? 'Publishing...' : <>Publish Marketplace Listing <ArrowRight className="w-4 h-4" aria-hidden="true" /></>}
              </button>
            </div>
          </form>

          {/* RIGHT: account + live preview */}
          <aside className="uf-side" aria-label="Listing summary">
            <section className="uf-card" aria-labelledby="uf-acct">
              <div className="uf-card-h" style={{ marginBottom: 10 }}>
                <h2 id="uf-acct" className="uf-h2">Seller Account</h2>
                <span className={`uf-pill ${userRole === 'pro' ? 'a' : isLimitReached ? 'r' : 'g'}`}>{userRole === 'pro' ? 'Pro Seller' : 'Casual Seller'} &middot; {isLimitReached ? 'Full' : 'Active'}</span>
              </div>
              <p className="text-[13px]" style={{ color: 'var(--muted)' }}>Listings Tracked: <b style={{ color: isLimitReached ? 'var(--rose)' : 'var(--text)' }}>{userRole === 'pro' ? `${listingsCount} / Unlimited` : `${listingsCount} / ${maxCasualListings}`}</b></p>
              {userRole === 'pro' ? (
                <div className="uf-bar1" role="progressbar" aria-label="Listings" aria-valuenow={listingsCount} aria-valuemin={0} aria-valuemax={Math.max(10, listingsCount)}><i style={{ width: `${Math.min((listingsCount / Math.max(10, listingsCount)) * 100, 100)}%` }} /></div>
              ) : (
                <div className={`uf-bars ${isLimitReached ? 'full' : ''}`} role="progressbar" aria-label="Listings used" aria-valuenow={listingsCount} aria-valuemin={0} aria-valuemax={maxCasualListings}>
                  {Array.from({ length: maxCasualListings }).map((_, i) => <i key={i} className={i < listingsCount ? 'on' : ''} />)}
                </div>
              )}
              <p className="uf-hint" style={{ marginTop: 0 }}>
                {userRole === 'pro' ? 'Unlimited listings, priority visibility and a verified supplier profile.' : isLimitReached ? `You have used all ${maxCasualListings} Casual listings. Upgrade to Pro to keep listing.` : `Standard community access rules apply. Capped at ${maxCasualListings} listed items.`}
              </p>
              <div className="uf-divider" />
              {userRole === 'pro' ? (
                <button type="button" className="uf-link" onClick={() => openTierModal('casual')}>Switch to Casual</button>
              ) : (
                <>
                  <p className="text-[13px] font-bold mb-1 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--amber)' }} aria-hidden="true" /> Pro Vendor</p>
                  <p className="uf-hint" style={{ marginTop: 0 }}>Unlimited listings, priority visibility and a verified supplier profile.</p>
                  <button type="button" onClick={() => openTierModal('pro')} className={`uf-btn ${isLimitReached ? 'uf-btn-pro' : 'uf-btn-ghost'} w-full mt-3`}>{isLimitReached && <Lock className="w-4 h-4" aria-hidden="true" />} Upgrade to Pro</button>
                </>
              )}
            </section>

            <section className="uf-card" aria-labelledby="uf-prev" id="uf-review">
              <div className="uf-card-h" style={{ marginBottom: 4 }}><h2 id="uf-prev" className="uf-h2">Live Buyer Preview</h2></div>
              <p className="uf-hint" style={{ marginTop: 0, marginBottom: 12 }}>How buyers see your listing</p>
              <div className="uf-prev">
                <div className="uf-prev-top">
                  <div className="uf-prev-img">{imagePreviews[0] ? <img src={imagePreviews[0].url} alt="" /> : <Images className="w-6 h-6" aria-hidden="true" />}</div>
                  <div className="min-w-0">
                    <div className="uf-prev-price">{resale > 0 ? money(resale) : 'Ksh 0'}</div>
                    <div className="uf-prev-name">{name.trim() || 'Your item name'}</div>
                    <div className="uf-prev-meta">{condition}{ageInMonths !== '' ? ` \u00b7 ${ageInMonths} mo. old` : ''} &middot; {previewPlace}</div>
                    {savings !== null && <div className="uf-prev-orig">{money(orig)} original &middot; <b style={{ color: 'var(--g-hi)' }}>{savings}% off</b></div>}
                  </div>
                </div>
                {chosenCategory && <div className="mt-3"><span className="uf-pill"><Tag className="w-3 h-3" aria-hidden="true" /> {chosenCategory}</span></div>}
                <div className="uf-prev-sell"><span className="uf-ava" style={{ width: 24, height: 24, fontSize: 11 }}>{user?.profileImage ? <img src={user.profileImage} alt="" /> : initials}</span>{sellerName} &middot; {userRole === 'pro' ? 'Pro seller' : 'Casual seller'}</div>
                <button type="button" className="uf-prev-btn" tabIndex={-1} aria-disabled="true">View Details</button>
              </div>
            </section>
          </aside>
        </div>
      </main>

      {/* phone action bar */}
      <div className="uf-dock">
        <button type="button" onClick={saveDraft} className="uf-btn uf-btn-ghost">Save Draft</button>
        <button type="submit" form="uf-form" disabled={publishing || isLimitReached} className={`uf-btn ${publishBtn}`} style={{ flex: 1.4 }}>{publishing ? 'Publishing...' : 'Publish Listing'}</button>
      </div>

      {/* account tier modal */}
      {isUpgradeModalOpen && (
        <div className="uf-modal" role="dialog" aria-modal="true" aria-labelledby="uf-modal-h" onMouseDown={(e) => { if (e.target === e.currentTarget) setIsUpgradeModalOpen(false); }}>
          <div className="uf-modal-box">
            <h3 id="uf-modal-h" className="uf-h2 flex items-center gap-2"><User className="w-4 h-4" style={{ color: 'var(--g-hi)' }} aria-hidden="true" /> Change account tier</h3>
            <p className="uf-hint" style={{ marginTop: 4 }}>Switch between Casual and Pro for your account.</p>
            {updateError && <div className="uf-pill r mt-3" role="alert" style={{ whiteSpace: 'normal' }}>{updateError}</div>}
            <form onSubmit={handleUpdateTier} className="grid gap-4 mt-4">
              <div>
                <span className="uf-lbl">Account</span>
                <div className="uf-in" style={{ display: 'flex', alignItems: 'center', color: 'var(--muted)' }}>{editForm.username}{editForm.email ? ` (${editForm.email})` : ''}</div>
              </div>
              <div>
                <label htmlFor="uf-tier" className="uf-lbl">New account tier</label>
                <select id="uf-tier" className="uf-sel" value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
                  <option value="casual">Casual Tier (capped listings)</option>
                  <option value="pro">Pro Tier (unlimited listings)</option>
                </select>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setIsUpgradeModalOpen(false)} className="uf-btn uf-btn-ghost flex-1">Cancel</button>
                <button type="submit" disabled={updateLoading} className="uf-btn uf-btn-primary flex-1">{updateLoading ? 'Saving...' : 'Confirm'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadForm;
