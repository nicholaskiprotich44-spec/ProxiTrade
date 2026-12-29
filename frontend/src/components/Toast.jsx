import React, { useSyncExternalStore, useState, useEffect, useRef } from 'react';
import { CheckCircle2, XCircle, Info, Loader2, X } from 'lucide-react';

// ProxiTrade toasts: green = success, red = failure, slate = info.
//   import { toast } from '../components/Toast';
//   toast.success('Listing created!');
//   toast.error('Could not save your listing.');
//   const id = toast.loading('Publishing...');   // shows at once, stays until replaced
//   toast.success('Done!', { id });               // turns the loading message into a success
// <Toaster /> can be placed on any page: only one copy ever draws the messages.

let toasts = [];
let nextId = 1;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

const remove = (id) => { toasts = toasts.filter((t) => t.id !== id); emit(); };

const push = (type, message, opts = {}) => {
  if (!message) return null;
  const duration = opts.duration ?? (type === 'loading' ? 0 : type === 'error' ? 6000 : 4000);
  // reuse an existing toast (e.g. turn "Publishing..." into "Published")
  if (opts.id != null && toasts.some((t) => t.id === opts.id)) {
    toasts = toasts.map((t) => (t.id === opts.id ? { id: t.id, type, message: String(message), duration, title: opts.title } : t));
    emit();
    return opts.id;
  }
  // do not stack the same message twice
  if (toasts.some((t) => t.type === type && t.message === String(message))) return null;
  const id = nextId++;
  toasts = [...toasts.slice(-3), { id, type, message: String(message), duration, title: opts.title }];
  emit();
  return id;
};

export const toast = {
  success: (m, o) => push('success', m, o),
  error: (m, o) => push('error', m, o),
  info: (m, o) => push('info', m, o),
  loading: (m, o) => push('loading', m, o),
  dismiss: remove,
};

// Turns an API error into a friendly sentence
export const errorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.code === 'ERR_NETWORK' || (err?.request && !err?.response)) return 'Cannot reach the server. Check your internet connection and try again.';
  if (err?.response?.status === 401) return 'Please sign in to continue.';
  if (err?.response?.status === 403) return 'You do not have permission to do that.';
  if (err?.response?.status === 404) return 'We could not find what you asked for.';
  if (err?.response?.status >= 500) return 'The server had a problem. Please try again shortly.';
  return fallback;
};

const STYLE = {
  success: { box: 'bg-emerald-600 border-emerald-400/60 shadow-emerald-900/30', bar: 'bg-emerald-200', Icon: CheckCircle2, label: 'Success' },
  error:   { box: 'bg-rose-600 border-rose-400/60 shadow-rose-900/30',       bar: 'bg-rose-200',    Icon: XCircle,      label: 'Failed' },
  info:    { box: 'bg-slate-800 border-slate-600/60 shadow-black/30',         bar: 'bg-slate-400',   Icon: Info,         label: 'Note' },
  loading: { box: 'bg-slate-800 border-slate-600/60 shadow-black/30',         bar: 'bg-slate-400',   Icon: Loader2,      label: 'Please wait' },
};

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
const snapshot = () => toasts;

const ToastItem = ({ t }) => {
  const [paused, setPaused] = useState(false);
  const [left, setLeft] = useState(t.duration);
  useEffect(() => {
    if (paused || !t.duration) return undefined;
    const started = Date.now();
    const start = left;
    const timer = setInterval(() => {
      const remaining = start - (Date.now() - started);
      setLeft(remaining);
      if (remaining <= 0) remove(t.id);
    }, 50);
    return () => clearInterval(timer);
  }, [paused]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = STYLE[t.type];
  return (
    <div
      role={t.type === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`pointer-events-auto relative overflow-hidden w-full rounded-xl border shadow-xl text-white ${s.box}`}
      style={{ animation: 'ptToastIn .25s ease both' }}
    >
      <div className="flex items-start gap-3 px-4 py-3">
        <s.Icon className={`w-5 h-5 mt-0.5 shrink-0 ${t.type === 'loading' ? 'animate-spin' : ''}`} />
        <div className="flex-1 min-w-0 font-sans">
          <p className="text-[11px] font-bold uppercase tracking-wider opacity-90">{t.title || s.label}</p>
          <p className="text-sm leading-snug break-words">{t.message}</p>
        </div>
        <button type="button" aria-label="Dismiss" onClick={() => remove(t.id)} className="p-1 -mr-1 rounded hover:bg-white/15 cursor-pointer shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>
      {t.duration > 0 && <div className={`absolute bottom-0 left-0 h-1 ${s.bar} opacity-70`} style={{ width: `${Math.max(0, (left / t.duration) * 100)}%` }} />}
    </div>
  );
};

// Only one <Toaster /> draws at a time, so it is safe to place it on several pages
let owner = null;
const ownerSnapshot = () => owner;

export const Toaster = () => {
  const list = useSyncExternalStore(subscribe, snapshot, snapshot);
  const current = useSyncExternalStore(subscribe, ownerSnapshot, ownerSnapshot);
  const me = useRef({});
  useEffect(() => {
    if (!owner) { owner = me.current; emit(); }
  }, [current]);
  useEffect(() => () => { if (owner === me.current) { owner = null; emit(); } }, []);
  // nobody owns it yet (first render): let this copy draw until an owner is claimed
  if (current && current !== me.current) return null;
  return (
    // pt-keep-dark: toast colours stay the same in light and dark mode
    <div className="pt-keep-dark">
      <style>{`@keyframes ptToastIn{from{opacity:0;transform:translateY(-10px) scale(.98)}to{opacity:1;transform:none}}`}</style>
      <div className="fixed z-[200] top-4 right-4 left-4 sm:left-auto sm:w-[380px] flex flex-col gap-2 pointer-events-none">
        {list.map((t) => <ToastItem key={`${t.id}-${t.type}`} t={t} />)}
      </div>
    </div>
  );
};

export default Toaster;