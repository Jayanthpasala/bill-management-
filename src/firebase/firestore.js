import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot,
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { db } from './config';

// --- User Helpers ---
export const getUserProfile = async (uid) => {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};

// --- Stock Helpers ---
export const getRawMaterials = (locationId, role, callback) => {
  let q;
  if (role === 'owner' && !locationId) {
    q = query(collection(db, 'rawMaterials'));
  } else {
    q = query(
      collection(db, 'rawMaterials'), 
      where('locationId', '==', locationId)
    );
  }
  return onSnapshot(q, (snapshot) => {
    const materials = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(materials);
  });
};

export const getMaterialByBarcode = async (barcodeId, locationId, role) => {
  let q;
  if (role === 'owner' && !locationId) {
    q = query(
      collection(db, 'rawMaterials'), 
      where('barcodeId', '==', barcodeId)
    );
  } else {
    q = query(
      collection(db, 'rawMaterials'), 
      where('barcodeId', '==', barcodeId),
      where('locationId', '==', locationId)
    );
  }
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
  }
  return null;
};

export const updateStock = async (materialId, quantityChange, type, userId, userName, locationId, notes = '') => {
  const materialRef = doc(db, 'rawMaterials', materialId);
  const materialSnap = await getDoc(materialRef);
  const materialData = materialSnap.data();

  // Update material stock
  await updateDoc(materialRef, {
    currentStock: increment(quantityChange),
    lastUpdated: serverTimestamp(),
    lastUpdatedBy: userId
  });

  // Log transaction
  await addDoc(collection(db, 'stockTransactions'), {
    materialId,
    materialName: materialData.name,
    locationId,
    type,
    quantity: Math.abs(quantityChange),
    performedBy: userId,
    performedByName: userName,
    timestamp: serverTimestamp(),
    notes
  });
};

// --- Order Helpers ---
export const getPurchaseOrders = (locationId, role, callback) => {
  let q;
  if (role === 'owner') {
    q = query(collection(db, 'purchaseOrders'), orderBy('createdAt', 'desc'));
  } else {
    q = query(
      collection(db, 'purchaseOrders'), 
      where('locationId', '==', locationId),
      orderBy('createdAt', 'desc')
    );
  }
  return onSnapshot(q, (snapshot) => {
    const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(orders);
  });
};

export const createPurchaseOrder = async (poData) => {
  return await addDoc(collection(db, 'purchaseOrders'), {
    ...poData,
    status: 'pending',
    createdAt: serverTimestamp()
  });
};

export const getVendorsForMaterial = async (materialId) => {
  const q = query(collection(db, 'vendors'), where('materialIds', 'array-contains', materialId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// --- Transaction Helpers ---
export const getTodayTransactions = (locationId, role, callback) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let q;
  if (role === 'owner' && !locationId) {
    q = query(
      collection(db, 'stockTransactions'),
      where('timestamp', '>=', today),
      orderBy('timestamp', 'desc'),
      limit(10)
    );
  } else {
    q = query(
      collection(db, 'stockTransactions'),
      where('locationId', '==', locationId),
      where('timestamp', '>=', today),
      orderBy('timestamp', 'desc'),
      limit(10)
    );
  }
  
  return onSnapshot(q, (snapshot) => {
    const txs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(txs);
  });
};
