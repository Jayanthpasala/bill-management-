import React, { createContext, useState, useEffect, useContext } from 'react';
import { onAuthChange, logoutUser } from '../firebase/auth';
import { getUserProfile } from '../firebase/firestore';
import { isFirebaseConfigured } from '../firebase/config';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const ConfigError = () => (
  <div className="min-h-screen bg-background-light flex flex-col items-center justify-center p-6 text-center max-w-[390px] mx-auto">
    <div className="size-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
      <span className="material-symbols-outlined text-primary text-4xl">settings</span>
    </div>
    <h1 className="text-2xl font-bold text-slate-900 mb-2">Setup Required</h1>
    <p className="text-slate-500 mb-8">Please add your Firebase credentials in the <b>Secrets</b> panel to start using StockEase.</p>
    <div className="w-full space-y-3 text-left bg-white p-4 rounded-xl border border-slate-200">
      <p className="text-xs font-bold text-slate-400 uppercase">Required Secrets:</p>
      <ul className="text-sm text-slate-600 space-y-1 font-mono">
        <li>• VITE_FIREBASE_API_KEY</li>
        <li>• VITE_FIREBASE_PROJECT_ID</li>
        <li>...and others</li>
      </ul>
    </div>
  </div>
);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsubscribe = onAuthChange(async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const profile = await getUserProfile(user.uid);
          setUserData(profile);
        } catch (error) {
          console.error("Error fetching user profile:", error);
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (!isFirebaseConfigured) {
    return <ConfigError />;
  }

  const logout = async () => {
    setLoading(true);
    await logoutUser();
    setLoading(false);
  };

  const value = {
    currentUser,
    userData,
    loading,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
