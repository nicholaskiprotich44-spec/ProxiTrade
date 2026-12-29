import React from 'react';
import { Clock, CheckCircle } from 'lucide-react';

const RecentListings = ({ listings, listingsLoading, navigate }) => {
  return (
    <div className="lg:col-span-8 space-y-6">
      <h2 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2 border-b border-slate-900 pb-3">
        <Clock className="w-4 h-4 text-emerald-400" /> Recent Listings 
        <span className="text-[10px] text-slate-500 lowercase font-normal">(Live marketplace updates)</span>
      </h2>

      {listingsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(6)].map((_, idx) => (
            <div key={idx} className="h-64 bg-slate-900/40 rounded-xl border border-slate-900 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {listings.map((item) => {
            const isProUser = item.User?.role?.toLowerCase() === 'pro' || item.User?.accountType?.toLowerCase() === 'pro';
            return (
              <div 
                key={item.id} 
                onClick={() => navigate(`/items/${item.id}`)}
                className={`group bg-gradient-to-b from-slate-900/40 to-slate-950/20 border border-slate-900 p-3 rounded-xl transition-all duration-300 flex flex-col justify-between cursor-pointer hover:shadow-2xl hover:-translate-y-0.5 ${
                  isProUser 
                    ? 'hover:border-amber-500/30 hover:shadow-amber-500/[0.02]' 
                    : 'hover:border-emerald-500/20 hover:shadow-emerald-500/[0.02]'
                }`}
              >
                <div className="space-y-3">
                  <div className="aspect-[4/3] w-full bg-slate-950 rounded-lg overflow-hidden relative border border-slate-900/60">
                    <img 
                      src={item.images?.[0] || 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=800'} 
                      alt={item.name} 
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    {isProUser && (
                      <span className="absolute top-2.5 right-2.5 text-[9px] font-bold text-amber-400 bg-amber-950/80 border border-amber-900/40 px-2 py-0.5 rounded tracking-wide uppercase backdrop-blur-sm shadow-md">
                        Pro Supplier
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-1 px-1">
                    <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">{item.condition || 'Asset'}</p>
                    <h4 className={`text-xs font-bold text-white tracking-tight truncate transition-colors ${isProUser ? 'group-hover:text-amber-400' : 'group-hover:text-emerald-400'}`}>
                      {item.name}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 px-1 mt-3 border-t border-slate-900/80">
                  <span className={`text-xs font-bold ${isProUser ? 'text-amber-400' : 'text-emerald-400'}`}>
                    Ksh {Number(item.resalePrice || 0).toLocaleString()}
                  </span>
                  <div className="flex items-center gap-1 text-[9px] tracking-wider uppercase font-bold max-w-[120px]">
                    {isProUser ? (
                      <span className="text-amber-400 flex items-center gap-1 bg-amber-500/5 px-1.5 py-0.5 rounded border border-amber-500/10 text-[8px]">
                        <CheckCircle className="w-2.5 h-2.5 text-amber-400 shrink-0" /> PRO
                      </span>
                    ) : (
                      <span className="text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 text-[8px]">
                        CASUAL
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {listings.length === 0 && (
            <div className="col-span-3 text-center py-12 text-[10px] text-slate-600 uppercase tracking-widest">
              No active assets registered in cluster network streams.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecentListings;