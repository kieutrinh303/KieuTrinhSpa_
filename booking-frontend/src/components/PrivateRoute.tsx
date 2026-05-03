// src/components/PrivateRoute.tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { JSX } from 'react/jsx-runtime';
// src/components/PrivateRoute.tsx
interface PrivateRouteProps {
  children: JSX.Element;
  roles?: Array<'ADMIN' | 'NHAN_VIEN' | 'KHACH_HANG'>;  // SỬA type
}

const PrivateRoute = ({ children, roles }: PrivateRouteProps) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: window.location.pathname }} />;
  }

  if (roles && !roles.includes(user.role)) {
    // Nếu user không có quyền, chuyển về trang chủ
    return <Navigate to="/" />;
  }

  return children;
};

export default PrivateRoute;