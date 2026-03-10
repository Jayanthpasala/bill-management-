import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, query, getDocs, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import BottomNav from '../components/BottomNav';
import LoadingSpinner from '../components/LoadingSpinner';
import StockBar from '../components/StockBar';

const OwnerDashboard = () => {
  const { userData } = useAuth();
  const [stats, setStats] = useState({
    locations: 0,
    lowStock: 0,
    openPOs: 0,
    monthSpend: 0
  });
  const [locationHealth, setLocationHealth] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userData) return;

    // Real-time listener for locations
    const unsubLocations = onSnapshot(collection(db, 'locations'), (snapshot) => {
      setStats(prev => ({ ...prev, locations: snapshot.size }));
      
      const healthData = snapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name,
        address: doc.data().address,
        spend: 0, // Placeholder
        health: 0 // Placeholder
      }));
      setLocationHealth(healthData);
    });

    // Real-time listener for low stock
    const unsubStock = onSnapshot(collection(db, 'rawMaterials'), (snapshot) => {
      const low = snapshot.docs.filter(doc => doc.data().currentStock < doc.data().minStockLevel).length;
      setStats(prev => ({ ...prev, lowStock: low }));
    });

    // Real-time listener for open POs
    const unsubPOs = onSnapshot(query(collection(db, 'purchaseOrders'), where('status', '==', 'pending')), (snapshot) => {
      setStats(prev => ({ ...prev, openPOs: snapshot.size }));
    });

    setLoading(false);

    return () => {
      unsubLocations();
      unsubStock();
      unsubPOs();
    };
  }, [userData]);

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="p-4 pt-6 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/profile')}
              className="size-12 rounded-full overflow-hidden border-2 border-primary/20 active:scale-95 transition-transform"
            >
              <img 
                alt="Vikram" 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6rWFxwfpG7pqz5iWTnxTURgywjU2TOXkfHLxzCqb2lCdoo1ujJA24h7uwSj9i2NiULmhS5f7teS9AmYsExHUwyBn8YOMr88HbxslrbaB54IV5_SEFWZagBLUV38GSFvl7JvT0zzUvZMQc8jEsKiCOvkhv1Ev2Z-YVIedyGeUMPTKMH_ECYM7c2ITV0EdpK0XCa5QA16r718lWOQ8AS-1JcRbKl7-Z3MvOZv9rnWuKVupkqWnnxxjIAJUB8-BbX4SvgR5ypDqZxds"
                referrerPolicy="no-referrer"
              />
            </button>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Good morning 👋 {userData?.name?.split(' ')[0] || 'Owner'}</h1>
              <p className="text-slate-500 text-sm">October 24, 2023</p>
            </div>
          </div>
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase border border-primary/20">
            Owner
          </span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pb-24">
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <div className="size-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 mb-3">
              <span className="material-symbols-outlined">location_on</span>
            </div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Total Locations</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold">{stats.locations}</span>
              <span className="text-emerald-500 text-xs font-bold">+2%</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm relative overflow-hidden">
            <div className="size-10 rounded-lg bg-red-50 flex items-center justify-center text-red-600 mb-3">
              <span className="material-symbols-outlined">warning</span>
            </div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Low Stock</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-red-600">{stats.lowStock.toString().padStart(2, '0')}</span>
              <span className="text-red-500 text-xs font-bold">+15%</span>
            </div>
            <div className="absolute top-2 right-2 size-2 bg-red-500 rounded-full animate-pulse"></div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-3">
              <span className="material-symbols-outlined">shopping_cart</span>
            </div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Open POs</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold">{stats.openPOs}</span>
              <span className="text-red-500 text-xs font-bold">-5%</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <div className="size-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 mb-3">
              <span className="material-symbols-outlined">payments</span>
            </div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Month's Spend</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold">₹45.2k</span>
              <span className="text-emerald-500 text-xs font-bold">+10%</span>
            </div>
          </div>
        </div>

        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Stock by Location</h2>
            <button 
              onClick={() => navigate('/inventory')}
              className="text-primary text-sm font-semibold"
            >
              View All
            </button>
          </div>
          <div className="space-y-4">
            {locationHealth.map((loc) => (
              <div key={loc.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{loc.name}</h3>
                    <p className="text-xs text-slate-500">{loc.address}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold">₹12,400</span>
                    <div className="flex items-center text-red-500 gap-1 text-[10px] font-bold uppercase">
                      <span className="material-symbols-outlined text-[12px]">warning</span> Low Stock
                    </div>
                  </div>
                </div>
                <StockBar current={40} min={100} label="Stock Health" />
                <div className="flex justify-between mt-2 text-[10px] text-slate-400 font-medium">
                  <span>250 Items</span>
                  <span>Critical Level</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <BottomNav role="owner" />
    </div>
  );
};

export default OwnerDashboard;
