import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { RoleRoute } from './components/routing/RoleRoute';
import { PublicOnlyRoute } from './components/routing/PublicOnlyRoute';
import { HomePage } from './pages/public/HomePage';
import { UnauthorizedPage } from './pages/public/UnauthorizedPage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { RiderDashboardPage } from './pages/dashboard/RiderDashboardPage';
import { DriverApplicationPage } from './pages/dashboard/DriverApplicationPage';
import { DriverDashboardPage } from './pages/dashboard/DriverDashboardPage';
import { AdminDashboardPage } from './pages/dashboard/AdminDashboardPage';
import { RoleDashboardPage } from './pages/dashboard/RoleDashboardPage';
import { ROLES } from './utils/constants';
import './App.css';

export function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute allowedRoles={[ROLES.RIDER]} />}>
            <Route path="/rider" element={<RiderDashboardPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.RIDER, ROLES.DRIVER]} />}>
            <Route path="/driver/apply" element={<DriverApplicationPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.DRIVER]} />}>
            <Route path="/driver" element={<DriverDashboardPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.BUS_OPERATOR]} />}>
            <Route
              path="/operator"
              element={
                <RoleDashboardPage
                  title="Bus Operator Dashboard"
                  description="Bus fleet, route, schedule management, and passenger manifests will appear here in upcoming phases."
                />
              }
            />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
