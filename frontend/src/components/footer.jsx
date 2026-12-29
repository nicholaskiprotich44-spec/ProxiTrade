import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    // pt-keep-dark: the footer keeps its dark look in light mode too
    <div className="pt-keep-dark">
    <footer className="w-full bg-slate-950 text-slate-400 text-sm border-t border-slate-900/60 transition-all duration-300">
      {/* Upper Section: Brand and Link Columns */}
      <div className="max-w-7xl mx-auto px-4 pt-16 pb-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-4">
        
            {/* Brand Column */}
        <div className="space-y-4 lg:col-span-1">
        <Link to="/" className="inline-block">
          <img
            src="/logo/proxitrade-dark.svg"
            alt="ProxiTrade"
            className="h-11 w-auto select-none"
            draggable={false}
          />
        </Link>
        <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
            An advanced location-intelligent marketplace that uses precise proximity mapping to connect you with top-tier local suppliers and premium design assets in your region.
        </p>
        </div>

        {/* Column 1: Marketplace */}
        <div className="space-y-3.5">
          <h4 className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">Marketplace</h4>
          <ul className="space-y-2.5">
            <li><Link to="/marketplace" className="hover:text-emerald-400 transition-colors">Browse listings</Link></li>
            <li><Link to="/trending" className="hover:text-emerald-400 transition-colors">Trending this week</Link></li>
            <li><Link to="/alerts" className="hover:text-emerald-400 transition-colors">Price drop alerts</Link></li>
            <li><Link to="/suppliers" className="hover:text-emerald-400 transition-colors">Verified suppliers</Link></li>
          </ul>
        </div>

        {/* Column 2: Sell */}
        <div className="space-y-3.5">
          <h4 className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">Sell</h4>
          <ul className="space-y-2.5">
            <li><Link to="/upload" className="hover:text-emerald-400 transition-colors">Create listing</Link></li>
            <li className="flex items-center gap-2">
              <Link to="/upgrade" className="hover:text-emerald-400 transition-colors">Upgrade to Pro</Link>
              <span className="text-[10px] font-medium px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-md uppercase tracking-wider font-mono scale-90">Hot</span>
            </li>
            <li><Link to="/workspace" className="hover:text-emerald-400 transition-colors">My workspace</Link></li>
            <li><Link to="/guidelines" className="hover:text-emerald-400 transition-colors">Seller guidelines</Link></li>
          </ul>
        </div>

        {/* Column 3: Company */}
        <div className="space-y-3.5">
          <h4 className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">Company</h4>
          <ul className="space-y-2.5">
            <li><Link to="/about" className="hover:text-emerald-400 transition-colors">About ProxiTrade</Link></li>
            <li><Link to="/blog" className="hover:text-emerald-400 transition-colors">Blog</Link></li>
            <li><Link to="/careers" className="hover:text-emerald-400 transition-colors">Careers</Link></li>
            <li><Link to="/press" className="hover:text-emerald-400 transition-colors">Press kit</Link></li>
            <li><Link to="/contact" className="hover:text-emerald-400 transition-colors">Contact us</Link></li>
          </ul>
        </div>

        {/* Column 4: Support */}
        <div className="space-y-3.5">
          <h4 className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">Support</h4>
          <ul className="space-y-2.5">
            <li><Link to="/help" className="hover:text-emerald-400 transition-colors">Help centre</Link></li>
            <li><Link to="/protection" className="hover:text-emerald-400 transition-colors">Buyer protection</Link></li>
            <li><Link to="/disputes" className="hover:text-emerald-400 transition-colors">Dispute resolution</Link></li>
            <li><Link to="/docs" className="hover:text-emerald-400 transition-colors">API documentation</Link></li>
            <li><Link to="/status" className="hover:text-emerald-400 transition-colors">Status page</Link></li>
          </ul>
        </div>

      </div>

      {/* Separator Rule */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="w-full h-px bg-slate-900" />
      </div>

      {/* Lower Section: Copyright and Meta Telemetry */}
      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500 font-normal">
        
        {/* Left Side: Copyright & Direct Legal Plain Links */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left">
          <span>© 2026 ProxiTrade Ltd. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-slate-300 transition-colors">Privacy policy</Link>
            <Link to="/terms" className="hover:text-slate-300 transition-colors">Terms of service</Link>
            <Link to="/cookies" className="hover:text-slate-300 transition-colors">Cookie settings</Link>
            <Link to="/accessibility" className="hover:text-slate-300 transition-colors">Accessibility</Link>
          </div>
        </div>

        {/* Right Side: Operational Telemetry Metrics */}
        <div className="flex items-center gap-6">
          <Link to="/status" className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>All systems operational</span>
          </Link>
          <span className="font-mono text-slate-600">v1.0.4</span>
          <button className="hover:text-slate-300 transition-colors cursor-pointer">English</button>
        </div>

      </div>
    </footer>
    </div>
  );
};

export default Footer;