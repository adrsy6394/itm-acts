import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ allowedRole }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F9FC] flex items-center justify-center text-[#063B5B] font-medium">
        Loading session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const fallback = user.role === 'admin' ? '/admin/dashboard' : '/faculty/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
