import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DriverNetProvider } from './context/DriverNetContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { ToastViewport } from './components/common/ToastViewport';
import { HomePage } from './pages/HomePage';
import { DriversPage } from './pages/DriversPage';
import { DriverProfilePage } from './pages/DriverProfilePage';
import { ServicesPage } from './pages/ServicesPage';
import { VehiclesPage } from './pages/VehiclesPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { CustomerPortal } from './pages/CustomerPortal';
import { DriverPortal } from './pages/DriverPortal';
import { AdminPortal } from './pages/AdminPortal';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <DriverNetProvider>
      <HashRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Commercial Website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/drivers" element={<DriversPage />} />
            <Route path="/drivers/:id" element={<DriverProfilePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/vehicles" element={<VehiclesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/auth" element={<AuthPage />} />
          </Route>

          {/* Dedicated Role Portals with Collapsible Left Sidebars */}
          <Route path="/customer" element={<CustomerPortal />} />
          <Route path="/driver" element={<DriverPortal />} />
          <Route path="/admin" element={<AdminPortal />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastViewport />
      </HashRouter>
    </DriverNetProvider>
  );
}
