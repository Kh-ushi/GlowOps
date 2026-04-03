import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center" data-testid="auth-loading">
        <Loader2 size={28} className="animate-spin text-[#0F5B5D]" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-medium text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Access Denied
          </h2>
          <p className="text-sm text-slate-500 mt-1">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return children;
}
