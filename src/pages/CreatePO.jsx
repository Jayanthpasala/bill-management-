import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const CreatePO = () => {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        let q;
        if (userData?.role === 'owner') {
          q = query(collection(db, 'rawMaterials'));
        } else {
          q = query(collection(db, 'rawMaterials'), where('locationId', '==', userData?.locationId));
        }
        const snap = await getDocs(q);
        setMaterials(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
  }, [userData]);

  const filteredMaterials = materials.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="bg-background-light text-slate-900 min-h-screen flex flex-col max-w-[390px] mx-auto">
      <header className="bg-white p-4 border-b border-slate-200 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-lg font-bold">Create New PO</h1>
      </header>

      <main className="flex-1 p-4 space-y-4">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">search</span>
          <input 
            type="text" 
            placeholder="Search items to order..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-14 pl-12 pr-4 rounded-xl border border-slate-200 outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Item</p>
          {filteredMaterials.map((mat) => (
            <div 
              key={mat.id}
              onClick={() => navigate(`/vendors/compare/${mat.id}?name=${encodeURIComponent(mat.name)}&locationId=${mat.locationId}`)}
              className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="size-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
                  <span className="material-symbols-outlined">inventory_2</span>
                </div>
                <div>
                  <p className="font-bold">{mat.name}</p>
                  <p className="text-xs text-slate-500">Stock: {mat.currentStock} {mat.unit}</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-slate-300">chevron_right</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default CreatePO;
