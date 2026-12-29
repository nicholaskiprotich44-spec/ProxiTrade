// Styles for the Marketplace page (pages/Marketplace.jsx) and the Featured Suppliers section.
// Colours are CSS variables, so the light / dark switch is instant.
const VARS_DARK = `--bg:#070d18;--card:#0E1826;--card2:#0b1420;--field:#09111d;--line:rgba(148,163,184,.2);--line2:rgba(148,163,184,.12);--text:#f1f5f9;--muted:#9fb0c3;--soft:#6f8197;--g:#10b981;--g-hi:#34d399;--g-ink:#04201a;--g-soft:rgba(16,185,129,.14);--g-line:rgba(52,211,153,.45);--amber:#fbbf24;--amber-bg:rgba(245,158,11,.16);--sh:0 1px 2px rgba(0,0,0,.35)`;
const VARS_LIGHT = `--bg:#f1f5f3;--card:#ffffff;--card2:#f4f8f6;--field:#ffffff;--line:#d9e4df;--line2:#e6eeea;--text:#0f1f1b;--muted:#46605a;--soft:#7b8f88;--g:#0ea371;--g-hi:#0c8c62;--g-ink:#ffffff;--g-soft:#e7f7f0;--g-line:rgba(14,163,113,.5);--amber:#b45309;--amber-bg:#fdecc8;--sh:0 1px 2px rgba(15,31,27,.05),0 10px 24px -18px rgba(15,31,27,.25)`;

