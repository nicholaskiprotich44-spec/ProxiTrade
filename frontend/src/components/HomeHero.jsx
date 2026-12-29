import React, { useRef, useState, useMemo } from 'react';
import { MapPin, Compass, ArrowRight, PlusCircle, CheckCircle2, Banknote, Handshake, Laptop, Smartphone, Star, LayoutDashboard } from 'lucide-react';

const money = (n) => `Ksh ${Number(n || 0).toLocaleString('en-US')}`;
const isProSeller = (u) => ['pro'].includes(String(u?.role || '').toLowerCase()) || ['pro'].includes(String(u?.accountType || '').toLowerCase());

// Shown only while the marketplace has fewer than two listings with photos. They are labelled "Example".
const SAMPLES = [
  { id: 'ex-1', sample: true, name: 'Lenovo ThinkPad T14', price: 42000, art: Laptop, sub: 'Nairobi · near you', rating: '4.9' },
  { id: 'ex-2', sample: true, name: 'iPhone 13 Pro', price: 68000, art: Smartphone, sub: 'Mombasa Rd · near you', rating: '4.8' },
  { id: 'ex-3', sample: true, name: 'Samsung 43" Smart TV', price: 27500, art: Laptop, sub: 'Kiambu · near you', rating: '4.7' },
];

const fromListing = (it) => ({
  id: it.id || it._id,
  name: it.name || it.title || 'Listing',
  price: it.resalePrice ?? it.price,
  img: it.images?.[0] || it.image || it.imageUrl || null,
  pro: isProSeller(it.User),
  seller: it.User?.username || it.User?.name || '',
  sub: [it.User?.location, it.category].filter((v) => typeof v === 'string' && v).join(' · ') || 'Kenya',
});

const useCards = (listings, count) => useMemo(() => {
  const real = (listings || []).map(fromListing).filter((c) => c.img).slice(0, count);
  const out = [...real];
  for (let i = 0; out.length < count; i += 1) out.push(SAMPLES[i % SAMPLES.length]);
  return out;
}, [listings, count]);

// ---------- one listing card ----------
const Photo = ({ c }) => {
  const Art = c.art;
  return (
    <div className="hx-photo">
      {c.img ? <img src={c.img} alt={c.name} loading="lazy" draggable={false} />
        : <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg,var(--g-soft),var(--surface2))' }}>{Art && <Art className="w-14 h-14" style={{ color: 'var(--g-hi)', opacity: .8 }} strokeWidth={1.2} />}</div>}
    </div>
  );
};

const CardBody = ({ c, open, footer = true }) => (
  <>
    <Photo c={c} />
    <div className="px-1.5 pt-3 pb-1">
      <p className="font-semibold text-[15px] leading-tight truncate" style={{ color: 'var(--text)' }}>{c.name}</p>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <p className="text-[19px] font-extrabold tracking-tight whitespace-nowrap" style={{ color: 'var(--text)' }}>{money(c.price)}</p>
        {c.sample ? <span className="hx-tag s shrink-0">Example</span> : c.pro ? <span className="hx-tag a shrink-0">Pro</span> : null}
      </div>
      <p className="mt-0.5 text-[12px] truncate" style={{ color: 'var(--soft)' }}>{c.sub}</p>
      {footer && (
        <div className="mt-3 pt-3 flex items-center justify-between gap-2" style={{ borderTop: '1px solid var(--line)' }}>
          <span className="flex items-center gap-1.5 text-[12px] font-semibold min-w-0" style={{ color: 'var(--muted)' }}>
            <span className="hx-mini">{(c.seller || 'P')[0].toUpperCase()}</span>
            {c.sample ? <span className="inline-flex items-center gap-1">{c.rating}<Star className="w-3 h-3" style={{ color: 'var(--amber)', fill: 'var(--amber)' }} /></span> : <span className="truncate">@{c.seller || 'seller'}</span>}
          </span>
          <span className="hx-msg" onClick={(e) => { e.stopPropagation(); open(c); }}>{c.sample ? 'Message seller' : 'View item'}</span>
        </div>
      )}
    </div>
  </>
);

