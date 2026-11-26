import { useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Wallet,
  TrendingUp,
  TrendingDown,
  Calendar,
  Plus,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router";

const recentTransactions = [
  {
    id: 1,
    date: "24 Nov 2026",
    type: "Pemasukan",
    category: "Penjualan",
    description: "Penjualan produk harian toko",
    amount: "+Rp2.500.000",
    isIncome: true,
  },
  {
    id: 2,
    date: "23 Nov 2026",
    type: "Pengeluaran",
    category: "Bahan Baku",
    description: "Pembelian bahan baku beras & minyak",
    amount: "-Rp1.200.000",
    isIncome: false,
  },
  {
    id: 3,
    date: "20 Nov 2026",
    type: "Pemasukan",
    category: "Penjualan",
    description: "Penjualan pesanan katering mitra",
    amount: "+Rp3.000.000",
    isIncome: true,
  },
];

export default function Dashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState("November 2026");

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header Section with Title & Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[30px] leading-[38px] font-bold text-primary tracking-tight">
            Dashboard
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant mt-0.5">
            Berikut ringkasan keuangan usaha Anda.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="relative inline-flex items-center">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="appearance-none bg-surface-container-lowest text-on-surface text-[13px] leading-[18px] font-medium pl-3.5 pr-9 py-2 rounded-lg shadow-sm focus:outline-none cursor-pointer border-0"
            >
              <option value="November 2026">November 2026</option>
              <option value="Oktober 2026">Oktober 2026</option>
              <option value="September 2026">September 2026</option>
              <option value="Agustus 2026">Agustus 2026</option>
            </select>
            <Calendar className="w-4 h-4 text-outline absolute right-2.5 pointer-events-none" />
          </div>

          <Link
            to="/transaksi/tambah"
            className="bg-primary hover:bg-primary-container text-on-primary text-[13px] leading-[18px] font-medium px-3.5 py-2 rounded-lg shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Kas</span>
          </Link>
        </div>
      </div>

      {/* 3 Summary Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pemasukan */}
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] leading-[18px] font-medium text-on-surface-variant">
              Pemasukan
            </span>
            <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-primary">
              <ArrowUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="font-headline text-[36px] leading-[44px] font-bold text-on-surface tracking-tight">
              Rp12.500.000
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-secondary-container text-primary text-[11px] leading-[14px] font-semibold">
                <TrendingUp className="w-3 h-3" /> +14.2%
              </span>
              <span className="text-[12px] leading-[16px] text-outline">
                vs bulan lalu
              </span>
            </div>
          </div>
        </div>

        {/* Pengeluaran */}
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] leading-[18px] font-medium text-on-surface-variant">
              Pengeluaran
            </span>
            <div className="w-9 h-9 rounded-full bg-error-container flex items-center justify-center text-error">
              <ArrowDown className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="font-headline text-[36px] leading-[44px] font-bold text-on-surface tracking-tight">
              Rp7.200.000
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-error-container text-error text-[11px] leading-[14px] font-semibold">
                <TrendingDown className="w-3 h-3" /> -3.8%
              </span>
              <span className="text-[12px] leading-[16px] text-outline">
                hemat operasional
              </span>
            </div>
          </div>
        </div>

        {/* Arus Kas Bersih */}
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] leading-[18px] font-medium text-on-surface-variant">
              Arus Kas Bersih
            </span>
            <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="font-headline text-[36px] leading-[44px] font-bold text-primary tracking-tight">
              Rp5.300.000
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-primary-fixed text-primary text-[11px] leading-[14px] font-semibold">
                Surplus Kas Sehat
              </span>
              <span className="text-[12px] leading-[16px] text-outline">
                Rasio 42.4%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mid Row: Trend Chart & Forecast Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Arus Kas Line Chart */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
                Grafik Arus Kas
              </h2>
              <p className="text-[12px] leading-[16px] text-outline mt-0.5">
                Pergerakan arus kas berdasarkan periode
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary-container" />
              <span className="text-[11px] leading-[14px] font-medium text-on-surface-variant">
                Arus Kas Bersih
              </span>
            </div>
          </div>

          {/* Line Chart SVG Canvas */}
          <div className="relative w-full h-56 pt-2">
            <svg
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 620 200"
            >
              <defs>
                <linearGradient
                  id="cashGradient"
                  x1="0%"
                  x2="0%"
                  y1="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#285C45" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#285C45" stopOpacity="0.00" />
                </linearGradient>
              </defs>
              {/* Horizontal Grid Lines & Scale */}
              <line
                stroke="#ECEEEC"
                strokeDasharray="3 3"
                strokeWidth="1"
                x1="45"
                x2="610"
                y1="20"
                y2="20"
              />
              <text
                fill="#717973"
                fontFamily="Inter"
                fontSize="11"
                textAnchor="end"
                x="35"
                y="24"
              >
                6 jt
              </text>
              <line
                stroke="#ECEEEC"
                strokeDasharray="3 3"
                strokeWidth="1"
                x1="45"
                x2="610"
                y1="70"
                y2="70"
              />
              <text
                fill="#717973"
                fontFamily="Inter"
                fontSize="11"
                textAnchor="end"
                x="35"
                y="74"
              >
                4 jt
              </text>
              <line
                stroke="#ECEEEC"
                strokeDasharray="3 3"
                strokeWidth="1"
                x1="45"
                x2="610"
                y1="120"
                y2="120"
              />
              <text
                fill="#717973"
                fontFamily="Inter"
                fontSize="11"
                textAnchor="end"
                x="35"
                y="124"
              >
                2 jt
              </text>
              <line
                stroke="#E1E3E1"
                strokeWidth="1"
                x1="45"
                x2="610"
                y1="170"
                y2="170"
              />
              <text
                fill="#717973"
                fontFamily="Inter"
                fontSize="11"
                textAnchor="end"
                x="35"
                y="174"
              >
                0 jt
              </text>
              {/* Area Under Curve */}
              <path
                d="M 60 120 Q 140 100, 180 90 T 310 115 T 440 65 T 570 38 L 570 170 L 60 170 Z"
                fill="url(#cashGradient)"
              />
              {/* Primary Curve Line */}
              <path
                d="M 60 120 Q 140 100, 180 90 T 310 115 T 440 65 T 570 38"
                fill="none"
                stroke="#285C45"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
              {/* Data Points */}
              <circle
                cx="60"
                cy="120"
                fill="#FFFFFF"
                r="4.5"
                stroke="#285C45"
                strokeWidth="2"
              />
              <text
                fill="#717973"
                fontFamily="Inter"
                fontSize="11"
                textAnchor="middle"
                x="60"
                y="190"
              >
                Jul
              </text>

              <circle
                cx="180"
                cy="90"
                fill="#FFFFFF"
                r="4.5"
                stroke="#285C45"
                strokeWidth="2"
              />
              <text
                fill="#717973"
                fontFamily="Inter"
                fontSize="11"
                textAnchor="middle"
                x="180"
                y="190"
              >
                Agu
              </text>

              <circle
                cx="310"
                cy="115"
                fill="#FFFFFF"
                r="4.5"
                stroke="#285C45"
                strokeWidth="2"
              />
              <text
                fill="#717973"
                fontFamily="Inter"
                fontSize="11"
                textAnchor="middle"
                x="310"
                y="190"
              >
                Sep
              </text>

              <circle
                cx="440"
                cy="65"
                fill="#FFFFFF"
                r="4.5"
                stroke="#285C45"
                strokeWidth="2"
              />
              <text
                fill="#717973"
                fontFamily="Inter"
                fontSize="11"
                textAnchor="middle"
                x="440"
                y="190"
              >
                Okt
              </text>

              {/* Nov Active Highlight */}
              <circle
                cx="570"
                cy="38"
                fill="#285C45"
                r="6"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                fill="#0B442F"
                fontFamily="Inter"
                fontSize="11"
                fontWeight="600"
                textAnchor="middle"
                x="570"
                y="190"
              >
                Nov
              </text>
            </svg>
          </div>

          <div className="flex items-center justify-between pt-1 mt-2 text-outline text-[11px] leading-[14px]">
            <span>
              Rata-rata pertumbuhan kas 5 bulan:{" "}
              <strong className="text-primary font-semibold">+18.4%</strong>
            </span>
            <span>Pemutakhiran otomatis tiap akhir hari</span>
          </div>
        </div>

        {/* Right: Proyeksi Berikutnya */}
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
                Proyeksi Berikutnya
              </span>
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-fixed text-[11px] leading-[14px] font-semibold">
                Regresi Linear
              </span>
            </div>
            <p className="text-[12px] leading-[16px] text-on-surface-variant">
              Prediksi Arus Kas Bersih (Bulan Depan)
            </p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="font-headline text-[36px] leading-[44px] font-bold text-primary tracking-tight">
                Rp5.800.000
              </span>
              <span className="inline-flex items-center text-primary text-[13px] leading-[18px] font-semibold gap-0.5">
                <TrendingUp className="w-4 h-4" />
                +8.5%
              </span>
            </div>
            <p className="text-[12px] leading-[16px] text-outline mt-1">
              Berdasarkan tren penjualan dan siklus pengeluaran rutin toko.
            </p>

            {/* Mini Spark Bars Visualizer */}
            <div className="mt-4 pt-2 flex items-end justify-between h-20 px-1 bg-surface-container-low rounded-lg pb-2">
              <div className="flex flex-col items-center gap-1 w-7">
                <div className="w-full bg-secondary-fixed-dim rounded-t h-8" />
                <span className="text-[11px] leading-[14px] text-outline">
                  Jul
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 w-7">
                <div className="w-full bg-secondary-fixed-dim rounded-t h-11" />
                <span className="text-[11px] leading-[14px] text-outline">
                  Agu
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 w-7">
                <div className="w-full bg-secondary-fixed-dim rounded-t h-9" />
                <span className="text-[11px] leading-[14px] text-outline">
                  Sep
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 w-7">
                <div className="w-full bg-secondary-container rounded-t h-13" />
                <span className="text-[11px] leading-[14px] text-outline">
                  Okt
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 w-7">
                <div className="w-full bg-primary-container rounded-t h-14" />
                <span className="text-[11px] leading-[14px] text-primary font-semibold">
                  Nov
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 w-7">
                <div className="w-full bg-primary rounded-t h-16 relative">
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-primary text-[10px] font-bold">
                    ★
                  </span>
                </div>
                <span className="text-[11px] leading-[14px] text-primary font-bold">
                  Des*
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-auto">
            <Link
              to="/proyeksi-arus-kas"
              className="w-full inline-flex items-center justify-center gap-2 bg-secondary-container hover:bg-secondary-fixed text-primary text-[13px] leading-[18px] font-semibold py-2.5 px-4 rounded-lg transition-colors"
            >
              <span>Lihat Detail Proyeksi</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom: Transaksi Terbaru Card */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
        {/* Header with Action */}
        <div className="p-6 pb-2 flex items-center justify-between">
          <div>
            <h2 className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
              Transaksi Terbaru
            </h2>
            <p className="text-[12px] leading-[16px] text-outline mt-0.5">
              Catatan kas masuk dan keluar terkini
            </p>
          </div>
          <Link
            to="/transaksi"
            className="inline-flex items-center gap-1 text-[13px] leading-[18px] text-primary font-semibold hover:text-primary-container transition-colors"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Table Container */}
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-[11px] leading-[14px] font-semibold uppercase tracking-wider">
                <th className="py-3 px-6">Tanggal</th>
                <th className="py-3 px-4">Jenis</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Keterangan</th>
                <th className="py-3 px-6 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y-0 text-on-surface text-[14px] leading-[20px]">
              {recentTransactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="hover:bg-surface-container-low/60 transition-colors"
                >
                  <td className="py-3.5 px-6 whitespace-nowrap text-on-surface-variant font-medium">
                    {tx.date}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] leading-[14px] font-semibold ${
                        tx.isIncome
                          ? "bg-secondary-container text-primary"
                          : "bg-error-container text-error"
                      }`}
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-on-surface font-medium">
                    {tx.category}
                  </td>
                  <td className="py-3.5 px-4 text-on-surface-variant">
                    {tx.description}
                  </td>
                  <td
                    className={`py-3.5 px-6 whitespace-nowrap text-right text-[15px] leading-[20px] font-semibold ${
                      tx.isIncome ? "text-primary" : "text-error"
                    }`}
                  >
                    {tx.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-6 py-3 bg-surface-container-low/50 flex flex-col sm:flex-row items-center justify-between text-outline text-[11px] leading-[14px] gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>
              Semua data tercatat dengan standar akuntansi UMKM (SAK EMKM)
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span>Menampilkan 3 transaksi terbaru</span>
          </div>
        </div>
      </div>
    </div>
  );
}
