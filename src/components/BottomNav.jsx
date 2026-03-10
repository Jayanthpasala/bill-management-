import React from 'react';
import { NavLink } from 'react-router-dom';

const BottomNav = ({ role }) => {
  const navItems = [];

  if (role === 'floor_employee') {
    navItems.push(
      { to: '/floor/home', icon: 'home', label: 'Home' },
      { to: '/scan', icon: 'barcode_scanner', label: 'Scan' },
      { to: '/orders', icon: 'assignment', label: 'Orders' },
      { to: '/profile', icon: 'account_circle', label: 'Profile' }
    );
  } else if (role === 'owner') {
    navItems.push(
      { to: '/owner/dashboard', icon: 'home', label: 'Home' },
      { to: '/locations', icon: 'map', label: 'Locations' },
      { to: '/orders/create', icon: 'add', label: 'Add', isFab: true },
      { to: '/inventory', icon: 'inventory_2', label: 'Inventory' },
      { to: '/reports', icon: 'bar_chart', label: 'Reports' }
    );
  } else {
    // Default or other roles
    navItems.push(
      { to: '/floor/home', icon: 'home', label: 'Home' },
      { to: '/scan', icon: 'barcode_scanner', label: 'Scan' },
      { to: '/orders', icon: 'assignment', label: 'Orders' },
      { to: '/profile', icon: 'account_circle', label: 'Profile' }
    );
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-3 flex justify-between items-center z-50 max-w-[390px] mx-auto">
      {navItems.map((item, idx) => (
        item.isFab ? (
          <div key={idx} className="relative -top-6">
            <NavLink
              to={item.to}
              className="bg-primary text-white size-14 rounded-full shadow-lg shadow-primary/40 flex items-center justify-center border-4 border-white"
            >
              <span className="material-symbols-outlined text-3xl">{item.icon}</span>
            </NavLink>
          </div>
        ) : (
          <NavLink
            key={idx}
            to={item.to}
            className={({ isActive }) => 
              `flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-primary' : 'text-slate-400'}`
            }
          >
            <span className={`material-symbols-outlined text-2xl ${item.icon === 'home' ? 'fill-1' : ''}`}>{item.icon}</span>
            <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
          </NavLink>
        )
      ))}
    </nav>
  );
};

export default BottomNav;
