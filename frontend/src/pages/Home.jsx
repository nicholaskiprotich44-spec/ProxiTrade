import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client'; 
import { 
  ArrowRight, 
  Search, 
  Bell, 
  ChevronDown, 
  Layers, 
  PlusCircle, 
  Compass, 
  User,
  MessageSquare,
  Package,
  Users,
  TrendingUp,
  ShieldCheck,
  Zap, 
  BarChart3, 
  Lock,
  Clock,
  CheckCircle,
  HouseWifi,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import api from '../utils/api'; 
import FeaturedSuppliers from '../components/FeaturedSuppliers'; 
import Footer from '../components/footer'; 
import PriceDrops from '../components/PriceDrops'; // newest seller price cuts
import GlobalSearch from '../components/GlobalSearch';
import { toast, errorMessage, Toaster } from '../components/Toast';
import { useTheme } from '../theme/useTheme';
import HomeHero from '../components/HomeHero';
import MobileTabBar from '../components/MobileTabBar';
import { HX_CSS, HX_SECTIONS_CSS } from '../components/homeStyles';
import RecentListingsGrid from '../components/RecentListingsGrid';
import EditProfileModal from '../components/EditProfileModal';
import { TierComparison, FaqAccordion, FinalCta, HOME_CATEGORIES, HOME_AREAS, inCategory, inArea } from '../components/HomeSections';

// Logos live in /public/logo/ (transparent SVGs, one per theme)
const LOGO_DARK = '/logo/proxitrade-dark.svg';   // white wordmark, for the dark theme
const LOGO_LIGHT = '/logo/proxitrade-light.svg'; // dark wordmark, for the light theme

// DYNAMIC ANIMATED NUMERIC COUNTER SUB-HOOK/COMPONENT
const AnimatedCount = ({ value, duration = 1200, formatter = (val) => Math.floor(val).toLocaleString() }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const startValue = count;
    const endValue = Number(value) || 0;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Easing function: easeOutQuad
      const easedProgress = progress * (2 - progress);
      const currentValue = startValue + easedProgress * (endValue - startValue);
      
      setCount(currentValue);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [value, duration]);

  return <span>{formatter(count)}</span>;
};

