import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getRawMaterials } from '../firebase/firestore';
import BottomNav from '../components/BottomNav';
import LoadingSpinner from '../components/LoadingSpinner';
import StockBar from '../components/StockBar';

const Inventory = () => {
  const { userData } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, low

  useEffect(() => {
    if (!userData) return;

    const unsubscribe = getRawMaterials(userData.locationId, userData.role, (mats) => {
      setMaterials(mats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userData]);

  const filteredMaterials = materials.filter(m => {
    if (filter === 'low') return m.currentStock < m.minStockLevel;
    return true;
  });

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="p-4 pt-6 bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold tracking-tight">Inventory</h1>
          <button 
            onClick={() => alert('Add Item feature coming soon!')}
            className="bg-primary text-white size-8 rounded-lg flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-xl">add</span>
          </button>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setFilter('all')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${filter === 'all' ? 'bg-primary text-white border-primary' : 'bg-white text-slate-500 border-slate-200'}`}
          >
            All Items
          </button>
          <button 
            onClick={() => setFilter('low')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${filter === 'low' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-slate-500 border-slate-200'}`}
          >
            Low Stock
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="space-y-3">
          {filteredMaterials.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
              <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">inventory_2</span>
              <p className="text-slate-500 text-sm">No items found</p>
            </div>
          ) : (
            filteredMaterials.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-slate-900">{item.name}</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Unit: {item.unit}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-black ${item.currentStock < item.minStockLevel ? 'text-red-600' : 'text-slate-900'}`}>
                      {item.currentStock}
                    </p>
                    <p className="text-[8px] text-slate-400 uppercase font-bold">Current Stock</p>
                  </div>
                </div>
                
                <StockBar 
                  current={item.currentStock} 
                  min={item.minStockLevel} 
                  label="Stock Level" 
                />
                
                <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-tighter">
                  <span className="text-slate-400">Min: {item.minStockLevel}</span>
                  {item.currentStock < item.minStockLevel && (
                    <span className="text-red-500 flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[12px]">warning</span>
                      Reorder Soon
                    </span>
                  )}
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

export default Inventory;
