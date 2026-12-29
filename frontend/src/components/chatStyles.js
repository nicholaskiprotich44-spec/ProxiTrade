// Styles for the item + negotiation chat page (pages/ItemDetail.jsx). Colours are CSS variables: instant light/dark switch.
const D = `--bg:#070d18;--card:#0E1826;--card2:#0b1420;--field:#09111d;--line:rgba(148,163,184,.2);--line2:rgba(148,163,184,.12);--text:#f1f5f9;--muted:#9fb0c3;--soft:#6f8197;--g:#10b981;--g-hi:#34d399;--g-ink:#04201a;--g-soft:rgba(16,185,129,.12);--g-line:rgba(52,211,153,.4);--amber:#fbbf24;--rose:#fb7185;--bub-in:#16233a;--bub-out:#10b981;--bub-out-t:#04201a;--sh:0 1px 2px rgba(0,0,0,.35)`;
const L = `--bg:#f1f5f3;--card:#ffffff;--card2:#f4f8f6;--field:#ffffff;--line:#d9e4df;--line2:#e6eeea;--text:#0f1f1b;--muted:#46605a;--soft:#7b8f88;--g:#0ea371;--g-hi:#0c8c62;--g-ink:#ffffff;--g-soft:#e7f7f0;--g-line:rgba(14,163,113,.45);--amber:#b45309;--rose:#e11d48;--bub-in:#f1f5f3;--bub-out:#0ea371;--bub-out-t:#ffffff;--sh:0 1px 2px rgba(15,31,27,.05),0 10px 24px -18px rgba(15,31,27,.25)`;

