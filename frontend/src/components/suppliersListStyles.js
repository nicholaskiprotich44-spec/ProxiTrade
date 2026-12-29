// Extra styles for the suppliers directory (pages/SuppliersList.jsx). Used together with SP_CSS.
export const SL_CSS = `
.sl-head h1{font-size:clamp(26px,3.4vw,34px);font-weight:800;letter-spacing:-.02em}
.sl-head p{margin-top:6px;color:var(--muted);font-size:15px}
.sl-crumb{display:none;font-size:14px;color:var(--soft)}
.sl-crumb b{color:var(--text);font-weight:600}
@media(min-width:768px){.sl-crumb{display:block}}
.sl-layout{display:grid;gap:20px;margin-top:22px;grid-template-columns:minmax(0,1fr)}
@media(min-width:1024px){.sl-layout{grid-template-columns:260px minmax(0,1fr);gap:28px}}
.sl-side{background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--sh);align-self:start;overflow:hidden}
@media(min-width:1024px){.sl-side{position:sticky;top:80px}}
.sl-side-h{display:flex;align-items:center;justify-content:space-between;padding:16px 18px;border-bottom:1px solid var(--line);font-weight:800;font-size:16px}
.sl-clear{background:none;border:0;color:var(--muted);font-size:12.5px;cursor:pointer}
.sl-clear:hover{color:var(--g-hi)}
.sl-grp{padding:16px 18px;border-bottom:1px solid var(--line2)}
.sl-grp:last-child{border-bottom:0}
.sl-grp h4{font-size:13px;font-weight:700;margin-bottom:10px}
.sl-chk{display:flex;align-items:center;gap:9px;padding:4px 0;font-size:14px;color:var(--muted);cursor:pointer}
.sl-chk input{appearance:none;-webkit-appearance:none;width:17px;height:17px;border-radius:5px;border:1.5px solid var(--line);background:var(--card);display:grid;place-content:center;flex:none;cursor:pointer;margin:0}
.sl-chk input[type=radio]{border-radius:999px}
.sl-chk input:checked{background:var(--g);border-color:var(--g)}
.sl-chk input:checked::after{content:"";width:5px;height:9px;border:solid var(--g-ink);border-width:0 2px 2px 0;transform:rotate(45deg) translate(-1px,-1px)}
.sl-chk input[type=radio]:checked::after{width:6px;height:6px;border:0;border-radius:999px;background:var(--g-ink);transform:none}
.sl-chk input:focus-visible{outline:2px solid var(--g);outline-offset:2px}
.sl-chk em{font-style:normal;color:var(--soft)}
.sl-chk.on{color:var(--text)}
.sl-counties{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 8px}
.sl-select{width:100%;height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--text);font:inherit;font-size:14px}
.sl-select:focus-visible,.sl-search input:focus-visible{outline:2px solid var(--g);outline-offset:1px}
.sl-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.sl-search{position:relative;flex:1 1 240px;min-width:0}
.sl-search svg{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.sl-search input{width:100%;height:42px;padding:0 14px 0 40px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--text);font:inherit;font-size:14px}
.sl-search input::placeholder{color:var(--soft)}
.sl-seg{display:inline-flex;padding:3px;border-radius:999px;border:1px solid var(--line);background:var(--card)}
.sl-seg button{height:34px;padding:0 14px;border-radius:999px;border:0;background:transparent;color:var(--muted);font-size:13.5px;font-weight:600;cursor:pointer;white-space:nowrap}
.sl-seg button[aria-pressed=true]{background:var(--g);color:var(--g-ink)}
.sl-count{font-size:13.5px;color:var(--muted);white-space:nowrap}
.sl-ftoggle{display:inline-flex}
@media(min-width:1024px){.sl-ftoggle{display:none!important}}
.sl-side.closed{display:none}
@media(min-width:1024px){.sl-side.closed{display:block}}
.sl-grid{display:grid;gap:16px;margin-top:16px;grid-template-columns:minmax(0,1fr)}
@media(min-width:640px){.sl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1280px){.sl-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.sl-card{position:relative;display:flex;flex-direction:column;gap:14px;padding:20px;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--sh);cursor:pointer;transition:transform .15s,border-color .15s;min-width:0;text-align:left;color:inherit;font:inherit}
.sl-card:hover{transform:translateY(-2px);border-color:var(--g-line)}
.sl-card:focus-visible{outline:2px solid var(--g);outline-offset:2px}
.sl-top{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}
.sl-ava{position:relative;flex:none}
.sl-ava-in{width:58px;height:58px;border-radius:999px;overflow:hidden;background:var(--card2);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;color:var(--g-hi)}
.sl-ava-in img{width:100%;height:100%;object-fit:cover}
.sl-ava-v{position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:999px;background:var(--g);color:var(--g-ink);border:2px solid var(--card);display:flex;align-items:center;justify-content:center}
.sl-tier{flex:none;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;padding:4px 10px;border-radius:999px;background:var(--card2);color:var(--muted);border:1px solid var(--line)}
.sl-tier.pro{background:rgba(245,158,11,.14);color:var(--amber);border-color:rgba(245,158,11,.4)}
.sl-name{font-size:18px;font-weight:800;display:flex;align-items:center;gap:6px;min-width:0;letter-spacing:-.01em}
.sl-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sl-meta{display:flex;flex-direction:column;gap:6px;margin-top:6px;font-size:13.5px;color:var(--muted)}
.sl-meta span{display:flex;align-items:center;gap:6px}
.sl-meta svg{color:var(--soft);flex:none}
.sl-go{margin-top:auto;width:100%}
.sl-become{align-items:center;justify-content:center;text-align:center;border-style:dashed;background:transparent;box-shadow:none;min-height:200px}
.sl-become b{font-size:18px}
.sl-become p{font-size:13.5px;color:var(--muted);max-width:220px}
.sl-empty{margin-top:16px;border:1px dashed var(--line);border-radius:14px;padding:44px 16px;text-align:center;color:var(--muted)}
.sl-skel{height:190px;border-radius:14px;background:var(--card);border:1px solid var(--line);animation:slp 1.2s ease-in-out infinite}
@keyframes slp{50%{opacity:.5}}
@media(prefers-reduced-motion:reduce){.sl-skel{animation:none}.sl-card{transition:none}}
`;
