import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LichTrinhPage from './pages/LichTrinhPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NhaXePage from './pages/NhaXePage.jsx';
import SoDoBaiPage from './pages/SoDoBaiPage.jsx';
import ThongKePage from './pages/ThongKePage.jsx';
import TuyenXePage from './pages/TuyenXePage.jsx';
import XeKhachPage from './pages/XeKhachPage.jsx';
import NhanSuPage from './pages/NhanSuPage.jsx';
import NhanVienPage from './pages/NhanVienPage.jsx';
import { useAuth } from './AuthContext.jsx';
import { getUserRoleKey, ROLE_KEYS } from './roles.js';

const getDefaultPathByRole = (roleKey) => {
  switch (roleKey) {
    case ROLE_KEYS.DIEU_HANH:
    case ROLE_KEYS.BAO_VE:
      return '/lich-trinh';
    case ROLE_KEYS.THU_NGAN:
      return '/nha-xe';
    case ROLE_KEYS.GIAM_SAT:
      return '/xe-khach';
    default:
      return '/dashboard';
  }
};

function App() {
  const { user } = useAuth();
  const roleKey = getUserRoleKey(user);
  const defaultPath = getDefaultPathByRole(roleKey);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={[ROLE_KEYS.ADMIN]}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nha-xe"
          element={
            <ProtectedRoute allowedRoles={[ROLE_KEYS.ADMIN, ROLE_KEYS.THU_NGAN]}>
              <NhaXePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nhan-su"
          element={
            <ProtectedRoute allowedRoles={[ROLE_KEYS.ADMIN]}>
              <NhanSuPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nhan-vien"
          element={
            <ProtectedRoute allowedRoles={[ROLE_KEYS.ADMIN]}>
              <NhanVienPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/xe-khach"
          element={
            <ProtectedRoute allowedRoles={[ROLE_KEYS.ADMIN, ROLE_KEYS.GIAM_SAT]}>
              <XeKhachPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tuyen-xe"
          element={
            <ProtectedRoute allowedRoles={[ROLE_KEYS.ADMIN]}>
              <TuyenXePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lich-trinh"
          element={
            <ProtectedRoute
              allowedRoles={[ROLE_KEYS.ADMIN, ROLE_KEYS.DIEU_HANH, ROLE_KEYS.BAO_VE, ROLE_KEYS.GIAM_SAT]}
            >
              <LichTrinhPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/so-do-bai"
          element={
            <ProtectedRoute allowedRoles={[ROLE_KEYS.ADMIN]}>
              <SoDoBaiPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/thong-ke"
          element={
            <ProtectedRoute allowedRoles={[ROLE_KEYS.ADMIN]}>
              <ThongKePage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to={defaultPath} replace />} />
      <Route path="*" element={<Navigate to={defaultPath} replace />} />
    </Routes>
  );
}

export default App;
