import { Route, Routes } from 'react-router-dom';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import PublicSite from './pages/PublicSite';
import AdminLayout from './pages/admin/AdminLayout';
import Overview from './pages/admin/Overview';
import Appointments from './pages/admin/Appointments';
import ServicesAdmin from './pages/admin/Services';
import BusinessHoursAdmin from './pages/admin/BusinessHours';
import BlockedDatesAdmin from './pages/admin/BlockedDates';
import BusinessSettingsAdmin from './pages/admin/BusinessSettings';
import EnvBanner from './components/EnvBanner';

export default function App() {
  return (
    <>
    <EnvBanner />
    <Routes>
      <Route path="/" element={<PublicSite />} />

      <Route
        path="/admin"
        element={
          <AdminAuthProvider>
            <AdminLayout />
          </AdminAuthProvider>
        }
      >
        <Route index element={<Overview />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="services" element={<ServicesAdmin />} />
        <Route path="hours" element={<BusinessHoursAdmin />} />
        <Route path="blocked" element={<BlockedDatesAdmin />} />
        <Route path="settings" element={<BusinessSettingsAdmin />} />
      </Route>

      <Route path="*" element={<PublicSite />} />
    </Routes>
    </>
  );
}
