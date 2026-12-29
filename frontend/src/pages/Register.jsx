import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import {
  User, Mail, Lock, Phone, MapPin, Eye, EyeOff, Loader2, ArrowRight, Camera, X, Check,
  Tags, BellRing, Star, ShieldCheck, ShoppingBag, Store,
} from 'lucide-react';
import AuthShell from '../components/AuthShell';
import GoogleButton from '../components/GoogleButton';
import { toast } from '../components/Toast';

const KENYAN_COUNTIES = [
  "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo Marakwet", "Embu", "Garissa", 
  "Homa Bay", "Isiolo", "Kajiado", "Kakamega", "Kericho", "Kiambu", "Kilifi", 
  "Kirinyaga", "Kisii", "Kisumu", "Kitui", "Kwale", "Laikipia", "Lamu", "Machakos", 
  "Makueni", "Mandera", "Marsabit", "Meru", "Migori", "Mombasa", "Murang'a", 
  "Nairobi", "Nakuru", "Nandi", "Narok", "Nyamira", "Nyandarwa", "Nyeri", 
  "Samburu", "Siaya", "Taita Taveta", "Tana River", "Tharaka Nithi", "Trans Nzoia", 
  "Turkana", "Uasin Gishu", "Vihiga", "Wajir", "West Pokot"
].sort();

const MAX_IMAGE = 5 * 1024 * 1024;
const PHONE_RE = /^\+?[1-9]\d{1,14}$|^0[1-9]\d{8}$/; // same rule as the backend model

const FEATURES = [
  { Icon: MapPin, title: 'Trade close to home', text: 'Find and sell second-hand items with people in your own county.' },
  { Icon: BellRing, title: 'Price drop alerts', text: 'Watch any listing and get told the moment the price falls.' },
  { Icon: Star, title: 'Rated sellers', text: 'Buyer reviews and sold history help you choose who to trust.' },
  { Icon: Tags, title: 'Free to join', text: 'Both account types are free. No card needed.' },
];

