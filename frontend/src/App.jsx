import React, { useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home'; 
import UploadForm from './pages/UploadForm';
import MarketPlace from './pages/MarketPlace';
import Login from './pages/Login';
import Register from './pages/Register';
import ItemDetail from './pages/ItemDetail';
import WorkSpace from './pages/WorkSpace';
import SuppliersList from './pages/SuppliersList'; // New Suppliers List Page
import Alerts from './pages/Alerts'; // Price drop alerts, deals and watchlist
import SupplierProfile from './pages/SupplierProfile'; // Live supplier profile (stats, listings, reviews)
// Footer pages: they share one header + footer, only the page in between changes
import InfoLayout from './components/InfoLayout';
import RequireAuth from './components/RequireAuth';
import Trending from './pages/info/Trending';
import Upgrade from './pages/info/Upgrade';
import Guidelines from './pages/info/Guidelines';
import About from './pages/info/About';
import Blog from './pages/info/Blog';
import BlogPost from './pages/info/BlogPost';
import Careers from './pages/info/Careers';
import Press from './pages/info/Press';
import Contact from './pages/info/Contact';
import Help from './pages/info/Help';
import Protection from './pages/info/Protection';
import Disputes from './pages/info/Disputes';
import ApiDocs from './pages/info/ApiDocs';
import Status from './pages/info/Status';
import Privacy from './pages/info/Privacy';
import Terms from './pages/info/Terms';
import Cookies from './pages/info/Cookies';
import Accessibility from './pages/info/Accessibility';

// =======================================================
// AUTOMATED INACTIVITY MONITORING NODE (45 MINS)
// =======================================================
const IdleTimer = ({ children }) => {
  const { logout, user } = useAuth();
  const timerRef = useRef(null);

  // ⏱️ 45 Minutes execution boundary in milliseconds (45 * 60 * 1000)
  const INACTIVITY_LIMIT = 45 * 60 * 1000; 

  const resetTimer = () => {
    // Destroy background countdown if user generates fresh telemetry interaction
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Only configure idle monitor if an active session profile is running
    if (user) {
      timerRef.current = setTimeout(() => {
        console.log("SESSION_EXPIRED: 45-minute inactivity threshold breached.");
        logout();
        window.location.href = '/login'; // Force-route profile down to the login gate
      }, INACTIVITY_LIMIT);
    }
  };

  useEffect(() => {
    // Array tracking active human telemetry input types
    const events = [
      'mousedown', 
      'mousemove', 
      'keypress', 
      'scroll', 
      'touchstart',
      'click'
    ];

    if (user) {
      resetTimer();
      events.forEach(event => window.addEventListener(event, resetTimer));
    }

    // Clean up lifecycle listeners on unmount or logout mutation
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach(event => window.removeEventListener(event, resetTimer));
    };
  }, [user]);

  return <>{children}</>;
};

// =======================================================
// INTERFACE RENDERING SUBSYSTEM COMPONENTS
// =======================================================
const ProDashboard = () => (
  <div className="p-8 max-w-7xl mx-auto mt-10">
    <h2 className="text-2xl font-bold text-emerald-400 font-mono tracking-tight">Exclusive Pro Seller Dashboard 👑</h2>
    <p className="text-slate-400 mt-2 text-sm font-light">Only viewable if your account status is authorized as 'Pro'.</p>
  </div>
);

const AccessDeniedNotice = () => (
  <div className="p-8 max-w-7xl mx-auto text-rose-400 mt-10">
    <h2 className="text-2xl font-bold font-mono tracking-tight">Access Denied 🛑</h2>
    <p className="text-slate-400 mt-2 text-sm font-light">You must log into a registered account to view this content.</p>
    <Link to="/login" className="inline-block mt-4 bg-rose-500/10 border border-rose-500/20 text-rose-300 px-4 py-2 rounded-lg text-xs hover:bg-rose-500/20 transition-all">
      Go to Login Gateway
    </Link>
  </div>
);

const UnauthorizedNotice = () => (
  <div className="p-8 max-w-7xl mx-auto text-amber-500 mt-10">
    <h2 className="text-2xl font-bold font-mono tracking-tight">RBAC Restriction 🛡️</h2>
    <p className="text-slate-400 mt-2 text-sm font-light">Your current account type (Casual) does not have access to this feature. Please upgrade to Pro.</p>
  </div>
);

// =======================================================
// MAIN ROUTING ARCHITECTURE
// =======================================================
function App() {
  return (
    <AuthProvider>
      {/* CARDINAL TIMEOUT WRAPPER */}
      <IdleTimer>
        <Router>
          <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-emerald-500 selection:text-slate-950">
            
            <Routes>
              {/* Base Endpoint - Spins up the dynamic Header + Hero layout */}
              <Route path="/" element={<Home />} />
              
              {/* Guest Authentication Routing Nodes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/access-denied" element={<AccessDeniedNotice />} />
              <Route path="/unauthorized" element={<UnauthorizedNotice />} />
              <Route path="/items/:id" element={<ItemDetail />} />

              {/* Protected Core Upload Node */}
              <Route path="/upload" element={
                  <UploadForm />
              } />
              <Route path="/marketplace" element={<MarketPlace />} />
              <Route path="/marketplace/item/:id" element={<ItemDetail />} />
              <Route path="/workspace" element={
                <RequireAuth reason="Sign in to open your workspace."><WorkSpace /></RequireAuth>
              } />
              <Route path="/supplierslist" element={<SuppliersList />} />
              <Route path="/suppliers" element={<SuppliersList />} />
              <Route path="/suppliers/:id" element={<SupplierProfile />} />
              <Route path="/alerts" element={<Alerts />} />

              {/* Footer pages: one persistent header and footer (InfoLayout), the content swaps in between */}
              <Route element={<InfoLayout />}>
                <Route path="/trending" element={<Trending />} />
                <Route path="/upgrade" element={<Upgrade />} />
                <Route path="/guidelines" element={<Guidelines />} />
                <Route path="/about" element={<About />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/press" element={<Press />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/help" element={<Help />} />
                <Route path="/protection" element={<Protection />} />
                <Route path="/disputes" element={<Disputes />} />
                <Route path="/docs" element={<ApiDocs />} />
                <Route path="/status" element={<Status />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/cookies" element={<Cookies />} />
                <Route path="/accessibility" element={<Accessibility />} />
              </Route>
              {/* Restricted Role-Based Premium Node */}
              <Route path="/pro-dashboard" element={
                <ProtectedRoute allowedRoles={['Pro', 'pro']}>
                  <ProDashboard />
                </ProtectedRoute>
              } />
            </Routes>

          </div>
        </Router>
      </IdleTimer>
    </AuthProvider>
  );
}

export default App;