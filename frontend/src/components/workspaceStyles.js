// Styles for the Workspace dashboard (pages/WorkSpace.jsx). Colours are CSS variables: instant light/dark switch.
const D = `--bg:#070d18;--card:#0E1826;--card2:#0b1420;--field:#09111d;--line:rgba(148,163,184,.2);--line2:rgba(148,163,184,.12);--text:#f1f5f9;--muted:#9fb0c3;--soft:#6f8197;--g:#10b981;--g-hi:#34d399;--g-ink:#04201a;--g-soft:rgba(16,185,129,.12);--g-line:rgba(52,211,153,.4);--amber:#fbbf24;--rose:#fb7185;--rose-soft:rgba(244,63,94,.12);--sh:0 1px 2px rgba(0,0,0,.35)`;
const L = `--bg:#f1f5f3;--card:#ffffff;--card2:#f4f8f6;--field:#ffffff;--line:#d9e4df;--line2:#e6eeea;--text:#0f1f1b;--muted:#46605a;--soft:#7b8f88;--g:#0ea371;--g-hi:#0c8c62;--g-ink:#ffffff;--g-soft:#e7f7f0;--g-line:rgba(14,163,113,.45);--amber:#b45309;--rose:#e11d48;--rose-soft:#ffe4e9;--sh:0 1px 2px rgba(15,31,27,.05),0 10px 24px -18px rgba(15,31,27,.25)`;