const Panel = () => (
  <div>
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Join ProxiTrade
    </span>
    <h2 className="mt-5 text-3xl xl:text-4xl font-bold leading-tight tracking-tight text-white">
      Buy and sell second-hand, <span className="text-emerald-400">close to home.</span>
    </h2>
    <p className="mt-4 text-sm leading-relaxed text-slate-400">
      Create your account in a minute and start trading with people nearby.
    </p>
    <ul className="mt-6 space-y-4">
      {FEATURES.map(({ Icon, title, text }) => (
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
    <div className="mt-6 grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <ShoppingBag className="w-4 h-4 text-emerald-400" />
        <p className="mt-2 text-sm font-semibold text-slate-100">Casual</p>
        <p className="text-xs text-slate-400 leading-snug mt-1">Buy, save items to your watchlist and message sellers.</p>
      </div>
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
        <Store className="w-4 h-4 text-emerald-400" />
        <p className="mt-2 text-sm font-semibold text-slate-100">Pro</p>
        <p className="text-xs text-slate-400 leading-snug mt-1">Sell with a supplier profile and a chance to be featured.</p>
      </div>
    </div>
  </div>
);

// 0-4 score used by the strength bar
const strength = (pw) => {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 6) s += 1;
  if (pw.length >= 10) s += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s += 1;
  return Math.max(1, Math.min(4, s));
};
const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLOR = ['bg-slate-700', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 'bg-emerald-400'];

const REQUIRED = ['username', 'email', 'phoneNumber', 'location', 'password', 'confirm']; // every field except the photo; drives the fill bar

const Register = () => {
  const { user, register, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', phoneNumber: '', location: '', accountType: 'casual' });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState({});
  const fileRef = useRef(null);

  useEffect(() => { if (user) navigate('/', { replace: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const errors = useMemo(() => {
    const e = {};
    if (form.username.trim().length < 3) e.username = 'Username must be at least 3 characters.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email address.';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (!form.confirm) e.confirm = 'Please confirm your password.';
    else if (form.confirm !== form.password) e.confirm = 'Passwords do not match.';
    if (!form.phoneNumber.trim()) e.phoneNumber = 'Enter your phone number.';
    else if (!PHONE_RE.test(form.phoneNumber.replace(/[\s-]/g, ''))) e.phoneNumber = 'Use a valid number, e.g. 0712345678 or +254712345678.';
    if (!form.location) e.location = 'Choose your county.';
    return e;
  }, [form]);

  // fill bar: share of the required fields that are valid right now
  const filled = REQUIRED.filter((k) => !errors[k]).length;
  const pct = Math.round((filled / REQUIRED.length) * 100);

  const pickImage = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { toast.error('Please choose a JPG, PNG or WEBP image.', { title: 'Wrong image type' }); return; }
    if (file.size > MAX_IMAGE) { toast.error('That photo is larger than 5MB. Please pick a smaller one.', { title: 'Image too large' }); return; }
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };
  const clearImage = () => { setImage(null); setPreview(''); };

  const finish = (result, welcome) => {
    if (result.success) {
      toast.success(welcome, { title: 'Account ready' });
      navigate('/', { replace: true });
    } else {
      toast.error(result.message, { title: 'Sign up failed' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setTouched({ username: true, email: true, phoneNumber: true, location: true, password: true, confirm: true });
    const first = REQUIRED.map((k) => errors[k]).find(Boolean);
    if (first) { toast.error(first, { title: 'Check your details' }); return; }
    setBusy(true);
    try {
      const result = await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        phoneNumber: form.phoneNumber.replace(/[\s-]/g, ''),
        accountType: form.accountType,
        location: form.location,
        profileImage: image,
      });
      finish(result, 'Welcome to ProxiTrade. Your account has been created.');
    } finally { setBusy(false); }
  };

  const handleGoogle = async (credential) => {
    if (busy) return;
    setBusy(true);
    try {
      finish(await googleLogin(credential, { accountType: form.accountType, location: form.location || undefined }), 'Signed up with Google. Welcome to ProxiTrade.');
    } finally { setBusy(false); }
  };

  const score = strength(form.password);
  const field = 'w-full bg-slate-950 border rounded-lg py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 transition';
  const ok = 'border-slate-800 focus:border-emerald-500/60 focus:ring-emerald-500/20';
  const bad = 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20';
  const cls = (k) => `${field} ${touched[k] && errors[k] ? bad : ok}`;
  const Err = ({ k }) => (touched[k] && errors[k] ? <p className="mt-1.5 text-xs text-rose-400">{errors[k]}</p> : null);
  const label = 'block text-xs font-semibold text-slate-400 mb-1.5';
  const match = form.confirm && form.confirm === form.password;

  const TYPES = [
    { id: 'casual', title: 'Casual', text: 'Buy, save and chat', Icon: ShoppingBag },
    { id: 'pro', title: 'Pro', text: 'Sell with a supplier profile', Icon: Store },
  ];

  return (
    <AuthShell panelSide="left" active="register" panel={<Panel />}
      compact={{ badge: 'Join ProxiTrade', title: 'Buy and sell second-hand,', accent: 'close to home.', chips: [{ Icon: MapPin, text: 'Local trading' }, { Icon: BellRing, text: 'Price alerts' }, { Icon: Tags, text: 'Free to join' }] }}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Create your account</h1>
          <p className="mt-2 text-sm text-slate-400">Free to join. It takes less than a minute.</p>
        </div>

        {/* PROGRESS: fills as each required field becomes valid */}
        <div aria-label="Sign up progress">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span data-testid="count">{filled} of {REQUIRED.length} fields complete</span>
            <span data-testid="pct">{pct}% complete</span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-slate-800 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="space-y-4">
                <div>
                  <span className={label}>I want to join as</span>
                  <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
                    {TYPES.map(({ id, title, text, Icon }) => {
                      const active = form.accountType === id;
                      return (
                        <button key={id} type="button" role="radio" aria-checked={active}
                          onClick={() => setForm((f) => ({ ...f, accountType: id }))}
                          className={`relative text-left rounded-xl border p-3.5 transition cursor-pointer ${active ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/20' : 'border-slate-800 bg-slate-900/40 hover:border-slate-700'}`}>
                          <Icon className={`w-4 h-4 ${active ? 'text-emerald-400' : 'text-slate-500'}`} />
                          <p className="mt-2 text-sm font-semibold text-slate-100">{title}</p>
                          <p className="text-xs text-slate-400">{text}</p>
                          {active && <Check className="absolute top-3 right-3 w-4 h-4 text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <GoogleButton mode="signup" onCredential={handleGoogle} disabled={busy} />
                <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-slate-500">
                  <span className="flex-1 h-px bg-slate-800" /> or with email <span className="flex-1 h-px bg-slate-800" />
                </div>

                <div>
                  <label htmlFor="reg-username" className={label}>Username</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input id="reg-username" autoComplete="username" value={form.username} onChange={set('username')} onBlur={blur('username')} placeholder="e.g. nick_bravo" className={cls('username')} />
                  </div>
                  <Err k="username" />
                </div>
                <div>
                  <label htmlFor="reg-email" className={label}>Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input id="reg-email" type="email" autoComplete="email" value={form.email} onChange={set('email')} onBlur={blur('email')} placeholder="name@gmail.com" className={cls('email')} />
                  </div>
                  <Err k="email" />
                </div>

                <div>
                  <label htmlFor="reg-county" className={label}>County</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-500 pointer-events-none" />
                    <select id="reg-county" value={form.location} onChange={set('location')} onBlur={blur('location')} className={`${cls('location')} appearance-none cursor-pointer`}>
                      <option value="" className="bg-slate-900 text-slate-400">Select your county</option>
                      {KENYAN_COUNTIES.map((county) => (
                        <option key={county} value={`${county}, KE`} className="bg-slate-900 text-slate-100">{county} County</option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                      <svg className="fill-current h-4 w-4" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                    </div>
                  </div>
                  <Err k="location" />
                </div>
                <div>
                  <label htmlFor="reg-phone" className={label}>Phone number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input id="reg-phone" type="tel" autoComplete="tel" value={form.phoneNumber} onChange={set('phoneNumber')} onBlur={blur('phoneNumber')} placeholder="0712345678" className={cls('phoneNumber')} />
                  </div>
                  <Err k="phoneNumber" />
                </div>
                <div className="flex items-center gap-4 pt-1">
                  <button type="button" onClick={() => fileRef.current?.click()} aria-label="Add profile photo"
                    className="relative w-16 h-16 rounded-full border border-dashed border-slate-700 bg-slate-900/40 hover:border-emerald-500/60 flex items-center justify-center overflow-hidden text-slate-500 cursor-pointer shrink-0">
                    {preview ? <img src={preview} alt="Profile preview" className="w-full h-full object-cover" /> : <Camera className="w-5 h-5" />}
                  </button>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200">Profile photo <span className="text-slate-500 font-normal">(optional)</span></p>
                    <p className="text-xs text-slate-500">JPG, PNG or WEBP, up to 5MB.</p>
                    {preview && (
                      <button type="button" onClick={clearImage} className="mt-1 inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer">
                        <X className="w-3 h-3" /> Remove photo
                      </button>
                    )}
                  </div>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickImage} className="hidden" />
                </div>

                <div>
                  <label htmlFor="reg-password" className={label}>Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input id="reg-password" type={show ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={set('password')} onBlur={blur('password')} placeholder="At least 6 characters" className={`${cls('password')} pr-11`} />
                    <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1.5 p-1.5 rounded-md text-slate-500 hover:text-emerald-400 cursor-pointer">
                      {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-3" aria-live="polite">
                    <div className="flex-1 grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((i) => (
                        <span key={i} className={`h-1.5 rounded-full transition-colors ${form.password && i <= score ? STRENGTH_COLOR[score] : 'bg-slate-800'}`} />
                      ))}
                    </div>
                    <span className="text-xs text-slate-400 w-12 text-right">{form.password ? STRENGTH_LABEL[score] : ''}</span>
                  </div>
                  <Err k="password" />
                </div>
                <div>
                  <label htmlFor="reg-confirm" className={label}>Confirm password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input id="reg-confirm" type={show ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} onBlur={blur('confirm')} placeholder="Confirm password" className={`${cls('confirm')} pr-10`} />
                    {match && <Check className="absolute right-3 top-3 w-4 h-4 text-emerald-400" aria-label="Passwords match" />}
                  </div>
                  {form.confirm && (match
                    ? <p className="mt-1.5 text-xs text-emerald-400 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Passwords match</p>
                    : touched.confirm ? null : <p className="mt-1.5 text-xs text-slate-500">Passwords do not match yet</p>)}
                  <Err k="confirm" />
                </div>
                <p className="flex items-start gap-2 text-xs text-slate-500 leading-snug">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-slate-500" />
                  Your password is encrypted. By creating an account you agree to trade respectfully and follow our marketplace rules.
                </p>
          </div>

          <button type="submit" disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-semibold py-2.5 text-sm transition-colors cursor-pointer">
            {busy ? (<><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</>) : (<>Create account <ArrowRight className="w-4 h-4" /></>)}
          </button>
        </form>

        <p className="text-sm text-slate-400 text-center">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-emerald-400 hover:text-emerald-300">Sign in</Link>
        </p>
      </div>
    </AuthShell>
  );
};

export default Register;