export const MK_CSS = `
.mk,.fs{${VARS_DARK}}
.pt-light .mk,.pt-light .fs{${VARS_LIGHT}}
.mk{background:var(--bg);color:var(--text);min-height:100vh}
.mk *,.fs *{box-sizing:border-box}
.mk button,.fs button,.mk input,.mk select{font:inherit}
.mk-wrap{max-width:80rem;margin:0 auto;padding:20px 16px 64px}
@media(min-width:640px){.mk-wrap{padding:28px 24px 72px}}
:where(.mk-btn,.fs-btn){display:inline-flex}
.mk-btn,.fs-btn{align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 16px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;border:1px solid transparent;transition:filter .15s,border-color .15s,transform .1s;color:inherit;text-decoration:none}
.mk-btn:active,.fs-btn:active{transform:scale(.985)}
.mk-btn-ghost,.fs-btn-ghost{background:var(--g-soft);border-color:var(--g-line);color:var(--g-hi)}
.mk-btn-ghost:hover,.fs-btn-ghost:hover{filter:brightness(1.08)}
.mk-btn-primary,.fs-btn-primary{background:var(--g);color:var(--g-ink)}
.mk-btn-primary:hover,.fs-btn-primary:hover{filter:brightness(1.07)}
.mk-btn-sm{min-height:36px;padding:0 12px;font-size:13px}
.mk-btn:focus-visible,.fs-btn:focus-visible,.mk-pill:focus-visible,.mk-card:focus-visible,.mk input:focus-visible,.mk select:focus-visible,.fs-card:focus-visible{outline:2px solid var(--g);outline-offset:2px}

.mk-top{display:grid;gap:14px;align-items:center;padding-bottom:20px;border-bottom:1px solid var(--line);grid-template-columns:minmax(0,1fr)}
.mk-top .mk-titlebox{min-width:0}
.mk-loc .mk-btn{max-width:100%}
@media(min-width:900px){.mk-top{grid-template-columns:minmax(0,1fr) auto}.mk-top .mk-titlebox{text-align:left}.mk-top .mk-loc{justify-self:end}}
.mk-title{font-size:clamp(24px,3.6vw,34px);font-weight:800;letter-spacing:.01em;text-transform:uppercase;line-height:1.1}
.mk-title b{color:var(--g)}
.mk-sub{margin-top:6px;color:var(--muted);font-size:14.5px}
.mk-loc{display:flex;align-items:center;gap:12px;font-size:13.5px;color:var(--muted)}
.mk-layout{display:grid;gap:22px;margin-top:24px;grid-template-columns:minmax(0,1fr)}
@media(min-width:1024px){.mk-layout{grid-template-columns:290px minmax(0,1fr);gap:28px}}
.mk-side{background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh);padding:18px;align-self:start}
@media(min-width:1024px){.mk-side{position:sticky;top:16px}}
.mk-side.closed{display:none}
@media(min-width:1024px){.mk-side.closed{display:block}}
.mk-ftoggle{display:inline-flex}
@media(min-width:1024px){.mk-ftoggle{display:none!important}}
.mk-side-h{display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:16px;font-weight:800;font-size:14px;letter-spacing:.03em;text-transform:uppercase}
.mk-side-h span{display:flex;align-items:center;gap:8px}
.mk-reset{white-space:nowrap;background:none;border:0;display:inline-flex;align-items:center;gap:5px;color:var(--g-hi);font-size:13.5px;font-weight:600;cursor:pointer;text-transform:none;letter-spacing:0}
.mk-reset:hover{text-decoration:underline}
.mk-fg{margin-bottom:18px}
.mk-fg label.l,.mk-fg .l{display:block;font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.mk-in{width:100%;height:42px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--field);color:var(--text);font-size:14px}
.mk-in::placeholder{color:var(--soft)}
.mk-in:disabled{opacity:.5;cursor:not-allowed}
.mk-in-ic{position:relative}
.mk-in-ic svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.mk-in-ic .mk-in{padding-left:36px}
.mk-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mk-warn{display:flex;gap:6px;align-items:center;margin-top:8px;font-size:12px;color:var(--amber)}
.mk-conds{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}
.mk-chk{display:flex;align-items:center;gap:9px;font-size:14px;color:var(--muted);cursor:pointer}
.mk-chk input{appearance:none;-webkit-appearance:none;width:18px;height:18px;border-radius:5px;border:1.5px solid var(--line);background:var(--field);display:grid;place-content:center;flex:none;cursor:pointer;margin:0}
.mk-chk input:checked{background:var(--g);border-color:var(--g)}
.mk-chk input:checked::after{content:"";width:5px;height:9px;border:solid var(--g-ink);border-width:0 2px 2px 0;transform:rotate(45deg) translate(-1px,-1px)}
.mk-chk.on{color:var(--text)}
.mk-pills{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 10px;margin:0 -2px;scrollbar-width:thin}
.mk-pill{flex:none;height:38px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--text);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}
.mk-pill em{font-style:normal;color:var(--soft);font-weight:500;margin-left:4px}
.mk-pill:hover{border-color:var(--g-line)}
.mk-pill[aria-pressed=true]{background:var(--g);border-color:var(--g);color:var(--g-ink)}
.mk-pill[aria-pressed=true] em{color:var(--g-ink);opacity:.8}
.mk-grid{display:grid;gap:18px;margin-top:6px;grid-template-columns:minmax(0,1fr)}
@media(min-width:640px){.mk-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1280px){.mk-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.mk-card{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh);overflow:hidden;cursor:pointer;transition:transform .15s,border-color .15s;min-width:0}
.mk-card:hover{transform:translateY(-2px);border-color:var(--g-line)}
.mk-img{position:relative;aspect-ratio:4/3;background:var(--card2);overflow:hidden;display:flex;align-items:center;justify-content:center;color:var(--soft)}
.mk-img img{width:100%;height:100%;object-fit:cover;transition:transform .3s,opacity .25s}
.mk-card:hover .mk-img img{transform:scale(1.04)}
.mk-img .sh{position:absolute;inset:0;background:var(--card2);animation:mkp 1.2s ease-in-out infinite}
@keyframes mkp{50%{opacity:.55}}
.mk-cond{position:absolute;top:10px;left:10px;font-size:12px;font-weight:700;padding:4px 11px;border-radius:999px;background:rgba(255,255,255,.92);color:#0f1f1b;box-shadow:0 1px 3px rgba(0,0,0,.18)}
.mk-cond.new{background:#f59e0b;color:#1f1300}
.mk-more{position:absolute;bottom:10px;right:10px;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:rgba(7,13,24,.7);color:#fff}
.mk-body{display:flex;flex-direction:column;gap:12px;padding:16px 18px 16px;flex:1}
.mk-cat{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--g-hi)}
.mk-name{font-size:19px;font-weight:700;letter-spacing:-.01em;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mk-desc{font-size:14px;line-height:1.5;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.9em}
.mk-price{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid var(--line2);border-radius:12px;background:var(--card2)}
.mk-price small{display:block;white-space:nowrap;font-size:11px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:var(--muted)}
.mk-price b{display:block;white-space:nowrap;margin-top:2px;font-size:18px;font-weight:800;color:var(--g-hi);letter-spacing:-.01em}
.mk-price .o{text-align:right;padding-left:12px;border-left:1px solid var(--line)}
.mk-price .o b{font-size:14px;font-weight:500;color:var(--muted);text-decoration:line-through}
.mk-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;border-top:1px solid var(--line2);padding-top:12px;margin-top:auto;font-size:13px;color:var(--muted)}
.mk-foot span{display:inline-flex;align-items:center;gap:6px;min-width:0}
.mk-foot svg{color:var(--soft);flex:none}
.mk-foot .near{color:var(--g-hi);font-weight:700}
.mk-empty{margin-top:8px;border:1px dashed var(--line);border-radius:16px;padding:64px 16px;text-align:center;color:var(--muted)}
.mk-skel{height:380px;border-radius:16px;background:var(--card);border:1px solid var(--line);animation:mkp 1.2s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.mk-card,.mk-img img{transition:none}.mk-skel,.mk-img .sh{animation:none}}

/* Featured suppliers (Home section) */
.fs{background:transparent;color:var(--text);padding:40px 16px}
.fs-in{max-width:72rem;margin:0 auto}
@media(min-width:640px){.fs{padding-left:24px;padding-right:24px}}
.fs-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;padding-bottom:20px;border-bottom:1px solid var(--line)}
.fs-head h2{font-size:clamp(26px,3.4vw,36px);font-weight:800;letter-spacing:-.02em}
.fs-head h2 b{color:var(--g)}
.fs-head p{margin-top:6px;color:var(--muted);font-size:15px}
.fs-grid{display:grid;gap:18px;margin-top:24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),290px));justify-content:center}
.fs-card{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:20px 18px 18px;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh);cursor:pointer;transition:transform .15s,border-color .15s;min-width:0}
.fs-card:hover{transform:translateY(-2px);border-color:var(--g-line)}
.fs-ava{position:relative;width:84px;height:84px;border-radius:999px;border:2.5px solid var(--g);padding:3px;margin-bottom:2px}
.fs-ava-in{width:100%;height:100%;border-radius:999px;overflow:hidden;background:var(--card2);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:24px;color:var(--g-hi)}
.fs-ava-in img{width:100%;height:100%;object-fit:cover}
.fs-ava-v{position:absolute;right:-3px;bottom:0;width:26px;height:26px;border-radius:999px;background:var(--g);color:var(--g-ink);border:2.5px solid var(--card);display:flex;align-items:center;justify-content:center}
.fs-name{font-size:18px;font-weight:800;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fs-tags{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.fs-tag{font-size:11.5px;font-weight:700;padding:3px 11px;border-radius:999px}
.fs-tag.pro{background:#fbbf24;color:#2b1b00}
.fs-tag.ver{background:var(--g-soft);color:var(--g-hi)}
.fs-loc{display:flex;align-items:center;gap:5px;color:var(--muted);font-size:13.5px}
.fs-stats{display:grid;grid-template-columns:repeat(3,1fr);width:100%;margin:6px 0 2px;padding:10px 2px;border-radius:10px;background:var(--card2);border:1px solid var(--line2)}
.fs-stats div{display:flex;flex-direction:column;align-items:center;gap:1px;border-right:1px solid var(--line);font-size:12px;color:var(--muted);min-width:0}
.fs-stats div:last-child{border-right:0}
.fs-stats b{display:flex;align-items:center;gap:4px;font-size:14.5px;color:var(--text)}
.fs-stats svg{color:var(--amber);width:14px;height:14px}
.fs-stats .bx svg{color:var(--soft)}
.fs-go{width:100%;min-height:40px;margin-top:4px;font-size:13.5px}
.fs-skel{height:300px;border-radius:16px;background:var(--card);border:1px solid var(--line);animation:mkp 1.2s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.fs-card{transition:none}.fs-skel{animation:none}}
.mk-bar{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;padding-bottom:14px}
.mk-iconbtn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--soft);cursor:pointer}
.mk-iconbtn:hover{color:var(--g-hi);border-color:var(--g-line)}
.mk-home{display:none}
`;
