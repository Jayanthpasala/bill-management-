import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../firebase/auth';
import { getUserProfile } from '../firebase/firestore';
import { seedInitialData } from '../firebase/seed';

const LoginScreen = () => {
  const [email, setEmail] = useState('jayanthpasala10@gmail.com');
  const [password, setPassword] = useState('jayanth@12345');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [setupLoading, setSetupLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const user = await loginUser(email, password);
      const profile = await getUserProfile(user.uid);
      
      if (profile) {
        switch (profile.role) {
          case 'owner':
            navigate('/owner/dashboard');
            break;
          case 'floor_employee':
            navigate('/floor/home');
            break;
          default:
            navigate('/floor/home');
        }
      } else {
        setError('User profile not found. If this is your first time, please click "Initialize My Account" below.');
      }
    } catch (err) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Login failed. If this is your first time, please click "Initialize My Account" below.');
      } else {
        setError('Login failed: ' + (err.message || 'Unknown error'));
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSetup = async () => {
    setSetupLoading(true);
    setError('');
    setSuccess('');
    try {
      await seedInitialData(email, password);
      setSuccess('Account initialized! You can now Sign In.');
    } catch (err) {
      setError('Initialization failed: ' + (err.message || 'Unknown error'));
    } finally {
      setSetupLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center p-4 bg-background-light max-w-[390px] mx-auto">
      <div className="w-full flex flex-col items-center space-y-8">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center justify-center w-20 h-20 rounded-xl bg-primary shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-white text-5xl">restaurant</span>
          </div>
          <div className="flex flex-col items-center justify-center">
            <h1 className="text-slate-900 text-3xl font-bold leading-tight tracking-tight text-center">StockEase</h1>
            <p className="text-slate-500 text-base font-normal leading-normal text-center">Restaurant Inventory</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="w-full space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-100">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 bg-green-50 text-green-600 text-xs font-bold rounded-lg border border-green-100">
              {success}
            </div>
          )}
          
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-800 text-sm font-semibold leading-normal ml-1">Email</label>
            <div className="relative flex w-full items-center">
              <div className="absolute left-4 text-slate-400">
                <span className="material-symbols-outlined">mail</span>
              </div>
              <input 
                className="flex w-full h-14 pl-12 pr-4 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm transition-all outline-none" 
                placeholder="Enter your email" 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-slate-800 text-sm font-semibold leading-normal ml-1">Password</label>
            <div className="relative flex w-full items-center">
              <div className="absolute left-4 text-slate-400">
                <span className="material-symbols-outlined">lock</span>
              </div>
              <input 
                className="flex w-full h-14 pl-12 pr-12 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm transition-all outline-none" 
                placeholder="Enter your password" 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-slate-400 hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <button 
              type="submit"
              disabled={loading || setupLoading}
              className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl h-14 px-5 bg-primary hover:bg-primary/90 text-white text-lg font-bold leading-normal tracking-wide shadow-lg shadow-primary/25 transition-all active:scale-[0.98] disabled:opacity-70"
            >
              {loading ? (
                <div className="size-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : 'Sign In'}
            </button>

            <button 
              type="button"
              onClick={handleSetup}
              disabled={loading || setupLoading}
              className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl h-14 px-5 border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold leading-normal tracking-wide transition-all active:scale-[0.98] disabled:opacity-70"
            >
              {setupLoading ? (
                <div className="flex items-center gap-2">
                  <div className="size-4 border-2 border-slate-300 border-t-primary rounded-full animate-spin"></div>
                  <span>Initializing...</span>
                </div>
              ) : 'Initialize My Account'}
            </button>
          </div>
        </form>

        <div className="pt-8">
          <p className="text-slate-400 text-xs font-medium tracking-widest uppercase">
            Powered by StockEase
          </p>
        </div>
      </div>
      <div className="fixed bottom-0 left-0 w-full h-1 bg-gradient-to-r from-primary/10 via-primary to-primary/10"></div>
    </div>
  );
};

export default LoginScreen;
