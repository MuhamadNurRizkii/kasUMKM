import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router";
import {
  Calendar,
  FileDown,
  ArrowUp,
  ArrowDown,
  Wallet,
  TrendingUp,
  TrendingDown,
  LineChart as LineChartIcon,
  ReceiptText,
  Printer,
  CheckCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import toast from "react-hot-toast";
import { reportService } from "../../../services/reportService";

const CATEGORY_COLORS = [
  "bg-primary",
  "bg-secondary",
  "bg-emerald-600",
  "bg-teal-600",
  "bg-amber-600",
  "bg-outline",
  "bg-outline-variant",
];

const formatIDR = (val) => {
  if (val === null || val === undefined || isNaN(val)) return "Rp0";
  const num = Math.round(Number(val));
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp${Math.abs(num).toLocaleString("id-ID")}`;
};

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-container-lowest p-3 rounded-lg shadow-lg border border-surface-container text-[12px] leading-[16px] flex flex-col gap-1.5">
        <span className="font-semibold text-on-surface">{label}</span>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-on-surface-variant">
              <span
                className="w-2.5 h-2.5 rounded-xs"
                style={{ backgroundColor: entry.color }}
              />
              {entry.dataKey === "total_pemasukan" ? "Pemasukan" : "Pengeluaran"}:
            </span>
            <span className="font-semibold text-on-surface">
              Rp {Number(entry.value || 0).toLocaleString("id-ID")}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function Reports() {
  // Ambil bulan sekarang (Asia/Jakarta)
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
  const [summaryData, setSummaryData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exportState, setExportState] = useState("idle"); // 'idle' | 'loading' | 'success'

  // Opsi pilihan periode 12 bulan terakhir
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

  // Fetch seluruh data laporan (summary, chart, category-allocation)
  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [summaryRes, chartRes, allocRes] = await Promise.all([
        reportService.getSummary(selectedPeriod),
        reportService.getChart(selectedPeriod, 3),
        reportService.getCategoryAllocation(selectedPeriod),
      ]);
      setSummaryData(summaryRes?.data || null);
      setChartData(chartRes?.data?.data || []);
      setCategoryData(allocRes?.data?.data || []);
    } catch (err) {
      const msg = err?.message || "Gagal memuat data laporan keuangan.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPeriod]);

  // Ekstraksi nilai ringkasan
  const ringkasan = summaryData?.ringkasan || {
    total_pemasukan: 0,
    total_pengeluaran: 0,
    arus_kas_bersih: 0,
    jumlah_transaksi_pemasukan: 0,
    jumlah_transaksi_pengeluaran: 0,
  };
  const detail = summaryData?.detail || {
    margin_operasional: 0,
    rata_rata_pengeluaran_harian: 0,
    rasio_pengeluaran: 0,
    kesehatan_likuiditas: "seimbang",
  };
  const analisis = summaryData?.analisis || {
    tren_pengeluaran: {
      status: "tidak_tersedia",
      pesan: "Belum tersedia data transaksi.",
    },
    catatan_keuangan: "Belum ada catatan keuangan untuk periode ini.",
  };

  const incomeGrowth = ringkasan?.perubahan?.pemasukan?.perubahan_persen;
  const expenseGrowth = ringkasan?.perubahan?.pengeluaran?.perubahan_persen;

  // Status kesehatan likuiditas
  const liquidityStatusLabel = useMemo(() => {
    if (detail.kesehatan_likuiditas === "surplus") return "Surplus Sehat";
    if (detail.kesehatan_likuiditas === "defisit") return "Defisit Kas";
    return "Kas Seimbang";
  }, [detail.kesehatan_likuiditas]);

  const handleExportPDF = () => {
    setExportState("loading");
    setTimeout(() => {
      setExportState("success");
      window.print();
      setTimeout(() => {
        setExportState("idle");
      }, 2000);
    }, 800);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col w-full gap-6 pb-12">
      {/* Page Header & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
        <div>
          <div className="flex items-center gap-1.5 text-outline text-[11px] leading-[14px] uppercase tracking-wider mb-1">
            <Link to="/dashboard" className="hover:text-primary transition-colors">
              KasUMKM
            </Link>
            <span>/</span>
            <span className="text-primary font-semibold">Laporan Keuangan</span>
          </div>
          <h1 className="font-headline text-[30px] leading-[38px] font-bold text-on-surface tracking-tight">
            Laporan Keuangan
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant mt-0.5">
            Ringkasan performa finansial komprehensif berdasarkan periode terpilih.
          </p>
        </div>

        {/* Quick Period Controls & Export */}
        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          {/* Dropdown Periode Bulan Dinamis */}
          <div className="relative inline-flex items-center">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="appearance-none bg-surface-container-lowest text-on-surface text-[13px] leading-[18px] font-medium pl-3.5 pr-9 py-2 rounded-lg shadow-sm focus:outline-none focus:bg-surface-container cursor-pointer transition-all border-0"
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
            onClick={fetchReportData}
            title="Muat ulang laporan"
            className="p-2 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors shadow-sm cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-primary" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleExportPDF}
            disabled={exportState === "loading"}
            className="flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary px-4 py-2 rounded-lg font-headline text-[13px] leading-[18px] font-semibold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-75"
          >
            {exportState === "loading" && (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses PDF...</span>
              </>
            )}
            {exportState === "success" && (
              <>
                <CheckCircle className="w-4 h-4 text-primary-fixed" />
                <span>Siap Cetak!</span>
              </>
            )}
            {exportState === "idle" && (
              <>
                <FileDown className="w-4 h-4" />
                <span>Export PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Metric Overview Deck (Top 3 Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Pemasukan */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-200">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] leading-[14px] uppercase tracking-wider text-secondary font-semibold">
                Total Pemasukan
              </span>
              <div className="mt-2 text-primary font-headline text-[28px] sm:text-[30px] leading-[38px] font-bold tracking-tight">
                {loading ? (
                  <span className="inline-block w-32 h-8 bg-surface-container-low animate-pulse rounded" />
                ) : (
                  formatIDR(ringkasan.total_pemasukan)
                )}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-secondary-container text-primary flex items-center justify-center">
              <ArrowUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between text-outline">
            <div className="flex items-center gap-1.5 text-[11px] leading-[14px] font-semibold">
              {incomeGrowth === null ? (
                <span className="text-on-surface-variant font-normal">Bulan pertama</span>
              ) : incomeGrowth !== undefined && incomeGrowth >= 0 ? (
                <>
                  <TrendingUp className="w-3.5 h-3.5 text-primary" />
                  <span className="text-primary">+{incomeGrowth}%</span>
                  <span className="font-normal text-on-surface-variant text-[12px] leading-[16px]">
                    vs bulan lalu
                  </span>
                </>
              ) : incomeGrowth !== undefined ? (
                <>
                  <TrendingDown className="w-3.5 h-3.5 text-error" />
                  <span className="text-error">{incomeGrowth}%</span>
                  <span className="font-normal text-on-surface-variant text-[12px] leading-[16px]">
                    vs bulan lalu
                  </span>
                </>
              ) : null}
            </div>
            <span className="text-[11px] leading-[14px] text-outline-variant">
              {ringkasan.jumlah_transaksi_pemasukan} Transaksi
            </span>
          </div>
        </div>

        {/* Total Pengeluaran */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-200">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] leading-[14px] uppercase tracking-wider text-secondary font-semibold">
                Total Pengeluaran
              </span>
              <div className="mt-2 text-error font-headline text-[28px] sm:text-[30px] leading-[38px] font-bold tracking-tight">
                {loading ? (
                  <span className="inline-block w-32 h-8 bg-surface-container-low animate-pulse rounded" />
                ) : (
                  formatIDR(ringkasan.total_pengeluaran)
                )}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-error-container text-error flex items-center justify-center">
              <ArrowDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between text-outline">
            <div className="flex items-center gap-1.5 text-[11px] leading-[14px] font-semibold">
              {expenseGrowth === null ? (
                <span className="text-on-surface-variant font-normal">Bulan pertama</span>
              ) : expenseGrowth !== undefined && expenseGrowth <= 0 ? (
                <>
                  <TrendingDown className="w-3.5 h-3.5 text-primary" />
                  <span className="text-primary">{expenseGrowth}%</span>
                  <span className="font-normal text-on-surface-variant text-[12px] leading-[16px]">
                    hemat operasional
                  </span>
                </>
              ) : expenseGrowth !== undefined ? (
                <>
                  <TrendingUp className="w-3.5 h-3.5 text-error" />
                  <span className="text-error">+{expenseGrowth}%</span>
                  <span className="font-normal text-on-surface-variant text-[12px] leading-[16px]">
                    beban operasional
                  </span>
                </>
              ) : null}
            </div>
            <span className="text-[11px] leading-[14px] text-outline-variant">
              {ringkasan.jumlah_transaksi_pengeluaran} Transaksi
            </span>
          </div>
        </div>

        {/* Arus Kas Bersih */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-200 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-secondary-container/40 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-start justify-between relative z-10">
            <div>
              <span className="text-[11px] leading-[14px] uppercase tracking-wider text-secondary font-semibold">
                Arus Kas Bersih
              </span>
              <div
                className={`mt-2 font-headline text-[28px] sm:text-[30px] leading-[38px] font-bold tracking-tight ${
                  ringkasan.arus_kas_bersih >= 0 ? "text-primary" : "text-error"
                }`}
              >
                {loading ? (
                  <span className="inline-block w-32 h-8 bg-surface-container-low animate-pulse rounded" />
                ) : (
                  formatIDR(ringkasan.arus_kas_bersih)
                )}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-secondary-fixed text-primary flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between relative z-10">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] leading-[14px] font-semibold tracking-wide ${
                ringkasan.arus_kas_bersih >= 0
                  ? "bg-secondary-container text-primary"
                  : "bg-error-container text-error"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  ringkasan.arus_kas_bersih >= 0 ? "bg-primary" : "bg-error"
                }`}
              />
              {liquidityStatusLabel}
            </span>
            <span className="text-[12px] leading-[16px] text-on-surface-variant font-medium">
              Net Margin {detail.margin_operasional !== null ? `${detail.margin_operasional}%` : "-"}
            </span>
          </div>
        </div>
      </div>

      {/* Operational Core Grid: Visual Chart (Recharts) & Detailed Ledger Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Recharts Bar Chart Visualizer Module */}
        <div className="lg:col-span-7 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="font-headline text-[20px] leading-[28px] font-semibold text-on-surface">
                Grafik Ringkasan
              </h2>
              <p className="text-[12px] leading-[16px] text-on-surface-variant">
                Komparasi pendapatan riil terhadap belanja kas 3 bulan terakhir
              </p>
            </div>
            {/* Legend Badges */}
            <div className="flex items-center gap-4 text-[12px] leading-[16px]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#0b442f]" />
                <span className="text-[13px] leading-[18px] font-medium text-on-surface">
                  Pemasukan
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#dc2626]" />
                <span className="text-[13px] leading-[18px] font-medium text-on-surface">
                  Pengeluaran
                </span>
              </div>
            </div>
          </div>

          {/* Recharts Bar Chart Container */}
          <div className="w-full h-72 pt-2">
            {loading ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-outline gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                <span className="text-[13px]">Memuat grafik perbandingan...</span>
              </div>
            ) : chartData.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-outline text-[13px]">
                Belum ada data grafik untuk periode ini.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  barGap={8}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e1e3e1"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={{ stroke: "#e1e3e1" }}
                    tick={{ fill: "#404943", fontSize: 12, fontWeight: 500 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#717973", fontSize: 11 }}
                    tickFormatter={(val) => {
                      const jt = val / 1000000;
                      return `${jt % 1 === 0 ? jt : jt.toFixed(1)} jt`;
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="total_pemasukan"
                    fill="#0b442f"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="total_pengeluaran"
                    fill="#dc2626"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Quick Analysis Card Footer */}
          <div className="mt-4 p-4 rounded-lg bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <LineChartIcon className="w-5 h-5 text-primary shrink-0" />
              <span className="text-[12px] leading-[16px] text-on-surface">
                {analisis.tren_pengeluaran?.pesan || "Pola kas terpantau stabil."}
              </span>
            </div>
            <span
              className={`text-[11px] leading-[14px] font-bold uppercase tracking-wider px-2 py-0.5 rounded self-start sm:self-auto ${
                analisis.tren_pengeluaran?.status === "optimal"
                  ? "bg-secondary-container text-primary"
                  : analisis.tren_pengeluaran?.status === "perhatian"
                  ? "bg-amber-100 text-amber-800"
                  : analisis.tren_pengeluaran?.status === "tinggi"
                  ? "bg-error-container text-error"
                  : "bg-surface-container text-outline"
              }`}
            >
              {analisis.tren_pengeluaran?.status || "Aktif"}
            </span>
          </div>
        </div>

        {/* RIGHT: Detail Laporan & Key Ratios Breakdown */}
        <div className="lg:col-span-5 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-surface-container">
              <div>
                <h2 className="font-headline text-[20px] leading-[28px] font-semibold text-on-surface">
                  Detail Laporan
                </h2>
                <p className="text-[12px] leading-[16px] text-on-surface-variant">
                  Ikhtisar buku besar periode {summaryData?.label_bulan || selectedPeriod}
                </p>
              </div>
              <ReceiptText className="w-5 h-5 text-outline" />
            </div>

            {/* Ledger Table Details */}
            <div className="mt-4 flex flex-col divide-y divide-surface-container">
              {/* Row 1: Pemasukan */}
              <div className="py-3 flex items-center justify-between hover:bg-surface-container-low px-2 rounded-lg transition-colors">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-[14px] leading-[20px] text-on-surface">
                    Pemasukan Kotor
                  </span>
                </div>
                <span className="text-[15px] leading-[20px] text-primary font-bold">
                  {formatIDR(ringkasan.total_pemasukan)}
                </span>
              </div>

              {/* Row 2: Pengeluaran */}
              <div className="py-3 flex items-center justify-between hover:bg-surface-container-low px-2 rounded-lg transition-colors">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-error" />
                  <span className="text-[14px] leading-[20px] text-on-surface">
                    Total Pengeluaran
                  </span>
                </div>
                <span className="text-[15px] leading-[20px] text-error font-bold">
                  -{formatIDR(ringkasan.total_pengeluaran)}
                </span>
              </div>

              {/* Row 3: Arus Kas Bersih */}
              <div className="py-3.5 flex items-center justify-between bg-surface-container-low px-3 rounded-lg mt-1 font-semibold">
                <span className="font-headline text-[16px] leading-[24px] text-on-surface">
                  Arus Kas Bersih (Net)
                </span>
                <span
                  className={`font-headline text-[16px] leading-[24px] font-bold ${
                    ringkasan.arus_kas_bersih >= 0 ? "text-primary" : "text-error"
                  }`}
                >
                  {formatIDR(ringkasan.arus_kas_bersih)}
                </span>
              </div>

              {/* Row 4: Margin Operasional */}
              <div className="py-3 flex items-center justify-between px-2 pt-4">
                <span className="text-[14px] leading-[20px] text-on-surface-variant">
                  Margin Operasional
                </span>
                <span className="text-[13px] leading-[18px] text-on-surface font-semibold">
                  {detail.margin_operasional !== null ? `${detail.margin_operasional}%` : "-"}
                </span>
              </div>

              {/* Row 5: Beban Harian Rata-rata */}
              <div className="py-3 flex items-center justify-between px-2">
                <span className="text-[14px] leading-[20px] text-on-surface-variant">
                  Rata-rata Pengeluaran/Hari
                </span>
                <span className="text-[15px] leading-[20px] text-on-surface font-medium">
                  {formatIDR(detail.rata_rata_pengeluaran_harian)}
                </span>
              </div>

              {/* Row 6: Status Likuiditas */}
              <div className="py-3 flex items-center justify-between px-2">
                <span className="text-[14px] leading-[20px] text-on-surface-variant">
                  Kesehatan Likuiditas
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] leading-[14px] font-bold uppercase tracking-wider ${
                    ringkasan.arus_kas_bersih >= 0
                      ? "bg-secondary-container text-primary"
                      : "bg-error-container text-error"
                  }`}
                >
                  {liquidityStatusLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-6 pt-4 border-t border-surface-container flex flex-col gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-secondary-container hover:bg-secondary-fixed text-on-secondary-fixed font-headline text-[13px] leading-[18px] font-semibold transition-all active:scale-[0.99] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Ringkasan Laporan</span>
            </button>
            <p className="text-center text-[11px] leading-[14px] text-outline">
              Data diverifikasi oleh sistem kasir terpadu KasUMKM.
            </p>
          </div>
        </div>
      </div>

      {/* Breakdown Kategori & Catatan Fiskal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Expense Categories */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
                Alokasi Beban Usaha
              </h3>
              <span className="text-[11px] leading-[14px] text-outline uppercase font-medium">
                {summaryData?.label_bulan || selectedPeriod}
              </span>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="py-8 flex items-center justify-center gap-2 text-outline text-[13px]">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span>Memuat alokasi kategori...</span>
                </div>
              ) : categoryData.length === 0 ? (
                <div className="py-8 text-center text-outline text-[13px]">
                  Belum ada pengeluaran tercatat pada periode ini.
                </div>
              ) : (
                categoryData.map((item, idx) => {
                  const colorClass = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
                  return (
                    <div key={item.id_kategori || idx}>
                      <div className="flex justify-between text-[13px] leading-[18px] mb-1">
                        <span className="text-on-surface font-medium">{item.nama_kategori}</span>
                        <span className="font-semibold text-on-surface">
                          {formatIDR(item.total_pengeluaran)}{" "}
                          <span className="text-outline font-normal">({item.persentase}%)</span>
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className={`h-full ${colorClass} rounded-full transition-all`}
                          style={{ width: `${Math.min(100, Math.max(3, item.persentase))}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {categoryData.length > 0 && (
            <div className="pt-3 mt-4 border-t border-surface-container flex items-center justify-between text-outline text-[11px] leading-[14px]">
              <span>Total Kategori Beban: {categoryData.length}</span>
              <span>
                Total: {formatIDR(categoryData.reduce((acc, c) => acc + (c.total_pengeluaran || 0), 0))}
              </span>
            </div>
          )}
        </div>

        {/* Financial Notes / Rekomendasi UMKM */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
              <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
                Catatan &amp; Rencana Fiskal
              </h3>
            </div>
            <p className="text-[14px] leading-[20px] text-on-surface-variant leading-relaxed mb-4">
              {loading ? (
                <span className="inline-block w-full h-16 bg-surface-container-low animate-pulse rounded" />
              ) : (
                analisis.catatan_keuangan ||
                "Catatan fiskal akan diperbarui secara otomatis seiring dengan aktivitas pencatatan transaksi harian usaha Anda."
              )}
            </p>
          </div>
          <div className="p-3 bg-secondary-container/50 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-primary shrink-0" />
              <div>
                <div className="font-headline text-[13px] leading-[18px] font-semibold text-on-secondary-fixed">
                  Kepatuhan Pembukuan
                </div>
                <div className="text-[12px] leading-[16px] text-on-secondary-container">
                  Sesuai standar pembukuan SAK EMKM
                </div>
              </div>
            </div>
            <span className="text-[11px] leading-[14px] font-semibold px-2 py-1 bg-surface-container-lowest text-primary rounded shadow-xs">
              Valid
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
