import { useEffect, useRef } from 'react';
import { X, Camera, BadgeCheck, Check, Trash2, AtSign, Mail } from 'lucide-react';

// Edit profile dialog (opened from the Home page: avatar menu, "Upgrade today" banner).
// Self-contained styles, so it follows the light / dark toggle through the same .pt-light class as the pages.
const CSS = `
.pm-back{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,.62);backdrop-filter:blur(4px)}
.pm{--card:#0E1826;--card2:#0b1420;--field:#09111d;--line:rgba(148,163,184,.22);--line2:rgba(148,163,184,.12);--text:#f1f5f9;--muted:#9fb0c3;--soft:#6f8197;--g:#10b981;--g-hi:#34d399;--g-ink:#04201a;--g-soft:rgba(16,185,129,.12);--g-line:rgba(52,211,153,.45);--rose:#fb7185;--rose-soft:rgba(244,63,94,.12);
 width:100%;max-width:30rem;max-height:calc(100vh - 32px);overflow-y:auto;background:var(--card);color:var(--text);border:1px solid var(--line);border-radius:18px;box-shadow:0 30px 80px -24px rgba(0,0,0,.7);font-family:inherit}
.pt-light .pm{--card:#ffffff;--card2:#f4f8f6;--field:#ffffff;--line:#d9e4df;--line2:#e6eeea;--text:#0f1f1b;--muted:#46605a;--soft:#7b8f88;--g:#0ea371;--g-hi:#0c8c62;--g-ink:#fff;--g-soft:#e7f7f0;--g-line:rgba(14,163,113,.5);--rose:#e11d48;--rose-soft:#ffe4e9;box-shadow:0 30px 70px -28px rgba(15,31,27,.35)}
.pm *{box-sizing:border-box}
.pm button,.pm input{font:inherit}
.pm-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:20px 22px 16px;border-bottom:1px solid var(--line)}
.pm-h h3{font-size:19px;font-weight:800;letter-spacing:-.01em}
.pm-h p{margin-top:3px;font-size:13.5px;color:var(--muted)}
.pm-x{width:34px;height:34px;flex:none;border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--muted);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.pm-x:hover{color:var(--text);border-color:var(--g-line)}
.pm-b{padding:20px 22px;display:grid;gap:18px}
.pm-err{padding:10px 12px;border-radius:10px;background:var(--rose-soft);color:var(--rose);font-size:13.5px;border:1px solid color-mix(in srgb,var(--rose) 35%,transparent)}
.pm-av{display:flex;align-items:center;gap:16px}
.pm-av-pic{position:relative;width:84px;height:84px;flex:none}
.pm-av-img{width:100%;height:100%;border-radius:999px;overflow:hidden;background:var(--g-soft);border:2.5px solid var(--g);display:flex;align-items:center;justify-content:center;color:var(--g-hi);font-weight:800;font-size:26px}
.pm-av-img img{width:100%;height:100%;object-fit:cover}
.pm-cam{position:absolute;right:-2px;bottom:-2px;width:30px;height:30px;border-radius:999px;background:var(--g);color:var(--g-ink);border:3px solid var(--card);display:flex;align-items:center;justify-content:center;cursor:pointer}
.pm-cam:focus-within{outline:2px solid var(--g);outline-offset:2px}
.pm-cam input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.pm-av-t b{display:block;font-size:14.5px}
.pm-av-t span{display:block;margin-top:2px;font-size:12.5px;color:var(--muted)}
.pm-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.pm-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 13px;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;border:1px solid var(--line);background:var(--card2);color:var(--text);position:relative}
.pm-btn:hover{border-color:var(--g-line);color:var(--g-hi)}
.pm-btn.del:hover{border-color:var(--rose);color:var(--rose)}
.pm-btn input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}
.pm-btn:focus-within,.pm-btn:focus-visible,.pm-x:focus-visible,.pm-in:focus-visible,.pm-tier:focus-within{outline:2px solid var(--g);outline-offset:2px}
.pm-lbl{display:block;margin-bottom:7px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}
.pm-field{position:relative}
.pm-field svg{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.pm-in{width:100%;height:46px;padding:0 14px 0 40px;border-radius:12px;border:1px solid var(--line);background:var(--field);color:var(--text);font-size:15px}
.pm-in::placeholder{color:var(--soft)}
.pm-tiers{display:grid;gap:10px}
@media(min-width:480px){.pm-tiers{grid-template-columns:1fr 1fr}}
.pm-tier{position:relative;display:block;padding:14px;border-radius:14px;border:1.5px solid var(--line);background:var(--card2);cursor:pointer}
.pm-tier:hover{border-color:var(--g-line)}
.pm-tier.on{border-color:var(--g);background:var(--g-soft)}
.pm-tier input{position:absolute;opacity:0;pointer-events:none}
.pm-tier-t{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:800;font-size:14.5px}
.pm-dot{width:18px;height:18px;border-radius:999px;border:1.5px solid var(--soft);display:flex;align-items:center;justify-content:center;color:transparent;flex:none}
.pm-tier.on .pm-dot{background:var(--g);border-color:var(--g);color:var(--g-ink)}
.pm-tier ul{list-style:none;margin:9px 0 0;padding:0;display:grid;gap:5px;font-size:12.5px;color:var(--muted)}
.pm-tier li{display:flex;gap:6px;align-items:flex-start}
.pm-tier li svg{flex:none;margin-top:2px;color:var(--g-hi)}
.pm-f{display:flex;gap:10px;justify-content:flex-end;padding:16px 22px;border-top:1px solid var(--line)}
.pm-f .pm-btn{min-height:44px;padding:0 20px;font-size:14px}
.pm-save{background:var(--g);color:var(--g-ink);border-color:var(--g)}
.pm-save:hover:not(:disabled){filter:brightness(1.07);color:var(--g-ink)}
.pm-save:disabled{opacity:.5;cursor:not-allowed}
@media(max-width:480px){.pm-f .pm-btn{flex:1}.pm-av{align-items:flex-start}}
`;

