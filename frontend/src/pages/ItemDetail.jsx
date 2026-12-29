import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Send,
  DollarSign,
  ShieldAlert,
  User,
  ShoppingCart,
  Maximize2,
  Minimize2,
  X,
  Bell,
  BellRing,
  ArrowLeft,
  MapPin,
  ShieldCheck,
  BadgeCheck,
  Timer,
  FileText,
  Moon,
  Sun
} from 'lucide-react';
import api from '../utils/api';
import useWatchlist from '../hooks/useWatchlist'; // price drop alerts
import { Toaster, toast } from '../components/Toast';
import { useTheme } from '../theme/useTheme';
import { ID_CSS } from '../components/chatStyles';

const LOGO_DARK = '/logo/proxitrade-dark.svg';
const LOGO_LIGHT = '/logo/proxitrade-light.svg';
const Shell = ({ children }) => (
  <div className="id">
    <style>{ID_CSS}</style>
    <Toaster />
    {children}
  </div>
);
const initialsOf = (n) => (n ? String(n).split(/[\s_]+/).filter(Boolean).map((p) => p[0]).join('').toUpperCase().slice(0, 2) : '?');

const extractItemImages = (itemData) => {
  if (!itemData) return [];
  const raw = [];
  if (Array.isArray(itemData.images)) raw.push(...itemData.images);
  if (Array.isArray(itemData.imageUrls)) raw.push(...itemData.imageUrls);
  if (itemData.image) raw.push(itemData.image);
  if (itemData.imageUrl) raw.push(itemData.imageUrl);

  return raw
    .map((entry) => (typeof entry === 'string' ? entry : entry?.url || entry?.secure_url || ''))
    .filter(Boolean)
    .filter((url, index, self) => self.indexOf(url) === index);
};

