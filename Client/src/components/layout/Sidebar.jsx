import { NavLink, useNavigate } from "react-router";
import {
  LayoutDashboard,
  ReceiptText,
  Tag,
  TrendingUp,
  BarChart3,
  LogOut,
} from "lucide-react";
import logoImg from "../../assets/screen.png";
import { useAuth } from "../../contexts/AuthContext";

const navItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/transaksi",
    label: "Transaksi",
    icon: ReceiptText,
  },
  {
    to: "/kategori",
    label: "Kategori",
    icon: Tag,
  },
  {
    to: "/proyeksi-arus-kas",
    label: "Proyeksi Arus Kas",
    icon: TrendingUp,
  },
  {
    to: "/laporan-keuangan",
    label: "Laporan Keuangan",
    icon: BarChart3,
  },
];

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (e) => {
    e.preventDefault();
    if (window.confirm("Apakah Anda yakin ingin keluar dari akun KasUMKM?")) {
      logout();
      navigate("/login");
    }
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-[230px] bg-surface-container-lowest z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="flex flex-col">
        {/* Logo / Brand Header */}
        <div className="h-16 px-4 flex items-center gap-2 bg-surface-container-lowest">
          <img
            alt="KasUMKM Logo"
            className="h-8 w-auto object-contain"
            src={logoImg}
          />
          <span className="font-headline text-[20px] leading-[28px] tracking-tight font-semibold text-primary">
            KasUMKM
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1 px-2 mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all text-[14px] leading-[20px] ${
                    isActive
                      ? "bg-secondary-container text-on-secondary-fixed font-semibold relative before:content-[''] before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1.5 before:bg-primary-container before:rounded-r-full"
                      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Logout Action */}
      <div className="p-2 mb-2">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-error hover:bg-error-container hover:text-on-error-container transition-all text-[14px] leading-[20px] cursor-pointer"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
