import React, { useState, useId } from 'react';
import { LayoutGrid, Laptop, Smartphone, Refrigerator, Armchair, Car, Shirt, MapPin, Check, Plus, Minus, ArrowRight, UserPlus, Compass, PlusCircle } from 'lucide-react';

/* Four homepage sections: CategoryStrip, AreaStrip, TierComparison, FaqAccordion.
   They use the same theme variables as the rest of the Home page (see homeStyles.js), so they follow
   the light / dark toggle instantly. Each piece is exported on its own and takes plain props. */

// `match` lists the category names the backend uses (see backend/utils/categorize.js)
export const HOME_CATEGORIES = [
  { id: 'all', label: 'All Items', Icon: LayoutGrid, match: [] },
  { id: 'electronics', label: 'Electronics', Icon: Laptop, match: ['Electronics'] },
  { id: 'phones', label: 'Phones & Tablets', Icon: Smartphone, match: ['Phones & Tablets'] },
  { id: 'appliances', label: 'Home Appliances', Icon: Refrigerator, match: ['Appliances', 'Home & Kitchen'] },
  { id: 'furniture', label: 'Furniture', Icon: Armchair, match: ['Furniture'] },
  { id: 'vehicles', label: 'Vehicles', Icon: Car, match: ['Vehicles'] },
  { id: 'fashion', label: 'Fashion', Icon: Shirt, match: ['Fashion'] },
];

// `keys` are matched against the listing's pickup location text
export const HOME_AREAS = [
  { id: 'rongai', label: 'Rongai', keys: ['rongai'] },
  { id: 'nakuru', label: 'Nakuru CBD', keys: ['nakuru'] },
  { id: 'nairobi', label: 'Nairobi', keys: ['nairobi'] },
  { id: 'mombasa', label: 'Mombasa Rd', keys: ['mombasa'] },
  { id: 'kisumu', label: 'Kisumu', keys: ['kisumu'] },
];

const textOf = (v) => (v == null ? '' : String(v)).toLowerCase();
export const inCategory = (item, cat) => !cat || cat.id === 'all' || cat.match.some((m) => textOf(item?.category) === m.toLowerCase());
export const inArea = (item, area) => !area || area.keys.some((k) => `${textOf(item?.location)} ${textOf(item?.pickupLocation)} ${textOf(item?.User?.location)}`.includes(k));