const ItemDetail = () => {
  const { id } = useParams(); // itemId from URL parameter specs
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const msgsRef = useRef(null);
  const { isLight, toggleTheme } = useTheme();

  const buyerIdParam = searchParams.get('buyerId');

  // Core component state pools
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Image Gallery & Full-Screen Lightbox State
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);
  
  // Negotiation Chat State Management
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const galleryImages = useMemo(() => extractItemImages(item), [item]);
  const hasMultipleImages = galleryImages.length > 1;
  const currentImageUrl = galleryImages[activeImageIndex] || galleryImages[0] || '';

  useEffect(() => {
    setActiveImageIndex(0);
    setIsLightboxOpen(false);
  }, [id, galleryImages.length]);

  const handlePrevImage = (e) => {
    e?.stopPropagation();
    if (!hasMultipleImages) return;
    setActiveImageIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
  };

  const handleNextImage = (e) => {
    e?.stopPropagation();
    if (!hasMultipleImages) return;
    setActiveImageIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
  };

  const handleCloseLightbox = () => {
    setIsLightboxOpen(false);
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    setIsBrowserFullscreen(false);
  };

  const handleToggleBrowserFullscreen = async (e) => {
    e?.stopPropagation();
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        setIsBrowserFullscreen(true);
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        setIsBrowserFullscreen(false);
      }
    } catch {
      // Keeps full-viewport modal active if browser blocks native fullscreen
    }
  };

  useEffect(() => {
    if (!isLightboxOpen) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleCloseLightbox();
      if (e.key === 'ArrowLeft') handlePrevImage();
      if (e.key === 'ArrowRight') handleNextImage();
    };

    const onFullscreenChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [isLightboxOpen, hasMultipleImages, galleryImages.length]);

  // Scroll only the chat list (not the whole page) to the newest message
  const scrollToBottom = () => {
    const el = msgsRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  };

  // Auto scroll to bottom only on new incoming messages
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 🎯 REINFORCED HELPER: Safely forces nested objects/strings into a primitive text UUID string
  const cleanId = (idInput) => {
    if (!idInput) return null;
    if (typeof idInput === 'object') {
      return idInput.id || idInput._id || null;
    }
    const str = String(idInput);
    return str === '[object Object]' ? null : str;
  };

  // Standardize identities directly at render-time
  const currentUserId = user ? cleanId(user.id || user._id) : null;
  
  // Look into item.userId or item.User to find who listed it
  const itemOwnerId = item ? cleanId(item.userId || item.User) : null;
  
  // Evaluates accurately now that both sides are plain strings
  const isOwner = currentUserId && itemOwnerId && currentUserId.trim() === itemOwnerId.trim();

  // Price drop alerts: is this buyer watching this item?
  const { ready: watchReady, isWatching, toggle: toggleWatch } = useWatchlist(currentUserId);
  const isSold = item?.inStock === false;
  const watching = isWatching(id);

  // 1. Initial Effect: Fetch Item parameters details
  useEffect(() => {
    const fetchItemDetails = async () => {
      try {
        setLoading(true);
        const itemResponse = await api.get(`/items/${id}`);
        setItem(itemResponse.data);
      } catch (err) {
        console.error("Pipeline breakdown fetching details:", err);
        setError('Failed to load item parameters.');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchItemDetails();
  }, [id]);

  // 2. Continuous Sync Effect: Real-time Polling for Persistent Chat Stream (Every 3 seconds)
  useEffect(() => {
    if (!id || !user || !item) return;

    const fetchChatHistory = async () => {
      try {
        // 🎯 UPDATED: Points to your new /negotiations endpoint route matrix
        let chatUrl = `/negotiations/${id}`;
        if (isOwner && buyerIdParam) {
          chatUrl += `?buyerId=${cleanId(buyerIdParam)}`;
        }

        const chatResponse = await api.get(chatUrl);
        
        // 🎯 UPDATED: Safely extracts array from backend object format ({ messages: [...] })
        const incomingMessages = chatResponse.data?.messages || chatResponse.data || [];
        
        // Prevent state thrashing: Only update state if message counts or contents differ
        if (JSON.stringify(incomingMessages) !== JSON.stringify(messages)) {
          setMessages(incomingMessages);
        }
      } catch (chatErr) {
        console.error("Chat synchronization pipeline breakdown:", chatErr);
        // Fallback initialization if endpoint is completely vacant
        if (messages.length === 0) {
          setMessages([
            {
              id: 'system-init',
              senderId: 'system',
              content: `Negotiation Terminal Initialized. Use this space to align securely on price targets and logistics inside Kirinyaga boundaries.`,
              createdAt: new Date()
            }
          ]);
        }
      }
    };

    // Execute immediately on load
    fetchChatHistory();

    // Establish the interval loop background synchronizer
    const streamInterval = setInterval(fetchChatHistory, 3000);

    // Clean up interval loop when user navigates away or logs out
    return () => clearInterval(streamInterval);
  }, [id, user, item, buyerIdParam, isOwner, messages]);

  const handleSendMessage = async (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (!newMessage.trim() || sending) return;

    let determinedReceiverId = null;

    if (isOwner) {
      determinedReceiverId = cleanId(buyerIdParam);
      
      // Fallback 1: Scan message stack back history to find active partner ID
      if (!determinedReceiverId && messages && messages.length > 0) {
        const activePartnerMsg = messages.find(msg => {
          const msgSender = cleanId(msg.senderId);
          return msgSender && msgSender !== 'system' && msgSender !== String(currentUserId);
        });
        
        if (activePartnerMsg) {
          determinedReceiverId = cleanId(activePartnerMsg.senderId);
        }
      }
    } else {
      determinedReceiverId = itemOwnerId;
    }

    // 🎯 REINFORCED FALLBACK: If owner context lacks variables, extract partner node from last payload entry row
    if (!determinedReceiverId && messages && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg && lastMsg.senderId !== 'system') {
        determinedReceiverId = cleanId(lastMsg.senderId) === String(currentUserId) 
          ? cleanId(lastMsg.receiverId) 
          : cleanId(lastMsg.senderId);
      }
    }

    if (!determinedReceiverId || String(determinedReceiverId) === '[object Object]' || determinedReceiverId === 'system') {
      toast.error('Open this item from your messages or workspace so we know who to send this to.', { title: 'Could not find the recipient' });
      return;
    }

    const textToSend = newMessage.trim();
    setSending(true);
    setNewMessage('');

    try {
      // 🎯 UPDATED: Points POST method requests to the valid backend endpoint matrix
      const response = await api.post(`/negotiations/${id}`, {
        content: textToSend,
        receiverId: String(determinedReceiverId)
      });

      const savedMsg = response.data?.message || response.data;
      if (savedMsg) {
        setMessages(prev => [...prev, savedMsg]);
      }
    } catch (err) {
      console.error("Transmission failure:", err);
      setNewMessage(textToSend); // Restore user text on absolute failure
      toast.error('Your message was not sent. Please try again.', { title: 'Send failed' });
    } finally {
      setSending(false);
    }
  };

  const handleAddToCart = async () => {
    try {
      setAddingToCart(true);
      await api.post('/cart', { itemId: id });
      toast.success('Item added to your cart.', { title: 'Added to cart' });
      navigate('/workspace');
    } catch (err) {
      console.error("Error committing item to cart state matrix:", err);
      toast.error(err.response?.data?.message || 'Could not add this item to your cart.', { title: 'Add to cart failed' });
    } finally {
      setAddingToCart(false);
    }
  };

  const injectPresetText = (text) => {
    setNewMessage(text);
  };

  if (loading) return (
    <Shell><p className="text-center text-sm animate-pulse" style={{ padding: '80px 16px', color: 'var(--muted)' }}>Loading item...</p></Shell>
  );

  if (error || !item) return (
    <Shell>
      <div className="id-card" style={{ maxWidth: 420, margin: '64px auto', padding: 24, textAlign: 'center' }}>
        <p style={{ color: 'var(--rose)', fontSize: 14 }}>{error || 'This item could not be found.'}</p>
        <button type="button" onClick={() => navigate('/marketplace')} className="id-btn id-ghost" style={{ marginTop: 16 }}><ArrowLeft className="w-4 h-4" /> Back to Marketplace</button>
      </div>
    </Shell>
  );

  const sellerName = item.User?.username || item.userId?.username || 'Seller';
  const sellerPro = String(item.User?.accountType || item.User?.role || '').toLowerCase() === 'pro';
  const sellerImg = item.User?.profileImage || '';
  const sellerId = item.User?.id || itemOwnerId;
  const isNew = String(item.condition || '').toLowerCase() === 'new';
  const place = item.location || item.User?.location;
  const savePct = item.originalPrice && Number(item.originalPrice) > Number(item.resalePrice)
    ? Math.round((1 - Number(item.resalePrice) / Number(item.originalPrice)) * 100) : 0;

  // Who is on the other end of the chat
  const partnerMsg = messages.find((m) => {
    const s = cleanId(m.senderId);
    return s && s !== 'system' && s !== String(currentUserId);
  });
  const partnerName = isOwner
    ? (partnerMsg?.sender?.username || partnerMsg?.senderName || 'Buyer')
    : sellerName;
  const partnerImg = isOwner ? (partnerMsg?.sender?.profileImage || '') : sellerImg;
  const isVehicle = /vehicle|car|motor/i.test(item.category || '') || /car|motor|bike|vehicle/i.test(item.name || '');

  const presets = [
    { label: 'Offer 10% Less', first: true, text: `Hi, I'm interested. Is KSh ${Math.round(Number(item.resalePrice) * 0.9).toLocaleString()} acceptable?`, show: !isOwner },
    { label: 'Suggest Meetup', text: 'Can we meet at a safe public spot, such as a petrol station or mall, to check the item?', show: true },
    { label: 'Ask About Logbook', text: 'Do you have the logbook and are the papers in your name?', show: isVehicle && !isOwner },
    { label: 'Ask About Condition', text: 'Can you tell me more about the condition? Are there any faults or repairs?', show: !isOwner },
  ].filter((p) => p.show);

  return (
    <Shell>
      <header className="id-bar">
        <div className="id-bar-in" style={{ position: 'relative' }}>
          <button type="button" onClick={() => navigate('/marketplace')} className="id-btn id-ghost"><ArrowLeft className="w-4 h-4" aria-hidden="true" /> <span className="hidden sm:inline">Back to Marketplace</span><span className="sm:hidden">Back</span></button>
          <button type="button" className="id-logo" onClick={() => navigate('/')} aria-label="ProxiTrade home"><img src={isLight ? LOGO_LIGHT : LOGO_DARK} alt="ProxiTrade" /></button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
            {currentUserId && <button type="button" onClick={() => navigate('/alerts')} className="id-iconbtn" aria-label="Price drop alerts"><Bell className="w-[18px] h-[18px]" /></button>}
            <button type="button" onClick={toggleTheme} className="id-iconbtn" aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}>{isLight ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}</button>
          </div>
        </div>
      </header>

      <div className="id-wrap">
        {/* Left: item card */}
        <section className="id-card id-left" aria-label="Item details">
          <div className="space-y-2.5">
            <div
              onClick={() => currentImageUrl && setIsLightboxOpen(true)}
              onKeyDown={(e) => currentImageUrl && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setIsLightboxOpen(true))}
              role={currentImageUrl ? 'button' : undefined}
              tabIndex={currentImageUrl ? 0 : undefined}
              aria-label={currentImageUrl ? 'Open full view' : undefined}
              className={`id-img id-img-btn ${currentImageUrl ? 'zoom' : ''}`}
            >
              {currentImageUrl ? (
                <>
                  <img src={currentImageUrl} alt={`${item.name} ${activeImageIndex + 1}`} />
                  {item.condition && <span className="id-tag">{item.condition}</span>}
                  {isSold && <span className="id-tag sold">Sold</span>}
                  <span className="id-full"><Maximize2 className="w-3 h-3" aria-hidden="true" /> Full View</span>
                  {hasMultipleImages && (
                    <>
                      <button type="button" onClick={handlePrevImage} aria-label="Previous image" className="id-nav" style={{ left: 10 }}><ChevronLeft className="w-4 h-4" /></button>
                      <button type="button" onClick={handleNextImage} aria-label="Next image" className="id-nav" style={{ right: 10 }}><ChevronRight className="w-4 h-4" /></button>
                      <span className="id-count">{activeImageIndex + 1} / {galleryImages.length}</span>
                    </>
                  )}
                </>
              ) : (
                <>
                  <span>No photo</span>
                  {item.condition && <span className="id-tag">{item.condition}</span>}
                </>
              )}
            </div>

            {hasMultipleImages && (
              <div className="id-thumbs">
                {galleryImages.map((url, idx) => (
                  <button key={`${url}-${idx}`} type="button" onClick={() => setActiveImageIndex(idx)} aria-label={`Show photo ${idx + 1}`} className={`id-thumb ${idx === activeImageIndex ? 'on' : ''}`}>
                    <img src={url} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            {item.category && <span className="id-cat">{item.category}</span>}
            <h1 className="id-title">{item.name}</h1>
            {place && <p className="id-loc"><MapPin className="w-4 h-4" aria-hidden="true" />{place}</p>}
          </div>

          <button type="button" className="id-seller" onClick={() => sellerId && navigate(`/suppliers/${sellerId}`)} aria-label={`View ${sellerName}'s profile`}>
            <span className="id-ava">{sellerImg ? <img src={sellerImg} alt="" /> : initialsOf(sellerName)}</span>
            <span className="min-w-0">
              <span className="id-sname"><span className="truncate">{sellerName}</span>{sellerPro && <span className="id-pro">PRO</span>}{sellerPro && <span className="id-ver"><BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" /> Verified Supplier</span>}</span>
              <span className="id-sub block">Listed by this seller &middot; View profile</span>
            </span>
          </button>

          <div className="id-price">
            <div><small>Current resale</small><b>KSh {Number(item.resalePrice).toLocaleString()}</b></div>
            {!isNew && item.originalPrice ? (
              <div className="o"><small>Original price</small><b>KSh {Number(item.originalPrice).toLocaleString()}</b>{savePct > 0 && <span className="id-off">-{savePct}% off</span>}</div>
            ) : <div />}
          </div>

          {!isOwner && currentUserId && watchReady && !isSold && (
            <button type="button" onClick={() => toggleWatch({ ...item, id })} className={`id-watch ${watching ? 'on' : ''}`} aria-pressed={watching}>
              {watching ? <BellRing className="w-4 h-4" aria-hidden="true" /> : <Bell className="w-4 h-4" aria-hidden="true" />}
              {watching ? 'Watching price (tap to stop)' : 'Alert me if the price drops'}
            </button>
          )}

          <div className="id-facts">
            <div><span className="id-k"><Timer className="w-3.5 h-3.5" aria-hidden="true" /> Usage age</span><p>{isNew ? 'Brand new' : `${item.ageInMonths} ${Number(item.ageInMonths) === 1 ? 'Month' : 'Months'}`}</p></div>
            <div><span className="id-k"><FileText className="w-3.5 h-3.5" aria-hidden="true" /> Listing description</span><p>{item.description}</p></div>
          </div>

          {!isOwner && !isSold && (
            <button type="button" onClick={handleAddToCart} disabled={addingToCart} className="id-btn id-primary">
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              {addingToCart ? 'ADDING...' : 'ADD TO CART'}
            </button>
          )}
        </section>

        {/* Right: negotiation chat */}
        <section className="id-card id-chat" aria-label="Negotiation chat">
          <div className="id-chat-h">
            <span className="id-chat-ic"><MessageSquare className="w-[18px] h-[18px]" aria-hidden="true" /></span>
            <div className="min-w-0">
              <h3>Negotiation &mdash; {partnerName}</h3>
              <p>Direct User-to-User Chat</p>
            </div>
            {isOwner && <span className="id-own"><ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" /> Your listing</span>}
          </div>

          <div className="id-safe">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            <div><b>Meetup &amp; Safety</b>Agree on price and a safe public meetup spot in chat, inspect in person, and pay directly at pickup. ProxiTrade never holds item payments.</div>
          </div>

          <div className="id-msgs" ref={msgsRef} role="log" aria-live="polite" aria-label="Messages">
            {messages.length === 0 && <p className="id-empty">No messages yet. Say hello or send an offer to start negotiating.</p>}
            {messages.map((msg, index) => {
              const isSystem = msg.senderId === 'system';
              const isMe = String(cleanId(msg.senderId)) === String(currentUserId);
              const time = msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
              if (isSystem) {
                return <div key={msg.id || index} className="id-row sys"><div className="id-bub sys">{msg.content}</div></div>;
              }
              return (
                <div key={msg.id || index} className={`id-row ${isMe ? 'me' : ''}`}>
                  {!isMe && <span className="id-ava sm">{partnerImg ? <img src={partnerImg} alt="" /> : initialsOf(partnerName)}</span>}
                  <div className="id-col">
                    <div className="id-bub">{msg.content}</div>
                    {time && <span className="id-time">{time}</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {presets.length > 0 && (
            <div className="id-chips" role="group" aria-label="Quick messages">
              {presets.map((p) => (
                <button key={p.label} type="button" className={`id-chip ${p.first ? 'first' : ''}`} onClick={() => injectPresetText(p.text)}>
                  {p.first && <DollarSign className="w-3.5 h-3.5" aria-hidden="true" />}{p.label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSendMessage} className="id-form">
            <input
              type="text"
              className="id-in"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={sending}
              aria-label="Type a message"
              placeholder={isOwner ? 'Type a reply to coordinate handoff...' : 'Propose a price or pick a meetup option...'}
            />
            <button type="submit" className="id-send" disabled={!newMessage.trim() || sending} aria-label="Send message">
              <Send className="w-[18px] h-[18px] pointer-events-none" />
            </button>
          </form>
        </section>
      </div>

      {/* FULL-SCREEN IMAGE LIGHTBOX */}
      {isLightboxOpen && currentImageUrl && (
        <div
          onClick={handleCloseLightbox}
          className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between text-slate-200 font-mono text-xs"
          >
            <span className="text-slate-400 truncate">
              {item.name} — <strong className="text-white">{activeImageIndex + 1}</strong> / {galleryImages.length}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleBrowserFullscreen}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                {isBrowserFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Exit Screen</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Fullscreen</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleCloseLightbox}
                aria-label="Close full screen viewer"
                className="p-2 rounded-lg bg-slate-900 hover:bg-rose-500/20 border border-slate-800 hover:border-rose-500/40 text-slate-200 hover:text-rose-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 flex items-center justify-center my-4 min-h-0"
          >
            {hasMultipleImages && (
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label="Previous image"
                className="absolute left-2 sm:left-4 z-10 w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={currentImageUrl}
              alt={`${item.name} full view ${activeImageIndex + 1}`}
              className="max-h-full max-w-full object-contain rounded-xl shadow-2xl"
            />

            {hasMultipleImages && (
              <button
                type="button"
                onClick={handleNextImage}
                aria-label="Next image"
                className="absolute right-2 sm:right-4 z-10 w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {hasMultipleImages && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-center gap-2 overflow-x-auto pb-1"
            >
              {galleryImages.map((url, idx) => (
                <button
                  key={`lb-${url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-14 h-14 rounded-lg overflow-hidden border shrink-0 cursor-pointer transition-all ${
                    idx === activeImageIndex
                      ? 'border-emerald-400 ring-2 ring-emerald-400/40 scale-105'
                      : 'border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${item.name} preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </Shell>
  );
};

export default ItemDetail;
