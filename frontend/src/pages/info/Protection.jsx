import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Star, MessageSquare, Eye, MapPin, AlertTriangle, Info } from 'lucide-react';
import PageShell from '../../components/PageShell';

const TOOLS = [
  { Icon: Star, title: 'Ratings and reviews', text: 'Every seller profile shows buyer ratings, how many items they have sold and how quickly they reply.' },
  { Icon: MessageSquare, title: 'Chats on ProxiTrade', text: 'Messages stay on the platform, so there is a written record of the price and the details you agreed.' },
  { Icon: MapPin, title: 'Local trades', text: 'Sellers are in your county, so you can meet in person and inspect an item before you pay.' },
  { Icon: Eye, title: 'Honest listings', text: 'Each listing shows the condition, age, original price and resale price. Sold items are clearly marked.' },
];

const STEPS = [
  { title: 'Before you meet', items: ['Read the whole listing and look at every photo.', 'Check the seller\'s profile: ratings, items sold, reply time.', 'Ask any questions in the chat and agree the price in writing.', 'Pick a busy public place and tell someone where you are going.'] },
  { title: 'When you meet', items: ['Check the item properly. Switch it on, test it and compare it with the listing.', 'Only pay once you are happy. Do not pay in advance.', 'Never share your PIN, password or payment confirmation codes.', 'If it is not as described, you can politely walk away.'] },
  { title: 'After the trade', items: ['Leave an honest rating so the next buyer knows who to trust.', 'If something went wrong, report it straight away.'] },
];

const FLAGS = [
  'The price is far lower than similar items, with no good reason',
  'The seller asks you to pay before you have seen the item',
  'The seller will only meet somewhere private, or refuses to meet at all',
  'Photos look copied from elsewhere, or the details keep changing',
  'You are pushed to hurry, or to move the chat to another app',
];

const Protection = () => (
  <PageShell icon={ShieldCheck} eyebrow="Buyer protection" title="Trade with confidence"
    intro="Here is how ProxiTrade helps you avoid problems, and what you can do to protect yourself on every trade.">
    <div className="grid sm:grid-cols-2 gap-5">
      {TOOLS.map(({ Icon, title, text }) => (
        <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <span className="w-10 h-10 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 flex items-center justify-center"><Icon className="w-5 h-5" /></span>
          <h2 className="mt-4 font-bold text-slate-100">{title}</h2>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{text}</p>
        </div>
      ))}
    </div>

    <div className="mt-6 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5 flex gap-3">
      <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
      <p className="text-sm text-slate-400 leading-relaxed"><span className="font-semibold text-slate-200">Please note:</span> ProxiTrade does not hold or process payments, so we cannot refund money. You pay the seller directly when you meet. That is why checking the item before you pay is the most important protection you have.</p>
    </div>

    <div className="mt-8 grid md:grid-cols-3 gap-5">
      {STEPS.map((s, i) => (
        <section key={s.title} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <span className="w-7 h-7 rounded-full border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center justify-center">{i + 1}</span>
          <h2 className="mt-3 font-bold text-slate-100">{s.title}</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-400 leading-relaxed">
            {s.items.map((t) => <li key={t} className="flex gap-2.5"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />{t}</li>)}
          </ul>
        </section>
      ))}
    </div>

    <section className="mt-6 rounded-2xl border border-rose-500/25 bg-rose-500/5 p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-slate-100"><AlertTriangle className="w-5 h-5 text-rose-400" /> Warning signs</h2>
      <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-400">
        {FLAGS.map((f) => <li key={f} className="flex gap-2.5"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />{f}</li>)}
      </ul>
    </section>

    <div className="mt-8 flex flex-wrap gap-3">
      <Link to="/disputes" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Something went wrong?</Link>
      <Link to="/blog/meet-buyers-and-sellers-safely" className="border border-slate-700 hover:border-emerald-500/50 text-slate-200 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Read our safety tips</Link>
    </div>
  </PageShell>
);

export default Protection;
