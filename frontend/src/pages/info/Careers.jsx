import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Mail } from 'lucide-react';
import PageShell from '../../components/PageShell';

const Careers = () => (
  <PageShell icon={Briefcase} eyebrow="Careers" title="We are not hiring at the moment"
    intro="There are no open roles at ProxiTrade right now. Thank you for your interest in working with us.">
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 sm:p-8 space-y-4 text-slate-400 leading-relaxed">
      <p>We are a small team and we are not recruiting at the moment. When that changes, the openings will be posted on this page.</p>
      <p>If you would still like to say hello, you are welcome to get in touch. We cannot promise a reply about jobs, but we do read every message.</p>
      <div className="pt-2 flex flex-wrap gap-3">
        <Link to="/contact" className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"><Mail className="w-4 h-4" /> Contact us</Link>
        <Link to="/about" className="border border-slate-700 hover:border-emerald-500/50 text-slate-200 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">About ProxiTrade</Link>
      </div>
    </div>
  </PageShell>
);

export default Careers;
