import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TankDetail from './pages/TankDetail';
import AdminPanel from './pages/AdminPanel';
import Reports from './pages/Reports';
import DeviceStatus from './pages/DeviceStatus';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import UserProfile from './pages/UserProfile';
import MaintenanceScheduler from './pages/MaintenanceScheduler';
import InventoryManagement from './pages/InventoryManagement';
import SystemHealth from './pages/SystemHealth';
import ComplianceReporting from './pages/ComplianceReporting';
import EnergyTransitionDashboard from './pages/EnergyTransitionDashboard';
import NeuralNetworksControl from './pages/NeuralNetworksControl';
import ZambianAISuperintelligence from './pages/ZambianAISuperintelligence';
import ProtectedRoute from './components/ProtectedRoute';
import Devices from './pages/Devices';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-100">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/tank/:deviceId" element={<ProtectedRoute><TankDetail /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
            <Route path="/devices" element={<ProtectedRoute><Devices /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute><AnalyticsDashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
            <Route path="/maintenance" element={
              <ProtectedRoute>
                <MaintenanceScheduler />
              </ProtectedRoute>
            } />
            <Route path="/inventory" element={
              <ProtectedRoute>
                <InventoryManagement />
              </ProtectedRoute>
            } />
            <Route path="/system-health" element={
              <ProtectedRoute adminOnly>
                <SystemHealth />
              </ProtectedRoute>
            } />
            <Route path="/compliance" element={
              <ProtectedRoute adminOnly>
                <ComplianceReporting />
              </ProtectedRoute>
            } />
            <Route path="/energy-transition" element={
              <ProtectedRoute adminOnly>
                <EnergyTransitionDashboard />
              </ProtectedRoute>
            } />
            <Route path="/neural-networks" element={
              <ProtectedRoute adminOnly>
                <NeuralNetworksControl />
              </ProtectedRoute>
            } />
            <Route path="/zambian-ai" element={
              <ProtectedRoute adminOnly>
                <ZambianAISuperintelligence />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