const initialsOf = (n) => (n ? String(n).split(/[\s_]+/).filter(Boolean).map((p) => p[0]).join('').toUpperCase().slice(0, 2) : 'ME');

export default function EditProfileModal({
  open, onClose, form, setForm, initial, avatarPreview, avatarFile,
  onAvatarChange, onAvatarReset, onSubmit, loading, error,
}) {
  const firstRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const t = setTimeout(() => firstRef.current?.focus(), 30);
    return () => { document.removeEventListener('keydown', onKey); clearTimeout(t); };
  }, [open, onClose]);

  if (!open) return null;

  const dirty = Boolean(avatarFile)
    || form.username.trim() !== (initial.username || '')
    || form.email.trim() !== (initial.email || '')
    || form.role !== initial.role;

  const tiers = [
    { key: 'Casual', title: 'Casual', perks: ['Free forever', 'Up to 5 active listings', 'Chat and local pickup'] },
    { key: 'Pro', title: 'Pro Supplier', perks: ['Verified Supplier badge', 'Unlimited listings', 'Shown in Featured Suppliers'] },
  ];

  return (
    <div className="pm-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <style>{CSS}</style>
      <div className="pm" role="dialog" aria-modal="true" aria-labelledby="pm-title">
        <div className="pm-h">
          <div>
            <h3 id="pm-title">Edit profile</h3>
            <p>Update how you appear on ProxiTrade.</p>
          </div>
          <button type="button" className="pm-x" onClick={onClose} aria-label="Close"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="pm-b">
            {error && <div role="alert" className="pm-err">{error}</div>}

            <div className="pm-av">
              <div className="pm-av-pic">
                <div className="pm-av-img">
                  {avatarPreview ? <img src={avatarPreview} alt="Profile preview" /> : initialsOf(form.username)}
                </div>
                <label className="pm-cam" title="Change photo">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <input type="file" accept="image/*" onChange={onAvatarChange} aria-label="Choose a profile photo" />
                </label>
              </div>
              <div className="pm-av-t">
                <b>Profile photo</b>
                <span>A clear face or shop logo builds trust with buyers.</span>
                <div className="pm-row">
                  <label className="pm-btn">
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" /> Change photo
                    <input type="file" accept="image/*" onChange={onAvatarChange} aria-label="Change profile photo" />
                  </label>
                  {avatarFile && (
                    <button type="button" className="pm-btn del" onClick={onAvatarReset}><Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Undo</button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="pm-lbl" htmlFor="pm-user">Username</label>
              <div className="pm-field">
                <AtSign className="w-4 h-4" aria-hidden="true" />
                <input id="pm-user" ref={firstRef} className="pm-in" type="text" required autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="your_username" />
              </div>
            </div>

            <div>
              <label className="pm-lbl" htmlFor="pm-mail">Email</label>
              <div className="pm-field">
                <Mail className="w-4 h-4" aria-hidden="true" />
                <input id="pm-mail" className="pm-in" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
              </div>
            </div>

            <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
              <legend className="pm-lbl">Account type</legend>
              <div className="pm-tiers" role="radiogroup" aria-label="Account type">
                {tiers.map((t) => {
                  const on = form.role === t.key;
                  return (
                    <label key={t.key} className={`pm-tier ${on ? 'on' : ''}`}>
                      <input type="radio" name="pm-tier" value={t.key} checked={on} onChange={() => setForm({ ...form, role: t.key })} />
                      <span className="pm-tier-t">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>{t.key === 'Pro' && <BadgeCheck className="w-4 h-4" style={{ color: 'var(--g)' }} aria-hidden="true" />}{t.title}</span>
                        <span className="pm-dot"><Check className="w-3 h-3" strokeWidth={3.5} aria-hidden="true" /></span>
                      </span>
                      <ul>{t.perks.map((p) => <li key={p}><Check className="w-3.5 h-3.5" aria-hidden="true" />{p}</li>)}</ul>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="pm-f">
            <button type="button" className="pm-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="pm-btn pm-save" disabled={loading || !dirty}>{loading ? 'Saving...' : 'Save changes'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
