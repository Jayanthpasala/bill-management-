import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc, updateDoc, serverTimestamp, addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const BillUpload = () => {
  const { poId } = useParams();
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [quantityReceived, setQuantityReceived] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const docRef = doc(db, 'purchaseOrders', poId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setOrder(data);
          setQuantityReceived(data.quantity);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [poId]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleConfirm = async () => {
    if (!image || !quantityReceived) {
      alert('Please upload a bill and enter quantity received.');
      return;
    }

    setUploading(true);
    try {
      // 1. Upload image to Storage
      const storageRef = ref(storage, `bills/${poId}/${Date.now()}.jpg`);
      await uploadBytes(storageRef, image);
      const downloadURL = await getDownloadURL(storageRef);

      // 2. Update PO document
      const poRef = doc(db, 'purchaseOrders', poId);
      await updateDoc(poRef, {
        status: 'received',
        billImageUrl: downloadURL,
        quantityReceived: parseFloat(quantityReceived),
        receivedAt: serverTimestamp(),
        receivedBy: userData.uid
      });

      // 3. Update rawMaterial currentStock
      const materialRef = doc(db, 'rawMaterials', order.materialId);
      const materialSnap = await getDoc(materialRef);
      const currentStock = materialSnap.data().currentStock;
      await updateDoc(materialRef, {
        currentStock: currentStock + parseFloat(quantityReceived),
        lastUpdated: serverTimestamp(),
        lastUpdatedBy: userData.uid
      });

      // 4. Log transaction
      await addDoc(collection(db, 'stockTransactions'), {
        materialId: order.materialId,
        materialName: order.materialName,
        locationId: order.locationId,
        type: 'receive',
        quantity: parseFloat(quantityReceived),
        performedBy: userData.uid,
        performedByName: userData.name,
        timestamp: serverTimestamp(),
        notes: notes || 'Received from PO'
      });

      navigate('/orders');
    } catch (err) {
      alert('Failed to process upload.');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!order) return <div className="p-10 text-center">Order not found.</div>;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto bg-white shadow-xl">
      <header className="flex items-center bg-white p-4 border-b border-slate-100 justify-between sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-start">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="text-lg font-bold flex-1 text-center">Upload Bill</h2>
        <div className="w-12 flex justify-end">
          <p className="text-primary text-xs font-bold">#{poId.slice(-4).toUpperCase()}</p>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-24">
        <div className="p-4">
          <div className="flex flex-col gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-primary text-xs font-bold uppercase tracking-wider mb-1">Approved</p>
                <p className="text-lg font-bold leading-tight">{order.vendorName}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-white flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-slate-400">inventory_2</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200">
              <div>
                <p className="text-slate-500 text-xs">Quantity</p>
                <p className="text-sm font-semibold">{order.quantity} {order.unit}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs">Total Amount</p>
                <p className="text-sm font-semibold">₹{order.totalPrice?.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4">
          <div 
            onClick={() => document.getElementById('camera-input').click()}
            className="flex flex-col items-center gap-6 rounded-xl border-2 border-dashed border-slate-200 px-6 py-10 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer group relative overflow-hidden"
          >
            {preview ? (
              <img src={preview} alt="Bill Preview" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <>
                <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined !text-4xl">photo_camera</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <p className="text-lg font-bold leading-tight text-center">Take Photo of Bill</p>
                  <p className="text-slate-500 text-sm text-center">Tap to open camera and capture the physical invoice</p>
                </div>
                <button className="bg-primary text-white text-sm font-bold px-6 h-10 rounded-lg shadow-lg shadow-primary/20">
                  Open Camera
                </button>
              </>
            )}
            <input 
              id="camera-input" 
              type="file" 
              accept="image/*" 
              capture="camera" 
              className="hidden" 
              onChange={handleImageChange}
            />
          </div>
          {preview && (
            <button onClick={() => { setImage(null); setPreview(null); }} className="mt-2 text-red-500 text-xs font-bold underline">
              Remove Photo
            </button>
          )}
        </div>

        <div className="px-4 space-y-4">
          <label className="block space-y-2">
            <p className="text-slate-700 text-sm font-semibold">Quantity Received</p>
            <div className="flex rounded-lg shadow-sm border border-slate-200 overflow-hidden">
              <input 
                type="number" 
                value={quantityReceived}
                onChange={(e) => setQuantityReceived(e.target.value)}
                className="flex-1 h-14 px-4 font-medium outline-none"
              />
              <div className="bg-slate-50 px-4 flex items-center border-l border-slate-200">
                <span className="text-slate-500 font-medium">{order.unit}</span>
              </div>
            </div>
          </label>

          <label className="block space-y-2">
            <p className="text-slate-700 text-sm font-semibold">Notes</p>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any delivery notes..."
              className="w-full min-h-24 p-4 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20"
            ></textarea>
          </label>
        </div>
      </main>

      <footer className="mt-auto p-4 border-t border-slate-100 bg-white sticky bottom-0">
        <button 
          onClick={handleConfirm}
          disabled={uploading}
          className="w-full h-14 bg-green-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-70"
        >
          {uploading ? (
            <div className="size-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              <span className="material-symbols-outlined">check_circle</span>
              <span>Confirm Receipt & Update Stock</span>
            </>
          )}
        </button>
      </footer>
    </div>
  );
};

export default BillUpload;
