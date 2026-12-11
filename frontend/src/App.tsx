import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { ReportLost } from './pages/ReportLost';
import { ReportFound } from './pages/ReportFound';
import { ItemSearch } from './pages/ItemSearch';
import { AdminDashboard } from './pages/AdminDashboard';
import { ItemMatches } from './pages/ItemMatches';
import { ItemDetails } from './pages/ItemDetails';
import { ClaimVerification } from './pages/ClaimVerification';
import { useAuthStore } from './contexts/useAuthStore';

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) => {
  const { user, isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (requireAdmin && user?.role !== 'ADMIN') return <Navigate to="/dashboard" />;
  
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="items" element={<ItemSearch />} />
          <Route path="items/:id" element={<ItemDetails />} />
          <Route path="items/:id/matches" element={
            <ProtectedRoute><ItemMatches /></ProtectedRoute>
          } />
          <Route path="claims/:id/verify" element={
            <ProtectedRoute><ClaimVerification /></ProtectedRoute>
          } />
          
          {/* Protected Student/Faculty Routes */}
          <Route path="dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="report/lost" element={
            <ProtectedRoute><ReportLost /></ProtectedRoute>
          } />
          <Route path="report/found" element={
            <ProtectedRoute><ReportFound /></ProtectedRoute>
          } />
          
          {/* Admin Routes */}
          <Route path="admin" element={
            <ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
