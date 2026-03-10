import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import StatusPill from '../components/StatusPill';
import LoadingSpinner from '../components/LoadingSpinner';

const PODetail = () => {
  const { poId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const docRef = doc(db, 'purchaseOrders', poId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setOrder({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [poId]);

  if (loading) return <LoadingSpinner fullScreen />;
  if (!order) return <div className="p-10 text-center">Order not found.</div>;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="bg-white p-4 border-b border-slate-200 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-lg font-bold">Order Details</h1>
      </header>

      <main className="flex-1 p-4 space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold">{order.materialName}</h2>
              <p className="text-slate-500">Vendor: {order.vendorName}</p>
            </div>
            <StatusPill status={order.status} />
          </div>

          <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-400 uppercase font-bold">Quantity</p>
              <p className="text-lg font-semibold">{order.quantity} {order.unit}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-bold">Total Price</p>
              <p className="text-lg font-semibold">₹{order.totalPrice?.toLocaleString('en-IN')}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-bold">Created At</p>
              <p className="text-sm font-medium">{order.createdAt?.toDate().toLocaleDateString('en-IN')}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-bold">PO Number</p>
              <p className="text-sm font-medium">#{order.id.slice(-6).toUpperCase()}</p>
            </div>
          </div>

          {order.notes && (
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-400 uppercase font-bold mb-1">Notes</p>
              <p className="text-sm text-slate-600 italic">"{order.notes}"</p>
            </div>
          )}
        </div>

        {order.status === 'approved' && (
          <button 
            onClick={() => navigate(`/bills/upload/${order.id}`)}
            className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">upload_file</span>
            Upload Bill & Receive
          </button>
        )}

        {order.billImageUrl && (
          <div className="space-y-2">
            <p className="text-sm font-bold text-slate-500">Bill Attachment</p>
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <img src={order.billImageUrl} alt="Bill" className="w-full h-auto" />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PODetail;
