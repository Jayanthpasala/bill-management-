import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginScreen from './pages/LoginScreen';
import FloorStaffHome from './pages/FloorStaffHome';
import BarcodeScanner from './pages/BarcodeScanner';
import POList from './pages/POList';
import PODetail from './pages/PODetail';
import CreatePO from './pages/CreatePO';
import VendorCompare from './pages/VendorCompare';
import OwnerDashboard from './pages/OwnerDashboard';
import BillUpload from './pages/BillUpload';
import Locations from './pages/Locations';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import LoadingSpinner from './components/LoadingSpinner';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, userData, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen />;
  if (!currentUser) return <Navigate to="/login" />;
  
  if (allowedRoles && !allowedRoles.includes(userData?.role)) {
    // Redirect to their respective home if role not allowed
    switch (userData?.role) {
      case 'owner': return <Navigate to="/owner/dashboard" />;
      case 'floor_employee': return <Navigate to="/floor/home" />;
      default: return <Navigate to="/login" />;
    }
  }

  return children;
};

function AppRoutes() {
  const { userData } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginScreen />} />
      
      <Route path="/floor/home" element={
        <ProtectedRoute allowedRoles={['floor_employee', 'store_staff', 'purchase_manager', 'owner']}>
          <FloorStaffHome />
        </ProtectedRoute>
      } />

      <Route path="/scan" element={
        <ProtectedRoute allowedRoles={['floor_employee', 'store_staff', 'purchase_manager', 'owner']}>
          <BarcodeScanner />
        </ProtectedRoute>
      } />

      <Route path="/orders" element={
        <ProtectedRoute allowedRoles={['purchase_manager', 'owner', 'store_staff']}>
          <POList />
        </ProtectedRoute>
      } />

      <Route path="/orders/create" element={
        <ProtectedRoute allowedRoles={['purchase_manager', 'owner']}>
          <CreatePO />
        </ProtectedRoute>
      } />

      <Route path="/orders/:poId" element={
        <ProtectedRoute allowedRoles={['purchase_manager', 'owner', 'store_staff']}>
          <PODetail />
        </ProtectedRoute>
      } />

      <Route path="/vendors/compare/:matId" element={
        <ProtectedRoute allowedRoles={['purchase_manager', 'owner']}>
          <VendorCompare />
        </ProtectedRoute>
      } />

      <Route path="/owner/dashboard" element={
        <ProtectedRoute allowedRoles={['owner']}>
          <OwnerDashboard />
        </ProtectedRoute>
      } />

      <Route path="/locations" element={
        <ProtectedRoute allowedRoles={['owner']}>
          <Locations />
        </ProtectedRoute>
      } />

      <Route path="/inventory" element={
        <ProtectedRoute allowedRoles={['owner', 'purchase_manager', 'store_staff']}>
          <Inventory />
        </ProtectedRoute>
      } />

      <Route path="/reports" element={
        <ProtectedRoute allowedRoles={['owner']}>
          <Reports />
        </ProtectedRoute>
      } />

      <Route path="/profile" element={
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      } />

      <Route path="/bills/upload/:poId" element={
        <ProtectedRoute allowedRoles={['store_staff', 'purchase_manager', 'owner']}>
          <BillUpload />
        </ProtectedRoute>
      } />

      {/* Default Redirects based on role */}
      <Route path="/" element={
        userData ? (
          userData.role === 'owner' ? <Navigate to="/owner/dashboard" /> : <Navigate to="/floor/home" />
        ) : <Navigate to="/login" />
      } />
      
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
