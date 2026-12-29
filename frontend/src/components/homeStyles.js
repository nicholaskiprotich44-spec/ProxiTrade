// Look of the Home page (header, hero, stats, phone tab bar). Dark by default, with a light version under .pt-light.
// Theme switching stays instant because everything is driven by CSS variables.
export const HX_CSS = `
.hx{--bg:#020617;--bg2:#050b1a;--surface:#0b1322;--surface2:#101b30;--line:rgba(148,163,184,.17);--text:#f1f5f9;--muted:#9aa8bd;--soft:#64748b;
--g:#10b981;--g-hi:#34d399;--g-ink:#04130d;--g-soft:rgba(16,185,129,.12);--g-line:rgba(16,185,129,.38);--amber:#fbbf24;
--navbg:rgba(2,6,23,.84);--tabbg:rgba(2,6,23,.84);--shadow:0 24px 60px -24px rgba(0,0,0,.75);--shadow-sm:0 10px 28px -14px rgba(0,0,0,.7);
--bd-bld:#334155;--bd-tree:#0f3d24;--bd-bokeh:#fbbf24;--bd-line:#34d399;--road:#1e293b;--road2:#27364d;--land:#0a1426;--park:rgba(16,185,129,.16);--fadeA:1;--grid:rgba(148,163,184,.07);--glow:rgba(16,185,129,.18)}
.pt-light .hx{--bg:#f1f5f3;--bg2:#e9f0ed;--surface:#f8faf9;--surface2:#f3f7f5;--line:#d3ded9;--text:#0f1f1b;--muted:#3c524b;--soft:#6b7f78;
--g:#0ea371;--g-hi:#0c8c62;--g-ink:#ffffff;--g-soft:rgba(14,163,113,.1);--g-line:rgba(14,163,113,.4);--amber:#b45309;
--navbg:rgba(241,245,243,.9);--tabbg:rgba(241,245,243,.9);--shadow:0 24px 60px -28px rgba(15,31,27,.28);--shadow-sm:0 10px 26px -16px rgba(15,31,27,.3);
--bd-bld:#9fb3ab;--bd-tree:#6fae8a;--bd-bokeh:#f59e0b;--bd-line:#0ea371;--road:#ffffff;--road2:#e4ece8;--land:#e3ece8;--park:rgba(14,163,113,.2);--fadeA:1;--grid:rgba(15,31,27,.06);--glow:rgba(14,163,113,.16)}
.hx{background:var(--bg);color:var(--text)}

/* header */
.hx-nav{background:var(--navbg);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.hx-link{color:var(--muted);font-size:13.5px;font-weight:500;padding:6px 0;position:relative;transition:color .15s;white-space:nowrap}
.hx-link:hover{color:var(--text)}
.hx-link.active{color:var(--text)}
.hx-link::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:2px;border-radius:2px;background:var(--g);transform:scaleX(0);transform-origin:left center;transition:transform .35s cubic-bezier(.4,0,.2,1)}
.hx-link.active::after{transform:scaleX(1)}
html{scroll-behavior:smooth}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.hx-link::after{transition:none}}
.hx{overflow-x:clip;max-width:100%}
.hx img{max-width:100%}
.hx-iconbtn{width:38px;height:38px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;color:var(--muted);border:1px solid transparent;transition:all .15s;position:relative}
.hx-iconbtn:hover{color:var(--g-hi);background:var(--g-soft);border-color:var(--line)}
.hx-search input{border-radius:12px!important;font-family:inherit!important;font-size:13px!important;padding-top:9px!important;padding-bottom:9px!important;background:var(--surface)!important;border:1px solid var(--line)!important;color:var(--text)!important}
.hx-search input::placeholder{color:var(--soft)!important}
.hx-search input:focus{border-color:var(--g-line)!important;box-shadow:0 0 0 3px var(--g-soft)}
.hx-search *{font-family:inherit}
:where(.hx-btn){display:inline-flex}
.hx-btn{align-items:center;justify-content:center;gap:8px;font-weight:600;font-size:14px;border-radius:12px;padding:13px 22px;cursor:pointer;transition:all .15s;white-space:nowrap}
.hx-btn-primary{background:var(--g);color:var(--g-ink);box-shadow:0 10px 26px -10px var(--g)}
.hx-btn-primary:hover{filter:brightness(1.08);transform:translateY(-1px)}
.hx-btn-ghost{background:var(--surface);color:var(--text);border:1px solid var(--line);box-shadow:var(--shadow-sm)}
.hx-btn-ghost:hover{border-color:var(--g-line);transform:translateY(-1px)}
@media(max-width:359px){.hx-nav .hx-btn-sm{padding:8px 11px}.hx-nav .hx-iconbtn{width:34px;height:34px}}
.hx-hero .hx-btn{padding:13px 15px;gap:6px}
.hx-btn-sm{padding:9px 16px;font-size:13px;border-radius:10px}
.hx-avatar{width:36px;height:36px;border-radius:999px;overflow:hidden;background:var(--surface2);border:2px solid var(--line);display:flex;align-items:center;justify-content:center;color:var(--muted)}
.hx-avatar.pro{border-color:var(--amber)}
.hx-tier{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--g-hi)}
.hx-tier.pro{color:var(--g-hi)}
.hx-menu{background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow);border-radius:14px}
.hx-menu button{color:var(--muted)}
.hx-menu button:hover{background:var(--g-soft);color:var(--text)}

/* banner */
.hx-topbar{background:#e1f4ea;color:#0f1f1b;text-align:center;padding:9px 16px;font-size:13.5px;line-height:1.45;font-weight:500;border-bottom:1px solid #c6e2d6}
.hx-topbar p{max-width:72rem;margin:0 auto}
.hx-topbar-tag{display:inline-block;margin-right:8px;padding:1px 8px;border-radius:999px;background:#b7e3cf;color:#065f46;font-size:11.5px;font-weight:800;letter-spacing:.06em;vertical-align:1px}
.hx-topbar-btn{color:#047857;font-weight:800;text-decoration:underline;text-underline-offset:3px;cursor:pointer;white-space:nowrap;border-radius:4px}
.hx-topbar-btn{padding:8px 4px;margin:-8px -4px}
.hx-topbar-btn:hover{text-decoration-thickness:2px}
.hx-topbar-btn:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.hx-banner{display:flex;align-items:center;gap:12px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:10px 14px;box-shadow:var(--shadow-sm);font-size:13px;color:var(--text)}
.hx-new{flex:none;font-size:11.5px;font-weight:800;letter-spacing:.08em;color:var(--g-hi);background:var(--g-soft);border:1px solid var(--g-line);border-radius:8px;padding:4px 8px}
.hx-banner a,.hx-banner button.hx-up{color:var(--g-hi);font-weight:700}
.hx-banner button.hx-up:hover{text-decoration:underline}

/* hero */
.hx-hero{position:relative;overflow:hidden;isolation:isolate;background:
 radial-gradient(900px 520px at 88% 28%,var(--glow),transparent 62%),
 radial-gradient(760px 480px at 6% 100%,var(--glow),transparent 60%),var(--bg)}
.hx-gridbg{position:absolute;inset:0;z-index:-2;background-image:linear-gradient(to right,var(--grid) 1px,transparent 1px),linear-gradient(to bottom,var(--grid) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse 90% 80% at 40% 40%,#000 40%,transparent 100%);mask-image:radial-gradient(ellipse 90% 80% at 40% 40%,#000 40%,transparent 100%)}
.hx-herophoto{position:absolute;inset:0;z-index:-1;width:100%;height:100%;object-fit:cover;object-position:62% 55%;pointer-events:none;user-select:none;filter:blur(2.5px) brightness(.5) saturate(.9);opacity:.95}
.pt-light .hx-herophoto{filter:blur(2.5px) brightness(1.04) saturate(.85) contrast(.92);opacity:.8}
.hx-scene{position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none}
.hx-fade{position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(90deg,var(--bg) 0%,var(--bg) 30%,transparent 62%)}
@media(max-width:1023px){.hx-fade{background:linear-gradient(180deg,var(--bg) 0%,var(--bg) 45%,transparent 100%)}.hx-scene{opacity:.55}.hx-herophoto{opacity:.45}.pt-light .hx-herophoto{opacity:.4}}
.hx-badge{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--g-hi);background:var(--g-soft);border:1px solid var(--g-line);border-radius:999px;padding:7px 14px}
.hx-h1{font-weight:800;letter-spacing:-.035em;line-height:1.02;color:var(--text);font-size:clamp(38px,4.3vw,62px)}
.hx-h1 em{font-style:normal;color:var(--g-hi);background:linear-gradient(90deg,var(--g-hi),var(--g));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.hx-lead{color:var(--muted);font-size:clamp(15px,1.5vw,18px);line-height:1.6;max-width:36rem}
.hx-trust{display:flex;flex-wrap:wrap;gap:10px 22px;color:var(--soft);font-size:13px}
.hx-trust span{display:inline-flex;align-items:center;gap:7px}
.hx-trust svg{color:var(--g-hi);opacity:.9}

/* hero visual */
.hx-stage{position:relative;width:100%;max-width:560px;aspect-ratio:560/470;margin-left:auto}
.hx-map{position:absolute;left:21%;top:2%;width:63%;height:92%;border-radius:28px;overflow:hidden;background:var(--land);border:1px solid var(--line);box-shadow:var(--shadow)}
.hx-map svg{width:100%;height:100%;display:block}
.hx-pulse{transform-box:fill-box;transform-origin:center;animation:hxPulse 3.4s ease-out infinite}
.hx-pulse.d2{animation-delay:1.1s}.hx-pulse.d3{animation-delay:2.2s}
@keyframes hxPulse{0%{transform:scale(.35);opacity:.9}100%{transform:scale(1.6);opacity:0}}
.hx-chipf{position:absolute;display:flex;align-items:center;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:9px 13px;font-size:12px;color:var(--muted);box-shadow:var(--shadow-sm);line-height:1.25}
.hx-chipf b{display:block;color:var(--text);font-weight:600}
.hx-float{animation:hxFloat 7s ease-in-out infinite}.hx-float.b{animation-delay:-3.5s;animation-duration:8s}.hx-float.c{animation-delay:-1.6s;animation-duration:6s}
@keyframes hxFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.hx-card{position:absolute;background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:10px;box-shadow:var(--shadow);cursor:pointer;transition:border-color .2s,box-shadow .2s;text-align:left;color:var(--text)}
.hx-card:hover{border-color:var(--g-line)}
.hx-photo{position:relative;aspect-ratio:16/9;border-radius:13px;overflow:hidden;background:var(--surface2);display:flex;align-items:center;justify-content:center}
.hx-photo img{width:100%;height:100%;object-fit:cover}
.hx-tag{font-size:11.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;border-radius:6px;padding:3px 7px;white-space:nowrap}
.hx-tag.g{color:var(--g-hi);background:var(--g-soft)}
.hx-tag.a{color:var(--amber);background:rgba(251,191,36,.14)}
.hx-tag.s{color:var(--soft);background:var(--surface2);border:1px solid var(--line)}
.hx-msg{font-size:12px;font-weight:600;color:var(--g-hi);background:var(--g-soft);border:1px solid var(--g-line);border-radius:9px;padding:7px 12px;white-space:nowrap}
.hx-mini{width:26px;height:26px;border-radius:999px;background:var(--g-soft);color:var(--g-hi);display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex:none}
.hx-orbit path{fill:none;stroke:var(--bd-bokeh);stroke-width:1.2;stroke-dasharray:3 5;opacity:.55;animation:hxDash 24s linear infinite}
@keyframes hxDash{to{stroke-dashoffset:-240}}

/* phone card carousel */
.hx-rail{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.hx-rail::-webkit-scrollbar{display:none}
.hx-rail>*{scroll-snap-align:start;flex:none;width:min(78%,300px)}
.hx-dot{width:7px;height:7px;border-radius:999px;background:var(--line);transition:all .2s}
.hx-dot.on{width:22px;background:var(--text)}
.hx-pcard{position:relative;background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:10px;box-shadow:var(--shadow-sm);text-align:left;cursor:pointer;color:var(--text)}

/* stats */
.hx-stat{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:18px 18px;display:flex;gap:14px;align-items:flex-start;box-shadow:var(--shadow-sm);transition:border-color .2s,transform .2s}
.hx-stat:hover{border-color:var(--g-line);transform:translateY(-2px)}
.hx-stat .ic{width:42px;height:42px;border-radius:12px;background:var(--g-soft);color:var(--g-hi);display:flex;align-items:center;justify-content:center;flex:none}
.hx-stat .lb{font-size:11.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--soft)}
.hx-stat .vl{font-size:26px;font-weight:800;letter-spacing:-.02em;color:var(--text);line-height:1.15;margin-top:4px}
.hx-stat .sb{font-size:11.5px;font-weight:600;color:var(--g-hi);margin-top:5px}
.hx-panel{background:var(--surface);border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow-sm)}
.hx-panel h4,.hx-panel h3{color:var(--text)}
.hx-sub{color:var(--muted)}

/* phone tab bar */
.hx-tabbar{position:fixed;left:0;right:0;bottom:0;z-index:60;background:var(--tabbg);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-top:1px solid var(--line);padding:6px 6px calc(6px + env(safe-area-inset-bottom))}
.hx-tab{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;font-weight:500;color:var(--soft);padding:6px 0;border-radius:12px;position:relative;cursor:pointer;min-height:48px;justify-content:center}
.hx-tab[aria-current=page]{color:var(--g-hi);font-weight:700}
.hx-tab:active{background:var(--g-soft)}
.hx-badge-dot{position:absolute;top:2px;left:calc(50% + 6px);min-width:16px;height:16px;border-radius:999px;background:var(--g);color:var(--g-ink);font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 4px}

@media(prefers-reduced-motion:reduce){.hx-float,.hx-pulse,.hx-orbit path{animation:none!important}.hx-pulse{opacity:.35}}
`;

