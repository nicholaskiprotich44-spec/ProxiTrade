import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, BellRing, MessageSquare, LayoutDashboard, MapPin } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import GoogleButton from '../components/GoogleButton';
import { toast, errorMessage } from '../components/Toast';

const PERKS = [
  { Icon: BellRing, title: 'Price drop alerts', text: 'Items you watch tell you the moment a seller cuts the price.' },
  { Icon: MessageSquare, title: 'Live conversations', text: 'Pick up your chats with buyers and sellers where you left off.' },
  { Icon: LayoutDashboard, title: 'Your workspace', text: 'Manage listings, mark items as sold and track your reviews.' },
  { Icon: MapPin, title: 'Deals near you', text: 'Browse second-hand finds from people in your own county.' },
];

const Panel = () => (
  <div>
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Welcome back
    </span>
    <h2 className="mt-5 text-3xl xl:text-4xl font-bold leading-tight tracking-tight text-white">
      Your marketplace is <span className="text-emerald-400">right where you left it.</span>
    </h2>
    <p className="mt-4 text-sm leading-relaxed text-slate-400">
      Sign in to see what changed while you were away: new messages, price drops and offers on your listings.
    </p>
    <ul className="mt-6 space-y-4">
      {PERKS.map(({ Icon, title, text }) => (
        <li key={title} className="flex gap-4">
          <span className="shrink-0 w-10 h-10 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Icon className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-100">{title}</p>
            <p className="text-sm text-slate-400 leading-snug">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  </div>
);

const Login = () => {
  const { user, login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const goTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (user) navigate(goTo, { replace: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = (result, welcome) => {
    if (result.success) {
      toast.success(welcome, { title: 'Signed in' });
      navigate(goTo, { replace: true });
    } else {
      setError(result.message);
      toast.error(result.message, { title: 'Sign in failed' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      finish(await login(email.trim(), password), 'Welcome back to ProxiTrade.');
    } catch (err) {
      const m = errorMessage(err, 'Could not sign you in. Please try again.');
      setError(m); toast.error(m, { title: 'Sign in failed' });
    } finally { setBusy(false); }
  };

  const handleGoogle = async (credential) => {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      finish(await googleLogin(credential), 'Signed in with Google.');
    } finally { setBusy(false); }
  };

  const field = 'w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 transition';

  return (
    <AuthShell panelSide="right" active="login" panel={<Panel />}
      compact={{ badge: 'Welcome back', title: 'Your marketplace is', accent: 'right where you left it.', chips: [{ Icon: BellRing, text: 'Price alerts' }, { Icon: MessageSquare, text: 'Live chats' }, { Icon: LayoutDashboard, text: 'Your workspace' }] }}>
      <div className="space-y-7">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Sign in</h1>
          <p className="mt-2 text-sm text-slate-400">Welcome back. Enter your details to continue.</p>
        </div>

        <GoogleButton mode="signin" onCredential={handleGoogle} disabled={busy} />

        <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-slate-500">
          <span className="flex-1 h-px bg-slate-800" /> or with email <span className="flex-1 h-px bg-slate-800" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
          {location.state?.reason && !error && (
            <div role="status" className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm p-3 rounded-lg">
              {location.state.reason}
            </div>
          )}
          {error && (
            <div role="alert" className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm p-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-400 mb-1.5">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input id="login-email" type="email" autoComplete="email" required value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className={field} />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input id="login-password" type={show ? 'text' : 'password'} autoComplete="current-password" required value={password}
                onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className={`${field} pr-11`} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1.5 p-1.5 rounded-md text-slate-500 hover:text-emerald-400 cursor-pointer">
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-semibold py-2.5 text-sm transition-colors cursor-pointer">
            {busy ? (<><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>) : (<>Sign in <ArrowRight className="w-4 h-4" /></>)}
          </button>
        </form>

        <p className="text-sm text-slate-400 text-center">
          New to ProxiTrade?{' '}
          <Link to="/register" className="font-semibold text-emerald-400 hover:text-emerald-300">Create a free account</Link>
        </p>
      </div>
    </AuthShell>
  );
};

export default Login;
