import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';
import { POSTS } from './blogPosts';

const BlogPost = () => {
  const { slug } = useParams();
  const post = POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-100">We could not find that article</h1>
        <p className="mt-2 text-slate-400">It may have been moved or removed.</p>
        <Link to="/blog" className="inline-block mt-5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">Back to the blog</Link>
      </div>
    );
  }
  const more = POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-6 py-10 sm:py-14">
      <Link to="/blog" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-400 transition-colors"><ArrowLeft className="w-3.5 h-3.5" /> All articles</Link>
      <span className="mt-6 block text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400">{post.tag}</span>
      <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-100">{post.title}</h1>
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500"><Clock className="w-3.5 h-3.5" /> {post.read} min read · ProxiTrade Team</p>
      <div className="mt-8 space-y-4 text-slate-400 leading-relaxed">
        {post.body.map((b, i) => {
          if (typeof b === 'string') return <p key={i}>{b}</p>;
          if (b.h) return <h2 key={i} className="pt-3 text-xl font-bold text-slate-100">{b.h}</h2>;
          return (
            <ul key={i} className="space-y-2">
              {b.list.map((li) => <li key={li} className="flex gap-2.5"><span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />{li}</li>)}
            </ul>
          );
        })}
      </div>

      <div className="mt-12 pt-8 border-t border-slate-800">
        <p className="text-sm font-semibold text-slate-200">Keep reading</p>
        <div className="mt-3 grid sm:grid-cols-2 gap-4">
          {more.map((p) => (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="rounded-xl border border-slate-800 bg-slate-900/40 hover:border-emerald-500/40 p-4 transition-colors">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">{p.tag}</span>
              <p className="mt-1 text-sm font-semibold text-slate-100">{p.title}</p>
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
};

export default BlogPost;
