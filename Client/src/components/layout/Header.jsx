import { Bell } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

export default function Header() {
  const { user } = useAuth();

  const displayName = user?.nama || "Pengguna UMKM";
  const displayRole = user?.username ? `@${user.username}` : "KasUMKM";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="fixed top-0 left-[230px] right-0 h-16 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-8">
      <div className="flex items-center gap-4" />
      <div className="flex items-center gap-6">
        {/* Notification Bell */}
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            aria-label="Notifikasi"
            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
          >
            <Bell className="w-5 h-5" />
          </button>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error" />
        </div>

        {/* Divider */}
        <div className="h-8 w-px bg-surface-container-high" />

        {/* User Profile */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-semibold text-xs overflow-hidden">
            {initials}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[13px] leading-[18px] text-on-surface font-semibold">
              {displayName}
            </span>
            <span className="text-[11px] leading-[14px] text-on-surface-variant">
              {displayRole}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
