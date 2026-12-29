import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, Camera, Tags, MessageSquare, ShieldCheck, Ban, BadgeCheck, MapPin } from 'lucide-react';
import PageShell from '../../components/PageShell';

const SECTIONS = [
  { Icon: BadgeCheck, title: 'Describe the item honestly', points: [
    'Say what the item really is: its condition, its age in months and anything that is broken, scratched or missing.',
    'Use a clear name a buyer would search for, such as "Samsung 43 inch smart TV", not "Great deal!!!".',
    'Mention what is included: charger, box, remote, receipt or warranty.',
  ] },
  { Icon: Camera, title: 'Take good photos', points: [
    'Add up to 5 photos in JPG, PNG or WEBP format. Each photo must be under 5MB.',
    'Use daylight, a clean background and show every side, plus close-ups of any marks or damage.',
    'Only use photos of the item you are actually selling.',
  ] },
  { Icon: Tags, title: 'Price it fairly', points: [
    'Enter the original price and your resale price. Buyers see how much below new they are saving.',
    'If an item does not sell, lower the price. Buyers watching it get a price drop alert straight away, and it can appear in Price drops on the Home page.',
    'Do not raise a price after buyers have started messaging you.',
  ] },
  { Icon: MessageSquare, title: 'Reply quickly and politely', points: [
    'Answer buyer messages as soon as you can. Your response rate and reply time show on your supplier profile.',
    'Be clear about price, location and when you are free to meet.',
    'Keep the conversation on ProxiTrade so there is a record if something goes wrong.',
  ] },
  { Icon: ShieldCheck, title: 'Meet safely', points: [
    'Meet in a busy public place during the day, and tell someone where you are going.',
    'Let the buyer check the item before paying, and check the payment has arrived before you hand it over.',
    'Never share your PIN, passwords or M-Pesa confirmation codes with anyone.',
  ] },
  { Icon: BadgeCheck, title: 'Keep your listings up to date', points: [
    'When an item is sold, open My Workspace and mark it as sold so nobody wastes time asking about it.',
    'Remove or edit listings that are no longer accurate.',
    'Buyers can rate you after a sale. Good ratings help you stand out.',
  ] },
];

const BANNED = [
  'Stolen goods, or items you do not have the right to sell',
  'Counterfeit or fake branded products',
  'Weapons, ammunition and explosives',
  'Illegal drugs and drug equipment',
  'Live animals and animal products that need a licence',
  'Anything else that is against the law in Kenya',
];

const Guidelines = () => (
  <PageShell icon={BookOpenCheck} eyebrow="Seller guidelines" title="How to sell well on ProxiTrade"
    intro="Good listings sell faster and keep buyers happy. These are the rules and tips every seller on ProxiTrade is expected to follow.">
    <div className="grid md:grid-cols-2 gap-5">
      {SECTIONS.map(({ Icon, title, points }) => (
        <section key={title} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <span className="w-10 h-10 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 flex items-center justify-center"><Icon className="w-5 h-5" /></span>
          <h2 className="mt-4 text-lg font-bold text-slate-100">{title}</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-400 leading-relaxed">
            {points.map((p) => (
              <li key={p} className="flex gap-2.5"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />{p}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>

    <section className="mt-6 rounded-2xl border border-rose-500/25 bg-rose-500/5 p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-slate-100"><Ban className="w-5 h-5 text-rose-400" /> What you cannot sell</h2>
      <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-400">
        {BANNED.map((b) => <li key={b} className="flex gap-2.5"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />{b}</li>)}
      </ul>
      <p className="mt-4 text-sm text-slate-400">Listings that break these rules can be removed, and repeat offenders can lose their account.</p>
    </section>

    <div className="mt-8 flex flex-wrap items-center gap-3">
      <Link to="/upload" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Create a listing</Link>
      <Link to="/contact" className="text-sm text-slate-400 hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Questions? Contact us</Link>
    </div>
  </PageShell>
);

export default Guidelines;