/* ---------- Browse by Category ---------- */
export function CategoryStrip({ activeId = 'all', onSelect, onViewAll, counts }) {
  return (
    <section className="hx-sec" aria-labelledby="hx-cat-h">
      <div className="hx-sec-in">
        <div className="hx-sec-head">
          <h2 id="hx-cat-h" className="hx-sec-title">Browse by Category</h2>
          <button type="button" className="hx-viewall" onClick={onViewAll}>View all <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>
        </div>
        <div className="hx-cat-row" role="group" aria-label="Filter listings by category">
          {HOME_CATEGORIES.map(({ id, label, Icon }) => {
            const on = id === activeId;
            return (
              <button key={id} type="button" aria-pressed={on} onClick={() => onSelect?.(id)} className={`hx-cat ${on ? 'on' : ''}`}>
                <span className="hx-cat-ico"><Icon className="w-6 h-6" strokeWidth={1.7} aria-hidden="true" /></span>
                <span className="hx-cat-lb">{label}</span>
                {counts && id !== 'all' && <span className="sr-only">{counts[id] || 0} listings</span>}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Browse by Area ---------- */
export function AreaStrip({ activeId = null, onSelect, onViewAll, counts = {} }) {
  return (
    <section className="hx-sec" aria-labelledby="hx-area-h">
      <div className="hx-sec-in">
        <div className="hx-sec-head">
          <div>
            <h2 id="hx-area-h" className="hx-sec-title">Browse by Area</h2>
            <p className="hx-sec-sub">Explore active deals right around you</p>
          </div>
          <button type="button" className="hx-viewall" onClick={onViewAll}>View all areas <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>
        </div>
        <div className="hx-area-row" role="group" aria-label="Filter listings by area">
          {HOME_AREAS.map(({ id, label }) => {
            const on = id === activeId;
            const n = counts[id] ?? 0;
            return (
              <button key={id} type="button" aria-pressed={on} onClick={() => onSelect?.(on ? null : id)} className={`hx-area ${on ? 'on' : ''}`}>
                <MapPin className="w-6 h-6 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span className="min-w-0 text-left">
                  <span className="hx-area-n">{label}</span>
                  <span className="hx-area-c">{n} {n === 1 ? 'listing' : 'listings'}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Casual vs Pro ---------- */
export function TierComparison({ proPrice = 499, currency = 'Ksh', onGetStarted, onUpgrade }) {
  const price = typeof proPrice === 'number' ? proPrice.toLocaleString('en-KE') : proPrice;
  const Perk = ({ children }) => (
    <li className="hx-perk"><span className="hx-perk-ck"><Check className="w-3 h-3" strokeWidth={3} aria-hidden="true" /></span>{children}</li>
  );
  return (
    <section id="pricing" className="hx-sec hx-scroll" aria-labelledby="hx-plan-h">
      <div className="hx-sec-in">
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
          <h2 id="hx-plan-h" className="hx-sec-title hx-big">Choose Your Account Tier</h2>
          <p className="hx-sec-sub mt-3">Start free with a Casual account or upgrade to a Pro Supplier to close local deals faster.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 max-w-[760px] mx-auto">
          <article className="hx-plan">
            <h3 className="hx-plan-name">Casual</h3>
            <p className="hx-plan-for">For everyday buyers and sellers</p>
            <div className="hx-plan-price">Free</div>
            <p className="hx-plan-per">Forever free</p>
            <ul className="hx-perks">
              <Perk>Standard listing limits</Perk>
              <Perk>Direct messaging</Perk>
              <Perk>Local pickup</Perk>
            </ul>
            <button type="button" onClick={onGetStarted} className="hx-btn hx-btn-ghost hx-plan-btn">Get Started Free</button>
          </article>
          <article className="hx-plan pro">
            <div className="flex items-start justify-between gap-3">
              <h3 className="hx-plan-name">Pro Supplier</h3>
              <span className="hx-rec">Recommended</span>
            </div>
            <p className="hx-plan-for">For active traders and local shops</p>
            <div className="hx-plan-price">{currency} {price}</div>
            <p className="hx-plan-per">/ month</p>
            <ul className="hx-perks">
              <Perk>Verified Supplier badge</Perk>
              <Perk>Priority placement in Top Listings</Perk>
              <Perk>Analytics</Perk>
              <Perk>Higher listing caps</Perk>
              <Perk>Price-drop alert tools</Perk>
            </ul>
            <button type="button" onClick={onUpgrade} className="hx-btn hx-btn-primary hx-plan-btn">Upgrade to Pro</button>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
export const DEFAULT_FAQS = [
  { q: 'How do I verify my account to become a Pro Supplier?', a: 'Submit your national ID or business details in your account settings. Once approved, you receive the Verified Supplier badge.' },
  { q: 'Are there fees for listing an item?', a: 'Listing on a Casual account is free, up to the Casual listing limit. Pro Supplier is a monthly plan with higher listing caps and priority placement. See the plans above.' },
  { q: 'How do payments and meetups work?', a: 'Agree on a price and a safe public place in the chat, inspect the item in person, then pay the seller directly at pickup. ProxiTrade does not hold or process payments.' },
  { q: "What if an item isn't as described?", a: "Don't pay if it isn't as described. Walk away, then report the listing from its page or through the Disputes page so our team can review it." },
];

export function FaqAccordion({ faqs = DEFAULT_FAQS }) {
  const [open, setOpen] = useState(0); // first one open, only one at a time
  const base = useId();
  return (
    <section id="faq" className="hx-sec hx-scroll" aria-labelledby="hx-faq-h">
      <div className="hx-sec-in max-w-3xl mx-auto">
        <div className="text-center mb-7 sm:mb-9">
          <h2 id="hx-faq-h" className="hx-sec-title hx-big">Frequently Asked Questions</h2>
          <p className="hx-sec-sub mt-3">Quick answers before you start buying or selling near you.</p>
        </div>
        <div className="space-y-3">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            const bid = `${base}-b${i}`, hid = `${base}-h${i}`;
            return (
              <div key={f.q} className={`hx-faq ${isOpen ? 'on' : ''}`}>
                <h3>
                  <button type="button" id={hid} aria-expanded={isOpen} aria-controls={bid} onClick={() => setOpen(isOpen ? -1 : i)} className="hx-faq-q">
                    <span>{f.q}</span>
                    <span className="hx-faq-ic" aria-hidden="true">{isOpen ? <Minus className="w-3.5 h-3.5" strokeWidth={2.4} /> : <Plus className="w-3.5 h-3.5" strokeWidth={2.4} />}</span>
                  </button>
                </h3>
                {isOpen && <div id={bid} role="region" aria-labelledby={hid} className="hx-faq-a">{f.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


/* Closing call to action, placed above the footer.
   Visitors see "Create free account"; signed-in users see "Create a listing" instead. */
export function FinalCta({ signedIn = false, traderCount = null, onPrimary, onBrowse }) {
  const n = Number(traderCount);
  const hasCount = Number.isFinite(n) && n > 0; // real number from the database; hidden until it has loaded
  return (
    <section className="hx-cta hx-scroll" aria-labelledby="hx-cta-h">
      <div className="hx-cta-in">
        <h2 id="hx-cta-h">{signedIn ? 'Ready to sell something?' : 'Ready to buy and sell locally?'}</h2>
        <p>
          {hasCount ? (
            <>Join <strong className="hx-cta-n">{n.toLocaleString('en-KE')} verified {n === 1 ? 'trader' : 'traders'}</strong> buying and selling near you on ProxiTrade.</>
          ) : signedIn
            ? 'List an item in a minute, chat directly with buyers nearby, and meet up to close the deal.'
            : 'Create a free account to browse nearby listings, chat directly with sellers, and meet up to close deals.'}
        </p>
        <div className="hx-cta-btns">
          <button type="button" onClick={onPrimary} className="hx-btn hx-btn-primary">
            {signedIn ? <PlusCircle className="w-[18px] h-[18px]" aria-hidden="true" /> : <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />}
            {signedIn ? 'Create a listing' : 'Create free account'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={onBrowse} className="hx-btn hx-btn-ghost hx-cta-browse">
            <Compass className="w-[18px] h-[18px]" style={{ color: 'var(--g-hi)' }} aria-hidden="true" />
            Browse marketplace
          </button>
        </div>
        <ul className="hx-cta-pts">
          <li>Free to join</li><li>Direct in-person pickup</li><li>No hidden item fees</li>
        </ul>
      </div>
    </section>
  );
}
