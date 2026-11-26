import { useState, useMemo } from "react";
import { Link } from "react-router";
import {
  Calendar,
  FileDown,
  ArrowUp,
  ArrowDown,
  Wallet,
  TrendingUp,
  LineChart as LineChartIcon,
  ReceiptText,
  Printer,
  CheckCircle,
  Loader2,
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

const REPORT_DATA = {
  "nov-2026": {
    income: 12500000,
    expense: 7200000,
    txIncomeCount: 42,
    txExpenseCount: 28,
    incomeGrowth: "+8.4%",
    expenseGrowth: "+3.1%",
    periodLabel: "November 2026",
    chartData: [
      { month: "Sep", pemasukan: 10200000, pengeluaran: 6400000 },
      { month: "Okt", pemasukan: 11800000, pengeluaran: 6800000 },
      { month: "Nov", pemasukan: 12500000, pengeluaran: 7200000 },
    ],
    expensesBreakdown: [
      { label: "Bahan Baku & Persediaan", amount: 4200000, pct: 58, color: "bg-primary" },
      { label: "Gaji Karyawan & Upah Harian", amount: 1800000, pct: 25, color: "bg-secondary" },
      { label: "Listrik, Air & Utilitas", amount: 750000, pct: 10, color: "bg-outline" },
      { label: "Pemasaran & Lain-lain", amount: 450000, pct: 7, color: "bg-outline-variant" },
    ],
  },
  "okt-2026": {
    income: 11800000,
    expense: 6800000,
    txIncomeCount: 39,
    txExpenseCount: 26,
    incomeGrowth: "+15.6%",
    expenseGrowth: "+6.2%",
    periodLabel: "Oktober 2026",
    chartData: [
      { month: "Agu", pemasukan: 9500000, pengeluaran: 6100000 },
      { month: "Sep", pemasukan: 10200000, pengeluaran: 6400000 },
      { month: "Okt", pemasukan: 11800000, pengeluaran: 6800000 },
    ],
    expensesBreakdown: [
      { label: "Bahan Baku & Persediaan", amount: 3900000, pct: 57, color: "bg-primary" },
      { label: "Gaji Karyawan & Upah Harian", amount: 1800000, pct: 26, color: "bg-secondary" },
      { label: "Listrik, Air & Utilitas", amount: 700000, pct: 10, color: "bg-outline" },
      { label: "Pemasaran & Lain-lain", amount: 400000, pct: 7, color: "bg-outline-variant" },
    ],
  },
  "sep-2026": {
    income: 10200000,
    expense: 6400000,
    txIncomeCount: 35,
    txExpenseCount: 24,
    incomeGrowth: "+7.3%",
    expenseGrowth: "+4.9%",
    periodLabel: "September 2026",
    chartData: [
      { month: "Jul", pemasukan: 8900000, pengeluaran: 5800000 },
      { month: "Agu", pemasukan: 9500000, pengeluaran: 6100000 },
      { month: "Sep", pemasukan: 10200000, pengeluaran: 6400000 },
    ],
    expensesBreakdown: [
      { label: "Bahan Baku & Persediaan", amount: 3600000, pct: 56, color: "bg-primary" },
      { label: "Gaji Karyawan & Upah Harian", amount: 1800000, pct: 28, color: "bg-secondary" },
      { label: "Listrik, Air & Utilitas", amount: 650000, pct: 10, color: "bg-outline" },
      { label: "Pemasaran & Lain-lain", amount: 350000, pct: 6, color: "bg-outline-variant" },
    ],
  },
  "q4-2026": {
    income: 24300000,
    expense: 14000000,
    txIncomeCount: 81,
    txExpenseCount: 54,
    incomeGrowth: "+12.1%",
    expenseGrowth: "+4.5%",
    periodLabel: "Kuartal IV (Q4) 2026",
    chartData: [
      { month: "Okt", pemasukan: 11800000, pengeluaran: 6800000 },
      { month: "Nov", pemasukan: 12500000, pengeluaran: 7200000 },
    ],
    expensesBreakdown: [
      { label: "Bahan Baku & Persediaan", amount: 8100000, pct: 58, color: "bg-primary" },
      { label: "Gaji Karyawan & Upah Harian", amount: 3600000, pct: 26, color: "bg-secondary" },
      { label: "Listrik, Air & Utilitas", amount: 1450000, pct: 10, color: "bg-outline" },
      { label: "Pemasaran & Lain-lain", amount: 850000, pct: 6, color: "bg-outline-variant" },
    ],
  },
  "ytd-2026": {
    income: 120500000,
    expense: 71200000,
    txIncomeCount: 420,
    txExpenseCount: 290,
    incomeGrowth: "+18.9%",
    expenseGrowth: "+8.2%",
    periodLabel: "Tahun Berjalan 2026",
    chartData: [
      { month: "Q1", pemasukan: 26500000, pengeluaran: 16800000 },
      { month: "Q2", pemasukan: 29800000, pengeluaran: 18200000 },
      { month: "Q3", pemasukan: 32400000, pengeluaran: 19400000 },
      { month: "Q4", pemasukan: 31800000, pengeluaran: 16800000 },
    ],
    expensesBreakdown: [
      { label: "Bahan Baku & Persediaan", amount: 41200000, pct: 58, color: "bg-primary" },
      { label: "Gaji Karyawan & Upah Harian", amount: 19800000, pct: 28, color: "bg-secondary" },
      { label: "Listrik, Air & Utilitas", amount: 6800000, pct: 9, color: "bg-outline" },
      { label: "Pemasaran & Lain-lain", amount: 3400000, pct: 5, color: "bg-outline-variant" },
    ],
  },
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
              {entry.name === "pemasukan" ? "Pemasukan" : "Pengeluaran"}:
            </span>
            <span className="font-semibold text-on-surface">
              Rp {entry.value.toLocaleString("id-ID")}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState("nov-2026");
  const [exportState, setExportState] = useState("idle"); // 'idle' | 'loading' | 'success'

  const currentReport = useMemo(() => {
    return REPORT_DATA[selectedPeriod] || REPORT_DATA["nov-2026"];
  }, [selectedPeriod]);

  const netCashflow = currentReport.income - currentReport.expense;
  const netMargin = ((netCashflow / currentReport.income) * 100).toFixed(1);
  const avgDailyExpense = Math.round(currentReport.expense / 30);

  const handleExportPDF = () => {
    setExportState("loading");
    setTimeout(() => {
      setExportState("success");
      setTimeout(() => {
        setExportState("idle");
      }, 2000);
    }, 1200);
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
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="relative inline-flex items-center">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="appearance-none bg-surface-container-lowest text-on-surface text-[13px] leading-[18px] font-medium pl-3.5 pr-9 py-2 rounded-lg shadow-sm focus:outline-none focus:bg-surface-container cursor-pointer transition-all border-0"
            >
              <option value="nov-2026">Nov 2026</option>
              <option value="okt-2026">Okt 2026</option>
              <option value="sep-2026">Sep 2026</option>
              <option value="q4-2026">Kuartal IV (Q4) 2026</option>
              <option value="ytd-2026">Tahun Berjalan (2026)</option>
            </select>
            <Calendar className="w-4 h-4 text-outline absolute right-2.5 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={handleExportPDF}
            disabled={exportState === "loading"}
            className="flex items-center gap-2 bg-primary hover:bg-tertiary text-on-primary px-4 py-2 rounded-lg font-headline text-[13px] leading-[18px] font-semibold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-75"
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
                <span>Tersimpan!</span>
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
              <div className="mt-2 text-primary font-headline text-[30px] leading-[38px] font-bold tracking-tight">
                Rp{currentReport.income.toLocaleString("id-ID")}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-secondary-container text-primary flex items-center justify-center">
              <ArrowUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between text-outline">
            <div className="flex items-center gap-1.5 text-primary text-[11px] leading-[14px] font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{currentReport.incomeGrowth}</span>
              <span className="font-normal text-on-surface-variant text-[12px] leading-[16px]">
                vs bulan lalu
              </span>
            </div>
            <span className="text-[11px] leading-[14px] text-outline-variant">
              {currentReport.txIncomeCount} Transaksi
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
              <div className="mt-2 text-error font-headline text-[30px] leading-[38px] font-bold tracking-tight">
                Rp{currentReport.expense.toLocaleString("id-ID")}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-error-container text-error flex items-center justify-center">
              <ArrowDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between text-outline">
            <div className="flex items-center gap-1.5 text-error text-[11px] leading-[14px] font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{currentReport.expenseGrowth}</span>
              <span className="font-normal text-on-surface-variant text-[12px] leading-[16px]">
                beban operasional
              </span>
            </div>
            <span className="text-[11px] leading-[14px] text-outline-variant">
              {currentReport.txExpenseCount} Transaksi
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
              <div className="mt-2 text-primary font-headline text-[30px] leading-[38px] font-bold tracking-tight">
                Rp{netCashflow.toLocaleString("id-ID")}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-secondary-fixed text-primary flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between relative z-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-primary text-[11px] leading-[14px] font-semibold tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Surplus Sehat
            </span>
            <span className="text-[12px] leading-[16px] text-on-surface-variant">
              Net Margin {netMargin}%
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
                Komparasi pendapatan riil terhadap belanja kas periode terkait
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
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={currentReport.chartData}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                barGap={8}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e1e3e1"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={{ stroke: "#e1e3e1" }}
                  tick={{ fill: "#404943", fontSize: 13, fontWeight: 500 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#717973", fontSize: 11 }}
                  tickFormatter={(val) => `${val / 1000000} jt`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="pemasukan"
                  fill="#0b442f"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="pengeluaran"
                  fill="#dc2626"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Analysis Card Footer */}
          <div className="mt-4 p-4 rounded-lg bg-surface-container-low flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LineChartIcon className="w-5 h-5 text-primary shrink-0" />
              <span className="text-[12px] leading-[16px] text-on-surface">
                Tren rasio pengeluaran stabil di bawah 60% dari seluruh omzet bulanan.
              </span>
            </div>
            <span className="text-[11px] leading-[14px] font-semibold text-primary uppercase">
              Optimal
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
                  Ikhtisar buku besar periode {currentReport.periodLabel}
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
                  Rp{currentReport.income.toLocaleString("id-ID")}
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
                  -Rp{currentReport.expense.toLocaleString("id-ID")}
                </span>
              </div>

              {/* Row 3: Arus Kas Bersih */}
              <div className="py-3.5 flex items-center justify-between bg-surface-container-low px-3 rounded-lg mt-1 font-semibold">
                <span className="font-headline text-[16px] leading-[24px] text-on-surface">
                  Arus Kas Bersih (Net)
                </span>
                <span className="font-headline text-[16px] leading-[24px] text-primary font-bold">
                  Rp{netCashflow.toLocaleString("id-ID")}
                </span>
              </div>

              {/* Row 4: Margin Operasional */}
              <div className="py-3 flex items-center justify-between px-2 pt-4">
                <span className="text-[14px] leading-[20px] text-on-surface-variant">
                  Margin Operasional
                </span>
                <span className="text-[13px] leading-[18px] text-on-surface font-semibold">
                  {netMargin}%
                </span>
              </div>

              {/* Row 5: Beban Harian Rata-rata */}
              <div className="py-3 flex items-center justify-between px-2">
                <span className="text-[14px] leading-[20px] text-on-surface-variant">
                  Rata-rata Pengeluaran/Hari
                </span>
                <span className="text-[15px] leading-[20px] text-on-surface font-medium">
                  Rp{avgDailyExpense.toLocaleString("id-ID")}
                </span>
              </div>

              {/* Row 6: Status Likuiditas */}
              <div className="py-3 flex items-center justify-between px-2">
                <span className="text-[14px] leading-[20px] text-on-surface-variant">
                  Kesehatan Likuiditas
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-primary text-[11px] leading-[14px] font-bold uppercase tracking-wider">
                  Surplus Sehat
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
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
              Alokasi Beban Usaha
            </h3>
            <span className="text-[11px] leading-[14px] text-outline uppercase font-medium">
              {currentReport.periodLabel}
            </span>
          </div>
          <div className="space-y-3">
            {currentReport.expensesBreakdown.map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-[13px] leading-[18px] mb-1">
                  <span className="text-on-surface">{item.label}</span>
                  <span className="font-semibold text-on-surface">
                    Rp {item.amount.toLocaleString("id-ID")}{" "}
                    <span className="text-outline font-normal">({item.pct}%)</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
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
              Toko Maju Jaya mencatatkan kenaikan laba bersih sebesar 12% dibanding
              Oktober 2026. Alokasi kas aman untuk dialihkan ke cadangan darurat
              modal usaha minimal Rp1.500.000 sebelum pencatatan penutupan buku
              tahunan.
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
