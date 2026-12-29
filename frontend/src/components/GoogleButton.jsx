import React, { useEffect, useRef, useState } from 'react';
import { toast } from './Toast';
import { useTheme } from '../theme/useTheme';

// "Continue with Google" using Google Identity Services (ID token flow).
// Needs VITE_GOOGLE_CLIENT_ID in the front-end .env (see setup notes).
//   <GoogleButton mode="signin" onCredential={(idToken) => ...} />
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SRC = 'https://accounts.google.com/gsi/client';

let scriptPromise = null;
const loadGsi = () => {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SRC; s.async = true; s.defer = true;
      s.onload = () => (window.google?.accounts?.id ? resolve(window.google) : reject(new Error('gsi missing')));
      s.onerror = () => { scriptPromise = null; reject(new Error('gsi failed to load')); };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
};

// initialize() should run once; the active callback is swapped through this variable
let activeCallback = null;
let initialised = false;

const GLogo = () => (
  <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.1 5.3-4.5 7l7.3 5.7c4.3-4 6.9-9.9 6.9-17.2z" />
    <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.9 2.3-8.6 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

const GoogleButton = ({ onCredential, mode = 'signin', disabled = false }) => {
  const { isLight } = useTheme();
  const box = useRef(null);
  const holder = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(!CLIENT_ID);
  const label = mode === 'signup' ? 'Sign up with Google' : 'Continue with Google';

  useEffect(() => { activeCallback = onCredential; });

  useEffect(() => {
    if (!CLIENT_ID) {
      console.warn('[ProxiTrade] VITE_GOOGLE_CLIENT_ID is not set, so Google sign-in is switched off.');
      return undefined;
    }
    let cancelled = false;
    loadGsi()
      .then((google) => {
        if (cancelled) return;
        if (!initialised) {
          google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: (resp) => activeCallback && resp?.credential && activeCallback(resp.credential),
            ux_mode: 'popup',
            auto_select: false,
          });
          initialised = true;
        }
        const width = Math.min(400, Math.max(220, Math.round(box.current?.clientWidth || 360)));
        if (holder.current) {
          holder.current.innerHTML = '';
          google.accounts.id.renderButton(holder.current, {
            type: 'standard',
            theme: isLight ? 'outline' : 'filled_black',
            size: 'large',
            shape: 'rectangular',
            text: mode === 'signup' ? 'signup_with' : 'continue_with',
            logo_alignment: 'center',
            width,
          });
        }
        setReady(true);
      })
      .catch((e) => { console.warn('[ProxiTrade] Google sign-in could not load:', e.message); if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [isLight, mode]);

  if (failed) {
    return (
      <button
        type="button"
        onClick={() => toast.error(
          CLIENT_ID
            ? 'Google sign-in could not load. Check your internet connection and try again.'
            : 'Google sign-in is not available yet. Please use your email and password.'
        )}
        className="w-full flex items-center justify-center gap-3 rounded-lg border border-slate-700 bg-slate-900/40 hover:bg-slate-900/70 py-2.5 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
      >
        <GLogo /> {label}
      </button>
    );
  }

  return (
    <div ref={box} className={`w-full min-h-[44px] flex justify-center transition-opacity ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <div ref={holder} />
      {!ready && <div className="w-full h-[44px] rounded-lg bg-slate-800/60 animate-pulse" aria-hidden="true" />}
    </div>
  );
};

export default GoogleButton;
