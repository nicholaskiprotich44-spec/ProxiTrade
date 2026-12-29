import React from 'react';

// Shared page heading + width for the footer pages
const PageShell = ({ eyebrow, title, intro, icon: Icon, wide = false, children }) => (
  <div className={`mx-auto px-5 sm:px-6 py-10 sm:py-14 ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}>
    <header className="mb-8 sm:mb-10">
      {eyebrow && (
        <span className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400">
          {Icon && <Icon className="w-4 h-4" />} {eyebrow}
        </span>
      )}
      <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-100">{title}</h1>
      {intro && <p className="mt-3 text-slate-400 leading-relaxed max-w-2xl">{intro}</p>}
    </header>
    {children}
  </div>
);

export default PageShell;
