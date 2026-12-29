import React from 'react';
import { Home as HomeIcon, Compass, PlusCircle, Bell, User } from 'lucide-react';

// Bottom bar for phones and tablets: Home, Explore, Sell, Alerts, Profile
const MobileTabBar = ({ user, navigate, unread = 0, active = 'home' }) => {
  const tabs = [
    { id: 'home', label: 'Home', icon: HomeIcon, go: () => navigate('/') },
    { id: 'explore', label: 'Explore', icon: Compass, go: () => navigate('/marketplace') },
    { id: 'sell', label: 'Sell', icon: PlusCircle, go: () => navigate(user ? '/upload' : '/login') },
    { id: 'alerts', label: 'Alerts', icon: Bell, go: () => navigate(user ? '/alerts' : '/login'), badge: unread },
    { id: 'profile', label: user ? 'Profile' : 'Sign in', icon: User, go: () => navigate(user ? `/suppliers/${user.id || user._id}` : '/login') },
  ];
  return (
    <nav className="hx-tabbar lg:hidden" aria-label="Main">
      <div className="flex max-w-md mx-auto">
        {tabs.map(({ id, label, icon: Icon, go, badge }) => (
          <button key={id} type="button" onClick={go} className="hx-tab" aria-current={active === id ? 'page' : undefined}>
            <Icon className="w-[22px] h-[22px]" strokeWidth={active === id ? 2.3 : 1.8} />
            {label}
            {badge > 0 && <span className="hx-badge-dot">{badge > 9 ? '9+' : badge}</span>}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default MobileTabBar;
