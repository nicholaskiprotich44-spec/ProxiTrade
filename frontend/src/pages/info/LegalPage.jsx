import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../../components/PageShell';

// Shared layout for long documents: contents list on the side (desktop) + numbered sections.
// A section body item is a string (paragraph) or { list: [...] }.
const LegalPage = ({ icon, eyebrow, title, intro, updated, sections, footer }) => {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setActive(vis.target.id);
    }, { rootMargin: '-120px 0px -65% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  return (
    <PageShell wide icon={icon} eyebrow={eyebrow} title={title} intro={intro}>
      <p className="-mt-4 mb-8 text-xs font-mono text-slate-500">Last updated: {updated}</p>
      <div className="grid lg:grid-cols-[240px_1fr] gap-10">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-40 space-y-1 text-sm border-l border-slate-800">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                  className={`block -ml-px pl-4 py-1.5 border-l transition-colors ${active === s.id ? 'border-emerald-400 text-emerald-400 font-semibold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-9 min-w-0 max-w-3xl">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-40">
              <h2 className="text-xl font-bold text-slate-100">{i + 1}. {s.title}</h2>
              <div className="mt-3 space-y-3 text-sm text-slate-400 leading-relaxed">
                {s.body.map((b, k) => typeof b === 'string'
                  ? <p key={k}>{b}</p>
                  : <ul key={k} className="space-y-2">{b.list.map((li) => <li key={li} className="flex gap-2.5"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />{li}</li>)}</ul>)}
              </div>
            </section>
          ))}
          {footer || (
            <p className="pt-6 border-t border-slate-800 text-sm text-slate-400">
              Questions about this page? <Link to="/contact" className="text-emerald-400 hover:text-emerald-300 font-semibold">Contact us</Link>.
            </p>
          )}
        </div>
      </div>
    </PageShell>
  );
};

export default LegalPage;
