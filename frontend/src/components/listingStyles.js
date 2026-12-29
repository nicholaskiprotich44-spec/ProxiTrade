// Styles for the Create New Listing page (pages/UploadForm.jsx).
// Colours are CSS variables, so the light / dark switch is instant and matches the Home page.
export const UF_CSS = `
.uf{--bg:#070d18;--card:#0E1826;--card2:#0b1420;--line:rgba(148,163,184,.2);--line2:rgba(148,163,184,.12);--text:#f1f5f9;--muted:#9fb0c3;--soft:#6f8197;--g:#10b981;--g-hi:#34d399;--g-ink:#04201a;--g-soft:rgba(16,185,129,.14);--g-line:rgba(52,211,153,.45);--amber:#fbbf24;--rose:#fb7185;--field:#09111d;--navbg:rgba(7,13,24,.88);--sh:0 1px 2px rgba(0,0,0,.35);--map:#0c1626}
.pt-light .uf{--bg:#f1f5f3;--card:#ffffff;--card2:#f6f9f8;--line:#d9e4df;--line2:#e6eeea;--text:#0f1f1b;--muted:#46605a;--soft:#7b8f88;--g:#0ea371;--g-hi:#0c8c62;--g-ink:#ffffff;--g-soft:#e7f7f0;--g-line:rgba(14,163,113,.5);--amber:#b45309;--rose:#be123c;--field:#ffffff;--navbg:rgba(241,245,243,.92);--sh:0 1px 2px rgba(15,31,27,.05),0 10px 24px -18px rgba(15,31,27,.25);--map:#e9f0ed}
.uf{background:var(--bg);color:var(--text);min-height:100vh;font-family:inherit}
.uf *{box-sizing:border-box}
.uf button{font:inherit;color:inherit}
.uf-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}

/* top bar */
.uf-bar{position:sticky;top:0;z-index:40;background:var(--navbg);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.uf-bar-in{max-width:76rem;margin:0 auto;padding:0 16px;height:64px;display:flex;align-items:center;gap:14px}
@media(min-width:640px){.uf-bar-in{padding:0 24px}}
.uf-sep{width:1px;height:26px;background:var(--line);flex:none}
.uf-crumb{display:none;align-items:center;gap:8px;font-size:14px;color:var(--soft);white-space:nowrap}
.uf-crumb b{color:var(--text);font-weight:600}
@media(min-width:1360px){.uf-crumb{display:flex}}

/* buttons */
:where(.uf-btn,.uf-user){display:inline-flex}
.uf-btn{align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 16px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;border:1px solid transparent;transition:filter .15s,border-color .15s,transform .1s,background .15s}
.uf-btn:active{transform:scale(.985)}
.uf-btn:disabled{opacity:.55;cursor:not-allowed}
.uf-btn-primary{background:var(--g);color:var(--g-ink)}
.uf-btn-primary:hover:not(:disabled){filter:brightness(1.07)}
.uf-btn-pro{background:#f59e0b;color:#1f1300}
.uf-btn-ghost{background:var(--card);border-color:var(--line);color:var(--text)}
.uf-btn-ghost:hover:not(:disabled){border-color:var(--g-line)}
.uf-btn-sm{min-height:36px;padding:0 12px;font-size:13px}
.uf-btn-lg{min-height:48px;padding:0 22px;font-size:15px;border-radius:12px}
.uf-btn:focus-visible,.uf-seg button:focus-visible,.uf-chip:focus-visible,.uf-slot:focus-visible,.uf-link:focus-visible{outline:2px solid var(--g);outline-offset:2px}
.uf-link{color:var(--g-hi);font-weight:600;font-size:13px;cursor:pointer;background:none;border:0;padding:2px;border-radius:6px}
.uf-link:hover{text-decoration:underline}
.uf-iconbtn{width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid var(--line);background:var(--card);cursor:pointer;color:var(--muted)}
.uf-iconbtn:hover{border-color:var(--g-line);color:var(--text)}
.uf-user{align-items:center;gap:10px;min-height:40px;padding:4px 12px 4px 5px;border-radius:12px;border:1px solid var(--line);background:var(--card);cursor:pointer;font-size:13.5px;font-weight:600;max-width:190px}
.uf-user:hover{border-color:var(--g-line)}
.uf-user{padding-right:5px}
.uf-uname{display:none}
@media(min-width:1360px){.uf-uname{display:inline}.uf-user{padding-right:14px}}
.uf-ava{width:30px;height:30px;border-radius:999px;background:var(--g-soft);color:var(--g-hi);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;overflow:hidden;flex:none}
.uf-ava img{width:100%;height:100%;object-fit:cover}

/* stepper */
.uf-steps{display:none;align-items:center;gap:0;margin:0 auto}
@media(min-width:1200px){.uf-steps{display:flex}}
.uf-step{white-space:nowrap;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;color:var(--soft);font-weight:500;background:none;border:0;cursor:default;padding:0}
.uf-step .dot{width:12px;height:12px;border-radius:999px;border:2px solid var(--line);background:var(--card);display:flex;align-items:center;justify-content:center;transition:all .2s}
.uf-step.on{color:var(--text);font-weight:700}
.uf-step.on .dot{border-color:var(--g);background:var(--g);box-shadow:0 0 0 4px var(--g-soft)}
.uf-step.done{color:var(--muted)}
.uf-step.done .dot{border-color:var(--g);background:var(--g)}
.uf-stepline{width:44px;height:2px;background:var(--line);margin:0 8px 18px;border-radius:2px;transition:background .2s}
.uf-stepline.done{background:var(--g)}
.uf-mini{display:block;height:3px;background:var(--line2)}
.uf-mini i{display:block;height:100%;background:var(--g);transition:width .3s}
@media(min-width:1200px){.uf-mini{display:none}}

/* layout */
.uf-main{max-width:76rem;margin:0 auto;padding:28px 16px 120px}
@media(min-width:640px){.uf-main{padding:36px 24px 120px}}
@media(min-width:768px){.uf-main{padding-bottom:64px}}
.uf-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:22px;align-items:start}
@media(min-width:1024px){.uf-grid{grid-template-columns:minmax(0,1fr) 340px;gap:28px}}
.uf-title{font-size:clamp(26px,3.4vw,34px);font-weight:800;letter-spacing:-.02em;line-height:1.1}
.uf-sub{font-size:14.5px;color:var(--muted);margin-top:6px}
.uf-card{background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh);padding:20px}
@media(min-width:640px){.uf-card{padding:24px}}
.uf-card-h{flex-wrap:wrap;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
.uf-h2{font-size:16.5px;font-weight:700;letter-spacing:-.005em}
.uf-pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;border:1px solid var(--line);color:var(--muted);background:var(--card2);white-space:nowrap}
.uf-pill.g{background:var(--g-soft);border-color:var(--g-line);color:var(--g-hi)}
.uf-pill.a{background:rgba(245,158,11,.12);border-color:rgba(245,158,11,.4);color:var(--amber)}
.uf-pill.r{background:rgba(244,63,94,.1);border-color:rgba(244,63,94,.4);color:var(--rose)}
.uf-locked{opacity:.45;pointer-events:none;user-select:none}

/* form controls */
.uf-lbl{display:block;font-size:13px;font-weight:600;margin-bottom:7px}
.uf-lbl i{color:var(--rose);font-style:normal;margin-left:2px}
.uf-hint{font-size:12px;color:var(--soft);margin-top:6px;line-height:1.45}
.uf-warn{color:var(--amber)}
.uf-fld{display:grid;gap:18px}
.uf-two{display:grid;grid-template-columns:minmax(0,1fr);gap:18px}
@media(min-width:640px){.uf-two{grid-template-columns:repeat(2,minmax(0,1fr))}}
.uf-in,.uf-sel,.uf-ta{width:100%;background:var(--field);border:1px solid var(--line);border-radius:10px;color:var(--text);font:inherit;font-size:14.5px;padding:0 14px;min-height:46px;outline:0;transition:border-color .15s,box-shadow .15s}
.uf-ta{padding:12px 14px;line-height:1.55;resize:vertical;min-height:112px}
.uf-in::placeholder,.uf-ta::placeholder{color:var(--soft)}
.uf-in:focus,.uf-sel:focus,.uf-ta:focus,.uf-adorn:focus-within{border-color:var(--g);box-shadow:0 0 0 3px var(--g-soft)}
.uf-sel{appearance:none;-webkit-appearance:none;cursor:pointer;padding-right:40px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%237b8f88' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center}
.uf-sel option{color:#0f1f1b;background:#fff}
.uf-adorn{display:flex;align-items:center;background:var(--field);border:1px solid var(--line);border-radius:10px;min-height:46px;transition:border-color .15s,box-shadow .15s}
.uf-adorn>span.pre{padding:0 0 0 14px;color:var(--soft);font-size:13.5px;font-weight:600}
.uf-adorn .uf-in{border:0;background:transparent;box-shadow:none;min-height:44px;padding:0 12px 0 8px}
.uf-save{margin-right:8px;flex:none;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--g-soft);color:var(--g-hi);white-space:nowrap}
.uf-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.uf-chip{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 12px;border-radius:999px;font-size:12.5px;font-weight:500;border:1px solid var(--line);background:var(--card2);color:var(--muted);cursor:pointer}
.uf-chip:hover{border-color:var(--g-line);color:var(--text)}
.uf-chip.on{background:var(--g-soft);border-color:var(--g);color:var(--g-hi);font-weight:600}
.uf-seg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--field);min-height:46px}
.uf-seg button{border:0;background:transparent;cursor:pointer;font-size:14px;font-weight:500;color:var(--muted);border-right:1px solid var(--line2);padding:0 4px;transition:background .15s,color .15s}
.uf-seg button:last-child{border-right:0}
.uf-seg button:hover{background:var(--card2)}
.uf-seg button[aria-checked=true]{background:var(--g);color:var(--g-ink);font-weight:700}

/* gallery */
.uf-gal{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
@media(min-width:760px){.uf-gal{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}}
.uf-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.uf-slot{position:relative;aspect-ratio:1;border-radius:12px;border:1px dashed var(--line);background:var(--card2);display:flex;align-items:center;justify-content:center;color:var(--soft);cursor:pointer;overflow:hidden;padding:0;transition:border-color .15s}
.uf-slot:hover{border-color:var(--g-line);color:var(--g-hi)}
.uf-slot.full{border-style:solid;cursor:default;background:#000}
.uf-slot img{width:100%;height:100%;object-fit:cover;display:block}
.uf-cover{position:absolute;left:6px;top:6px;font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:6px;background:rgba(15,31,27,.78);color:#fff;backdrop-filter:blur(4px)}
.uf-x{position:absolute;right:6px;top:6px;width:26px;height:26px;border-radius:999px;border:0;background:rgba(15,31,27,.78);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.uf-x:hover{background:#e11d48}
.uf-mkcover{position:absolute;left:6px;bottom:6px;font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:6px;background:rgba(15,31,27,.78);color:#fff;border:0;cursor:pointer;opacity:0;transition:opacity .15s}
.uf-slot.full:hover .uf-mkcover,.uf-mkcover:focus-visible{opacity:1}
@media(hover:none){.uf-mkcover{opacity:1}}
.uf-drop{border:1.5px dashed var(--line);border-radius:12px;background:var(--card2);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:20px 16px;min-height:150px;transition:border-color .15s,background .15s}
.uf-drop.over{border-color:var(--g);background:var(--g-soft)}
.uf-drop .t{font-size:14px;font-weight:600}
.uf-drop .s{font-size:12px;color:var(--soft)}

/* map */
.uf-map{position:relative;margin-top:16px;height:200px;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:var(--map)}
.uf-map iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.uf-map .ph{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:14px;font-size:12.5px;color:var(--soft)}
.uf-map svg.bg{position:absolute;inset:0;width:100%;height:100%}

/* sidebar */
.uf-side{display:grid;gap:18px}
@media(min-width:1024px){.uf-side{position:sticky;top:84px}}
.uf-bars{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:8px 0 10px}
.uf-bars i{height:6px;border-radius:3px;background:var(--line2)}
.uf-bars i.on{background:var(--g)}
.uf-bars.full i.on{background:var(--rose)}
.uf-bar1{height:6px;border-radius:3px;background:var(--line2);overflow:hidden;margin:8px 0 10px}
.uf-bar1 i{display:block;height:100%;background:#f59e0b}
.uf-divider{height:1px;background:var(--line2);margin:16px 0}
.uf-prev{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--card2)}
.uf-prev-top{display:flex;gap:12px}
.uf-prev-img{width:64px;height:64px;border-radius:10px;overflow:hidden;background:var(--line2);flex:none;display:flex;align-items:center;justify-content:center;color:var(--soft)}
.uf-prev-img img{width:100%;height:100%;object-fit:cover}
.uf-prev-price{font-size:15px;font-weight:800;color:var(--g-hi)}
.uf-prev-name{font-size:13.5px;font-weight:600;line-height:1.3;margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}
.uf-prev-meta{font-size:12px;color:var(--soft);margin-top:4px}
.uf-prev-orig{font-size:12px;color:var(--muted);margin-top:2px}
.uf-prev-sell{display:flex;align-items:center;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid var(--line2);font-size:12.5px;color:var(--muted)}
.uf-prev-btn{margin-top:12px;width:100%;min-height:38px;border-radius:9px;border:1px solid var(--line);background:var(--card);font-size:13px;font-weight:600;cursor:default;color:var(--text)}

/* phone action bar */
.uf-dock{position:fixed;left:0;right:0;bottom:0;z-index:45;background:var(--navbg);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-top:1px solid var(--line);padding:10px 16px calc(10px + env(safe-area-inset-bottom));display:flex;gap:10px}
.uf-dock .uf-btn{flex:1}
@media(min-width:768px){.uf-dock{display:none}}

/* modal */
.uf-modal{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,.7);backdrop-filter:blur(4px)}
.uf-modal-box{width:100%;max-width:440px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:22px;box-shadow:0 30px 80px -30px rgba(0,0,0,.6)}
@media(prefers-reduced-motion:reduce){.uf *{transition:none!important}}
@media(max-width:1023px){.uf-bar-in{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px}.uf-bar-in>.uf-sep{display:none}.uf-bar-in>.uf-back{order:1;justify-self:start}.uf-bar-in>.uf-lg{order:2}.uf-bar-in>.uf-right{order:3;justify-self:end;margin-left:0}}
`;
