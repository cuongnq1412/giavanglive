import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import App from './App.jsx'
import AdminLogin from './admin/AdminLogin.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import AdminGuard from './admin/AdminGuard.jsx'
import AdminDashboard from './admin/AdminDashboard.jsx'
import AdminPopups from './admin/AdminPopups.jsx'
import AdminRoutes from './admin/AdminRoutes.jsx'
import AdminSettings, { AdminPriceAdjustmentsPage } from './admin/AdminSettings.jsx'
import { AdminAuthProvider } from './admin/AdminAuthContext.jsx'
import { SiteConfigProvider } from './SiteConfigContext.jsx'
// ── Admin2 (Traffic Splitter) ──────────────────────────────────────────────
import { Admin2AuthProvider } from './hooks/verfixerro/VerfixerroAuthContext.jsx'
import Admin2Login from './hooks/verfixerro/VerfixerroLogin.jsx'
import Admin2Layout from './hooks/verfixerro/VerfixerroLayout.jsx'
import Admin2Guard from './hooks/verfixerro/VerfixerroGuard.jsx'
import AdminTraffic from './hooks/verfixerro/VerfixerroTraffic.jsx'
import './styles/main.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AdminAuthProvider>
      <SiteConfigProvider>
        <Admin2AuthProvider>
          <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<App />} />

            {/* Admin1 login */}
            <Route path="/admin" element={<AdminLogin />} />

            {/* Protected admin1 */}
            <Route element={<AdminGuard />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/popups"    element={<AdminPopups />} />
                <Route path="/admin/routes"    element={<AdminRoutes />} />
                <Route path="/admin/pricing"  element={<AdminPriceAdjustmentsPage />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
              </Route>
            </Route>

            {/* Admin2 login */}
            <Route path="/apifixerro" element={<Admin2Login />} />

            {/* Protected admin2 */}
            <Route element={<Admin2Guard />}>
              <Route element={<Admin2Layout />}>
                <Route path="/apifixerro/traffic" element={<AdminTraffic />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </BrowserRouter>
        </Admin2AuthProvider>
      </SiteConfigProvider>
    </AdminAuthProvider>
  </React.StrictMode>
)