export const ID_CSS = `
.id{${D};background:var(--bg);color:var(--text);min-height:100vh}
.pt-light .id{${L}}
.id *{box-sizing:border-box}
.id button,.id input{font:inherit}
:where(.id-btn){display:inline-flex}
.id-btn{align-items:center;justify-content:center;gap:8px;min-height:38px;padding:0 14px;border-radius:10px;font-size:13.5px;font-weight:600;cursor:pointer;white-space:nowrap;border:1px solid transparent;color:inherit;transition:filter .15s,border-color .15s}
.id-btn:focus-visible,.id-chip:focus-visible,.id-send:focus-visible,.id-in:focus-visible,.id-img:focus-visible{outline:2px solid var(--g);outline-offset:2px}
.id-ghost{background:var(--card);border-color:var(--line);color:var(--text)}
.id-ghost:hover{border-color:var(--g-line);color:var(--g-hi)}
.id-primary{background:var(--g);color:var(--g-ink);width:100%;min-height:46px;font-size:14px;letter-spacing:.04em}
.id-primary:hover:not(:disabled){filter:brightness(1.07)}
.id-primary:disabled{opacity:.55;cursor:not-allowed}
.id-iconbtn{width:38px;height:38px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--muted);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.id-iconbtn:hover{color:var(--g-hi);border-color:var(--g-line)}
.id-bar{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.id-bar-in{max-width:80rem;margin:0 auto;padding:10px 16px;display:flex;align-items:center;gap:10px}
.id-logo{position:absolute;left:50%;transform:translateX(-50%);display:none;align-items:center;padding:7px 14px;border-radius:10px;background:var(--g-soft);border:1px solid var(--g-line);cursor:pointer}
@media(min-width:760px){.id-logo{display:flex}}
.id-logo img{height:20px;width:auto}
.id-wrap{max-width:80rem;margin:0 auto;padding:20px 16px 56px;display:grid;gap:20px;grid-template-columns:minmax(0,1fr)}
@media(min-width:1024px){.id-wrap{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:26px;padding-top:26px;align-items:start}}
.id-card{background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh)}
.id-left{padding:20px;display:flex;flex-direction:column;gap:16px;min-width:0}
.id-img{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;background:var(--card2);border:1px solid var(--line2);display:flex;align-items:center;justify-content:center;color:var(--soft);font-size:13px}
.id-img.zoom{cursor:zoom-in}
.id-img img{width:100%;height:100%;object-fit:cover}
.id-tag{position:absolute;top:10px;left:10px;font-size:11.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:4px 11px;border-radius:999px;background:rgba(255,255,255,.93);color:#0c8c62}
.id-tag.sold{background:#fecdd3;color:#9f1239;left:auto;right:auto;top:10px;margin-left:78px}
.id-full{position:absolute;top:10px;right:10px;display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;padding:5px 10px;border-radius:8px;background:rgba(15,23,42,.72);color:#fff}
.id-nav{position:absolute;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:999px;border:0;background:rgba(15,23,42,.72);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.id-count{position:absolute;bottom:10px;right:10px;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(15,23,42,.75);color:#fff}
.id-thumbs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.id-thumb{aspect-ratio:1;border-radius:8px;overflow:hidden;border:2px solid transparent;opacity:.65;cursor:pointer;padding:0;background:var(--card2)}
.id-thumb.on{border-color:var(--g);opacity:1}
.id-thumb img{width:100%;height:100%;object-fit:cover}
.id-cat{font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--g-hi)}
.id-title{font-size:clamp(22px,2.6vw,28px);font-weight:800;letter-spacing:-.01em;line-height:1.2;margin-top:2px;overflow-wrap:anywhere}
.id-loc{display:flex;align-items:center;gap:6px;margin-top:6px;font-size:14px;color:var(--muted)}
.id-seller{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card2);cursor:pointer;text-align:left;width:100%;color:inherit}
.id-seller:hover{border-color:var(--g-line)}
.id-ava{width:42px;height:42px;border-radius:999px;overflow:hidden;flex:none;background:var(--g-soft);border:1px solid var(--line);color:var(--g-hi);font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}
.id-ava img{width:100%;height:100%;object-fit:cover}
.id-ava.sm{width:30px;height:30px;font-size:11px}
.id-sname{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-weight:700;font-size:15px}
.id-pro{font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:#fbbf24;color:#2b1b00}
.id-ver{font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:999px;background:var(--g-soft);color:var(--g-hi);display:inline-flex;align-items:center;gap:4px}
.id-sub{font-size:12.5px;color:var(--muted);margin-top:2px}
.id-price{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--card2)}
.id-price small,.id-k{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
.id-price b{display:block;margin-top:4px;font-size:22px;font-weight:800;color:var(--g-hi);white-space:nowrap}
.id-price .o b{font-size:16px;font-weight:500;color:var(--muted);text-decoration:line-through;display:inline}
.id-off{display:inline-block;margin-left:8px;font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:999px;background:var(--g-soft);color:var(--g-hi);vertical-align:2px}
.id-facts{border-top:1px solid var(--line2);padding-top:14px;display:grid;gap:12px;font-size:14px}
.id-k{display:flex;align-items:center;gap:6px}
.id-price small{display:block}
.id-facts p{margin-top:3px;line-height:1.55;overflow-wrap:anywhere}
.id-watch{width:100%;min-height:42px;border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--muted);font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.id-watch:hover{color:var(--amber);border-color:var(--amber)}
.id-watch.on{background:#fbbf24;border-color:#f59e0b;color:#2b1b00}

.id-chat{display:flex;flex-direction:column;height:min(720px,calc(100vh - 110px));min-height:520px;overflow:hidden;min-width:0}
.id-chat-h{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid var(--line)}
.id-chat-ic{width:38px;height:38px;border-radius:10px;background:var(--g-soft);color:var(--g-hi);display:flex;align-items:center;justify-content:center;flex:none}
.id-chat-h h3{font-size:16px;font-weight:700;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.id-chat-h p{font-size:12.5px;color:var(--muted);margin-top:2px}
.id-own{margin-left:auto;flex:none;display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(245,158,11,.14);color:var(--amber);border:1px solid rgba(245,158,11,.35)}
.id-safe{margin:16px 20px 0;display:flex;gap:12px;padding:14px 16px;border-radius:12px;background:var(--g-soft);border:1px solid var(--g-line);font-size:13.5px;line-height:1.5;color:var(--muted)}
.id-safe svg{color:var(--g-hi);flex:none;margin-top:2px}
.id-safe b{display:block;color:var(--text);font-size:14px;margin-bottom:2px}
.id-msgs{flex:1;overflow-y:auto;padding:18px 20px;display:flex;flex-direction:column;gap:16px;min-height:0;scroll-behavior:smooth}
.id-row{display:flex;gap:10px;align-items:flex-start}
.id-row.me{justify-content:flex-end}
.id-row.sys{justify-content:center}
.id-col{display:flex;flex-direction:column;max-width:min(78%,560px);min-width:0}
.id-row.me .id-col{align-items:flex-end}
.id-bub{padding:11px 15px;border-radius:14px;font-size:14px;line-height:1.5;background:var(--bub-in);border:1px solid var(--line);overflow-wrap:anywhere;white-space:pre-wrap}
.id-row.me .id-bub{background:var(--bub-out);color:var(--bub-out-t);border-color:transparent;border-bottom-right-radius:4px}
.id-row:not(.me):not(.sys) .id-bub{border-bottom-left-radius:4px}
.id-bub.sys{background:var(--card2);color:var(--muted);font-size:12.5px;text-align:center;border-style:dashed}
.id-time{font-size:11.5px;color:var(--soft);margin-top:5px;padding:0 4px}
.id-empty{margin:auto;text-align:center;color:var(--muted);font-size:14px;max-width:300px}
.id-chips{display:flex;gap:8px;overflow-x:auto;padding:12px 20px;border-top:1px solid var(--line2);scrollbar-width:thin}
.id-chip{flex:none;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 13px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--muted);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}
.id-chip:hover{border-color:var(--g-line);color:var(--g-hi)}
.id-chip.first{background:var(--g-soft);border-color:var(--g-line);color:var(--g-hi)}
.id-form{display:flex;gap:10px;padding:14px 20px;border-top:1px solid var(--line)}
.id-in{flex:1;min-width:0;height:46px;padding:0 16px;border-radius:12px;border:1px solid var(--line);background:var(--field);color:var(--text);font-size:14px}
.id-in::placeholder{color:var(--soft)}
.id-send{width:46px;height:46px;border-radius:12px;border:0;background:var(--g);color:var(--g-ink);display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
.id-send:disabled{opacity:.45;cursor:not-allowed}
@media(max-width:520px){.id-chat-h,.id-form,.id-chips,.id-msgs{padding-left:14px;padding-right:14px}.id-safe{margin:12px 14px 0}.id-col{max-width:88%}}
@media(prefers-reduced-motion:reduce){.id-msgs{scroll-behavior:auto}}
@media(max-width:759px){.id-bar-in{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}.id-bar-in>.id-btn{justify-self:start}.id-bar-in>div{justify-self:end}.id-logo{display:flex!important;position:static!important;transform:none!important;padding:0;background:none!important;border:0!important}.id-logo img{height:28px}}
`;
