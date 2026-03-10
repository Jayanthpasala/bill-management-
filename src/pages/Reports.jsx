import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';
import LoadingSpinner from '../components/LoadingSpinner';

const Reports = () => {
  const { userData } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'stockTransactions'), orderBy('timestamp', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTransactions(txs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="p-4 pt-6 bg-white border-b border-slate-100 sticky top-0 z-10">
        <h1 className="text-xl font-bold tracking-tight">Reports</h1>
        <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mt-1">Stock Activity & Spend</p>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <p className="text-slate-500 text-[8px] font-bold uppercase tracking-wider mb-1">Total Spend (Oct)</p>
            <p className="text-xl font-black text-slate-900">₹45,200</p>
            <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold mt-1">
              <span className="material-symbols-outlined text-[12px]">trending_up</span>
              +12%
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <p className="text-slate-500 text-[8px] font-bold uppercase tracking-wider mb-1">Stock Health</p>
            <p className="text-xl font-black text-slate-900">82%</p>
            <div className="flex items-center gap-1 text-[10px] text-red-500 font-bold mt-1">
              <span className="material-symbols-outlined text-[12px]">trending_down</span>
              -3%
            </div>
          </div>
        </div>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Recent Activity</h2>
            <button 
              onClick={() => alert('Filtering options coming soon!')}
              className="text-primary text-[10px] font-bold uppercase tracking-wider"
            >
              Filter
            </button>
          </div>

          <div className="space-y-3">
            {transactions.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
                <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">history</span>
                <p className="text-slate-500 text-sm">No activity recorded</p>
              </div>
            ) : (
              transactions.map((tx) => (
                <div key={tx.id} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`size-8 rounded-lg flex items-center justify-center ${tx.type === 'in' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                      <span className="material-symbols-outlined text-xl">
                        {tx.type === 'in' ? 'arrow_downward' : 'arrow_upward'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">{tx.materialName}</h3>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {tx.timestamp?.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} • {tx.performedByName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-black ${tx.type === 'in' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {tx.type === 'in' ? '+' : '-'}{tx.quantity}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      <BottomNav role={userData?.role} />
    </div>
  );
};

export default Reports;