export const WS_CSS = `
.ws{${D};background:var(--bg);color:var(--text);min-height:100vh}
.pt-light .ws{${L}}
.ws *{box-sizing:border-box}
.ws button,.ws input,.ws select,.ws textarea{font:inherit}
:where(.ws-btn){display:inline-flex}
.ws-btn{align-items:center;justify-content:center;gap:7px;min-height:38px;padding:0 14px;border-radius:10px;font-size:13.5px;font-weight:600;cursor:pointer;white-space:nowrap;border:1px solid transparent;color:inherit;transition:filter .15s,border-color .15s,background .15s}
.ws-btn:focus-visible,.ws-tab:focus-visible,.ws-iconbtn:focus-visible,.ws-in:focus-visible{outline:2px solid var(--g);outline-offset:2px}
.ws-ghost{background:var(--card);border-color:var(--line);color:var(--text)}
.ws-ghost:hover{border-color:var(--g-line);color:var(--g-hi)}
.ws-primary{background:var(--g);color:var(--g-ink)}
.ws-primary:hover:not(:disabled){filter:brightness(1.07)}
.ws-primary:disabled{opacity:.55;cursor:not-allowed}
.ws-soft{background:var(--g-soft);border-color:var(--g-line);color:var(--g-hi)}
.ws-soft:hover{background:var(--g);color:var(--g-ink)}
.ws-danger{background:var(--rose);color:#fff}
.ws-iconbtn{position:relative;width:38px;height:38px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--muted);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
.ws-iconbtn:hover{color:var(--g-hi);border-color:var(--g-line)}
.ws-iconbtn.del:hover{color:var(--rose);border-color:var(--rose)}
.ws-dot{position:absolute;top:7px;right:8px;width:8px;height:8px;border-radius:99px;background:var(--g);box-shadow:0 0 0 2px var(--card)}
.ws-bar{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.ws-bar-in{max-width:72rem;margin:0 auto;padding:10px 16px;display:flex;align-items:center;gap:10px;position:relative}
.ws-logo{position:absolute;left:50%;transform:translateX(-50%);display:none;cursor:pointer;background:none;border:0;padding:0}
@media(min-width:760px){.ws-logo{display:block}}
.ws-logo img{height:26px;width:auto}
.ws-main{max-width:72rem;margin:0 auto;padding:22px 20px 64px}
.ws-hero{display:flex;flex-wrap:wrap;align-items:center;gap:16px 18px;justify-content:space-between}
.ws-id{display:flex;align-items:center;gap:14px;min-width:0}
.ws-ava{width:48px;height:48px;border-radius:999px;border:2px solid var(--g);padding:2px;flex:none}
.ws-ava-in{width:100%;height:100%;border-radius:999px;overflow:hidden;background:var(--g-soft);color:var(--g-hi);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px}
.ws-ava-in img{width:100%;height:100%;object-fit:cover}
.ws-title{font-size:clamp(22px,2.6vw,28px);font-weight:800;letter-spacing:-.02em;line-height:1.1}
.ws-title b{color:var(--g)}
.ws-sub{margin-top:4px;color:var(--muted);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ws-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:18px}
@media(min-width:768px){.ws-stats{grid-template-columns:repeat(4,minmax(0,1fr))}}
.ws-stat{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;box-shadow:var(--sh);text-align:left;color:inherit;cursor:pointer}
.ws-stat:hover{border-color:var(--g-line)}
.ws-stat b{display:block;font-size:20px;font-weight:800;letter-spacing:-.02em}
.ws-stat span{font-size:12.5px;color:var(--muted)}
.ws-tabs{display:flex;gap:4px;margin-top:20px;border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}
.ws-tabs::-webkit-scrollbar{display:none}
.ws-tab{flex:none;display:inline-flex;align-items:center;gap:7px;padding:10px 14px;border:0;border-bottom:2px solid transparent;background:none;color:var(--muted);font-size:13.5px;font-weight:600;cursor:pointer;margin-bottom:-1px;white-space:nowrap}
.ws-tab:hover{color:var(--text)}
.ws-tab[aria-selected=true]{color:var(--g-hi);border-bottom-color:var(--g);background:var(--g-soft);border-radius:8px 8px 0 0}
.ws-grid{display:grid;gap:14px;margin-top:18px;grid-template-columns:minmax(0,1fr)}
@media(min-width:640px){.ws-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:900px){.ws-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:1180px){.ws-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.ws-card{background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh);padding:10px;display:flex;flex-direction:column;gap:10px;min-width:0}
.ws-img{position:relative;aspect-ratio:4/3;max-height:190px;width:100%;border-radius:12px;overflow:hidden;background:var(--card2);display:flex;align-items:center;justify-content:center;color:var(--soft);font-size:12.5px}
.ws-img img{width:100%;height:100%;object-fit:cover}
.ws-img img.sold{opacity:.45}
.ws-price{position:absolute;top:8px;right:8px;font-size:12px;font-weight:800;padding:4px 10px;border-radius:8px;background:rgba(255,255,255,.94);color:#0c8c62;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.ws-soldtag{position:absolute;top:8px;left:8px;font-size:10.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;padding:4px 10px;border-radius:8px;background:#e11d48;color:#fff}
.ws-name{font-size:14.5px;font-weight:700;padding:0 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ws-meta{padding:0 4px;margin-top:-6px;font-size:12.5px;color:var(--muted)}
.ws-acts{display:flex;gap:6px;padding-top:10px;border-top:1px solid var(--line2);margin-top:auto}
.ws-acts .ws-btn{flex:1;min-height:34px;font-size:12.5px;padding:0 8px}
.ws-card .ws-full{min-height:34px;font-size:12.5px}
.ws-card .ws-iconbtn{width:34px;height:34px}
.ws-full{width:100%}
.ws-empty{margin-top:22px;border:1px dashed var(--line);border-radius:16px;padding:56px 16px;text-align:center;color:var(--muted)}
.ws-empty b{display:block;color:var(--text);font-size:16px;margin-bottom:4px}
.ws-list{margin-top:18px;display:grid;gap:10px}
.ws-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;box-shadow:var(--sh)}
.ws-row-l{display:flex;align-items:flex-start;gap:12px;min-width:0;flex:1 1 280px}
.ws-from{font-weight:700;font-size:14.5px}
.ws-re{font-size:12.5px;color:var(--muted);margin-left:6px}
.ws-msg{margin-top:4px;font-size:14px;color:var(--muted);white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ws-time{margin-top:6px;font-size:12px;color:var(--soft)}
.ws-thumb{width:52px;height:52px;border-radius:12px;overflow:hidden;background:var(--card2);border:1px solid var(--line2);flex:none;display:flex;align-items:center;justify-content:center;color:var(--soft);font-size:10px}
.ws-thumb img{width:100%;height:100%;object-fit:cover}
.ws-cartprice{color:var(--g-hi);font-weight:800;margin-top:2px}
.ws-total{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-radius:14px;background:var(--g-soft);border:1px solid var(--g-line);font-weight:700}
.ws-total b{color:var(--g-hi);font-size:18px}
.ws-pop{position:absolute;right:0;top:46px;width:min(320px,calc(100vw - 32px));background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 40px -16px rgba(0,0,0,.45);overflow:hidden;z-index:40}
.ws-pop-h{display:flex;justify-content:space-between;padding:12px 14px;border-bottom:1px solid var(--line);font-size:13px;font-weight:700}
.ws-pop-h span{color:var(--g-hi)}
.ws-pop-i{display:flex;gap:10px;padding:11px 14px;border:0;border-bottom:1px solid var(--line2);background:none;width:100%;text-align:left;color:inherit;cursor:pointer}
.ws-pop-i:hover{background:var(--g-soft)}
.ws-pop-i p{font-size:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ws-pop-i b{font-size:13px;display:block}
.ws-modal{position:fixed;inset:0;z-index:60;background:rgba(2,6,23,.6);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px}
.ws-modal-box{width:100%;max-width:440px;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 24px 60px -20px rgba(0,0,0,.6);overflow:hidden}
.ws-modal-h{display:flex;align-items:center;justify-content:space-between;padding:16px 18px;border-bottom:1px solid var(--line);font-size:16px;font-weight:800}
.ws-modal-b{padding:18px;display:grid;gap:14px;font-size:14px}
.ws-lbl{display:block;font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.ws-in{width:100%;min-height:42px;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--field);color:var(--text);font-size:14px}
.ws-help{font-size:12.5px;color:var(--soft);margin-top:6px}
.ws-modal-f{display:flex;gap:10px;padding-top:6px}
.ws-modal-f .ws-btn{flex:1}
@media(prefers-reduced-motion:reduce){.ws-btn{transition:none}}
@media(max-width:759px){.ws-bar-in{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}.ws-bar-in>.ws-btn{justify-self:start}.ws-bar-in>div{justify-self:end}.ws-logo{display:block!important;position:static!important;transform:none!important}}
@media(max-width:399px){.ws-bar-in .ws-iconbtn[title="Refresh"]{display:none}}
`;
