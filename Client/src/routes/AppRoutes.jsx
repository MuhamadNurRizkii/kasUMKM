import { Routes, Route } from "react-router";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import Dashboard from "../features/dashboard/pages/Dashboard";
import Transactions from "../features/transactions/pages/Transactions";
import AddTransaction from "../features/transactions/pages/AddTransaction";
import Categories from "../features/categories/pages/Categories";
import Reports from "../features/reports/pages/Reports";
import CashflowProjection from "../features/cashflows/pages/CashflowProjection";
import MainLayout from "../components/layout/MainLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";
import GuestRoute from "../components/common/GuestRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* Guest Routes — redirect ke /dashboard jika sudah login */}
      <Route element={<GuestRoute />}>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Protected Routes (Harus Login) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transaksi" element={<Transactions />} />
          <Route path="/transaksi/tambah" element={<AddTransaction />} />
          <Route path="/kategori" element={<Categories />} />
          <Route path="/proyeksi-arus-kas" element={<CashflowProjection />} />
          <Route path="/laporan-keuangan" element={<Reports />} />
        </Route>
      </Route>

      {/* 404 - Page Not Found */}
      <Route
        path="*"
        element={
          <div className="min-h-screen flex flex-col items-center justify-center bg-background">
            <h1 className="text-6xl font-bold text-dark-green">404</h1>
            <p className="mt-2 text-gray-500">Halaman tidak ditemukan.</p>
          </div>
        }
      />
    </Routes>
  );
}

export default AppRoutes;
