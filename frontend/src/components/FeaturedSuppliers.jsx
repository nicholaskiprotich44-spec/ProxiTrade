import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, MapPin, Package, Star, Zap } from 'lucide-react';
import api from '../utils/api';
import { MK_CSS } from './marketStyles';

const initialsOf = (n) => (n ? n.split(/[\s_]+/).filter(Boolean).map((p) => p[0]).join('').toUpperCase().slice(0, 2) : 'SP');
const isPro = (s) => String(s.accountType || s.role || '').toLowerCase() === 'pro';

// Home page: up to three Pro suppliers with their live numbers.
const FeaturedSuppliers = () => {
  const navigate = useNavigate();
  const [list, setList] = useState(null); // null = loading

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.get('/users/all-suppliers');
        const pros = (res.data?.data || []).filter(isPro).slice(0, 6);
        const withStats = await Promise.all(pros.map(async (s) => {
          try { const r = await api.get(`/suppliers/${s.id}`); return { ...s, stats: r.data?.stats || null }; }
          catch { return { ...s, stats: null }; }
        }));
        withStats.sort((a, b) => (b.stats?.totalListings || 0) - (a.stats?.totalListings || 0));
        if (alive) setList(withStats.slice(0, 3));
      } catch {
        if (alive) setList([]);
      }
    })();
    return () => { alive = false; };
  }, []);

  if (list && list.length === 0) return null; // nothing to feature yet

  return (
    <div className="fs">
      <style>{MK_CSS}</style>
      <div className="fs-in">
        <div className="fs-head">
          <div>
            <h2>Featured <b>Suppliers</b></h2>
            <p>Verified Pro tier partners commanding local product networks</p>
          </div>
          <button type="button" className="fs-btn fs-btn-ghost" onClick={() => navigate('/supplierslist')}>View more <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>
        </div>

        <div className="fs-grid" aria-busy={list === null}>
          {list === null
            ? [0, 1, 2].map((i) => <div key={i} className="fs-skel" />)
            : list.map((s) => {
              const st = s.stats;
              return (
                <div key={s.id} role="link" tabIndex={0} className="fs-card" onClick={() => navigate(`/suppliers/${s.id}`)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), navigate(`/suppliers/${s.id}`))} aria-label={`${s.username}, verified Pro supplier. View full profile`}>
                  <div className="fs-ava">
                    <div className="fs-ava-in">{s.profileImage ? <img src={s.profileImage} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : initialsOf(s.username)}</div>
                    <span className="fs-ava-v"><Check className="w-4 h-4" strokeWidth={3.5} aria-hidden="true" /></span>
                  </div>
                  <h3 className="fs-name">{s.username}</h3>
                  <div className="fs-tags"><span className="fs-tag pro">PRO</span><span className="fs-tag ver">Verified Supplier</span></div>
                  <p className="fs-loc"><MapPin className="w-4 h-4" aria-hidden="true" />{s.location || 'Kenya'}</p>
                  <div className="fs-stats">
                    <div className="bx"><b><Package className="w-4 h-4" aria-hidden="true" />{st ? st.totalListings : '\u2013'}</b>Listings</div>
                    <div><b><Star className="w-4 h-4" aria-hidden="true" />{st && st.reviewCount ? st.avgRating.toFixed(1) : '\u2013'}</b>Rating</div>
                    <div><b><Zap className="w-4 h-4" aria-hidden="true" />{st && st.responseRate !== null && st.responseRate !== undefined ? `${st.responseRate}%` : '\u2013'}</b>Response</div>
                  </div>
                  <span className="fs-btn fs-btn-primary fs-go">View full profile <ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default FeaturedSuppliers;
