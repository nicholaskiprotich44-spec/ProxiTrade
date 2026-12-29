import React, { useState } from 'react';
import { Mail, MapPin, Send, Clock } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from '../../components/Toast';
import PageShell from '../../components/PageShell';

// >>> CHANGE THIS to the address that should receive messages from the form <<<
const CONTACT_EMAIL = 'your-email@example.com';

const TOPICS = ['General question', 'Dispute with a buyer or seller', 'Problem with a listing', 'Problem with my account', 'Report a user', 'Privacy question', 'Accessibility feedback', 'Press enquiry', 'Feedback or idea', 'Something else'];

const Contact = () => {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const wanted = params.get('topic');
  const [form, setForm] = useState({ name: user?.username || '', email: user?.email || '', topic: TOPICS.includes(wanted) ? wanted : TOPICS[0], message: '' });
  const [touched, setTouched] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const err = {};
  if (form.name.trim().length < 2) err.name = 'Please enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) err.email = 'Enter a valid email address.';
  if (form.message.trim().length < 10) err.message = 'Please write a few words about how we can help.';

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    const first = Object.values(err)[0];
    if (first) { toast.error(first, { title: 'Check your message' }); return; }
    const body = `${form.message.trim()}\n\n--\n${form.name.trim()}\n${form.email.trim()}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[ProxiTrade] ${form.topic}`)}&body=${encodeURIComponent(body)}`;
    toast.success('Your email app is opening with your message ready to send.', { title: 'Almost done' });
  };

  const field = (k) => `w-full bg-slate-950 border rounded-lg py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 transition ${touched && err[k] ? 'border-rose-500/60 focus:ring-rose-500/20' : 'border-slate-800 focus:border-emerald-500/60 focus:ring-emerald-500/20'}`;
  const label = 'block text-xs font-semibold text-slate-400 mb-1.5';
  const Err = ({ k }) => (touched && err[k] ? <p className="mt-1.5 text-xs text-rose-400">{err[k]}</p> : null);

  return (
    <PageShell icon={Mail} eyebrow="Contact us" title="We would love to hear from you" intro="Have a question, a problem or an idea? Send us a message and we will get back to you.">
      <div className="grid md:grid-cols-5 gap-6">
        <form onSubmit={submit} noValidate className="md:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label htmlFor="c-name" className={label}>Your name</label><input id="c-name" value={form.name} onChange={set('name')} className={field('name')} placeholder="Your name" /><Err k="name" /></div>
            <div><label htmlFor="c-email" className={label}>Email address</label><input id="c-email" type="email" value={form.email} onChange={set('email')} className={field('email')} placeholder="name@example.com" /><Err k="email" /></div>
          </div>
          <div>
            <label htmlFor="c-topic" className={label}>Topic</label>
            <select id="c-topic" value={form.topic} onChange={set('topic')} className={`${field('topic')} cursor-pointer`}>
              {TOPICS.map((t) => <option key={t} value={t} className="bg-slate-900">{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="c-msg" className={label}>Message</label>
            <textarea id="c-msg" rows={6} value={form.message} onChange={set('message')} className={`${field('message')} resize-y`} placeholder="Tell us how we can help..." />
            <Err k="message" />
          </div>
          <button type="submit" className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2.5 text-sm transition-colors cursor-pointer">
            <Send className="w-4 h-4" /> Send message
          </button>
          <p className="text-xs text-slate-500">This opens your email app with the message filled in, so you can send it from your own address.</p>
        </form>

        <aside className="md:col-span-2 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-100"><Mail className="w-4 h-4 text-emerald-400" /> Email</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-1.5 block text-sm text-emerald-400 hover:text-emerald-300 break-all">{CONTACT_EMAIL}</a>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-100"><MapPin className="w-4 h-4 text-emerald-400" /> Based in</p>
            <p className="mt-1.5 text-sm text-slate-400">Kenya</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-100"><Clock className="w-4 h-4 text-emerald-400" /> Trading safely?</p>
            <p className="mt-1.5 text-sm text-slate-400">If a trade goes wrong, include the listing name and the other person's username so we can look into it.</p>
          </div>
        </aside>
      </div>
    </PageShell>
  );
};

export default Contact;
