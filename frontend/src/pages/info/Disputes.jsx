import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, MessagesSquare, FolderOpen, Send, Gavel } from 'lucide-react';
import PageShell from '../../components/PageShell';

const STEPS = [
  { Icon: MessagesSquare, title: 'Talk to the other person', text: 'Most problems are misunderstandings. Message them in the ProxiTrade chat, say clearly what went wrong and what you would like to happen, and give them a chance to respond.' },
  { Icon: FolderOpen, title: 'Collect the evidence', text: 'Keep screenshots of the chat, the listing and any photos you took. Note the listing name, the other person\'s username and when you were due to meet.' },
  { Icon: Send, title: 'Tell us', text: 'If you cannot sort it out, send us a report with the details. The button below fills in the topic for you.' },
  { Icon: Gavel, title: 'We look into it', text: 'We read the conversation and the evidence from both sides. Depending on what we find, we can remove listings, warn a user or suspend an account.' },
];

const INCLUDE = ['Your username and the other person\'s username', 'The name of the listing and the agreed price', 'What happened, in order, with dates', 'Screenshots of the chat or photos of the item'];

const Disputes = () => (
  <PageShell icon={Scale} eyebrow="Dispute resolution" title="When a trade goes wrong"
    intro="If an item was not as described, someone did not show up, or you were treated badly, here is how to get it looked at.">
    <ol className="space-y-4">
      {STEPS.map(({ Icon, title, text }, i) => (
        <li key={title} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 flex gap-4">
          <span className="w-10 h-10 shrink-0 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 flex items-center justify-center"><Icon className="w-5 h-5" /></span>
          <div>
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">Step {i + 1}</p>
            <h2 className="font-bold text-slate-100">{title}</h2>
            <p className="mt-1 text-sm text-slate-400 leading-relaxed">{text}</p>
          </div>
        </li>
      ))}
    </ol>

    <div className="mt-6 grid md:grid-cols-2 gap-5">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="font-bold text-slate-100">What to include in your report</h2>
        <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
          {INCLUDE.map((t) => <li key={t} className="flex gap-2.5"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />{t}</li>)}
        </ul>
      </section>
      <section className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-6">
        <h2 className="font-bold text-slate-100">What we can and cannot do</h2>
        <p className="mt-3 text-sm text-slate-400 leading-relaxed">ProxiTrade does not hold payments, so we cannot return money for you. We can act on accounts and listings, and we will always look at reports of scams, fake items and unsafe behaviour. If a crime has happened, please report it to the police as well.</p>
      </section>
    </div>

    <div className="mt-8 flex flex-wrap gap-3">
      <Link to="/contact?topic=Dispute with a buyer or seller" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Report a problem</Link>
      <Link to="/protection" className="border border-slate-700 hover:border-emerald-500/50 text-slate-200 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Buyer protection</Link>
    </div>
  </PageShell>
);

export default Disputes;
