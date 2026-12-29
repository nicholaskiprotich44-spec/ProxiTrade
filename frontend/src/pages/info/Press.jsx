import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Copy, Check, Download, Mail, User, Quote, ShieldAlert } from 'lucide-react';
import PageShell from '../../components/PageShell';
import { toast } from '../../components/Toast';

/* ---------- Things you can edit ---------- */
const PRESS_EMAIL = 'your-email@example.com';           // same address you used in Contact.jsx
const FOUNDER = {
  name: 'Nicholas Kiprotich',
  role: 'Founder and developer',
  photo: '',                                              // e.g. '/press/nicholas.jpg' (put the file in public/press/). Empty shows initials.
  bio: 'Nicholas Kiprotich is a Kenyan computer science graduate and full-stack developer. He built ProxiTrade to make buying and selling second-hand goods closer, fairer and safer for people across Kenya.',
};
const SCREENSHOTS = [                                     // e.g. { src: '/press/home.png', caption: 'The ProxiTrade marketplace' }
];
/* ----------------------------------------- */

const COPY = [
  { label: 'One line', text: 'ProxiTrade is a proximity-driven marketplace for second-hand goods in Kenya.' },
  { label: 'Short description', text: 'ProxiTrade connects people in Kenya who have things they no longer need with people nearby who are looking for them. Buyers search by name or county, compare prices against new, watch items for price drops and message sellers directly. Casual and Pro accounts are both free.' },
  { label: 'Full description', text: 'Good second-hand items are everywhere, but they are hard to find: scattered across groups and chats, far away, or listed without honest details. ProxiTrade puts them in one place, sorted by where you are. Every account and listing is tied to a Kenyan county, so buyers find things they can actually collect. Buyers can watch an item and are told the moment the seller lowers the price, chat with sellers on the platform and rate them after a sale, so trust is earned in public. Sellers get a profile that shows their reviews, items sold and how fast they reply. ProxiTrade does not hold payments: people meet, check the item and pay each other directly. Casual and Pro accounts are both free.' },
];

const FACTS = [
  ['Company', 'ProxiTrade Ltd'],
  ['What it is', 'A second-hand marketplace'],
  ['Based in', 'Kenya'],
  ['Currency', 'Kenya shillings (Ksh)'],
  ['Cost to use', 'Free (Casual and Pro)'],
  ['Founder', FOUNDER.name],
];

const LOGOS = [
  { name: 'Full logo, for dark backgrounds', bg: 'dark', preview: '/logo/press/proxitrade-logo-dark.svg', files: [['SVG', '/logo/press/proxitrade-logo-dark.svg'], ['PNG', '/logo/press/proxitrade-logo-dark.png']] },
  { name: 'Full logo, for light backgrounds', bg: 'light', preview: '/logo/press/proxitrade-logo-light.svg', files: [['SVG', '/logo/press/proxitrade-logo-light.svg'], ['PNG', '/logo/press/proxitrade-logo-light.png']] },
  { name: 'Icon only', bg: 'dark', preview: '/logo/press/proxitrade-icon.svg', files: [['SVG', '/logo/press/proxitrade-icon.svg'], ['PNG', '/logo/press/proxitrade-icon.png']] },
];

const COLORS = [
  { name: 'ProxiTrade green', hex: '#10B981', note: 'Main brand colour, buttons and highlights' },
  { name: 'Teal', hex: '#14B8A6', note: 'Secondary accent' },
  { name: 'Night', hex: '#020617', note: 'Dark theme background' },
  { name: 'Mist', hex: '#F1F5F3', note: 'Light theme background' },
  { name: 'Ink', hex: '#0F1F1B', note: 'Text on light backgrounds' },
];

const DOS = [
  'Use the dark logo on dark backgrounds and the light logo on light ones.',
  'Leave clear space around the logo at least the height of the icon.',
  'Keep it at least 24 px tall on screen so it stays readable.',
];
const DONTS = [
  'Do not stretch, rotate, recolour or add effects to the logo.',
  'Do not put the logo on a busy photo or a low-contrast colour.',
  'Do not suggest that ProxiTrade endorses your product without asking us.',
];

const copyText = async (text, what) => {
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    else {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    }
    toast.success(`${what} copied`);
    return true;
  } catch {
    toast.error('Could not copy. Select the text and copy it by hand.');
    return false;
  }
};

