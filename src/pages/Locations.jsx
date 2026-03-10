import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';
import LoadingSpinner from '../components/LoadingSpinner';

const Locations = () => {
  const { userData } = useAuth();
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'locations'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const locs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLocations(locs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="p-4 pt-6 bg-white border-b border-slate-100 flex items-center justify-between sticky top-0 z-10">
        <h1 className="text-xl font-bold tracking-tight">Locations</h1>
        <button 
          onClick={() => alert('Add Location feature coming soon!')}
          className="bg-primary text-white size-8 rounded-lg flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-xl">add</span>
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="space-y-4">
          {locations.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
              <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">location_off</span>
              <p className="text-slate-500 text-sm">No locations found</p>
            </div>
          ) : (
            locations.map((loc) => (
              <div key={loc.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                      <span className="material-symbols-outlined">location_on</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{loc.name}</h3>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{loc.address}</p>
                    </div>
                  </div>
                  <button className="text-slate-400">
                    <span className="material-symbols-outlined">more_vert</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  <div className="bg-slate-50 p-2 rounded-lg">
                    <p className="text-[8px] text-slate-400 uppercase font-bold">Manager</p>
                    <p className="text-xs font-semibold text-slate-700">Jayanth Pasala</p>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-lg">
                    <p className="text-[8px] text-slate-400 uppercase font-bold">Status</p>
                    <p className="text-xs font-semibold text-emerald-600">Active</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      <BottomNav role={userData?.role} />
    </div>
  );
};

export default Locations;
