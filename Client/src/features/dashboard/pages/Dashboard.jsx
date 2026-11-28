import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router";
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
  Loader2,
  Clock,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import toast from "react-hot-toast";
import { dashboardService } from "../../../services/dashboardService";
import { projectionService } from "../../../services/projectionService";

// ─── Helpers ────────────────────────────────────────────────────────────────
const formatIDR = (val) => {
  if (val === null || val === undefined || isNaN(val)) return "Rp0";
  const num = Number(val);
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp${Math.abs(num).toLocaleString("id-ID")}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  const parts = dateStr.slice(0, 10).split("-");
  if (parts.length === 3) {
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
  }
  return dateStr;
};

// ─── Custom Tooltip untuk Recharts ───────────────────────────────────────────
function CustomChartTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-surface-container-lowest p-3 rounded-lg shadow-md border border-surface-container text-[12px] leading-[16px]">
        <p className="font-semibold text-on-surface mb-1.5">
          {label} ({data.bulan})
        </p>
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-on-surface-variant">Pemasukan:</span>
            <span className="font-medium text-primary">
              Rp{(data.total_pemasukan || 0).toLocaleString("id-ID")}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-on-surface-variant">Pengeluaran:</span>
            <span className="font-medium text-error">
              Rp{(data.total_pengeluaran || 0).toLocaleString("id-ID")}
            </span>
          </div>
          <div className="pt-1 mt-1 border-t border-surface-container flex items-center justify-between gap-4">
            <span className="font-semibold text-on-surface">Arus Kas Bersih:</span>
            <span
              className={`font-bold ${
                (data.arus_kas_bersih || 0) >= 0 ? "text-primary" : "text-error"
              }`}
            >
              {formatIDR(data.arus_kas_bersih)}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
}

