import { ShieldCheck, TrendingUp } from "lucide-react";
import logoImg from "../../../assets/screen.png";

function BrandShowcase() {
  return (
    <div className="w-full lg:w-5/12 bg-primary p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative overflow-hidden text-on-primary">
      {/* Subtle ambient radial gradient */}
      <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-primary-container/30 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-primary-fixed-dim/10 blur-3xl pointer-events-none" />

      {/* Top & Brand Meta */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-surface-container-lowest/10 backdrop-blur-sm p-3.5 flex items-center justify-center shadow-sm">
          <img
            src={logoImg}
            alt="KasUMKM Logo"
            className="w-full h-full object-contain drop-shadow-md"
          />
        </div>
        <h1 className="font-headline text-[30px] leading-[38px] font-bold tracking-[-0.015em] text-surface-container-lowest mt-4">
          KasUMKM
        </h1>
        <p className="text-[14px] leading-[20px] text-primary-fixed-dim/90 max-w-xs mt-2">
          Kelola keuangan usaha Anda dengan lebih mudah dan akurat.
        </p>
      </div>

      {/* Center Visual Accent: Business Growth & Cashflow Graphic */}
      <div className="relative z-10 my-8 py-4 flex flex-col items-center justify-center">
        <div className="w-full max-w-xs bg-surface-container-lowest/5 rounded-xl p-5 backdrop-blur-xs">
          <svg
            className="w-full h-36"
            fill="none"
            viewBox="0 0 280 140"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Grid hairline guides */}
            <line
              stroke="#9cd2b5"
              strokeDasharray="3 3"
              strokeOpacity="0.2"
              x1="20"
              x2="260"
              y1="110"
              y2="110"
            />
            <line
              stroke="#9cd2b5"
              strokeDasharray="3 3"
              strokeOpacity="0.2"
              x1="20"
              x2="260"
              y1="70"
              y2="70"
            />
            <line
              stroke="#9cd2b5"
              strokeDasharray="3 3"
              strokeOpacity="0.2"
              x1="20"
              x2="260"
              y1="30"
              y2="30"
            />

            {/* Bar indicators */}
            <rect
              fill="#9cd2b5"
              fillOpacity="0.35"
              height="30"
              rx="3"
              width="12"
              x="180"
              y="80"
            />
            <rect
              fill="#9cd2b5"
              fillOpacity="0.55"
              height="50"
              rx="3"
              width="12"
              x="200"
              y="60"
            />
            <rect
              fill="#9cd2b5"
              fillOpacity="0.85"
              height="70"
              rx="3"
              width="12"
              x="220"
              y="40"
            />
            <rect fill="#b7efd0" height="86" rx="3" width="12" x="240" y="24" />

            {/* Growth Trend Line */}
            <path
              d="M 24 100 Q 70 95 100 80 T 170 54 T 246 26"
              fill="none"
              stroke="#b7efd0"
              strokeLinecap="round"
              strokeWidth="3"
            />
            <circle
              cx="246"
              cy="26"
              fill="#ffffff"
              r="4.5"
              stroke="#285c45"
              strokeWidth="2"
            />
            <circle cx="170" cy="54" fill="#9cd2b5" r="3.5" />
            <circle cx="100" cy="80" fill="#9cd2b5" r="3.5" />

            {/* Plant leaf accents */}
            <path
              d="M 44 110 C 38 95 50 82 58 76 C 58 88 52 104 44 110 Z"
              fill="#9cd2b5"
              fillOpacity="0.75"
            />
            <path
              d="M 52 110 C 58 100 68 96 74 94 C 70 102 64 108 52 110 Z"
              fill="#b7efd0"
              fillOpacity="0.6"
            />
            <path
              d="M 46 110 Q 52 92 56 78"
              stroke="#ffffff"
              strokeLinecap="round"
              strokeOpacity="0.6"
              strokeWidth="1.5"
            />

            {/* Coin stacks */}
            <rect
              fill="#b7efd0"
              fillOpacity="0.9"
              height="6"
              rx="3"
              width="22"
              x="76"
              y="98"
            />
            <rect
              fill="#9cd2b5"
              fillOpacity="0.8"
              height="6"
              rx="3"
              width="22"
              x="76"
              y="90"
            />
            <rect fill="#b7efd0" height="6" rx="3" width="22" x="76" y="82" />
            <rect
              fill="#9cd2b5"
              fillOpacity="0.8"
              height="6"
              rx="3"
              width="20"
              x="102"
              y="94"
            />
            <rect
              fill="#b7efd0"
              fillOpacity="0.9"
              height="6"
              rx="3"
              width="20"
              x="102"
              y="102"
            />
          </svg>

          {/* Snapshot Metric Badge */}
          <div className="flex items-center justify-between mt-3 bg-surface-container-lowest/10 rounded-lg px-3 py-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary-fixed shrink-0" />
              <span className="text-[13px] leading-[18px] font-medium text-surface-container-lowest">
                Pertumbuhan Kas UMKM
              </span>
            </div>
            <span className="text-[11px] leading-[14px] tracking-[0.04em] uppercase bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded-full font-bold">
              +28.4%
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Tagline / Micro Trust Info */}
      <div className="relative z-10 flex items-center justify-center gap-2 text-primary-fixed-dim/80">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span className="text-[13px] leading-[18px] font-medium">
          Sistem Pembukuan Standar Keuangan RI
        </span>
      </div>
    </div>
  );
}

export default BrandShowcase;
