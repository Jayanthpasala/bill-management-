import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPurchaseOrders } from '../firebase/firestore';
import BottomNav from '../components/BottomNav';
import StatusPill from '../components/StatusPill';
import LoadingSpinner from '../components/LoadingSpinner';

const POList = () => {
  const { userData } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userData) return;

    const unsubscribe = getPurchaseOrders(userData?.locationId, userData?.role, (allOrders) => {
      setOrders(allOrders);
      setLoading(false);
    });

    return unsubscribe;
  }, [userData]);

  const filteredOrders = orders.filter(order => {
    if (filter === 'All') return true;
    return order.status?.toLowerCase() === filter.toLowerCase();
  });

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">Purchase Orders</h1>
          <button 
            onClick={() => navigate('/orders/create')}
            className="flex items-center gap-1 text-primary font-bold text-sm"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            New PO
          </button>
        </div>
      </header>

      <nav className="bg-white border-b border-slate-200 sticky top-[61px] z-10">
        <div className="flex overflow-x-auto no-scrollbar px-4 gap-6">
          {['All', 'Pending', 'Approved', 'Received'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`flex flex-col items-center justify-center border-b-2 pb-3 pt-4 shrink-0 transition-colors ${
                filter === tab ? 'border-primary text-slate-900' : 'border-transparent text-slate-500'
              }`}
            >
              <p className={`text-sm ${filter === tab ? 'font-bold' : 'font-medium'}`}>{tab}</p>
            </button>
          ))}
        </div>
      </nav>

      <main className="flex-1 p-4 space-y-4 pb-24">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div 
              key={order.id} 
              onClick={() => navigate(`/orders/${order.id}`)}
              className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex flex-col gap-3 active:scale-[0.98] transition-transform"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="font-bold text-base">{order.materialName}</h3>
                  <p className="text-sm text-slate-500">Vendor: {order.vendorName}</p>
                  <p className="text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">₹{order.totalPrice?.toLocaleString('en-IN')}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-1">
                <StatusPill status={order.status} />
                {order.billImageUrl ? (
                  <div 
                    className="w-12 h-12 rounded-lg bg-slate-100 bg-cover bg-center" 
                    style={{ backgroundImage: `url(${order.billImageUrl})` }}
                  ></div>
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-slate-50 flex items-center justify-center text-slate-300">
                    <span className="material-symbols-outlined">image</span>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-4">
            <span className="material-symbols-outlined text-6xl">order_approve</span>
            <p className="font-medium">No orders yet. Tap + New PO to get started</p>
          </div>
        )}
      </main>

      <BottomNav role={userData.role} />
      
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default POList;