export default function Dashboard() {
  // Bulan saat ini (default YYYY-MM)
  const currentMonthStr = useMemo(() => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(new Date());
    const year = parts.find((p) => p.type === "year")?.value || new Date().getFullYear();
    const month =
      parts.find((p) => p.type === "month")?.value ||
      String(new Date().getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  }, []);

  const [selectedPeriod, setSelectedPeriod] = useState(currentMonthStr);
  const [summary, setSummary] = useState(null);
  const [cashFlowData, setCashFlowData] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [latestProjection, setLatestProjection] = useState(null);
  const [loading, setLoading] = useState(true);

  // Pilihan opsi 12 bulan terakhir
  const monthOptions = useMemo(() => {
    const options = [];
    const now = new Date();
    const monthNames = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember",
    ];
    for (let i = 0; i < 12; i++) {
      const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() - i, 1));
      const yyyy = d.getUTCFullYear();
      const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
      options.push({
        value: `${yyyy}-${mm}`,
        label: `${monthNames[d.getUTCMonth()]} ${yyyy}`,
      });
    }
    return options;
  }, []);

  // Fetch data dashboard
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [summaryRes, cashFlowRes, recentRes, projectionRes] = await Promise.all([
        dashboardService.getSummary(selectedPeriod),
        dashboardService.getCashFlow(selectedPeriod, 5),
        dashboardService.getRecentTransactions(3),
        projectionService.getLatest().catch(() => null), // opsional, jangan gagalkan dashboard
      ]);
      setSummary(summaryRes?.data || null);
      setCashFlowData(cashFlowRes?.data?.data || []);
      setRecentTransactions(recentRes?.data || []);
      setLatestProjection(projectionRes?.data || null);
    } catch (err) {
      const msg = err?.message || "Gagal memuat data dashboard.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPeriod]);

  // Ekstraksi metrik ringkasan
  const incomeChange = summary?.perbandingan?.pemasukan?.perubahan_persen;
  const expenseChange = summary?.perbandingan?.pengeluaran?.perubahan_persen;
  const netCashflow = summary?.arus_kas_bersih ?? 0;
  const cashflowRatio = summary?.rasio_arus_kas ?? 0;

  // Status arus kas badge
  const cashflowStatusBadge = useMemo(() => {
    if (!summary) return "Memuat...";
    if (summary.status_arus_kas === "surplus") return "Surplus Kas Sehat";
    if (summary.status_arus_kas === "defisit") return "Defisit Arus Kas";
    return "Kas Seimbang";
  }, [summary]);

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
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {/* Dropdown Periode Bulan Dinamis */}
          <div className="relative inline-flex items-center">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="appearance-none bg-surface-container-lowest text-on-surface text-[13px] leading-[18px] font-medium pl-3.5 pr-9 py-2 rounded-lg shadow-sm focus:outline-none cursor-pointer border-0"
            >
              {monthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <Calendar className="w-4 h-4 text-outline absolute right-2.5 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={fetchDashboardData}
            title="Muat ulang data"
            className="p-2 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors shadow-sm cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-primary" : ""}`} />
          </button>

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
            <div className="font-headline text-[32px] sm:text-[36px] leading-[44px] font-bold text-on-surface tracking-tight">
              {loading ? (
                <span className="inline-block w-36 h-9 bg-surface-container-low animate-pulse rounded" />
              ) : (
                formatIDR(summary?.total_pemasukan)
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              {incomeChange === null ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[11px] leading-[14px] font-semibold">
                  Bulan pertama
                </span>
              ) : incomeChange !== undefined && incomeChange >= 0 ? (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-secondary-container text-primary text-[11px] leading-[14px] font-semibold">
                  <TrendingUp className="w-3 h-3" /> +{incomeChange}%
                </span>
              ) : incomeChange !== undefined ? (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-error-container text-error text-[11px] leading-[14px] font-semibold">
                  <TrendingDown className="w-3 h-3" /> {incomeChange}%
                </span>
              ) : null}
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
            <div className="font-headline text-[32px] sm:text-[36px] leading-[44px] font-bold text-on-surface tracking-tight">
              {loading ? (
                <span className="inline-block w-36 h-9 bg-surface-container-low animate-pulse rounded" />
              ) : (
                formatIDR(summary?.total_pengeluaran)
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              {expenseChange === null ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[11px] leading-[14px] font-semibold">
                  Bulan pertama
                </span>
              ) : expenseChange !== undefined && expenseChange <= 0 ? (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-secondary-container text-primary text-[11px] leading-[14px] font-semibold">
                  <TrendingDown className="w-3 h-3" /> {expenseChange}%
                </span>
              ) : expenseChange !== undefined ? (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-error-container text-error text-[11px] leading-[14px] font-semibold">
                  <TrendingUp className="w-3 h-3" /> +{expenseChange}%
                </span>
              ) : null}
              <span className="text-[12px] leading-[16px] text-outline">
                {expenseChange !== null && expenseChange !== undefined && expenseChange <= 0
                  ? "hemat operasional"
                  : "vs bulan lalu"}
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
            <div
              className={`font-headline text-[32px] sm:text-[36px] leading-[44px] font-bold tracking-tight ${
                netCashflow >= 0 ? "text-primary" : "text-error"
              }`}
            >
              {loading ? (
                <span className="inline-block w-36 h-9 bg-surface-container-low animate-pulse rounded" />
              ) : (
                formatIDR(netCashflow)
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span
                className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] leading-[14px] font-semibold ${
                  netCashflow >= 0
                    ? "bg-primary-fixed text-primary"
                    : "bg-error-container text-error"
                }`}
              >
                {cashflowStatusBadge}
              </span>
              <span className="text-[12px] leading-[16px] text-outline">
                Rasio {cashflowRatio}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mid Row: Trend Chart (Recharts) & Forecast Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Arus Kas Area Chart (Recharts) */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
                Grafik Arus Kas
              </h2>
              <p className="text-[12px] leading-[16px] text-outline mt-0.5">
                Pergerakan arus kas 5 bulan terakhir
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
              <span className="text-[11px] leading-[14px] font-medium text-on-surface-variant">
                Arus Kas Bersih
              </span>
            </div>
          </div>

          {/* Recharts AreaChart Container */}
          <div className="w-full h-56 pt-2">
            {loading ? (
              <div className="w-full h-full flex items-center justify-center text-outline gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span className="text-[13px]">Memuat grafik...</span>
              </div>
            ) : cashFlowData.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-outline text-[13px]">
                Belum ada data arus kas untuk periode ini.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={cashFlowData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="cashGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#285C45" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#285C45" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#ECEEEC"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    stroke="#717973"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: "#E1E3E1" }}
                  />
                  <YAxis
                    stroke="#717973"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => {
                      const jt = val / 1000000;
                      return `${jt % 1 === 0 ? jt : jt.toFixed(1)} jt`;
                    }}
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="arus_kas_bersih"
                    stroke="#285C45"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#cashGradient)"
                    dot={{ r: 4, fill: "#FFFFFF", stroke: "#285C45", strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: "#285C45", stroke: "#FFFFFF", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="flex items-center justify-between pt-1 mt-2 text-outline text-[11px] leading-[14px]">
            <span>
              Status periode:{" "}
              <strong className="text-primary font-semibold">
                {summary?.bulan || selectedPeriod}
              </strong>
            </span>
            <span>Pemutakhiran otomatis tiap transaksi tercatat</span>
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
              {latestProjection
                ? `Prediksi ${latestProjection.detail?.[0]?.label || "Bulan Depan"}`
                : "Prediksi Arus Kas Bersih (Bulan Depan)"}
            </p>

            {/* Nilai proyeksi dari API */}
            {loading ? (
              <div className="flex items-baseline gap-2 mt-2">
                <span className="inline-block w-36 h-9 bg-surface-container-low animate-pulse rounded" />
              </div>
            ) : latestProjection?.detail?.length > 0 ? (() => {
              const nextPrediction = latestProjection.detail[0];
              const prevPrediction = latestProjection.detail.length > 1
                ? latestProjection.detail[1]
                : null;
              const nilaiProyeksi = nextPrediction.nilai_proyeksi;
              // Hitung persentase perubahan dari prediksi sebelumnya jika ada,
              // atau dari rata-rata historis bulan ini
              const baseVal = prevPrediction
                ? prevPrediction.nilai_proyeksi
                : summary?.arus_kas_bersih ?? 0;
              const pctChange = baseVal !== 0
                ? ((nilaiProyeksi - baseVal) / Math.abs(baseVal)) * 100
                : null;
              const isPositive = nilaiProyeksi >= 0;
              const pctPositive = pctChange !== null && pctChange >= 0;
              return (
                <div className="flex items-baseline gap-2 mt-2">
                  <span className={`font-headline text-[32px] sm:text-[36px] leading-[44px] font-bold tracking-tight ${isPositive ? "text-primary" : "text-error"}`}>
                    {formatIDR(nilaiProyeksi)}
                  </span>
                </div>
              );
            })() : (
              <div className="mt-2">
                <span className="font-headline text-[20px] leading-[28px] font-semibold text-outline">
                  Belum ada proyeksi
                </span>
                <p className="text-[11px] leading-[14px] text-outline mt-1">
                  Buat proyeksi di halaman Proyeksi Arus Kas.
                </p>
              </div>
            )}

            <p className="text-[12px] leading-[16px] text-outline mt-1">
              {latestProjection
                ? `Berdasarkan ${latestProjection.jumlah_data_historis} bulan data historis (R²: ${latestProjection.r2 ?? "-"}).`
                : "Berdasarkan tren penjualan dan siklus pengeluaran rutin toko."}
            </p>

            {/* Mini Spark Bars Visualizer (Dinamis dari riwayat cashFlowData) */}
            <div className="mt-4 pt-2 flex items-end justify-between h-20 px-2 bg-surface-container-low rounded-lg pb-2">
              {cashFlowData.length > 0 ? (
                cashFlowData.map((item, idx) => {
                  const maxVal = Math.max(
                    ...cashFlowData.map((d) => Math.abs(d.arus_kas_bersih || 0)),
                    1
                  );
                  const barHeight = Math.max(
                    14,
                    Math.min(50, Math.round((Math.abs(item.arus_kas_bersih || 0) / maxVal) * 50))
                  );
                  const isLast = idx === cashFlowData.length - 1;
                  return (
                    <div key={item.bulan} className="flex flex-col items-center gap-1 w-7">
                      <div
                        style={{ height: `${barHeight}px` }}
                        className={`w-full rounded-t transition-all ${
                          isLast
                            ? "bg-primary-container"
                            : item.arus_kas_bersih >= 0
                            ? "bg-secondary-fixed-dim"
                            : "bg-error/40"
                        }`}
                      />
                      <span
                        className={`text-[11px] leading-[14px] ${
                          isLast ? "text-primary font-semibold" : "text-outline"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="w-full text-center text-outline text-[11px] my-auto">
                  Belum ada data riwayat
                </div>
              )}
              {/* Bar proyeksi — tampil hanya jika ada data proyeksi */}
              {latestProjection?.detail?.length > 0 && (() => {
                const maxVal = Math.max(
                  ...cashFlowData.map((d) => Math.abs(d.arus_kas_bersih || 0)),
                  Math.abs(latestProjection.detail[0].nilai_proyeksi || 0),
                  1
                );
                const projBarH = Math.max(
                  14,
                  Math.min(50, Math.round((Math.abs(latestProjection.detail[0].nilai_proyeksi || 0) / maxVal) * 50))
                );
                const isPositiveProj = latestProjection.detail[0].nilai_proyeksi >= 0;
                return (
                  <div className="flex flex-col items-center gap-1 w-7">
                    <div
                      style={{ height: `${projBarH}px` }}
                      className={`w-full rounded-t relative ${isPositiveProj ? "bg-primary" : "bg-error"}`}
                    >
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-primary text-[10px] font-bold">
                        ★
                      </span>
                    </div>
                    <span className="text-[11px] leading-[14px] text-primary font-bold">
                      Depan*
                    </span>
                  </div>
                );
              })()}</div>
          </div>

          <div className="pt-4 mt-auto">
            <Link
              to="/proyeksi-arus-kas"
              className="w-full inline-flex items-center justify-center gap-2 bg-secondary-container hover:bg-secondary-fixed text-primary text-[13px] leading-[18px] font-semibold py-2.5 px-4 rounded-lg transition-colors cursor-pointer"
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
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-outline">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      <span>Memuat transaksi terbaru...</span>
                    </div>
                  </td>
                </tr>
              ) : recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-outline text-[13px]">
                    Belum ada transaksi tercatat.{" "}
                    <Link to="/transaksi/tambah" className="text-primary font-medium hover:underline">
                      Catat kas sekarang
                    </Link>
                  </td>
                </tr>
              ) : (
                recentTransactions.map((tx) => {
                  const isIncome =
                    (tx.jenis_transaksi || tx.jenis) === "pemasukan";
                  return (
                    <tr
                      key={tx.id_transaksi}
                      className="hover:bg-surface-container-low/60 transition-colors"
                    >
                      <td className="py-3.5 px-6 whitespace-nowrap text-on-surface-variant font-medium">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-outline" />
                          <span>{formatDate(tx.tanggal_transaksi)}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] leading-[14px] font-semibold ${
                            isIncome
                              ? "bg-secondary-container text-primary"
                              : "bg-error-container text-error"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isIncome ? "bg-primary" : "bg-error"
                            }`}
                          />
                          {isIncome ? "Pemasukan" : "Pengeluaran"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-on-surface font-medium">
                        <span className="px-2 py-0.5 rounded bg-surface-container text-[12px]">
                          {tx.nama_kategori || "-"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface-variant max-w-xs truncate">
                        {tx.keterangan || "-"}
                      </td>
                      <td
                        className={`py-3.5 px-6 whitespace-nowrap text-right text-[15px] leading-[20px] font-bold ${
                          isIncome ? "text-primary" : "text-error"
                        }`}
                      >
                        {isIncome ? "+" : "-"}Rp
                        {Number(tx.nominal || 0).toLocaleString("id-ID")}
                      </td>
                    </tr>
                  );
                })
              )}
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
            <span>
              Menampilkan {recentTransactions.length} transaksi terbaru
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