const CopyButton = ({ text, what, children }) => {
  const [done, setDone] = useState(false);
  return (
    <button type="button"
      onClick={async () => { if (await copyText(text, what)) { setDone(true); setTimeout(() => setDone(false), 1600); } }}
      className="inline-flex items-center gap-1.5 text-xs font-semibold border border-slate-700 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-400 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
      {done ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
      {done ? 'Copied' : children}
    </button>
  );
};

const card = 'rounded-2xl border border-slate-800 bg-slate-900/40';
const H2 = ({ children }) => <h2 className="text-xl font-bold text-slate-100 mb-4">{children}</h2>;

const Press = () => {
  const initials = FOUNDER.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return (
    <PageShell icon={Newspaper} eyebrow="Press kit" title="ProxiTrade press kit"
      intro="Everything you need to write about ProxiTrade: descriptions you can copy, key facts, logos, brand colours and who to contact. You are free to use these materials when reporting on ProxiTrade.">

      <section aria-labelledby="pk-about" className="mb-10">
        <h2 id="pk-about" className="text-xl font-bold text-slate-100 mb-4">About ProxiTrade</h2>
        <div className="space-y-4">
          {COPY.map((c) => (
            <div key={c.label} className={`${card} p-5 sm:p-6`}>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h3 className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400">{c.label}</h3>
                <CopyButton text={c.text} what={c.label}>Copy text</CopyButton>
              </div>
              <p className="mt-3 text-slate-300 leading-relaxed">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="pk-facts" className="mb-10">
        <h2 id="pk-facts" className="text-xl font-bold text-slate-100 mb-4">Key facts</h2>
        <dl className={`${card} grid sm:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden bg-slate-800`}>
          {FACTS.map(([k, v]) => (
            <div key={k} className="bg-slate-950 p-5">
              <dt className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">{k}</dt>
              <dd className="mt-1 font-semibold text-slate-100">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="pk-logos" className="mb-10">
        <h2 id="pk-logos" className="text-xl font-bold text-slate-100 mb-4">Logos</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {LOGOS.map((l) => (
            <div key={l.name} className={`${card} overflow-hidden flex flex-col`}>
              <div className={l.bg === 'dark' ? 'pt-keep-dark' : ''}>
                <div className="h-36 flex items-center justify-center p-6"
                  style={{ background: l.bg === 'dark' ? '#020617' : '#f1f5f3' }}>
                  <img src={l.preview} alt={`ProxiTrade ${l.name}`} className="max-h-full max-w-full object-contain" draggable={false} />
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <p className="text-sm font-semibold text-slate-200">{l.name}</p>
                <div className="flex gap-2 mt-auto pt-3">
                  {l.files.map(([fmt, href]) => (
                    <a key={fmt} href={href} download
                      className="inline-flex items-center gap-1.5 text-xs font-semibold border border-slate-700 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-400 px-3 py-1.5 rounded-lg transition-colors">
                      <Download className="w-3.5 h-3.5" /> {fmt}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid sm:grid-cols-2 gap-5">
          <div className={`${card} p-5`}>
            <h3 className="font-semibold text-emerald-400 text-sm">Please do</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-400 list-disc pl-5">{DOS.map((d) => <li key={d}>{d}</li>)}</ul>
          </div>
          <div className={`${card} p-5`}>
            <h3 className="font-semibold text-rose-400 text-sm flex items-center gap-1.5"><ShieldAlert className="w-4 h-4" /> Please do not</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-400 list-disc pl-5">{DONTS.map((d) => <li key={d}>{d}</li>)}</ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="pk-colors" className="mb-10">
        <h2 id="pk-colors" className="text-xl font-bold text-slate-100 mb-4">Brand colours</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {COLORS.map((c) => (
            <button key={c.hex} type="button" onClick={() => copyText(c.hex, c.hex)}
              className={`${card} overflow-hidden text-left hover:border-emerald-500/50 transition-colors cursor-pointer group flex flex-col justify-start items-stretch h-full`} title="Click to copy the colour code">
              <span className="block h-20 border-b border-slate-800" style={{ background: c.hex }} />
              <span className="block p-3">
                <span className="block text-sm font-semibold text-slate-200">{c.name}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs font-mono text-slate-400 group-hover:text-emerald-400"><Copy className="w-3 h-3" />{c.hex}</span>
                <span className="mt-1 block text-[11px] text-slate-500 leading-snug">{c.note}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-400">Typeface: the product uses the clean system sans-serif of each device, with a monospaced face for small labels and numbers.</p>
      </section>

      {SCREENSHOTS.length > 0 && (
        <section aria-labelledby="pk-shots" className="mb-10">
          <h2 id="pk-shots" className="text-xl font-bold text-slate-100 mb-4">Screenshots</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {SCREENSHOTS.map((s) => (
              <figure key={s.src} className={`${card} overflow-hidden`}>
                <img src={s.src} alt={s.caption} className="w-full" loading="lazy" />
                <figcaption className="p-3 text-xs text-slate-400 flex items-center justify-between gap-3">
                  <span>{s.caption}</span>
                  <a href={s.src} download className="text-emerald-400 hover:text-emerald-300 font-semibold shrink-0">Download</a>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="pk-founder" className="mb-10">
        <h2 id="pk-founder" className="text-xl font-bold text-slate-100 mb-4">Founder</h2>
        <div className={`${card} p-5 sm:p-6 flex flex-col sm:flex-row gap-5`}>
          {FOUNDER.photo
            ? <img src={FOUNDER.photo} alt={FOUNDER.name} className="w-24 h-24 rounded-2xl object-cover shrink-0" />
            : <span className="w-24 h-24 rounded-2xl shrink-0 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-3xl font-bold flex items-center justify-center" aria-hidden="true">{initials}</span>}
          <div className="min-w-0">
            <p className="text-lg font-bold text-slate-100 flex items-center gap-2"><User className="w-4 h-4 text-emerald-400" />{FOUNDER.name}</p>
            <p className="text-sm text-slate-500">{FOUNDER.role}</p>
            <p className="mt-3 text-slate-300 leading-relaxed">{FOUNDER.bio}</p>
            <div className="mt-3"><CopyButton text={FOUNDER.bio} what="Founder bio">Copy bio</CopyButton></div>
          </div>
        </div>
      </section>

      <section aria-labelledby="pk-contact">
        <h2 id="pk-contact" className="text-xl font-bold text-slate-100 mb-4">Press contact</h2>
        <div className={`${card} p-5 sm:p-6`}>
          <p className="text-slate-400 leading-relaxed">For interviews, questions, higher-resolution images or a quote, write to us. We aim to reply within two working days.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a href={`mailto:${PRESS_EMAIL}?subject=${encodeURIComponent('[ProxiTrade] Press enquiry')}`}
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">
              <Mail className="w-4 h-4" /> {PRESS_EMAIL}
            </a>
            <Link to="/contact?topic=Press%20enquiry" className="border border-slate-700 hover:border-emerald-500/50 text-slate-200 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Use the contact form</Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
};

export default Press;
