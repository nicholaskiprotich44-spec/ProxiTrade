// Styles for the supplier profile page (pages/SupplierProfile.jsx).
// Colours are CSS variables, so the light / dark switch is instant and matches the Home page.
export const SP_CSS = `
.sp{--bg:#070d18;--card:#0E1826;--card2:#0b1420;--line:rgba(148,163,184,.2);--line2:rgba(148,163,184,.12);--text:#f1f5f9;--muted:#9fb0c3;--soft:#6f8197;--g:#10b981;--g-hi:#34d399;--g-ink:#04201a;--g-soft:rgba(16,185,129,.14);--g-line:rgba(52,211,153,.45);--amber:#fbbf24;--rose:#fb7185;--field:#09111d;--navbg:rgba(7,13,24,.88);--sh:0 1px 2px rgba(0,0,0,.35);--cov1:#04281f;--cov2:#0a6a4d;--cov3:#0d1b2a;--ring:#0E1826}
.pt-light .sp{--bg:#f1f5f3;--card:#ffffff;--card2:#f6f9f8;--line:#d9e4df;--line2:#e6eeea;--text:#0f1f1b;--muted:#46605a;--soft:#7b8f88;--g:#0ea371;--g-hi:#0c8c62;--g-ink:#ffffff;--g-soft:#e7f7f0;--g-line:rgba(14,163,113,.5);--amber:#b45309;--rose:#be123c;--field:#ffffff;--navbg:rgba(241,245,243,.92);--sh:0 1px 2px rgba(15,31,27,.05),0 10px 24px -18px rgba(15,31,27,.25);--cov1:#0b6b4d;--cov2:#2cb585;--cov3:#a9e0c8;--ring:#ffffff}
.sp{background:var(--bg);color:var(--text);min-height:100vh;font-family:inherit}
.sp *{box-sizing:border-box}
.sp button{font:inherit;color:inherit}

.sp-bar{position:sticky;top:0;z-index:40;background:var(--navbg);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.sp-bar-in{max-width:72rem;margin:0 auto;padding:0 16px;height:60px;display:flex;align-items:center;gap:14px}
@media(min-width:640px){.sp-bar-in{padding:0 24px}}
.sp-sep{width:1px;height:26px;background:var(--line);flex:none}
:where(.sp-btn){display:inline-flex}
.sp-btn{align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 16px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;border:1px solid transparent;transition:filter .15s,border-color .15s,transform .1s,background .15s}
.sp-btn:active{transform:scale(.985)}
.sp-btn:disabled{opacity:.55;cursor:not-allowed}
.sp-btn-primary{background:var(--g);color:var(--g-ink)}
.sp-btn-primary:hover:not(:disabled){filter:brightness(1.07)}
.sp-btn-ghost{background:var(--card);border-color:var(--line);color:var(--text)}
.sp-btn-ghost:hover:not(:disabled){border-color:var(--g-line)}
.sp-btn-danger{background:#e11d48;color:#fff}
.sp-btn-sm{min-height:36px;padding:0 12px;font-size:13px}
.sp-iconbtn{width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;border:1px solid var(--line);background:var(--card);cursor:pointer;color:var(--muted)}
.sp-iconbtn:hover{border-color:var(--g-line);color:var(--text)}
.sp-btn:focus-visible,.sp-iconbtn:focus-visible,.sp-tab:focus-visible,.sp-pill:focus-visible,.sp-stat:focus-visible,.sp-star:focus-visible{outline:2px solid var(--g);outline-offset:2px}

.sp-main{max-width:72rem;margin:0 auto;padding:24px 16px 64px}
@media(min-width:640px){.sp-main{padding:32px 24px 72px}}
.sp-card{background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh);overflow:hidden}
.sp-cover{position:relative;height:120px;background:linear-gradient(105deg,var(--cov1) 0%,var(--cov2) 55%,var(--cov3) 100%)}
@media(min-width:640px){.sp-cover{height:152px}}
.sp-cover::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.06) 0 2px,transparent 2px 22px);mask-image:linear-gradient(90deg,transparent,#000 40%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 40%,transparent)}
.sp-head{position:relative;padding:0 20px 20px}
@media(min-width:640px){.sp-head{padding:0 28px 24px}}
.sp-ava{position:relative;display:inline-block;margin-top:-48px}
.sp-ava-in{width:96px;height:96px;border-radius:999px;background:var(--card2);border:4px solid var(--ring);overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:28px;color:var(--g-hi);box-shadow:0 8px 24px -10px rgba(0,0,0,.45)}
.sp-ava-in img{width:100%;height:100%;object-fit:cover}
.sp-ava-v{position:absolute;right:2px;bottom:4px;width:26px;height:26px;border-radius:999px;background:var(--g);color:var(--g-ink);border:3px solid var(--ring);display:flex;align-items:center;justify-content:center}
.sp-name{font-size:clamp(22px,3vw,28px);font-weight:800;letter-spacing:-.015em;display:flex;align-items:center;gap:8px;word-break:break-word}
.sp-badges{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.sp-tag{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:4px 10px;border-radius:999px;border:1px solid var(--line);color:var(--muted);background:var(--card2)}
.sp-tag.pro{background:var(--g-soft);border-color:var(--g-line);color:var(--g-hi)}
.sp-tag.ver{text-transform:none;letter-spacing:0;font-size:12px;font-weight:700;background:transparent;border-color:transparent;color:var(--g-hi);padding-left:2px}
.sp-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin-top:12px;font-size:13px;color:var(--muted)}
.sp-meta span{display:inline-flex;align-items:center;gap:6px}
.sp-meta svg{color:var(--soft)}
.sp-actions{display:flex;align-items:center;gap:10px}

.sp-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px solid var(--line)}
@media(min-width:640px){.sp-stats{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:1024px){.sp-stats{grid-template-columns:repeat(5,minmax(0,1fr))}}
.sp-stat{display:flex;flex-direction:column;gap:3px;text-align:left;padding:18px 20px;background:transparent;border:0;border-right:1px solid var(--line2);border-bottom:1px solid var(--line2);min-width:0}
.sp-stat:last-child{grid-column:span 2}
@media(min-width:640px){.sp-stat:last-child{grid-column:auto}}
@media(min-width:1024px){.sp-stat{border-bottom:0}.sp-stat:last-child{border-right:0}}
button.sp-stat{cursor:pointer}
button.sp-stat:hover{background:var(--card2)}
.sp-stat b{font-size:22px;font-weight:800;display:flex;align-items:center;gap:6px;letter-spacing:-.01em}
.sp-stat .l{font-size:12.5px;color:var(--muted);font-weight:500}
.sp-stat .s{font-size:11.5px;color:var(--soft)}
.sp-stat .s.up{color:var(--g-hi);font-weight:600}

.sp-tabs{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--line);margin-top:28px}
.sp-tabs::-webkit-scrollbar{display:none}
.sp-tab{position:relative;background:none;border:0;cursor:pointer;padding:12px 14px;font-size:14.5px;font-weight:500;color:var(--muted);white-space:nowrap}
.sp-tab:hover{color:var(--text)}
.sp-tab[aria-selected=true]{color:var(--text);font-weight:700}
.sp-tab[aria-selected=true]::after{content:"";position:absolute;left:10px;right:10px;bottom:-1px;height:2px;border-radius:2px;background:var(--g)}
.sp-pills{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0}
.sp-pill{display:inline-flex;align-items:center;height:34px;padding:0 14px;border-radius:999px;background:var(--card);border:1px solid var(--line);font-size:13px;font-weight:500;color:var(--text);cursor:pointer}
.sp-pill:hover{border-color:var(--g-line)}
.sp-pill[aria-pressed=true]{background:var(--g);border-color:var(--g);color:var(--g-ink);font-weight:700}
.sp-empty{display:flex;flex-direction:column;align-items:center;text-align:center;padding:40px 20px 44px;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh)}
.sp-empty h3{font-size:17px;font-weight:800;margin-top:10px}
.sp-empty p{font-size:14px;color:var(--muted);margin-top:6px;max-width:30rem;line-height:1.5}
.sp-panel{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px;box-shadow:var(--sh)}
.sp-h4{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.sp-in{width:100%;background:var(--field);border:1px solid var(--line);border-radius:10px;color:var(--text);font:inherit;font-size:14px;padding:12px 14px;outline:0;line-height:1.5;resize:vertical}
.sp-in:focus{border-color:var(--g);box-shadow:0 0 0 3px var(--g-soft)}
.sp-in::placeholder{color:var(--soft)}
.sp-star{background:none;border:0;padding:2px;cursor:pointer;border-radius:6px}
.sp-bar1{height:8px;border-radius:4px;background:var(--line2);overflow:hidden;flex:1}
.sp-bar1 i{display:block;height:100%;background:#f59e0b;border-radius:4px;transition:width .5s}
.sp-vbadge{display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--g-hi);background:var(--g-soft);border:1px solid var(--g-line);padding:2px 6px;border-radius:6px}
.sp-modal{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,.7);backdrop-filter:blur(4px)}
.sp-modal-box{width:100%;max-width:380px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:22px}
@media(prefers-reduced-motion:reduce){.sp *{transition:none!important}}
@media(max-width:1023px){.sp-bar-in{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px}.sp-bar-in>.sp-sep,.sp-bar-in>.sl-crumb{display:none}.sp-bar-in>.sp-btn{justify-self:start}.sp-bar-in>.sp-iconbtn{justify-self:end;margin-left:0}}
`;
