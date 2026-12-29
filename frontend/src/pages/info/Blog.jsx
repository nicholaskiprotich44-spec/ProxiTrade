import React from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, ArrowRight, Clock } from 'lucide-react';
import PageShell from '../../components/PageShell';
import { POSTS } from './blogPosts';

const Blog = () => (
  <PageShell icon={Newspaper} eyebrow="Blog" title="Tips for buying and selling second-hand" intro="Practical advice from the ProxiTrade team on finding good deals, selling faster and trading safely.">
    <div className="grid sm:grid-cols-2 gap-5">
      {POSTS.map((p) => (
        <Link key={p.slug} to={`/blog/${p.slug}`} className="group rounded-2xl border border-slate-800 bg-slate-900/40 hover:border-emerald-500/40 hover:-translate-y-0.5 p-6 transition-all flex flex-col">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400">{p.tag}</span>
          <h2 className="mt-2 text-lg font-bold text-slate-100 group-hover:text-emerald-400 transition-colors">{p.title}</h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed flex-1">{p.summary}</p>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {p.read} min read</span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">Read <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" /></span>
          </div>
        </Link>
      ))}
    </div>
  </PageShell>
);

export default Blog;
