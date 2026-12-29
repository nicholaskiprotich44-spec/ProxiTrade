import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LifeBuoy, Search, ChevronDown, X } from 'lucide-react';
import PageShell from '../../components/PageShell';

const FAQ = [
  { cat: 'Getting started', q: 'What is ProxiTrade?', a: 'ProxiTrade is a marketplace for second-hand goods in Kenya. Listings are tied to a county, so you can find items near you, chat with the seller and meet to collect them.' },
  { cat: 'Getting started', q: 'Does it cost anything to join?', a: 'No. Casual and Pro accounts are both free.' },
  { cat: 'Getting started', q: 'How do I create an account?', a: 'Open Create account, then sign up with your email and a password, or continue with Google. You will choose your county and whether you want a Casual or a Pro account.' },
  { cat: 'Buying', q: 'How do I find items near me?', a: 'Use the search box at the top, or open Explore Marketplace. You can filter by price, age and condition. Every listing shows the seller\'s county.' },
  { cat: 'Buying', q: 'How do I contact a seller?', a: 'Open the listing and use the Negotiate button to start a chat. You will see their replies in the same conversation, and in your notifications.' },
  { cat: 'Buying', q: 'What are price drop alerts?', a: 'Tap the bell on a listing to watch it. When the seller lowers the price you get an alert showing the old price, the new price and how much you save. Manage your watched items from Price drop alerts in the footer.' },
  { cat: 'Buying', q: 'How do I pay?', a: 'ProxiTrade does not process payments at the moment. You agree the price with the seller in the chat and pay them directly when you meet and have checked the item.' },
  { cat: 'Selling', q: 'How do I list an item?', a: 'Choose List Items (or Create listing in the footer), add a name, the original and resale price, the condition and its age. You can add up to 5 photos in JPG, PNG or WEBP format, each under 5MB.' },
  { cat: 'Selling', q: 'How do I lower or change my price?', a: 'Open My Workspace, edit the listing and save. If you lower the price, everyone watching the item is told straight away.' },
  { cat: 'Selling', q: 'How do I mark an item as sold?', a: 'Open My Workspace and choose Mark as sold on the listing. It disappears from the marketplace and shows as sold on your profile.' },
  { cat: 'Selling', q: 'What is the difference between Casual and Pro?', a: 'Casual accounts can have 5 active interactions at a time. Pro accounts have unlimited interactions, a Pro badge and can appear in Featured Suppliers. You can upgrade for free from the Upgrade to Pro page.' },
  { cat: 'Account', q: 'How do I change my profile photo or details?', a: 'Open the menu on your avatar at the top right and choose Update Profile.' },
  { cat: 'Account', q: 'I forgot my password. What can I do?', a: 'Automatic password reset is not available yet. Please contact us from the Contact us page and we will help you get back in. If you signed up with Google, just use the Google button to sign in.' },
  { cat: 'Account', q: 'Why was I signed out?', a: 'For your security, you are signed out automatically after 45 minutes of inactivity. Just sign in again.' },
  { cat: 'Safety', q: 'How do I trade safely?', a: 'Meet in a busy public place in daylight, check the item before you pay and keep the chat on ProxiTrade. Our Buyer protection page has a full checklist.' },
  { cat: 'Safety', q: 'Someone behaved badly or a listing looks fake. What should I do?', a: 'Stop the trade and report it. Use the Contact us page with the topic "Report a user" and include the username and the listing name.' },
];

const Item = ({ f, open, onToggle }) => (
  <div className="rounded-xl border border-slate-800 bg-slate-900/40">
    <button type="button" onClick={onToggle} aria-expanded={open}
      className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 cursor-pointer">
      <span className="text-sm font-semibold text-slate-100">{f.q}</span>
      <ChevronDown className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180 text-emerald-400' : ''}`} />
    </button>
    {open && <p className="px-5 pb-5 -mt-1 text-sm text-slate-400 leading-relaxed">{f.a}</p>}
  </div>
);

const Help = () => {
  const [query, setQuery] = useState('');
  const [openQ, setOpenQ] = useState(null);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? FAQ.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q)) : FAQ;
    return list.reduce((acc, f) => { (acc[f.cat] = acc[f.cat] || []).push(f); return acc; }, {});
  }, [query]);
  const total = Object.values(groups).reduce((n, g) => n + g.length, 0);

  return (
    <PageShell icon={LifeBuoy} eyebrow="Help centre" title="How can we help?" intro="Quick answers to the most common questions about buying and selling on ProxiTrade.">
      <div className="relative mb-8">
        <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for an answer, e.g. price alerts"
          aria-label="Search the help centre"
          className="w-full bg-slate-900/60 border border-slate-800 rounded-xl py-3 pl-11 pr-10 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 transition" />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-3 top-3 p-0.5 text-slate-500 hover:text-slate-200 cursor-pointer"><X className="w-4 h-4" /></button>}
      </div>

      {total === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center">
          <p className="font-semibold text-slate-200">No answers match "{query}".</p>
          <p className="text-sm text-slate-400 mt-1">Try a different word, or ask us directly.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groups).map(([cat, items]) => (
            <section key={cat}>
              <h2 className="mb-3 text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">{cat}</h2>
              <div className="space-y-2.5">
                {items.map((f) => <Item key={f.q} f={f} open={openQ === f.q || !!query.trim()} onToggle={() => setOpenQ(openQ === f.q ? null : f.q)} />)}
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="mt-10 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-6 flex flex-wrap items-center justify-between gap-4">
        <div><p className="font-semibold text-slate-100">Still need help?</p><p className="text-sm text-slate-400 mt-0.5">Send us a message and we will get back to you.</p></div>
        <Link to="/contact" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Contact us</Link>
      </div>
    </PageShell>
  );
};

export default Help;