// ---------- the soft city backdrop, drawn (no photo needed) ----------
const Scene = () => (
  <svg className="hx-scene" viewBox="0 0 1440 640" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <filter id="hxb1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
      <filter id="hxb2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" /></filter>
      <filter id="hxb3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22" /></filter>
    </defs>
    <g filter="url(#hxb2)" style={{ fill: 'var(--bd-bokeh)' }} opacity=".55">
      {[[880, 210, 7], [940, 170, 5], [1010, 230, 8], [1090, 150, 6], [1160, 200, 9], [1240, 120, 6], [1300, 220, 7], [1370, 160, 8], [1220, 330, 5], [1340, 400, 7], [1130, 470, 6]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}
    </g>
    <g fill="none" style={{ stroke: 'var(--bd-line)' }} strokeWidth="1.1" opacity=".26">
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${860 + i * 26} 640 C ${960 + i * 22} ${500 - i * 10}, ${1160 - i * 12} ${620 - i * 18}, 1440 ${470 + i * 18}`} />)}
    </g>
  </svg>
);

// ---------- desktop: map with floating cards ----------
const Pin = ({ x, y, s = 1, hi }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -22 C -12 -22 -20 -13 -20 -3 C -20 12 0 30 0 30 C 0 30 20 12 20 -3 C 20 -13 12 -22 0 -22 Z" style={{ fill: hi ? 'var(--g)' : 'var(--g-hi)' }} />
    <circle cy="-4" r="7" fill="#fff" />
  </g>
);

const MapArt = () => (
  <svg viewBox="0 0 353 432" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="353" height="432" style={{ fill: 'var(--land)' }} />
    <polygon points="0,300 112,282 132,364 0,404" style={{ fill: 'var(--park)' }} />
    <polygon points="248,36 353,16 353,112 268,102" style={{ fill: 'var(--park)' }} />
    <g fill="none" strokeLinecap="round">
      <g style={{ stroke: 'var(--road2)' }} strokeWidth="5">
        <path d="M-10 70 L 360 20" /><path d="M-10 190 L 360 150" /><path d="M-10 330 L 360 380" /><path d="M120 -10 L 150 440" /><path d="M310 -10 L 280 440" /><path d="M20 -10 L 60 440" />
      </g>
      <g style={{ stroke: 'var(--road)' }} strokeWidth="10">
        <path d="M-10 120 L 360 70" /><path d="M60 -10 L 118 440" /><path d="M200 -10 L 262 440" /><path d="M-10 250 L 360 300" /><path d="M0 425 L 353 205" />
      </g>
    </g>
    <circle cx="212" cy="112" r="74" style={{ fill: 'var(--g)' }} opacity=".07" />
    <circle cx="212" cy="112" r="74" fill="none" style={{ stroke: 'var(--g)' }} strokeWidth="1.2" opacity=".45" />
    <circle cx="212" cy="112" r="48" fill="none" style={{ stroke: 'var(--g)' }} strokeWidth="1.2" opacity=".5" />
    <circle cx="212" cy="112" r="26" style={{ fill: 'var(--g)' }} opacity=".14" />
    {['', 'd2', 'd3'].map((d) => <circle key={d} className={`hx-pulse ${d}`} cx="212" cy="112" r="74" style={{ fill: 'var(--g)' }} opacity=".25" />)}
    <Pin x={212} y={116} s={0.95} hi />
    <Pin x={92} y={44} s={0.6} /><Pin x={312} y={186} s={0.6} /><Pin x={138} y={362} s={0.62} />
  </svg>
);

const Stage = ({ cards, open }) => (
  <div className="hx-stage">
    <svg viewBox="0 0 560 470" className="hx-orbit" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }} aria-hidden="true">
      <path d="M 30 70 C 120 -30, 360 -40, 520 36" /><path d="M 548 110 C 600 220 590 360 500 452" />
      <g>
        <circle r="9" style={{ fill: 'var(--bd-bokeh)' }} opacity=".25"><animateMotion dur="11s" repeatCount="indefinite" path="M 30 70 C 120 -30, 360 -40, 520 36" /></circle>
        <circle r="4" style={{ fill: 'var(--bd-bokeh)' }}><animateMotion dur="11s" repeatCount="indefinite" path="M 30 70 C 120 -30, 360 -40, 520 36" /></circle>
        <circle r="4" style={{ fill: 'var(--bd-bokeh)' }}><animateMotion dur="13s" repeatCount="indefinite" path="M 548 110 C 600 220 590 360 500 452" /></circle>
      </g>
    </svg>
    <div className="hx-map"><MapArt /></div>
    <div className="hx-chipf hx-float b" style={{ left: '67%', top: '12%' }}><Handshake className="w-4 h-4 shrink-0" style={{ color: 'var(--g-hi)' }} /><span>Inspect first<b>Direct pickup</b></span></div>
    <div className="hx-chipf hx-float c" style={{ left: '8%', top: '84%' }}><MapPin className="w-3.5 h-3.5" style={{ color: 'var(--g-hi)' }} />800m away</div>
    <button type="button" className="hx-card hx-float" style={{ left: '3%', top: '12%', width: '42%' }} onClick={() => open(cards[0])}><CardBody c={cards[0]} open={open} /></button>
    <button type="button" className="hx-card hx-float b" style={{ left: '48%', top: '41%', width: '42%' }} onClick={() => open(cards[1])}><CardBody c={cards[1]} open={open} footer={false} /></button>
  </div>
);

// ---------- phones and tablets: swipe cards ----------
const Rail = ({ cards, open }) => {
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const onScroll = () => {
    const el = ref.current; if (!el || !el.firstChild) return;
    const w = el.firstChild.getBoundingClientRect().width + 14;
    setIdx(Math.min(cards.length - 1, Math.max(0, Math.round(el.scrollLeft / w))));
  };
  return (
    <div>
      <div className="hx-rail" ref={ref} onScroll={onScroll}>
        {cards.map((c) => (
          <button type="button" key={c.id} className="hx-pcard" onClick={() => open(c)}><CardBody c={c} open={open} footer={false} /></button>
        ))}
      </div>
      <div className="flex justify-center gap-1.5 mt-2" aria-hidden="true">{cards.map((c, i) => <span key={c.id} className={`hx-dot ${i === idx ? 'on' : ''}`} />)}</div>
    </div>
  );
};

const HomeHero = ({ navigate, listings, user }) => {
  const desktopCards = useCards(listings, 2);
  const phoneCards = useCards(listings, 3);
  const open = (c) => { if (c && !c.sample) navigate(`/marketplace/item/${c.id}`); else navigate('/marketplace'); };

  return (
    <section className="hx-hero">
      <div className="hx-gridbg" /><img className="hx-herophoto" src="/hero/market.jpg" alt="" aria-hidden="true" decoding="async" fetchpriority="high" /><Scene /><div className="hx-fade" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] gap-10 items-center">
        <div className="space-y-6 min-w-0">
          <span className="hx-badge"><MapPin className="w-3.5 h-3.5" /> NEARBY DEALS · IN-PERSON PICKUP</span>
          <h1 className="hx-h1">Great Finds.<br /><em>Right Around You.</em></h1>
          <p className="hx-lead">Find or list items near you in minutes—start free with a casual account or upgrade to a pro supplier to close local deals faster.</p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 pt-1">
            <button type="button" onClick={() => navigate('/marketplace')} className="hx-btn hx-btn-primary group"><Compass className="w-4 h-4" /> Explore Marketplace <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" /></button>
            <button type="button" onClick={() => navigate('/upload')} className="hx-btn hx-btn-ghost"><PlusCircle className="w-4 h-4" /> Create Listing</button>
            <button type="button" onClick={() => navigate(user ? '/workspace' : '/login')} className="hx-btn hx-btn-ghost"><LayoutDashboard className="w-4 h-4" /> My Workspace</button>
          </div>
          <div className="hx-trust pt-1">
            <span><CheckCircle2 className="w-4 h-4" /> Pay on pickup</span>
            <span><Banknote className="w-4 h-4" /> Safe meetups</span>
            <span><CheckCircle2 className="w-4 h-4" /> Verified local traders</span>
          </div>
        </div>
        <div className="hidden lg:block"><Stage cards={desktopCards} open={open} /></div>
        <div className="lg:hidden"><Rail cards={phoneCards} open={open} /></div>
      </div>
    </section>
  );
};

export default HomeHero;