const Home = () => {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  const [metrics, setMetrics] = useState({
    activeListings: 0,
    verifiedTraders: 0, 
    gmv: 0,
    successRate: null, // real value from the server; null = no buyer inquiries yet
    dealsClosed: 0,
    inquiries: 0
  });
  const [metricsLoading, setMetricsLoading] = useState(true);

  const fetchMarketplaceMetrics = async () => {
    try {
      const res = await api.get('/items/market-stats');
      if (res.data && res.data.data) {
        setMetrics(res.data.data);
      }
    } catch (err) {
      console.error("Failed pulling database system metrics:", err);
    } finally {
      setMetricsLoading(false);
    }
  };

  const [notifications, setNotifications] = useState([]);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const notificationDropdownRef = useRef(null);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data || []);
    } catch (err) {
      console.error("Failed syncing active notifications:", err);
    }
  };

  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  // Category / area filters that narrow the listings shown on this page
  const location = useLocation();
  const [activeNav, setActiveNav] = useState('home');
  const navLockUntil = useRef(0); // ignore the scroll-to-top reset while a nav click is still scrolling
  // Nav items: on the home page they scroll smoothly to a section, elsewhere they open the page
  const NAV_ITEMS = [
    { id: 'home', label: 'Home', target: null, path: '/' },
    { id: 'explore', label: 'Explore Marketplace', target: 'recent-listings', path: '/marketplace' },
    { id: 'suppliers', label: 'Suppliers', target: 'featured-suppliers', path: '/supplierslist' },
    { id: 'pricing', label: 'Pricing', target: 'pricing', path: '/#pricing' },
  ];
  const goNav = (n) => {
    setActiveNav(n.id);
    navLockUntil.current = Date.now() + 1500;
    const onHome = location.pathname === '/';
    if (!onHome) { navigate(n.path); return; }
    if (!n.target) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    document.getElementById(n.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  useEffect(() => { // back at the very top means Home again
    const onScroll = () => { if (window.scrollY < 60 && Date.now() > navLockUntil.current) setActiveNav('home'); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const [categoryId, setCategoryId] = useState('all');
  const [areaId, setAreaId] = useState(null);
  const activeCategory = HOME_CATEGORIES.find((c) => c.id === categoryId);
  const activeArea = HOME_AREAS.find((a) => a.id === areaId);
  const filteredListings = listings.filter((it) => inCategory(it, activeCategory) && inArea(it, activeArea));
  const areaCounts = Object.fromEntries(HOME_AREAS.map((a) => [a.id, listings.filter((it) => inArea(it, a) && inCategory(it, activeCategory)).length]));

  const fetchDiscoveriesAndActivity = async () => {
    try {
      const res = await api.get('/items');
      const allItems = res.data || [];

      if (allItems.length > 0) {
        const recentPool = allItems.slice(0, 20); 
        const twelveHoursInMs = 12 * 60 * 60 * 1000;
        const currentPeriodSeed = Math.floor(Date.now() / twelveHoursInMs);

        const rotated = [...recentPool].sort((a, b) => {
          const pseudoRandomA = Math.sin(Number(a.id || 0) + currentPeriodSeed);
          const pseudoRandomB = Math.sin(Number(b.id || 0) + currentPeriodSeed);
          return pseudoRandomA - pseudoRandomB;
        });
        setListings(rotated.slice(0, 6));
      }
    } catch (err) {
      console.error("Failed pulling core homepage matrix items:", err);
    } finally {
      setListingsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchMarketplaceMetrics(); 
    fetchDiscoveriesAndActivity(); 

    const socket = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      console.log('⚡ Connected to Proxitrade Live Telemetry WebSocket Server');
    });

    socket.on('metrics_broadcast', (hotData) => {
      console.log('⚡ Live metrics transmission caught:', hotData);
      if (hotData && typeof hotData.activeListings !== 'undefined') {
        setMetrics(prevMetrics => ({
          ...prevMetrics,
          activeListings: Number(hotData.activeListings) 
        }));
      }
    });

    const interval = setInterval(() => {
      fetchNotifications();
      fetchDiscoveriesAndActivity(); 
    }, 15000);

    return () => {
      clearInterval(interval);
      socket.disconnect();
      console.log('⚡ Disconnected from Telemetry Server pipeline');
    };
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notificationDropdownRef.current && !notificationDropdownRef.current.contains(e.target)) {
        setShowNotificationMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAlertInteraction = async (notification) => {
    try {
      await api.put(`/notifications/${notification.id}/read`);
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
      setShowNotificationMenu(false);
      navigate(`/items/${notification.itemId}?buyerId=${notification.senderId}`);
    } catch (err) {
      console.error("Could not route from notification node:", err);
      toast.error(errorMessage(err, 'Could not open that notification. Please try again.'));
    }
  };

  // LIGHT / DARK THEME: shared by the whole app (see src/theme/useTheme.js)
  const { isLight, toggleTheme } = useTheme();

  const isProUser =
    user?.role?.toLowerCase() === 'pro' || user?.accountType?.toLowerCase() === 'pro';
  const hasProfileImage = Boolean(user?.profileImage && !avatarLoadError);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [editAvatarFile, setEditAvatarFile] = useState(null);
  const [editAvatarPreview, setEditAvatarPreview] = useState(user?.profileImage || '');
  const [editForm, setEditForm] = useState({
    username: user?.username || user?.name || '',
    email: user?.email || '',
    role: isProUser ? 'Pro' : 'Casual'
  });

  useEffect(() => {
    setAvatarLoadError(false);
  }, [user?.profileImage]);

  useEffect(() => {
    if (user) {
      const currentIsPro =
        user.role?.toLowerCase() === 'pro' || user.accountType?.toLowerCase() === 'pro';
      setEditForm({
        username: user.username || user.name || '',
        email: user.email || '',
        role: currentIsPro ? 'Pro' : 'Casual'
      });
    }
  }, [user]);

  useEffect(() => {
    if (!editAvatarFile) {
      setEditAvatarPreview(user?.profileImage || '');
      return;
    }
    const objectUrl = URL.createObjectURL(editAvatarFile);
    setEditAvatarPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [editAvatarFile, user?.profileImage]);

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditAvatarFile(null);
    setUpdateError('');
  };

  const handleEditAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUpdateError('Please select a valid image file.');
      return;
    }
    setUpdateError('');
    setEditAvatarFile(file);
  };

  // 🎯 FULL TIER + PROFILE SYNC LOGIC (CASUAL <-> PRO)
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    setUpdateError('');

    const normalizedRole = editForm.role.toLowerCase() === 'pro' ? 'Pro' : 'Casual';
    const normalizedAccountType = normalizedRole.toLowerCase();

    try {
      let response;
      if (editAvatarFile) {
        const formData = new FormData();
        formData.append('username', editForm.username);
        formData.append('email', editForm.email);
        formData.append('role', normalizedRole);
        formData.append('accountType', normalizedAccountType);
        formData.append('profileImage', editAvatarFile);

        response = await api.put('/users/profile', formData);
      } else {
        response = await api.put('/users/profile', {
          ...editForm,
          role: normalizedRole,
          accountType: normalizedAccountType
        });
      }

      const data = response.data;
      const freshUser = data.user || data.data || data;

      const resolvedTier =
        freshUser.role ||
        freshUser.accountType ||
        normalizedRole;
      const resolvedIsPro = resolvedTier.toString().toLowerCase() === 'pro';
      const displayRole = resolvedIsPro ? 'Pro' : 'Casual';

      const mergedUser = {
        ...user,
        ...freshUser,
        username: freshUser.username || editForm.username,
        email: freshUser.email || editForm.email,
        role: displayRole,
        accountType: freshUser.accountType || (resolvedIsPro ? 'pro' : 'casual'),
        profileImage: freshUser.profileImage ?? user?.profileImage ?? null
      };

      if (updateUser) {
        updateUser(mergedUser);
      } else {
        localStorage.setItem('user_node', JSON.stringify(mergedUser));
        window.location.reload();
      }

      setAvatarLoadError(false);
      setEditAvatarFile(null);
      setIsEditModalOpen(false);

      await Promise.all([
        fetchDiscoveriesAndActivity(),
        fetchMarketplaceMetrics()
      ]);

      window.dispatchEvent(
        new CustomEvent('proxitrade:profile-updated', { detail: mergedUser })
      );
      toast.success(
        displayRole === 'Pro'
          ? 'Profile updated. You are now on the Pro Supplier tier.'
          : 'Profile updated successfully.'
      );
    } catch (err) {
      const failMsg = errorMessage(err, 'Failed to update your profile.');
      setUpdateError(failMsg);
      toast.error(failMsg, { title: 'Update failed' });
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <div className="hx min-h-screen font-sans selection:bg-emerald-500/30 flex flex-col justify-between pb-20 lg:pb-0">
      <style>{HX_CSS}{HX_SECTIONS_CSS}</style>
      <Toaster />

      {/* HEADER */}
      {/* TOP BANNER: visitors are invited to make a free Casual account, Casual accounts are invited to upgrade; Pro accounts see none */}
      {(!user || !isProUser) && (
        <div className="hx-topbar" role="region" aria-label="Announcement">
          <p>
            {!user ? (
              <>
                <span className="hx-topbar-tag">FREE</span>
                <span className="sm:hidden">Join free as a Casual user.</span>
                <span className="hidden sm:inline">Create a free Casual account in minutes. Buy and sell items near you at no cost.</span>{' '}
                <button type="button" onClick={() => navigate('/register')} className="hx-topbar-btn">Sign up free →</button>
              </>
            ) : (
              <>
                <span className="hx-topbar-tag">NEW</span>
                <span className="sm:hidden">Go Pro for more reach.</span>
                <span className="hidden sm:inline">Pro Tier suppliers now get featured placement and buyer matching.</span>{' '}
                <button type="button" onClick={() => setIsEditModalOpen(true)} className="hx-topbar-btn">Upgrade today →</button>
              </>
            )}
          </p>
        </div>
      )}

      <header className="hx-nav sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4 lg:gap-8">
          <button type="button" className="shrink-0 cursor-pointer" onClick={() => navigate('/')} aria-label="ProxiTrade home">
            <img src={isLight ? LOGO_LIGHT : LOGO_DARK} alt="ProxiTrade" className="h-8 w-auto select-none" draggable={false} />
          </button>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-6" aria-label="Main">
            {NAV_ITEMS.map((n) => (
              <button key={n.id} type="button" className={`hx-link cursor-pointer ${activeNav === n.id ? 'active' : ''}`} aria-current={activeNav === n.id ? 'true' : undefined} onClick={() => goNav(n)}>{n.label}</button>
            ))}
          </nav>

          <div className="flex-1" />
          <GlobalSearch className="hx-search hidden xl:block w-56 shrink-0" />

          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
              title={isLight ? 'Dark mode' : 'Light mode'}
              className="hx-iconbtn cursor-pointer"
            >
              {isLight ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
            </button>

            {!user ? (
              <>
                <button type="button" onClick={() => navigate('/login')} className="hx-btn hx-btn-ghost hx-btn-sm hidden lg:inline-flex">Sign in</button>
                <button type="button" onClick={() => navigate('/register')} className="hx-btn hx-btn-primary hx-btn-sm shrink-0">Get started</button>
              </>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-3 relative">
                <div className="relative" ref={notificationDropdownRef}>
                  <button type="button" onClick={() => setShowNotificationMenu(!showNotificationMenu)} aria-label="Notifications" className="hx-iconbtn cursor-pointer">
                    <Bell className="w-[18px] h-[18px]" />
                    {notifications.length > 0 && <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--g)', boxShadow: '0 0 0 2px var(--bg)' }} />}
                  </button>

                  {showNotificationMenu && (
                    <div className="hx-menu absolute right-0 mt-2 w-72 z-50 overflow-hidden text-xs">
                      <div className="p-3 flex justify-between items-center text-[11px]" style={{ borderBottom: '1px solid var(--line)' }}>
                        <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--soft)' }}>Inbound alerts</span>
                        <span className="hx-tag g">{notifications.length} new</span>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-xs" style={{ color: 'var(--soft)' }}>No new alerts</div>
                        ) : (
                          notifications.map((notif) => (
                            <div key={notif.id} onClick={() => handleAlertInteraction(notif)} className="p-3 cursor-pointer transition-all flex gap-2.5 items-start text-left hover:bg-emerald-500/10">
                              <div className="p-1.5 rounded-lg mt-0.5 shrink-0" style={{ background: 'var(--g-soft)', color: 'var(--g-hi)' }}><MessageSquare className="w-3 h-3" /></div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-bold truncate" style={{ color: 'var(--text)' }}>@{notif.sender?.username || 'User'}</p>
                                <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--muted)' }}>{notif.messageText}</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* profile */}
                <div onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex items-center gap-2.5 pl-2 sm:pl-3 cursor-pointer select-none" style={{ borderLeft: '1px solid var(--line)' }}>
                  <div className={`hx-avatar ${isProUser ? 'pro' : ''}`}>
                    {hasProfileImage ? (
                      <img src={user.profileImage} alt={user.username || user.name || 'User avatar'} onError={() => setAvatarLoadError(true)} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>
                  <div className="hidden md:block text-left leading-tight shrink-0 whitespace-nowrap">
                    <p className="text-[13px] font-semibold" style={{ color: 'var(--text)' }}>{user.username || user.name}</p>
                    <span className="hx-tier">{isProUser ? 'Pro' : 'Casual'} tier</span>
                  </div>
                  
                </div>

                {showProfileMenu && (
                  <div className="hx-menu absolute right-0 top-12 w-52 py-1.5 z-50 text-[13px]">
                    <button type="button" onClick={() => { setShowProfileMenu(false); navigate(`/suppliers/${user.id || user._id}`); }} className="w-full text-left px-4 py-2.5 transition-colors cursor-pointer">View Profile</button>
                    <button type="button" onClick={() => { setShowProfileMenu(false); navigate('/workspace'); }} className="w-full text-left px-4 py-2.5 transition-colors cursor-pointer">My Workspace</button>
                    <button type="button" onClick={() => { setShowProfileMenu(false); navigate('/upload'); }} className="w-full text-left px-4 py-2.5 transition-colors cursor-pointer">List an Item</button>
                    <button type="button" onClick={() => { setIsEditModalOpen(true); setShowProfileMenu(false); }} className="w-full text-left px-4 py-2.5 transition-colors cursor-pointer">Update Profile</button>
                    <button type="button" onClick={logout} className="w-full text-left px-4 py-2.5 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer mt-1" style={{ borderTop: '1px solid var(--line)' }}>Log Out</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="xl:hidden px-4 sm:px-6 pb-3"><GlobalSearch className="hx-search w-full" /></div>
      </header>

      {/* HERO */}
      <HomeHero navigate={navigate} listings={listings} user={user} />

      {/* LIVE MARKET NUMBERS */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="hx-stat">
            <div className="ic"><Package className="w-5 h-5" /></div>
            <div className="min-w-0">
              <p className="lb">Active listings</p>
              <div className="vl">{metricsLoading ? <span className="inline-block w-16 h-6 rounded animate-pulse" style={{ background: 'var(--surface2)' }} /> : <AnimatedCount value={metrics.activeListings} />}</div>
              <p className="sb inline-flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ background: 'var(--g)' }} /> Live now</p>
            </div>
          </div>
          <div className="hx-stat">
            <div className="ic"><Users className="w-5 h-5" /></div>
            <div className="min-w-0">
              <p className="lb">Verified traders</p>
              <div className="vl">{metricsLoading ? <span className="inline-block w-12 h-6 rounded animate-pulse" style={{ background: 'var(--surface2)' }} /> : <AnimatedCount value={metrics.verifiedTraders} />}</div>
              <p className="sb" style={{ color: 'var(--soft)' }}>Registered on ProxiTrade</p>
            </div>
          </div>
          <div className="hx-stat">
            <div className="ic"><TrendingUp className="w-5 h-5" /></div>
            <div className="min-w-0">
              <p className="lb">Total volume</p>
              <div className="vl">
                {metricsLoading ? <span className="inline-block w-20 h-6 rounded animate-pulse" style={{ background: 'var(--surface2)' }} /> : (
                  <>
                    <span className="text-sm font-semibold mr-1" style={{ color: 'var(--soft)' }}>Ksh</span>
                    <AnimatedCount value={metrics.gmv} formatter={(val) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(val)} />
                  </>
                )}
              </div>
              <p className="sb">▲ Across the marketplace</p>
            </div>
          </div>
          <div className="hx-stat">
            <div className="ic"><ShieldCheck className="w-5 h-5" /></div>
            <div className="min-w-0">
              <p className="lb">Success rate</p>
              <div className="vl">
                {metricsLoading ? <span className="inline-block w-14 h-6 rounded animate-pulse" style={{ background: 'var(--surface2)' }} /> : (
                  metrics.successRate === null || metrics.successRate === undefined ? (
                    <span style={{ color: 'var(--soft)' }}>&mdash;</span>
                  ) : (
                    <>
                      <AnimatedCount value={metrics.successRate} formatter={(val) => val.toFixed(1)} />
                      <span className="text-sm font-semibold ml-0.5" style={{ color: 'var(--soft)' }}>%</span>
                    </>
                  )
                )}
              </div>
              <p className="sb">{metrics.inquiries > 0 ? `✓ ${metrics.dealsClosed} of ${metrics.inquiries} inquiries sold` : '✓ Awaiting first deals'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* RECENT LISTINGS (category + area pills, sort, card grid) */}
      <section id="recent-listings" className="hx-sec hx-scroll">
        <div className="hx-sec-in">
          <RecentListingsGrid
            listings={filteredListings}
            loading={listingsLoading}
            categoryId={categoryId}
            onCategory={setCategoryId}
            areaId={areaId}
            onArea={setAreaId}
            areaCounts={areaCounts}
            onExploreAll={() => navigate('/marketplace')}
            onOpen={(it) => navigate(`/marketplace/item/${it.id || it._id}`)}
          />
        </div>
      </section>

      {/* PRICE DROPS: right after the listings, before the traders section */}
      <PriceDrops />
      <section id="featured-suppliers" className="hx-scroll">
        <FeaturedSuppliers />
      </section>

      <TierComparison
        proPrice={499}
        onGetStarted={() => navigate(user ? '/marketplace' : '/register')}
        onUpgrade={() => navigate('/upgrade')}
      />

      <FinalCta
        signedIn={Boolean(user)}
        traderCount={metricsLoading ? null : metrics.verifiedTraders}
        onPrimary={() => navigate(user ? '/upload' : '/register')}
        onBrowse={() => navigate('/marketplace')}
      />

      <FaqAccordion />

      {/* EDIT PROFILE DIALOG */}
      <EditProfileModal
        open={isEditModalOpen}
        onClose={closeEditModal}
        form={editForm}
        setForm={setEditForm}
        initial={{ username: user?.username || user?.name || '', email: user?.email || '', role: isProUser ? 'Pro' : 'Casual' }}
        avatarPreview={editAvatarPreview}
        avatarFile={editAvatarFile}
        onAvatarChange={handleEditAvatarChange}
        onAvatarReset={() => setEditAvatarFile(null)}
        onSubmit={handleUpdateProfile}
        loading={updateLoading}
        error={updateError}
      />

      <MobileTabBar user={user} navigate={navigate} unread={notifications.length} active="home" />

      {/* footer keeps its dark look in light mode too */}
      <div className="pt-keep-dark">
        <Footer />
      </div>
    </div>
  );
};

export default Home;