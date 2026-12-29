import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, MapPin, BellRing, Star, ShieldCheck, Handshake } from 'lucide-react';
import PageShell from '../../components/PageShell';

const VALUES = [
  { Icon: MapPin, title: 'Local first', text: 'Every account and listing is tied to a Kenyan county, so you find things you can actually go and collect.' },
  { Icon: BellRing, title: 'Fair prices', text: 'Watch an item and we tell you the moment the seller lowers the price. Deals show how far below new they are.' },
  { Icon: Star, title: 'Earned trust', text: 'Buyers rate sellers after a sale. Profiles show reviews, items sold and how fast a seller replies.' },
  { Icon: ShieldCheck, title: 'Safe by design', text: 'You chat on ProxiTrade, see who you are dealing with and meet in person, so you can check an item before you pay.' },
];

const About = () => (
  <PageShell icon={Compass} eyebrow="About ProxiTrade" title="A closer, fairer way to buy and sell second-hand"
    intro="ProxiTrade is a proximity-driven marketplace for second-hand goods in Kenya. We connect people who have things they no longer need with people nearby who are looking for them.">
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 sm:p-8 space-y-4 text-slate-400 leading-relaxed">
      <h2 className="text-xl font-bold text-slate-100">Why we built it</h2>
      <p>Good second-hand items are everywhere: a sofa a family has outgrown, a TV that still works perfectly, a laptop someone upgraded. But finding them is hard. They are buried in scattered groups and chats, far away, or listed without honest details.</p>
      <p>ProxiTrade puts them in one place, sorted by where you are. You can search by name or county, compare how much cheaper an item is than new, and message the seller directly.</p>
    </div>

    <div className="mt-6 grid sm:grid-cols-2 gap-5">
      {VALUES.map(({ Icon, title, text }) => (
        <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <span className="w-10 h-10 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 flex items-center justify-center"><Icon className="w-5 h-5" /></span>
          <h3 className="mt-4 font-bold text-slate-100">{title}</h3>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{text}</p>
        </div>
      ))}
    </div>

    <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/40 p-6 sm:p-8">
      <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2"><Handshake className="w-5 h-5 text-emerald-400" /> How it works</h2>
      <ol className="mt-4 grid sm:grid-cols-3 gap-5 text-sm text-slate-400">
        {[['1', 'List or browse', 'Sellers add photos, a price and the condition. Buyers search by name or county.'],
          ['2', 'Chat and agree', 'Message the seller, ask questions and agree a time and a public place to meet.'],
          ['3', 'Meet and rate', 'Check the item, pay, and leave a rating so the next buyer knows who to trust.']].map(([n, t, d]) => (
          <li key={n} className="flex gap-3">
            <span className="w-7 h-7 shrink-0 rounded-full border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center justify-center">{n}</span>
            <div><p className="font-semibold text-slate-200">{t}</p><p className="mt-1 leading-relaxed">{d}</p></div>
          </li>
        ))}
      </ol>
    </div>

    <p className="mt-8 text-slate-400">Casual and Pro accounts are both free.</p>
    <div className="mt-3 flex flex-wrap gap-3">
      <Link to="/register" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Join ProxiTrade</Link>
      <Link to="/marketplace" className="border border-slate-700 hover:border-emerald-500/50 text-slate-200 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Explore the marketplace</Link>
    </div>
  </PageShell>
);

export default About;
