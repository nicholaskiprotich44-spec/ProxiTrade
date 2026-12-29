import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import SiteHeader from './SiteHeader';
import Footer from './footer';
import { Toaster } from './Toast';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, left: 0 }); }, [pathname]);
  return null;
};

// Header and footer stay mounted; only the page between them changes.
const InfoLayout = () => {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <ScrollToTop />
      <style>{`@keyframes ptPage{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.pt-page{animation:ptPage .35s ease both}@media (prefers-reduced-motion:reduce){.pt-page{animation:none}}`}</style>
      <SiteHeader />
      <main className="flex-1 w-full">
        <div key={pathname} className="pt-page"><Outlet /></div>
      </main>
      <Footer />
      <Toaster />
    </div>
  );
};

export default InfoLayout;