// Styles for CategoryStrip, AreaStrip, TierComparison and FaqAccordion (components/HomeSections.jsx)
export const HX_SECTIONS_CSS = `
.hx{--card:#0E1826;--card-line:rgba(148,163,184,.18);--card-sh:0 1px 2px rgba(0,0,0,.4);--chipbg:rgba(148,163,184,.1);--on-bg:rgba(16,185,129,.12)}
.pt-light .hx{--card:#ffffff;--card-line:#dbe6e1;--card-sh:0 1px 2px rgba(15,31,27,.05),0 8px 22px -14px rgba(15,31,27,.22);--chipbg:#eef3f1;--on-bg:#e7f7f0}
.hx-sec{padding:28px 16px}
@media(min-width:640px){.hx-sec{padding:36px 24px}}
.hx-sec-in{max-width:72rem;margin:0 auto;width:100%}
.hx-scroll{scroll-margin-top:84px}
.hx-sec-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:16px}
.hx-sec-title{font-size:clamp(20px,2.4vw,26px);font-weight:800;letter-spacing:-.01em;color:var(--text);line-height:1.15}
.hx-sec-title.hx-big{font-size:clamp(26px,4vw,40px);letter-spacing:-.02em}
.hx-sec-sub{font-size:14px;color:var(--muted);margin-top:4px;line-height:1.5}
.hx select{min-height:40px}
.hx-viewall{display:inline-flex;align-items:center;gap:4px;min-height:40px;font-size:14px;font-weight:600;color:var(--g-hi);white-space:nowrap;cursor:pointer;padding:6px 2px;border-radius:8px}
.hx-viewall:hover{text-decoration:underline}
.hx-viewall:focus-visible,.hx-cat:focus-visible,.hx-area:focus-visible,.hx-faq-q:focus-visible{outline:2px solid var(--g);outline-offset:2px}

/* category row: snap scroll on phone, 4 columns on tablet, 7 on desktop */
.hx-cat-row{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;margin:0 -2px;scrollbar-width:none}
.hx-cat-row::-webkit-scrollbar{display:none}
@media(min-width:640px){.hx-cat-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));overflow:visible;padding:4px 2px}}
@media(min-width:1024px){.hx-cat-row{grid-template-columns:repeat(7,minmax(0,1fr))}}
.hx-cat{flex:0 0 104px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:112px;padding:14px 8px;border-radius:16px;background:var(--card);border:1.5px solid var(--card-line);box-shadow:var(--card-sh);color:var(--text);cursor:pointer;transition:border-color .15s,background .15s,transform .15s}
@media(min-width:640px){.hx-cat{flex:initial;min-height:124px}}
.hx-cat:hover{border-color:var(--g-line);transform:translateY(-2px)}
.hx-cat-ico{width:48px;height:48px;border-radius:14px;background:var(--chipbg);display:flex;align-items:center;justify-content:center;color:var(--muted);transition:background .15s,color .15s}
.hx-cat-lb{font-size:13.5px;font-weight:600;line-height:1.2;text-align:center}
.hx-cat.on,.hx-area.on{border-color:var(--g);background:var(--on-bg)}
.hx-cat.on .hx-cat-ico{background:var(--g-soft);color:var(--g-hi)}

/* area row: snap scroll on phone, 3 columns on tablet, 5 on desktop */
.hx-area-row{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;margin:0 -2px;scrollbar-width:none}
.hx-area-row::-webkit-scrollbar{display:none}
@media(min-width:640px){.hx-area-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));overflow:visible;padding:4px 2px}}
@media(min-width:1024px){.hx-area-row{grid-template-columns:repeat(5,minmax(0,1fr))}}
.hx-area{flex:0 0 172px;scroll-snap-align:start;display:flex;align-items:center;gap:12px;min-height:68px;padding:12px 16px;border-radius:14px;background:var(--card);border:1.5px solid var(--card-line);box-shadow:var(--card-sh);color:var(--soft);cursor:pointer;transition:border-color .15s,background .15s,transform .15s}
@media(min-width:640px){.hx-area{flex:initial}}
.hx-area:hover{border-color:var(--g-line);transform:translateY(-2px)}
.hx-area.on{color:var(--g-hi)}
.hx-area-n{display:block;font-size:15.5px;font-weight:700;color:var(--text);line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hx-area-c{display:block;font-size:13px;color:var(--muted);margin-top:2px}

/* tiers */
.hx-plan{display:flex;flex-direction:column;padding:22px;border-radius:18px;background:var(--card);border:1.5px solid var(--card-line);box-shadow:var(--card-sh)}
.hx-plan.pro{border:2px solid var(--g);box-shadow:var(--card-sh),0 18px 40px -22px var(--g)}
.hx-plan-name{font-size:21px;font-weight:700;color:var(--text)}
.hx-plan-for{font-size:13px;color:var(--soft);margin-top:2px}
.hx-plan-price{font-size:clamp(34px,5vw,44px);font-weight:800;letter-spacing:-.02em;color:var(--text);margin-top:20px;line-height:1.05}
.hx-plan-per{font-size:13px;color:var(--soft);margin-top:4px;padding-bottom:18px;border-bottom:1px solid var(--card-line)}
.hx-perks{list-style:none;margin:18px 0 22px;padding:0;display:grid;gap:12px;flex:1;align-content:start}
.hx-perk{display:flex;align-items:center;gap:10px;font-size:14.5px;color:var(--text)}
.hx-perk-ck{width:18px;height:18px;border-radius:999px;border:1.5px solid var(--g);color:var(--g-hi);display:inline-flex;align-items:center;justify-content:center;flex:none}
.hx-rec{font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:5px 10px;border-radius:999px;background:var(--g-soft);color:var(--g-hi);white-space:nowrap}
.hx-plan-btn{width:100%;justify-content:center;min-height:44px;border-radius:10px;font-weight:700}

/* faq */
.hx-faq{border-radius:14px;background:var(--card);border:1.5px solid var(--card-line);box-shadow:var(--card-sh);overflow:hidden;transition:border-color .15s}
.hx-faq.on{border-color:var(--g-line)}
.hx-faq-q{width:100%;display:flex;align-items:center;justify-content:space-between;gap:14px;text-align:left;padding:18px 20px;min-height:56px;font-size:15.5px;font-weight:700;color:var(--text);cursor:pointer;background:transparent}
.hx-faq.on .hx-faq-q{background:var(--on-bg);border-bottom:1px solid var(--g-line)}
.hx-faq-ic{width:24px;height:24px;border-radius:999px;border:1.5px solid var(--soft);color:var(--soft);display:inline-flex;align-items:center;justify-content:center;flex:none}
.hx-faq.on .hx-faq-ic{border-color:var(--g);color:var(--g-hi)}
.hx-faq-a{padding:16px 20px 18px;font-size:14.5px;line-height:1.6;color:var(--muted)}
/* recent listings block */
.hx-rl-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 20px;margin-bottom:20px}
.hx-rl-tools{display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px}
.hx-dd{position:relative;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 14px;border-radius:12px;background:var(--card);border:1.5px solid var(--card-line);box-shadow:var(--card-sh);color:var(--soft);font-size:14.5px}
.hx-dd-lb{color:var(--muted)}
.hx-dd select{appearance:none;-webkit-appearance:none;background:transparent;border:0;outline:0;color:var(--text);font:inherit;font-weight:600;padding-right:22px;cursor:pointer;max-width:150px}
.hx-dd select option{color:#0f1f1b;background:#fff}
.hx-dd-ch{position:absolute;right:12px;pointer-events:none}
.hx-dd:focus-within{border-color:var(--g)}
.hx-pills{display:flex;align-items:center;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:2px 2px 8px;margin:0 -2px 6px;scrollbar-width:none}
.hx-pills::-webkit-scrollbar{display:none}
@media(min-width:1024px){.hx-pills{flex-wrap:wrap;overflow:visible}}
.hx-pills-lb{font-size:14px;color:var(--muted);margin-right:4px;flex:none}
.hx-pill{flex:none;scroll-snap-align:start;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;border-radius:999px;background:var(--card);border:1.5px solid var(--card-line);color:var(--text);font-size:14.5px;font-weight:500;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s}
.hx-pills-area .hx-pill{height:34px;padding:0 14px;font-size:13.5px}
.hx-pill:hover{border-color:var(--g-line)}
.hx-pill:focus-visible,.hx-lc:focus-visible,.hx-dd select:focus-visible{outline:2px solid var(--g);outline-offset:2px}
.hx-pill.on{background:var(--on-bg);border-color:var(--g);color:var(--g-hi);font-weight:600}
.hx-pill.on.solid{background:var(--g);border-color:var(--g);color:var(--g-ink)}
.hx-lgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:18px}
@media(min-width:640px){.hx-lgrid{gap:20px}}
@media(min-width:1024px){.hx-lgrid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.hx-lc{display:flex;flex-direction:column;text-align:left;padding:10px 10px 14px;border-radius:16px;background:var(--card);border:1.5px solid var(--card-line);box-shadow:var(--card-sh);color:var(--text);cursor:pointer;transition:transform .15s,border-color .15s}
.hx-lc:hover{transform:translateY(-3px);border-color:var(--g-line)}
.hx-lc-img{position:relative;display:block;aspect-ratio:4/3.3;border-radius:11px;overflow:hidden;background:var(--chipbg);margin-bottom:12px}
.hx-lc-img img{width:100%;height:100%;object-fit:cover;display:block}
.hx-lc-none{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--soft)}
.hx-lc-km{position:absolute;right:8px;bottom:8px;padding:4px 10px;border-radius:999px;background:var(--g);color:var(--g-ink);font-size:12px;font-weight:700}
.hx-lc-name{font-size:16px;font-weight:700;line-height:1.25;padding:0 4px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.hx-lc-price{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 8px;font-size:18px;font-weight:800;letter-spacing:-.01em;color:var(--g-hi);padding:3px 4px 0}
.hx-lc-price s{font-size:12.5px;font-weight:500;color:var(--soft)}
.hx-lc-cat{font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--g-hi);padding:0 4px 3px}
.hx-lc-chip{position:absolute;padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:800;box-shadow:0 1px 3px rgba(0,0,0,.22);background:rgba(255,255,255,.94);color:#0f1f1b}
.hx-lc-chip.tl{top:8px;left:8px}.hx-lc-chip.bl{bottom:8px;left:8px}.hx-lc-chip.br{bottom:8px;right:8px}
.hx-lc-chip.fresh{background:var(--g);color:var(--g-ink)}.hx-lc-chip.new{background:#fbbf24;color:#2b1b00}.hx-lc-chip.off{background:#f59e0b;color:#2b1b00}.hx-lc-chip.pics{background:rgba(2,6,23,.68);color:#fff}
.hx-lc-meta{display:flex;align-items:center;gap:5px;font-size:13px;color:var(--muted);padding:5px 4px 0;min-width:0}
.hx-lc-meta span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hx-lc-meta svg{color:var(--soft)}
.hx-skel{background:linear-gradient(90deg,var(--card),var(--chipbg),var(--card));background-size:200% 100%;animation:hxsk 1.3s linear infinite}
@keyframes hxsk{to{background-position:-200% 0}}
.hx-empty{margin-top:18px;padding:36px 20px;border-radius:16px;text-align:center;background:var(--card);border:1.5px dashed var(--card-line);color:var(--muted)}
/* closing call to action */
.hx-cta{position:relative;margin-top:24px;border-top:1px solid var(--card-line);padding:72px 16px 80px;text-align:center;overflow:hidden;background:radial-gradient(ellipse 55% 70% at 50% 55%,var(--g-soft),transparent 70%)}
@media(min-width:640px){.hx-cta{padding:104px 24px 112px}}
.hx-cta-in{position:relative;max-width:46rem;margin:0 auto}
.hx-cta h2{font-size:clamp(28px,5vw,46px);font-weight:800;letter-spacing:-.025em;line-height:1.1;color:var(--text)}
.hx-cta p{margin:18px auto 0;max-width:34rem;font-size:clamp(15px,1.6vw,17.5px);line-height:1.6;color:var(--muted)}
.hx-cta-n{color:var(--g-hi);font-weight:700}
.hx-cta-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;margin-top:30px}
.hx-cta-btns .hx-btn{min-height:54px;padding:0 26px;font-size:16px;gap:10px;border-radius:12px}
.hx-cta-browse{background:var(--card)}
.hx-cta-pts{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 0;margin-top:30px;list-style:none;padding:0;font-size:14px;color:var(--soft)}
.hx-cta-pts li+li::before{content:"";display:inline-block;width:4px;height:4px;border-radius:99px;background:var(--soft);margin:0 14px 2px}
@media(max-width:480px){.hx-cta-btns .hx-btn{width:100%}.hx-cta-pts li+li::before{margin:0 9px 2px}}
@media(prefers-reduced-motion:reduce){.hx-skel{animation:none}.hx-lc,.hx-cat,.hx-area{transition:none}}
@media(max-width:1023px){footer a,footer button{display:inline-block;padding-block:8px}.hx header button[aria-label="ProxiTrade home"]{min-height:40px}}
@media(max-width:399px){.hx-nav>div{padding-left:12px;padding-right:12px;gap:8px}.hx-nav .hx-btn-sm{padding:8px 12px;font-size:12.5px}.hx-nav img{height:28px}}
.hx-nav .hx-btn{flex:none;white-space:nowrap}
`;
