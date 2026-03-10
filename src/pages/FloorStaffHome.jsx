import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTodayTransactions } from '../firebase/firestore';
import BottomNav from '../components/BottomNav';
import LoadingSpinner from '../components/LoadingSpinner';

const FloorStaffHome = () => {
  const { userData } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = getTodayTransactions(userData?.locationId, userData?.role, (txs) => {
      setActivities(txs);
      setLoading(false);
    });

    return unsubscribe;
  }, [userData]);

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="bg-white p-6 pb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/profile')}
              className="size-12 rounded-full overflow-hidden border-2 border-primary/20 active:scale-95 transition-transform"
            >
              <img 
                alt="Staff Profile" 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAYNl9LpCQAqihgGaH7DYCr_CzXcAC_899pGktGU66A4r3smUXPR9CmnRXZnJSBRwoy4avMtCAngsAKcglWRjYAzTytnmsemFeeAvOLTQa6mIm48XmbUbfFzhlPGjRWITrW7dT-sBW03wpLxIEwYPKxU06sVaDpMLzBUdawgqv8g98UAxF1h3Qn3R3G_ZaEY0NZFdsqQbEmNqNR9xn1lj5x30tMGKvwX7C2XDdlq2usI3JKmS-gBBmDiTCjy18E_GDSiB8NdPFN29I"
                referrerPolicy="no-referrer"
              />
            </button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Good morning, {userData?.name?.split(' ')[0] || 'Staff'} 👋</h1>
              <p className="text-primary text-sm font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">location_on</span>
                {userData?.role === 'owner' ? 'All Locations' : (userData?.locationName || 'Banjara Hills Branch')}
              </p>
            </div>
          </div>
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            FLOOR STAFF
          </span>
        </div>
      </header>

      <main className="flex-1 px-6 py-4 space-y-8">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-primary/20 rounded-2xl blur opacity-25"></div>
          <button 
            onClick={() => navigate('/scan')}
            className="relative w-full bg-white border-2 border-primary/10 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-sm active:scale-[0.98] transition-transform"
          >
            <div className="size-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-primary text-4xl">photo_camera</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Scan Item</h2>
            <p className="text-slate-500 mt-1">Tap to open camera and scan barcode</p>
          </button>
        </div>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">Today's Activity</h3>
            <button 
              onClick={() => navigate('/reports')}
              className="text-primary text-sm font-semibold"
            >
              View All
            </button>
          </div>
          <div className="space-y-3">
            {activities.length > 0 ? (
              activities.map((tx) => (
                <div key={tx.id} className="bg-white p-4 rounded-xl flex items-center justify-between shadow-sm border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="size-10 bg-slate-100 rounded-lg flex items-center justify-center">
                      <span className="material-symbols-outlined text-slate-500">
                        {tx.type === 'receive' ? 'local_shipping' : 'inventory_2'}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{tx.materialName}</p>
                      <p className="text-xs text-slate-400 capitalize">{tx.type} • {formatTime(tx.timestamp)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${tx.type === 'consume' ? 'text-red-500' : 'text-green-500'}`}>
                      {tx.type === 'consume' ? '-' : '+'}{tx.quantity}
                    </p>
                    <p className="text-[10px] text-slate-400 uppercase font-medium">Units</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 text-sm italic">
                No activity logged today yet.
              </div>
            )}
          </div>
        </section>
      </main>

      <BottomNav role="floor_employee" />
    </div>
  );
};

export default FloorStaffHome;
