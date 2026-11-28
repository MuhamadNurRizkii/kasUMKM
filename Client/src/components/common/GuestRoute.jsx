import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../contexts/AuthContext";

/**
 * GuestRoute — Guard untuk halaman publik (login, register).
 *
 * Jika user sudah terautentikasi, langsung redirect ke /dashboard.
 * Jika belum, tampilkan halaman yang diminta (Outlet).
 * Selama loading verifikasi token, tampilkan spinner agar tidak redirect prematur.
 */
export default function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-on-surface-variant">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
