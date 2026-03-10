import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  collection, 
  addDoc, 
  serverTimestamp,
  getDoc
} from 'firebase/firestore';
import { auth, db } from './config';

/**
 * Seeds the initial data for the application
 * Creates the default owner and sample business structure
 */
export const seedInitialData = async (email, password) => {
  console.log("Starting initialization for:", email);
  try {
    let uid;
    
    // Check if already logged in
    if (auth.currentUser && auth.currentUser.email === email) {
      console.log("User already logged in:", auth.currentUser.uid);
      uid = auth.currentUser.uid;
    } else {
      try {
        // 1. Try to create the Owner in Firebase Auth
        console.log("Creating user in Auth...");
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        uid = userCredential.user.uid;
        console.log("User created in Auth:", uid);
      } catch (authError) {
        // If user already exists, try to sign in to get the UID
        if (authError.code === 'auth/email-already-in-use') {
          console.log("User already exists in Auth, signing in...");
          try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            uid = userCredential.user.uid;
            console.log("Signed in successfully:", uid);
          } catch (signInError) {
            console.error("Sign in error during seed:", signInError);
            if (signInError.code === 'auth/wrong-password' || signInError.code === 'auth/invalid-credential') {
              throw new Error("This email is already registered in Firebase. Please make sure the password matches your existing account.");
            }
            throw signInError;
          }
        } else {
          console.error("Auth error during seed:", authError);
          throw authError;
        }
      }
    }

    // Check if profile already exists to avoid double seeding
    console.log("Checking for existing profile in Firestore...");
    let profileSnap;
    try {
      profileSnap = await getDoc(doc(db, 'users', uid));
    } catch (firestoreError) {
      console.error("Firestore read error:", firestoreError);
      if (firestoreError.code === 'permission-denied') {
        throw new Error("Firestore permission denied. Please ensure you have enabled Firestore in the Firebase Console and set your security rules to allow reads and writes.");
      }
      throw firestoreError;
    }

    if (profileSnap.exists()) {
      console.log("Profile already exists, skipping seed.");
      return true; // Already seeded
    }

    console.log("Creating sample location...");
    // 2. Create Sample Location
    let locationId;
    try {
      const locationRef = await addDoc(collection(db, 'locations'), {
        name: 'Banjara Hills Branch',
        address: 'Road No. 12, Banjara Hills, Hyderabad',
        managerId: uid,
        createdAt: serverTimestamp()
      });
      locationId = locationRef.id;
      console.log("Location created:", locationId);

      console.log("Creating user profile...");
      // 3. Create Owner Profile in Firestore
      await setDoc(doc(db, 'users', uid), {
        name: 'Jayanth Pasala',
        email: email,
        role: 'owner',
        locationId: locationId,
        locationIds: [locationId],
        createdAt: serverTimestamp()
      });
      console.log("User profile created.");
    } catch (firestoreWriteError) {
      console.error("Firestore write error:", firestoreWriteError);
      if (firestoreWriteError.code === 'permission-denied') {
        throw new Error("Firestore permission denied. Please ensure your Firestore security rules allow writes for authenticated users.");
      }
      throw firestoreWriteError;
    }

    // 4. Create Sample Raw Materials
    const materials = [
      { name: 'Arabica Coffee Beans', unit: '1kg', currentStock: 25, minStockLevel: 10, barcodeId: '123456789', locationId },
      { name: 'Oat Milk Cartons', unit: '12pk', currentStock: 5, minStockLevel: 8, barcodeId: '987654321', locationId },
      { name: 'Paper Cups (Medium)', unit: '500ct', currentStock: 1200, minStockLevel: 500, barcodeId: '1122334455', locationId },
      { name: 'Rock Salt', unit: '1kg', currentStock: 24, minStockLevel: 10, barcodeId: '88888888', locationId }
    ];

    const materialIds = [];
    for (const mat of materials) {
      const docRef = await addDoc(collection(db, 'rawMaterials'), {
        ...mat,
        lastUpdated: serverTimestamp(),
        lastUpdatedBy: uid
      });
      materialIds.push(docRef.id);
    }

    // 5. Create Sample Vendor
    await addDoc(collection(db, 'vendors'), {
      name: 'Sri Traders',
      phone: '+91 98765 43210',
      email: 'contact@sritraders.com',
      materialIds: materialIds,
      pricing: {
        [materialIds[0]]: { price: 980, unit: '1kg' },
        [materialIds[3]]: { price: 45, unit: '1kg' }
      },
      deliveryRating: 5,
      deliveryDays: 1
    });

    // 6. Create Sample Purchase Order
    console.log("Creating sample PO...");
    await addDoc(collection(db, 'purchaseOrders'), {
      locationId: locationId,
      vendorId: 'sample-vendor-id',
      vendorName: 'Sri Traders',
      materialId: materialIds[0],
      materialName: 'Arabica Coffee Beans',
      quantity: 10,
      unit: '1kg',
      unitPrice: 980,
      totalPrice: 9800,
      status: 'pending',
      createdAt: serverTimestamp(),
      createdBy: uid
    });

    // 7. Create Sample Stock Transactions
    console.log("Creating sample transactions...");
    const txs = [
      { materialId: materialIds[0], materialName: 'Arabica Coffee Beans', quantity: 5, type: 'out', locationId, performedBy: uid, performedByName: 'Jayanth Pasala', timestamp: serverTimestamp() },
      { materialId: materialIds[1], materialName: 'Oat Milk Cartons', quantity: 2, type: 'out', locationId, performedBy: uid, performedByName: 'Jayanth Pasala', timestamp: serverTimestamp() },
      { materialId: materialIds[2], materialName: 'Paper Cups (Medium)', quantity: 100, type: 'out', locationId, performedBy: uid, performedByName: 'Jayanth Pasala', timestamp: serverTimestamp() }
    ];

    for (const tx of txs) {
      await addDoc(collection(db, 'stockTransactions'), tx);
    }

    // 8. Create an Approved PO for testing upload
    console.log("Creating approved PO...");
    await addDoc(collection(db, 'purchaseOrders'), {
      locationId: locationId,
      vendorId: 'sample-vendor-id',
      vendorName: 'Sri Traders',
      materialId: materialIds[1],
      materialName: 'Oat Milk Cartons',
      quantity: 5,
      unit: '12pk',
      unitPrice: 1200,
      totalPrice: 6000,
      status: 'approved',
      createdAt: serverTimestamp(),
      createdBy: uid
    });

    return true;
  } catch (error) {
    console.error("Error seeding data:", error);
    throw error;
  }
};
