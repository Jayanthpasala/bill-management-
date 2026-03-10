import React from 'react';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';

const Profile = () => {
  const { userData, logout } = useAuth();

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="p-4 pt-6 bg-white border-b border-slate-100 sticky top-0 z-10">
        <h1 className="text-xl font-bold tracking-tight">Profile</h1>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center mb-6">
          <div className="size-24 rounded-full overflow-hidden border-4 border-primary/10 mb-4">
            <img 
              alt="Profile" 
              className="w-full h-full object-cover" 
              src="https://picsum.photos/seed/profile/200/200"
              referrerPolicy="no-referrer"
            />
          </div>
          <h2 className="text-xl font-bold text-slate-900">{userData?.name || 'User'}</h2>
          <p className="text-slate-500 text-sm font-medium">{userData?.email}</p>
          <span className="mt-3 bg-primary/10 text-primary px-4 py-1 rounded-full text-xs font-bold tracking-wider uppercase border border-primary/20">
            {userData?.role?.replace('_', ' ') || 'Staff'}
          </span>
        </div>

        <div className="space-y-3">
          <button 
            onClick={() => alert('Settings coming soon!')}
            className="w-full bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-600">
                <span className="material-symbols-outlined">settings</span>
              </div>
              <span className="text-sm font-bold text-slate-700">Settings</span>
            </div>
            <span className="material-symbols-outlined text-slate-300">chevron_right</span>
          </button>

          <button 
            onClick={() => alert('Support portal coming soon!')}
            className="w-full bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-600">
                <span className="material-symbols-outlined">help</span>
              </div>
              <span className="text-sm font-bold text-slate-700">Help & Support</span>
            </div>
            <span className="material-symbols-outlined text-slate-300">chevron_right</span>
          </button>

          <button 
            onClick={logout}
            className="w-full bg-red-50 p-4 rounded-xl border border-red-100 shadow-sm flex items-center justify-between text-red-600"
          >
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-red-100 flex items-center justify-center text-red-600">
                <span className="material-symbols-outlined">logout</span>
              </div>
              <span className="text-sm font-bold">Logout</span>
            </div>
          </button>
        </div>
      </main>

      <BottomNav role={userData?.role} />
    </div>
  );
};

export default Profile;
