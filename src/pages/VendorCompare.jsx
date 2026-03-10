import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getVendorsForMaterial, createPurchaseOrder } from '../firebase/firestore';
import LoadingSpinner from '../components/LoadingSpinner';

const VendorCompare = () => {
  const { matId } = useParams();
  const { userData } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const materialName = queryParams.get('name') || 'Material';
  const itemLocationId = queryParams.get('locationId');
  
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVendor, setSelectedVendor] = useState(null);

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const data = await getVendorsForMaterial(matId);
        // Sort by price
        const sorted = data.sort((a, b) => a.pricing[matId].price - b.pricing[matId].price);
        setVendors(sorted);
        if (sorted.length > 0) setSelectedVendor(sorted[0]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, [matId]);

  const handleOrder = async () => {
    if (!selectedVendor) return;
    setLoading(true);
    try {
      const quantity = 10; // Placeholder quantity
      const unitPrice = selectedVendor.pricing[matId].price;
      const poData = {
        materialId: matId,
        materialName,
        vendorId: selectedVendor.id,
        vendorName: selectedVendor.name,
        locationId: itemLocationId || userData?.locationId || 'global',
        quantity,
        unit: selectedVendor.pricing[matId].unit,
        unitPrice,
        totalPrice: quantity * unitPrice,
        createdBy: userData.uid,
        notes: `Auto-created from comparison for ${materialName}`
      };
      await createPurchaseOrder(poData);
      navigate('/orders');
    } catch (err) {
      alert('Failed to create order.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const maxPrice = vendors.length > 0 ? vendors[vendors.length - 1].pricing[matId].price : 0;
  const savings = selectedVendor ? (maxPrice - selectedVendor.pricing[matId].price) * 10 : 0;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200">
        <div className="flex items-center p-4 gap-4">
          <button onClick={() => navigate(-1)} className="flex items-center justify-center size-10 rounded-full hover:bg-slate-100">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-lg font-bold flex-1">Compare Vendors</h1>
        </div>
        <div className="px-4 pb-4">
          <h2 className="text-2xl font-bold tracking-tight">{materialName}</h2>
          <p className="text-sm text-slate-500 mt-1">Comparing {vendors.length} verified suppliers</p>
        </div>
      </header>

      <main className="flex-1 p-4 space-y-4">
        {vendors.map((vendor, idx) => {
          const isBest = idx === 0;
          const isSelected = selectedVendor?.id === vendor.id;
          
          return (
            <div 
              key={vendor.id}
              onClick={() => setSelectedVendor(vendor)}
              className={`relative overflow-hidden rounded-xl border-2 p-4 shadow-sm transition-all ${
                isSelected ? 'border-primary bg-primary/5' : isBest ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  {isBest && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 mb-2">
                      <span className="material-symbols-outlined text-[14px] mr-1">check_circle</span>
                      BEST PRICE
                    </span>
                  )}
                  <h3 className="text-lg font-bold text-slate-900">{vendor.name}</h3>
                  <p className="text-sm text-slate-600">Delivery in {vendor.deliveryDays} days</p>
                </div>
                <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center text-slate-300">
                  <span className="material-symbols-outlined text-3xl">store</span>
                </div>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <span className={`text-2xl font-bold ${isBest ? 'text-emerald-700' : 'text-slate-900'}`}>
                    ₹{vendor.pricing[matId].price}
                  </span>
                  <span className="text-sm text-slate-500 ml-1">/ {vendor.pricing[matId].unit}</span>
                </div>
                <div className="flex items-center gap-1 text-amber-500 mb-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={`material-symbols-outlined text-sm ${i < vendor.deliveryRating ? 'fill-1' : ''}`}>star</span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </main>

      <footer className="sticky bottom-0 bg-white border-t border-slate-200 p-4">
        <div className="flex flex-col gap-3">
          <button 
            onClick={handleOrder}
            className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2"
          >
            Order from {selectedVendor?.name} — ₹{selectedVendor?.pricing[matId].price * 10}
            <span className="material-symbols-outlined">shopping_cart</span>
          </button>
          {savings > 0 && (
            <div className="flex items-center justify-center gap-1 text-emerald-600 font-semibold text-sm">
              <span className="material-symbols-outlined text-[18px]">trending_down</span>
              <span>You save ₹{savings} compared to most expensive</span>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};

export default VendorCompare;
