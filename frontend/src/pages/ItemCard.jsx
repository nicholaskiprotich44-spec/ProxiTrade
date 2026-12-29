import { useNavigate } from 'react-router-dom';
import { MessageSquare, MapPin } from 'lucide-react';

const ItemCard = ({ item }) => {
  const navigate = useNavigate();

  // Handle click on card container to route into explicit details view
  const handleViewDetails = () => {
    navigate(`/items/${item.id || item._id}`);
  };

  return (
    <div 
      onClick={handleViewDetails}
      className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-4 overflow-hidden group cursor-pointer transition-all duration-300 hover:-translate-y-1 shadow-xl hover:shadow-emerald-500/[0.02]"
    >
      {/* Product Image Stage Display */}
      <div className={`w-full h-44 bg-slate-950 rounded-xl overflow-hidden relative mb-4 ${item.inStock === false ? 'opacity-60' : ''}`}>
        {item.images && item.images.length > 0 ? (
          <img 
            src={item.images[0]} 
            alt={item.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs font-mono">
            NO_PREVIEW_ASSET
          </div>
        )}
        {item.inStock === false && (
          <span className="absolute top-2 left-2 bg-rose-600 text-white text-[10px] font-mono font-black uppercase tracking-wider px-2 py-1 rounded-md shadow-lg">
            Sold
          </span>
        )}
        <span className="absolute bottom-2 right-2 bg-slate-950/80 backdrop-blur-md text-[11px] font-mono text-emerald-400 font-bold px-2 py-1 rounded-lg border border-slate-800">
          KSh {Number(item.resalePrice).toLocaleString()}
        </span>
      </div>

      {/* Info Breakdown Layer */}
      <div className="space-y-2">
        <div className="flex justify-between items-start gap-2">
          <h3 className="text-sm font-bold text-slate-200 truncate group-hover:text-emerald-400 transition-colors">
            {item.name}
          </h3>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 shrink-0">
            {item.condition}
          </span>
        </div>

        <p className="text-xs text-slate-400 line-clamp-2 min-h-[2rem]">
          {item.description}
        </p>

        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-600" />
            <span>Locate Bounds</span>
          </div>
          <div className="flex items-center gap-1 text-emerald-400/80">
            <MessageSquare className="w-3 h-3" />
            <span>Negotiate</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemCard;