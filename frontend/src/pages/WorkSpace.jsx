import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, Trash2, X, Save, Package, MessageSquare, ShoppingCart, ExternalLink, RefreshCw, Bell, CheckCircle2, Undo2, ArrowLeft, Plus, Moon, Sun } from 'lucide-react';
import axios from 'axios'; // 🎯 Using raw axios to ensure headers are perfectly mapped
import { toast, errorMessage, Toaster } from '../components/Toast';
import { useTheme } from '../theme/useTheme';
import { WS_CSS } from '../components/workspaceStyles';

const LOGO_DARK = '/logo/proxitrade-dark.svg';
const LOGO_LIGHT = '/logo/proxitrade-light.svg';
const initialsOf = (n) => (n ? String(n).split(/[\s_]+/).filter(Boolean).map((p) => p[0]).join('').toUpperCase().slice(0, 2) : 'ME');
const timeAgo = (d) => {
  if (!d) return '';
  const mins = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} hr ago`;
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const Workspace = () => {
  const navigate = useNavigate();
  const { isLight, toggleTheme } = useTheme();
  const [deleteTarget, setDeleteTarget] = useState(null); // listing waiting for delete confirmation
  const [activeTab, setActiveTab] = useState('listings'); // options: 'listings', 'messages', 'cart'
  const [loading, setLoading] = useState(true);

  // User Profile Node State
  const [userProfile, setUserProfile] = useState(null);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  // State Matrices for the 3 roles
  const [myItems, setMyItems] = useState([]);
  const [messages, setMessages] = useState([]);
  const [cartItems, setCartItems] = useState([]);

  // Dynamic Notification Bell Menu State Managers
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const notificationDropdownRef = useRef(null);

  // Modal Editing Matrix Pools (For Listings)
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', resalePrice: '', condition: 'good', description: '' });
  const [updating, setUpdating] = useState(false);

  const notifications = messages;

  // "Mark as sold" dialog (an item marked out of stock counts as a closed deal)
  const [sellingItem, setSellingItem] = useState(null);
  const [buyerChoice, setBuyerChoice] = useState('');
  const [stockSaving, setStockSaving] = useState(false);

  // People who messaged me about this item: the likely buyers
  const buyersFor = (itemId) => {
    const seen = new Map();
    messages.forEach((m) => {
      const mItem = m.itemId || m.item?.id || m.Item?.id;
      const senderId = m.senderId || m.sender?.id;
      if (String(mItem) === String(itemId) && senderId && !seen.has(senderId)) {
        seen.set(senderId, { id: senderId, username: m.sender?.username || 'Unknown buyer' });
      }
    });
    return [...seen.values()];
  };

  // 1. Core Data Ingestion Routing Engine (Hydrates User Profile + All DB tables)
  const fetchWorkspaceData = async () => {
    try {
      setLoading(true);
      setAvatarLoadError(false);
      
      // 🎯 FORCE EXACT POSTMAN HEADERS
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };

      // Explicitly setting target base URL matching your Postman setup
      const BASE_URL = 'http://localhost:5000/api';
      
      // 🎯 UPDATED ENDPOINTS: Shifted routes to point to your live, tested /users/me and /messages/received models
      const [userRes, itemsRes, msgRes, cartRes] = await Promise.all([
        axios.get(`${BASE_URL}/users/me`, config).catch(e => ({ data: null })),
        axios.get(`${BASE_URL}/items/user/me`, config).catch(e => ({ data: [] })),
        axios.get(`${BASE_URL}/messages/received`, config).catch(e => ({ data: [] })),
        axios.get(`${BASE_URL}/cart`, config).catch(e => ({ data: [] }))
      ]);

      setUserProfile(userRes.data?.user || userRes.data || null);
      setMyItems(itemsRes.data || []);
      
      // 🎯 ARRAY NORMALIZATION: Explicitly intercept and normalize nested key formats out of incoming payloads
      if (Array.isArray(msgRes.data)) {
        setMessages(msgRes.data);
      } else if (msgRes.data && Array.isArray(msgRes.data.messages)) {
        setMessages(msgRes.data.messages);
      } else {
        setMessages([]);
      }

      setCartItems(cartRes.data || []);
    } catch (err) {
      console.error("Workspace hydration matrix breakdown:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaceData();
  }, []);

  // Dropdown micro-toggle operator closing the notification panel on clicking external container context
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notificationDropdownRef.current && !notificationDropdownRef.current.contains(event.target)) {
        setShowNotificationMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // ==================== ROLE 1 OPERATORS: MY LISTINGS ====================
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      resalePrice: item.resalePrice,
      condition: item.condition ? item.condition.toLowerCase() : 'good',
      description: item.description || ''
    });
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    try {
      setUpdating(true);
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };

      // Helper function to capitalize string segments to clear Sequelize ENUM validation definitions
      const formatCondition = (str) => {
        if (!str) return 'Good';
        if (str.toLowerCase() === 'like new') return 'Like New';
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
      };

      // Build out complete payload satisfying all allowNull: false specifications
      const response = await axios.put(
        `http://localhost:5000/api/items/${editingItem.id}`, 
        {
          name: editForm.name.trim(),
          resalePrice: parseFloat(editForm.resalePrice),
          originalPrice: editingItem.originalPrice ? parseFloat(editingItem.originalPrice) : parseFloat(editForm.resalePrice),
          ageInMonths: editingItem.ageInMonths ? parseInt(editingItem.ageInMonths, 10) : 0,
          condition: formatCondition(editForm.condition), // Formats properly to 'New', 'Like New', 'Good', or 'Fair'
          description: editForm.description.trim()
        }, 
        config
      );

      setMyItems(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...response.data } : item));
      setEditingItem(null);
      toast.success(`"${editForm.name.trim()}" has been updated.`, { title: 'Listing updated' });
    } catch (err) {
      console.error("Error updating item specs:", err);
      const msg = err.response?.data?.message || err.response?.data?.error || "Invalid model constraints";
      toast.error(msg, { title: 'Update failed' });
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    setDeleteTarget(null);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/items/${itemId}`, { headers: { Authorization: `Bearer ${token}` } });
      setMyItems(prev => prev.filter(item => item.id !== itemId));
      toast.success('The listing has been removed.', { title: 'Listing deleted' });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not remove this listing.'), { title: 'Delete failed' });
    }
  };

  // ==================== STOCK / DEAL OPERATORS ====================
  const openSoldDialog = (item) => {
    setSellingItem(item);
    const candidates = buyersFor(item.id);
    setBuyerChoice(candidates.length === 1 ? candidates[0].id : '');
  };

  const handleMarkSold = async (e) => {
    e.preventDefault();
    if (!sellingItem) return;
    setStockSaving(true);
    const tid = toast.loading(`Marking "${sellingItem.name}" as sold...`, { title: 'Please wait' });
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(
        `http://localhost:5000/api/items/${sellingItem.id}/stock`,
        { inStock: false, buyerId: buyerChoice || undefined },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMyItems(prev => prev.map(it => it.id === sellingItem.id ? { ...it, ...res.data } : it));
      toast.success(`"${sellingItem.name}" is marked out of stock. It now counts as a closed deal.`, { title: 'Deal closed', id: tid });
      setSellingItem(null);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not mark this item as sold.'), { title: 'Update failed', id: tid });
    } finally {
      setStockSaving(false);
    }
  };

  const handleRestock = async (item) => {
    const tid = toast.loading(`Putting "${item.name}" back in stock...`, { title: 'Please wait' });
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(
        `http://localhost:5000/api/items/${item.id}/stock`,
        { inStock: true },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMyItems(prev => prev.map(it => it.id === item.id ? { ...it, ...res.data } : it));
      toast.success(`"${item.name}" is back in stock and visible on the marketplace.`, { title: 'Back in stock', id: tid });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not put this item back in stock.'), { title: 'Update failed', id: tid });
    }
  };

  // ==================== NOTIFICATION INTERACTION OPERATOR ====================
  const handleAlertInteraction = (notif) => {
    setShowNotificationMenu(false);
    setActiveTab('messages');
    const targetItemId = notif.itemId || notif.item?.id || notif.Item?.id;
    if (targetItemId) {
      navigate(`/marketplace/item/${targetItemId}`);
    }
  };

  // ==================== ROLE 3 OPERATORS: SHOPPING CART ====================
  const handleRemoveFromCart = async (cartId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/cart/${cartId}`, { headers: { Authorization: `Bearer ${token}` } });
      setCartItems(prev => prev.filter(item => item.id !== cartId));
    } catch (err) {
      console.error("Error removing row from cart:", err);
      toast.error(errorMessage(err, 'Failed to remove this item from your cart.'), { title: 'Remove failed' });
    }
  };

  const hasProfileImage = Boolean(userProfile?.profileImage && !avatarLoadError);
  const username = userProfile?.username;
  const soldCount = myItems.filter((i) => i.inStock === false).length;
  const activeCount = myItems.length - soldCount;
  const cartTotal = cartItems.reduce((sum, r) => sum + Number((r.item || {}).resalePrice || 0), 0);

  const tabs = [
    ['listings', 'My Listings', myItems.length, Package],
    ['messages', 'Messages', messages.length, MessageSquare],
    ['cart', 'Shopping Cart', cartItems.length, ShoppingCart],
  ];

  return (
    <div className="ws">
      <style>{WS_CSS}</style>
      <Toaster />

      <header className="ws-bar">
        <div className="ws-bar-in">
          <button type="button" onClick={() => navigate('/')} className="ws-btn ws-ghost"><ArrowLeft className="w-4 h-4" aria-hidden="true" /> Home</button>
          <button type="button" className="ws-logo" onClick={() => navigate('/')} aria-label="ProxiTrade home"><img src={isLight ? LOGO_LIGHT : LOGO_DARK} alt="ProxiTrade" /></button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
            {/* Notification bell */}
            <div className="relative" ref={notificationDropdownRef}>
              <button type="button" onClick={() => setShowNotificationMenu(!showNotificationMenu)} className="ws-iconbtn" aria-label="Notifications" aria-expanded={showNotificationMenu}>
                <Bell className="w-[18px] h-[18px]" />
                {notifications.length > 0 && <span className="ws-dot" />}
              </button>
              {showNotificationMenu && (
                <div className="ws-pop">
                  <div className="ws-pop-h">Inbound alerts <span>{notifications.length} new</span></div>
                  <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <p style={{ padding: 22, textAlign: 'center', fontSize: 13, color: 'var(--soft)' }}>You are all caught up.</p>
                    ) : notifications.map((notif) => (
                      <button type="button" key={notif.id} onClick={() => handleAlertInteraction(notif)} className="ws-pop-i">
                        <span className="ws-ava-in" style={{ width: 32, height: 32, fontSize: 11, flex: 'none' }}>{initialsOf(notif.sender?.username)}</span>
                        <span style={{ minWidth: 0 }}>
                          <b>@{notif.sender?.username || 'User'}</b>
                          <p>{notif.content || notif.messageText}</p>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button type="button" onClick={fetchWorkspaceData} className="ws-iconbtn" aria-label="Refresh workspace" title="Refresh"><RefreshCw className="w-4 h-4" /></button>
            <button type="button" onClick={toggleTheme} className="ws-iconbtn" aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}>{isLight ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}</button>
          </div>
        </div>
      </header>

      <main className="ws-main">
        <div className="ws-hero">
          <div className="ws-id">
            <div className="ws-ava"><div className="ws-ava-in">
              {hasProfileImage ? <img src={userProfile.profileImage} alt={username || 'Your avatar'} onError={() => setAvatarLoadError(true)} /> : initialsOf(username)}
            </div></div>
            <div className="min-w-0">
              <h1 className="ws-title">My <b>Workspace</b></h1>
              <p className="ws-sub">{loading ? 'Loading your workspace...' : `Signed in as ${username ? `@${username}` : 'your account'}`}</p>
            </div>
          </div>
          <button type="button" onClick={() => navigate('/upload')} className="ws-btn ws-primary"><Plus className="w-4 h-4" aria-hidden="true" /> Create listing</button>
        </div>

        <div className="ws-stats">
          <button type="button" className="ws-stat" onClick={() => setActiveTab('listings')}><b>{activeCount}</b><span>Active listings</span></button>
          <button type="button" className="ws-stat" onClick={() => setActiveTab('listings')}><b>{soldCount}</b><span>Sold items</span></button>
          <button type="button" className="ws-stat" onClick={() => setActiveTab('messages')}><b>{messages.length}</b><span>Messages</span></button>
          <button type="button" className="ws-stat" onClick={() => setActiveTab('cart')}><b>{cartItems.length}</b><span>In your cart</span></button>
        </div>

        <div className="ws-tabs" role="tablist" aria-label="Workspace sections">
          {tabs.map(([key, label, count, Icon]) => (
            <button key={key} type="button" role="tab" aria-selected={activeTab === key} onClick={() => setActiveTab(key)} className="ws-tab">
              <Icon className="w-4 h-4" aria-hidden="true" /> {label} ({count})
            </button>
          ))}
        </div>

        {loading ? (
          <p className="ws-empty animate-pulse">Syncing your workspace...</p>
        ) : (
        <>
        {/* ===== MY LISTINGS ===== */}
        {activeTab === 'listings' && (
          myItems.length === 0 ? (
            <div className="ws-empty">
              <b>No listings yet</b>
              Items you list for sale will show up here.
              <div style={{ marginTop: 16 }}><button type="button" onClick={() => navigate('/upload')} className="ws-btn ws-primary"><Plus className="w-4 h-4" aria-hidden="true" /> Create your first listing</button></div>
            </div>
          ) : (
            <div className="ws-grid">
              {myItems.map((item) => {
                const isSold = item.inStock === false;
                return (
                  <article key={item.id} className="ws-card">
                    <div className="ws-img">
                      {item.images?.length > 0 ? <img src={item.images[0]} alt={item.name} className={isSold ? 'sold' : ''} /> : <span>No photo</span>}
                      {isSold && <span className="ws-soldtag">Sold</span>}
                      <span className="ws-price">KSh {Number(item.resalePrice).toLocaleString()}</span>
                    </div>
                    <h3 className="ws-name" title={item.name}>{item.name}</h3>
                    {isSold ? (
                      <button type="button" onClick={() => handleRestock(item)} className="ws-btn ws-ghost ws-full"><Undo2 className="w-4 h-4" aria-hidden="true" /> Back in stock</button>
                    ) : (
                      <button type="button" onClick={() => openSoldDialog(item)} className="ws-btn ws-soft ws-full"><CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Mark as sold</button>
                    )}
                    <div className="ws-acts">
                      <button type="button" onClick={() => handleOpenEdit(item)} className="ws-btn ws-ghost"><Edit2 className="w-4 h-4" aria-hidden="true" /> Edit specs</button>
                      <button type="button" onClick={() => navigate(`/marketplace/item/${item.id}`)} className="ws-iconbtn" aria-label={`Open ${item.name}`} title="Open listing"><ExternalLink className="w-4 h-4" /></button>
                      <button type="button" onClick={() => setDeleteTarget(item)} className="ws-iconbtn del" aria-label={`Delete ${item.name}`} title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}

        {/* ===== MESSAGES ===== */}
        {activeTab === 'messages' && (
          messages.length === 0 ? (
            <div className="ws-empty"><b>No messages yet</b>When buyers contact you about a listing, their messages appear here.</div>
          ) : (
            <div className="ws-list">
              {messages.map((msg) => {
                const targetItemId = msg.itemId || msg.item?.id || msg.Item?.id;
                const itemName = msg.item?.name || msg.Item?.name;
                const senderUsername = msg.sender?.username || 'Anonymous';
                return (
                  <div key={msg.id} className="ws-row">
                    <div className="ws-row-l">
                      <span className="ws-ava-in" style={{ width: 42, height: 42, fontSize: 14, flex: 'none' }}>{initialsOf(senderUsername)}</span>
                      <div className="min-w-0">
                        <div><span className="ws-from">@{senderUsername}</span>{itemName && <span className="ws-re">about {itemName}</span>}</div>
                        <p className="ws-msg">{msg.content || msg.messageText || 'Empty message.'}</p>
                        <p className="ws-time">{timeAgo(msg.createdAt)}</p>
                      </div>
                    </div>
                    <button type="button" className="ws-btn ws-soft" onClick={() => {
                      if (targetItemId) navigate(`/marketplace/item/${targetItemId}`);
                      else toast.error('Cannot find the item for this conversation.', { title: 'Item missing' });
                    }}>Reply <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" /></button>
                  </div>
                );
              })}
            </div>
          )
        )}

        {/* ===== SHOPPING CART ===== */}
        {activeTab === 'cart' && (
          cartItems.length === 0 ? (
            <div className="ws-empty">
              <b>Your cart is empty</b>
              Items you add from the marketplace will wait for you here.
              <div style={{ marginTop: 16 }}><button type="button" onClick={() => navigate('/marketplace')} className="ws-btn ws-soft">Browse marketplace</button></div>
            </div>
          ) : (
            <div className="ws-list">
              {cartItems.map((cartRecord) => {
                const specs = cartRecord.item || {};
                return (
                  <div key={cartRecord.id} className="ws-row">
                    <div className="ws-row-l" style={{ alignItems: 'center' }}>
                      <div className="ws-thumb">{specs.images?.length > 0 ? <img src={specs.images[0]} alt={specs.name || 'Item'} /> : 'No photo'}</div>
                      <div className="min-w-0">
                        <h4 className="ws-from" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{specs.name || 'Unnamed product'}</h4>
                        <p className="ws-cartprice">KSh {Number(specs.resalePrice || 0).toLocaleString()}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" onClick={() => navigate(`/marketplace/item/${specs.id || cartRecord.itemId}`)} className="ws-btn ws-ghost"><ExternalLink className="w-4 h-4" aria-hidden="true" /> View</button>
                      <button type="button" onClick={() => handleRemoveFromCart(cartRecord.id)} className="ws-iconbtn del" aria-label={`Remove ${specs.name || 'item'} from cart`}><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                );
              })}
              <div className="ws-total"><span>Cart total ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})</span><b>KSh {cartTotal.toLocaleString()}</b></div>
            </div>
          )
        )}
        </>
        )}
      </main>

      {/* ===== MARK AS SOLD ===== */}
      {sellingItem && (
        <div className="ws-modal" onClick={() => setSellingItem(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="ws-sold-h" className="ws-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="ws-modal-h"><span id="ws-sold-h">Close this deal</span><button type="button" onClick={() => setSellingItem(null)} className="ws-iconbtn" aria-label="Close"><X className="w-4 h-4" /></button></div>
            <form onSubmit={handleMarkSold} className="ws-modal-b">
              <p style={{ color: 'var(--muted)', lineHeight: 1.55 }}>
                Mark <b style={{ color: 'var(--text)' }}>{sellingItem.name}</b> as out of stock. It will leave the marketplace and count as a closed deal on your profile
                (Ksh {Number(sellingItem.resalePrice).toLocaleString()} added to your total GMV).
              </p>
              <div>
                <label className="ws-lbl" htmlFor="ws-buyer">Who bought it? (optional)</label>
                <select id="ws-buyer" value={buyerChoice} onChange={(e) => setBuyerChoice(e.target.value)} className="ws-in">
                  <option value="">Sold outside ProxiTrade / not sure</option>
                  {buyersFor(sellingItem.id).map((b) => <option key={b.id} value={b.id}>@{b.username}</option>)}
                </select>
                <p className="ws-help">Picking the buyer lets them leave a verified review on your profile.</p>
              </div>
              <div className="ws-modal-f">
                <button type="button" onClick={() => setSellingItem(null)} className="ws-btn ws-ghost">Cancel</button>
                <button type="submit" disabled={stockSaving} className="ws-btn ws-primary"><CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {stockSaving ? 'Saving...' : 'Confirm sold'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== EDIT SPECS ===== */}
      {editingItem && (
        <div className="ws-modal" onClick={() => setEditingItem(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="ws-edit-h" className="ws-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="ws-modal-h"><span id="ws-edit-h">Edit listing</span><button type="button" onClick={() => setEditingItem(null)} className="ws-iconbtn" aria-label="Close"><X className="w-4 h-4" /></button></div>
            <form onSubmit={handleUpdateItem} className="ws-modal-b">
              <div><label className="ws-lbl" htmlFor="ws-e-name">Product name</label>
                <input id="ws-e-name" type="text" className="ws-in" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required /></div>
              <div><label className="ws-lbl" htmlFor="ws-e-price">Resale price (KSh)</label>
                <input id="ws-e-price" type="number" className="ws-in" value={editForm.resalePrice} onChange={(e) => setEditForm({ ...editForm, resalePrice: e.target.value })} required /></div>
              <div><label className="ws-lbl" htmlFor="ws-e-cond">Condition</label>
                <select id="ws-e-cond" className="ws-in" value={editForm.condition} onChange={(e) => setEditForm({ ...editForm, condition: e.target.value })}>
                  <option value="new">New</option>
                  <option value="like new">Like New</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                </select></div>
              <div><label className="ws-lbl" htmlFor="ws-e-desc">Description</label>
                <textarea id="ws-e-desc" rows="3" className="ws-in" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} /></div>
              <div className="ws-modal-f">
                <button type="button" onClick={() => setEditingItem(null)} className="ws-btn ws-ghost">Cancel</button>
                <button type="submit" disabled={updating} className="ws-btn ws-primary"><Save className="w-4 h-4" aria-hidden="true" /> {updating ? 'Saving...' : 'Save changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== DELETE CONFIRM ===== */}
      {deleteTarget && (
        <div className="ws-modal" onClick={() => setDeleteTarget(null)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="ws-del-h" className="ws-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="ws-modal-b">
              <h3 id="ws-del-h" style={{ fontSize: 17, fontWeight: 800 }}>Delete this listing?</h3>
              <p style={{ color: 'var(--muted)', lineHeight: 1.55 }}><b style={{ color: 'var(--text)' }}>{deleteTarget.name}</b> will be permanently removed from ProxiTrade. This cannot be undone.</p>
              <div className="ws-modal-f">
                <button type="button" onClick={() => setDeleteTarget(null)} className="ws-btn ws-ghost">Cancel</button>
                <button type="button" onClick={() => handleDeleteItem(deleteTarget.id)} className="ws-btn ws-danger">Delete listing</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Workspace;
