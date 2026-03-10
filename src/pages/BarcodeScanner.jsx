import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useZxing } from 'react-zxing';
import { useAuth } from '../context/AuthContext';
import { getMaterialByBarcode, updateStock } from '../firebase/firestore';
import BottomNav from '../components/BottomNav';
import AlertBanner from '../components/AlertBanner';

const BarcodeScanner = () => {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [scannedResult, setScannedResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'consume' or 'receive'
  const [quantity, setQuantity] = useState(1);

  const { ref } = useZxing({
    onDecodeResult(result) {
      handleScan(result.getText());
    },
    paused: !!scannedResult || showModal,
  });

  const handleScan = async (barcode) => {
    setLoading(true);
    setError('');
    try {
      const material = await getMaterialByBarcode(barcode, userData?.locationId, userData?.role);
      if (material) {
        setScannedResult(material);
      } else {
        setError('Item not found.');
      }
    } catch (err) {
      setError('Error searching for item.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStock = async () => {
    if (!scannedResult || quantity <= 0) return;
    
    setLoading(true);
    try {
      const change = modalType === 'consume' ? -quantity : quantity;
      await updateStock(
        scannedResult.id,
        change,
        modalType,
        userData.uid,
        userData.name,
        scannedResult.locationId
      );
      
      // Refresh local state
      setScannedResult({
        ...scannedResult,
        currentStock: scannedResult.currentStock + change
      });
      setShowModal(false);
      setQuantity(1);
    } catch (err) {
      alert('Failed to update stock.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background-light font-display text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center bg-slate-900 text-white p-4 sticky top-0 z-50">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors">
          <span className="material-symbols-outlined block">arrow_back</span>
        </button>
        <h2 className="text-lg font-bold flex-1 ml-2">Barcode Scanner</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => alert('Flashlight feature requires physical device permissions.')}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined block">flashlight_on</span>
          </button>
          <button 
            onClick={() => navigate('/reports')}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined block">history</span>
          </button>
        </div>
      </div>

      {/* Camera Viewfinder Section */}
      <div className="relative h-[45vh] bg-slate-900 overflow-hidden flex items-center justify-center">
        <video ref={ref} className="absolute inset-0 w-full h-full object-cover opacity-60" />
        
        {/* Scanning Frame Overlay */}
        <div className="relative w-64 h-64 border-2 border-white/20 rounded-xl overflow-hidden">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg"></div>
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg"></div>
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg"></div>
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg"></div>
          
          {/* Animated Scan Line */}
          <div className="absolute top-0 left-0 w-full h-0.5 bg-primary shadow-[0_0_15px_#ff6929] animate-[scan_2s_linear_infinite]"></div>
        </div>

        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
          <button 
            onClick={() => alert('Gallery upload coming soon!')}
            className="bg-black/40 backdrop-blur-md text-white p-3 rounded-full"
          >
            <span className="material-symbols-outlined block">image</span>
          </button>
          <button onClick={() => setScannedResult(null)} className="bg-primary text-white p-4 rounded-full shadow-lg">
            <span className="material-symbols-outlined block text-3xl">photo_camera</span>
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="bg-black/40 backdrop-blur-md text-white p-3 rounded-full"
          >
            <span className="material-symbols-outlined block">sync</span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 bg-background-light rounded-t-3xl -mt-6 relative z-10 p-4 space-y-4 pb-24">
        {scannedResult ? (
          <>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-emerald-100">
              <div className="flex justify-between items-start mb-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">Item Found</span>
                  <h3 className="text-xl font-bold text-slate-900">{scannedResult.name} — {scannedResult.unit}</h3>
                </div>
                <div className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold border border-emerald-100 flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">check_circle</span> Verified
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-background-light p-3 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Stock Level</p>
                  <p className="text-lg font-bold text-slate-800">
                    {scannedResult.currentStock >= scannedResult.minStockLevel ? '✅' : '⚠️'} {scannedResult.currentStock} units
                  </p>
                </div>
                <div className="bg-background-light p-3 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Threshold</p>
                  <p className="text-lg font-bold text-amber-600">⚠️ {scannedResult.minStockLevel} units</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-slate-600 bg-slate-50 p-2 rounded-lg text-sm">
                <span className="material-symbols-outlined text-slate-400">location_on</span>
                <span className="font-medium">{scannedResult.locationName || 'Main Branch'}</span>
              </div>
            </div>

            {scannedResult.currentStock < scannedResult.minStockLevel && (
              <AlertBanner 
                message="Stock Below Minimum" 
                subMessage="PO will be auto-created at midnight." 
                actionLabel="View PO"
                onAction={() => navigate('/orders')}
              />
            )}

            <div className="flex gap-4">
              <button 
                onClick={() => { setModalType('consume'); setShowModal(true); }}
                className="flex-1 bg-primary text-white font-bold py-4 px-4 rounded-xl shadow-md flex flex-col items-center gap-1"
              >
                <span className="material-symbols-outlined">remove_circle</span>
                <span className="text-sm">Consume Stock</span>
              </button>
              <button 
                onClick={() => { setModalType('receive'); setShowModal(true); }}
                className="flex-1 bg-emerald-600 text-white font-bold py-4 px-4 rounded-xl shadow-md flex flex-col items-center gap-1"
              >
                <span className="material-symbols-outlined">add_circle</span>
                <span className="text-sm">Receive Stock</span>
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-4">
            <div className="size-16 bg-slate-100 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl">barcode</span>
            </div>
            <p className="font-medium">Scan a barcode to see item details</p>
            {error && <p className="text-red-500 text-sm font-bold">{error}</p>}
          </div>
        )}
      </div>

      {/* Quantity Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end justify-center">
          <div className="bg-white w-full max-w-[390px] rounded-t-3xl p-6 space-y-6 animate-[slideUp_0.3s_ease-out]">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900 capitalize">{modalType} Stock</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-500">Enter Quantity ({scannedResult?.unit})</p>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="size-12 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600"
                >
                  <span className="material-symbols-outlined">remove</span>
                </button>
                <input 
                  type="number" 
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="flex-1 h-12 border border-slate-200 rounded-xl text-center font-bold text-lg outline-none focus:border-primary"
                />
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="size-12 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600"
                >
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
            </div>

            <button 
              onClick={handleUpdateStock}
              disabled={loading}
              className={`w-full py-4 rounded-xl font-bold text-white shadow-lg ${modalType === 'consume' ? 'bg-primary' : 'bg-emerald-600'}`}
            >
              {loading ? 'Updating...' : `Confirm ${modalType}`}
            </button>
          </div>
        </div>
      )}

      <BottomNav role={userData.role} />
      
      <style>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default BarcodeScanner;
