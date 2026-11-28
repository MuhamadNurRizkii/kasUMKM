import { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "react-router";
import {
  TrendingUp,
  TrendingDown,
  Calendar as CalendarIcon,
  ChevronDown,
  Check,
  Info,
  PiggyBank,
  Sliders,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  RefreshCw,
  AlertCircle,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import toast from "react-hot-toast";
import { projectionService } from "../../../services/projectionService";

const HORIZON_OPTIONS = [
  { value: 3, label: "3 Bulan ke Depan" },
  { value: 6, label: "6 Bulan ke Depan" },
  { value: 12, label: "12 Bulan ke Depan" },
];

const formatIDR = (val) => {
  if (val === null || val === undefined || isNaN(val)) return "Rp0";
  const num = Math.round(Number(val));
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(num).toLocaleString("id-ID")}`;
};

function ProjectionTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const dataItem = payload[0]?.payload;
    const isForecast = dataItem?.isForecast;
    const val = isForecast ? dataItem?.prediksi : dataItem?.aktual;
    const displayLabel = dataItem?.fullLabel || label;

    return (
      <div className="bg-surface-container-lowest p-3 rounded-lg shadow-lg border border-surface-container text-[12px] leading-[16px] flex flex-col gap-1">
        <span className="font-semibold text-on-surface">
          {displayLabel} {isForecast ? "(Estimasi)" : "(Aktual)"}
        </span>
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: isForecast ? "#6BA783" : "#285c45" }}
          />
          <span className="text-on-surface-variant">Arus Kas Bersih:</span>
          <span className="font-bold text-on-surface">{formatIDR(val)}</span>
        </div>
      </div>
    );
  }
  return null;
}

export default function CashflowProjection() {
  const [horizonMonths, setHorizonMonths] = useState(6);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [historical, setHistorical] = useState(null);
  const [projection, setProjection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch initial data (history + latest projection)
  const loadProjectionData = async () => {
    setLoading(true);
    try {
      // 1. Ambil data historis 7 bulan
      const histRes = await projectionService.getHistory();
      const histData = histRes?.data || null;
      setHistorical(histData);

      // Hitung bulan yang memiliki transaksi
      const activeMonths = (histData?.data || []).filter(
        (m) => m.total_pemasukan > 0 || m.total_pengeluaran > 0,
      ).length;

      // 2. Ambil proyeksi terbaru
      try {
        const latestRes = await projectionService.getLatest();
        if (latestRes?.data) {
          setProjection(latestRes.data);
          setHorizonMonths(latestRes.data.rentang_bulan || 6);
        }
      } catch (latestErr) {
        // Jika 404 (belum ada proyeksi), otomatis buat jika activeMonths >= 3
        if (activeMonths >= 3) {
          try {
            const genRes = await projectionService.generate(6);
            if (genRes?.data) {
              setProjection(genRes.data);
              setHorizonMonths(6);
            }
          } catch {
            // Abaikan error auto-generate
          }
        }
      }
    } catch (err) {
      const msg = err?.message || "Gagal memuat data historis proyeksi.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjectionData();
  }, []);

  // Handle perubahan horizon (3, 6, 12 bulan)
  const handleHorizonChange = async (months) => {
    setHorizonMonths(months);
    setIsDropdownOpen(false);

    // Cek apakah data historis mencukupi
    const activeMonths = (historical?.data || []).filter(
      (m) => m.total_pemasukan > 0 || m.total_pengeluaran > 0,
    ).length;

    if (activeMonths < 3) {
      toast.error(
        "Proyeksi membutuhkan transaksi pada minimal 3 bulan historis yang berbeda.",
      );
      return;
    }

    setGenerating(true);
    try {
      const res = await projectionService.generate(months);
      setProjection(res?.data || null);
      toast.success(`Proyeksi ${months} bulan berhasil dihitung.`);
    } catch (err) {
      const msg = err?.message || "Gagal menghitung proyeksi.";
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  // Jumlah bulan aktif dengan transaksi
  const activeMonthsCount = useMemo(() => {
    return (historical?.data || []).filter(
      (m) => m.total_pemasukan > 0 || m.total_pengeluaran > 0,
    ).length;
  }, [historical]);

  // Data historis terbalik / terurut
  const historicalList = useMemo(() => {
    return historical?.data || [];
  }, [historical]);

  // Rata-rata historis
  const historicalAvg = useMemo(() => {
    return historical?.rata_rata_arus_kas ?? 0;
  }, [historical]);

  // Chart data: kombinasi data aktual + prediksi
  const { chartData, lastHistShortLabel } = useMemo(() => {
    const histData = historical?.data || [];
    const predDetail = projection?.detail || [];

    if (histData.length === 0 && predDetail.length === 0) {
      return { chartData: [], lastHistShortLabel: null };
    }

    const histPoints = histData.map((item, idx) => {
      const isLast = idx === histData.length - 1;
      const shortName = item.label ? item.label.slice(0, 3) : item.bulan;
      return {
        month: shortName,
        fullLabel: item.label,
        aktual: item.arus_kas_bersih,
        // Titik terakhir menjadi jangkar untuk menghubungkan garis proyeksi
        prediksi: isLast ? item.arus_kas_bersih : null,
        isForecast: false,
        isAnchor: isLast,
      };
    });

    const lastPoint = histPoints[histPoints.length - 1];

    const predPoints = predDetail.map((item) => {
      const shortName = item.label
        ? `${item.label.slice(0, 3)}*`
        : item.periode_proyeksi;
      return {
        month: shortName,
        fullLabel: item.label,
        aktual: null,
        prediksi: item.nilai_proyeksi,
        isForecast: true,
      };
    });

    return {
      chartData: [...histPoints, ...predPoints],
      lastHistShortLabel: lastPoint ? lastPoint.month : null,
    };
  }, [historical, projection]);

  // Card 1 data: hasil prediksi periode berikutnya
  const nextMonthPrediction = projection?.detail?.[0] || null;
  const lastHistoricalMonth =
    historicalList.length > 0
      ? historicalList[historicalList.length - 1]
      : null;

  const nextMonthDiff = useMemo(() => {
    if (!nextMonthPrediction || !lastHistoricalMonth)
      return { nominal: 0, percent: 0 };
    const diff =
      nextMonthPrediction.nilai_proyeksi - lastHistoricalMonth.arus_kas_bersih;
    const base = Math.abs(lastHistoricalMonth.arus_kas_bersih);
    const percent = base > 0 ? ((diff / base) * 100).toFixed(1) : 0;
    return { nominal: diff, percent: Number(percent) };
  }, [nextMonthPrediction, lastHistoricalMonth]);

  const activeHorizonLabel =
    HORIZON_OPTIONS.find((opt) => opt.value === horizonMonths)?.label ||
    `${horizonMonths} Bulan ke Depan`;

  // Skor reliabilitas model
  const reliabilityScore = useMemo(() => {
    if (!projection?.mae || !historicalAvg) return 9.2;
    const relError = Math.min(
      1,
      projection.mae / Math.max(1, Math.abs(historicalAvg)),
    );
    return Math.max(6.0, Math.min(9.9, (1 - relError * 0.4) * 10)).toFixed(1);
  }, [projection, historicalAvg]);

  return (
    <div className="flex flex-col w-full gap-6 pb-10">
      {/* Top Bar: Page Meta & Filter Action */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-secondary mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-[11px] leading-[14px] uppercase tracking-wider font-semibold">
              Analisis Finansial Cerdas
            </span>
          </div>
          <h1 className="font-headline text-[30px] leading-[38px] font-bold text-primary tracking-tight">
            Proyeksi Arus Kas
          </h1>
          <p className="text-[14px] leading-[20px] text-secondary mt-0.5">
            Prediksi arus kas bersih menggunakan algoritma Regresi Linear
            berdasarkan pola transaksi historis.
          </p>
        </div>

        {/* Action Group: Re-calculate & Horizon Selector */}
        <div className="flex items-end gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => handleHorizonChange(horizonMonths)}
            disabled={generating || loading || activeMonthsCount < 3}
            title="Hitung ulang proyeksi"
            className="flex items-center gap-2 px-3.5 py-2.5 bg-surface-container-lowest text-primary font-headline text-[14px] font-semibold rounded-xl shadow-sm hover:bg-surface-container-low transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${generating ? "animate-spin" : ""}`}
            />
            <span>{generating ? "Menghitung..." : "Hitung Ulang"}</span>
          </button>

          {/* Time Horizon Dropdown */}
          <div
            className="relative inline-block self-start md:self-auto"
            ref={dropdownRef}
          >
            <label className="block text-[11px] leading-[14px] text-secondary uppercase font-semibold mb-1.5">
              Rentang Horizon
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                className="flex items-center justify-between gap-4 px-4 py-2.5 bg-surface-container-lowest text-primary font-headline text-[16px] leading-[24px] font-semibold rounded-xl shadow-sm hover:bg-surface-container-low transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-primary-container" />
                  <span>{activeHorizonLabel}</span>
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-secondary transition-transform ${
                    isDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-surface-container-lowest rounded-xl shadow-xl z-20 py-1.5 border border-surface-container animate-in fade-in zoom-in-95 duration-150">
                  {HORIZON_OPTIONS.map((opt) => {
                    const isSelected = opt.value === horizonMonths;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleHorizonChange(opt.value)}
                        className={`w-full text-left px-4 py-2 flex items-center justify-between text-[14px] leading-[20px] transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-secondary-container/40 text-on-surface font-semibold"
                            : "text-on-surface hover:bg-surface-container-low"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Warning Banner if Active Months < 3 */}
      {!loading && activeMonthsCount < 3 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-amber-900">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-[14px] text-amber-900">
                Data Transaksi Belum Mencukupi
              </h4>
              <p className="text-[13px] text-amber-800 mt-0.5">
                Model regresi linear membutuhkan transaksi minimal pada{" "}
                <strong>3 bulan historis berbeda</strong> untuk membentuk garis
                tren. Saat ini baru ada{" "}
                <strong>{activeMonthsCount} bulan aktif</strong>.
              </p>
            </div>
          </div>
          <Link
            to="/transaksi/tambah"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-[13px] font-semibold rounded-lg shadow-sm whitespace-nowrap transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Transaksi</span>
          </Link>
        </div>
      )}

      {/* Primary Analytics Deck (60% / 40% Split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Recharts Aktual vs Prediksi Chart */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-headline text-[20px] leading-[28px] font-semibold text-on-surface tracking-tight">
                Grafik Aktual vs Prediksi
              </h2>
              <p className="text-[12px] leading-[16px] text-secondary">
                Pola historis dibandingkan dengan estimasi regresi berkala
              </p>
            </div>
            {/* Legend Chips */}
            <div className="flex items-center gap-4 bg-surface-container-low px-4 py-1.5 rounded-full self-start sm:self-auto">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#285c45]" />
                <span className="text-[11px] leading-[14px] text-on-surface font-medium">
                  Aktual
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#6BA783]" />
                <span className="text-[11px] leading-[14px] text-on-surface font-medium">
                  Prediksi
                </span>
              </div>
            </div>
          </div>

          {/* Recharts Visual Container */}
          <div className="relative w-full h-[280px] sm:h-[310px] mt-2">
            {loading || generating ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-outline gap-2">
                <Loader2 className="w-7 h-7 animate-spin text-primary" />
                <span className="text-[13px]">
                  {generating
                    ? "Menghitung regresi linear..."
                    : "Memuat data proyeksi..."}
                </span>
              </div>
            ) : chartData.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-outline text-[13px]">
                Belum ada data arus kas untuk diproyeksikan.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={chartData}
                  margin={{ top: 20, right: 15, left: -10, bottom: 0 }}
                >
                  <defs>
                    {/* Historical Gradient */}
                    <linearGradient
                      id="actualGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#285c45"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="100%"
                        stopColor="#285c45"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                    {/* Forecast Gradient */}
                    <linearGradient
                      id="predGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#6BA783"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="100%"
                        stopColor="#6BA783"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e1e3e1"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={{ stroke: "#e1e3e1" }}
                    tick={{ fill: "#4e635b", fontSize: 12, fontWeight: 500 }}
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
                  <Tooltip content={<ProjectionTooltip />} />

                  {/* Reference line marking boundary at last historical month */}
                  {lastHistShortLabel && (
                    <ReferenceLine
                      x={lastHistShortLabel}
                      stroke="#717973"
                      strokeDasharray="4 4"
                      label={{
                        value: "BATAS HISTORIS",
                        fill: "#4e635b",
                        fontSize: 10,
                        position: "top",
                      }}
                    />
                  )}

                  {/* Shaded Areas */}
                  <Area
                    type="monotone"
                    dataKey="aktual"
                    stroke="none"
                    fill="url(#actualGradient)"
                  />
                  <Area
                    type="monotone"
                    dataKey="prediksi"
                    stroke="none"
                    fill="url(#predGradient)"
                  />

                  {/* Historical Actual Line */}
                  <Line
                    type="monotone"
                    dataKey="aktual"
                    stroke="#285c45"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: "#ffffff",
                      stroke: "#285c45",
                      strokeWidth: 2,
                    }}
                    activeDot={{ r: 6, fill: "#285c45" }}
                  />

                  {/* Forecast Line */}
                  <Line
                    type="monotone"
                    dataKey="prediksi"
                    stroke="#6BA783"
                    strokeWidth={3}
                    strokeDasharray="5 5"
                    dot={{
                      r: 4,
                      fill: "#ffffff",
                      stroke: "#6BA783",
                      strokeWidth: 2,
                    }}
                    activeDot={{ r: 6, fill: "#6BA783" }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Footnote summary */}
          <div className="mt-4 pt-3 flex items-center justify-between text-secondary bg-surface-container-low/70 rounded-xl px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-primary-container shrink-0" />
              <span className="text-[12px] leading-[16px]">
                *Tanda bintang mengindikasikan nilai estimasi regresi masa
                mendatang.
              </span>
            </div>
            <span className="text-[11px] leading-[14px] uppercase font-semibold text-primary">
              Regresi Linear OLS
            </span>
          </div>
        </div>

        {/* Right: Data Historis Ledger Card */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="font-headline text-[20px] leading-[28px] font-semibold text-on-surface tracking-tight">
                Data Historis
              </h2>
              <p className="text-[12px] leading-[16px] text-secondary">
                Rekapitulasi arus kas bersih 7 bulan terakhir
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed text-[11px] leading-[14px] font-semibold">
              Aktif
            </span>
          </div>

          {/* Ledger Table */}
          <div className="w-full overflow-hidden flex-1 flex flex-col justify-center my-2">
            {/* Table Head */}
            <div className="flex items-center justify-between py-2 px-3 text-secondary text-[11px] leading-[14px] uppercase tracking-wider bg-surface-container-low rounded-lg mb-1 font-semibold">
              <span>Periode</span>
              <span>Arus Kas Bersih</span>
            </div>

            {/* Table Rows */}
            <div className="flex flex-col text-on-surface">
              {loading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-outline text-[13px]">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span>Memuat data historis...</span>
                </div>
              ) : historicalList.length === 0 ? (
                <div className="py-8 text-center text-outline text-[13px]">
                  Belum ada data transaksi tercatat.
                </div>
              ) : (
                historicalList.map((row, idx) => {
                  const isCurrent = idx === historicalList.length - 1;
                  return (
                    <div
                      key={row.bulan}
                      className={`flex items-center justify-between py-2.5 px-3 rounded-lg transition-colors ${
                        isCurrent
                          ? "bg-secondary-container/30 hover:bg-secondary-container/50"
                          : "hover:bg-surface-container-low/60"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isCurrent
                              ? "bg-primary-container"
                              : "bg-secondary-fixed-dim"
                          }`}
                        />
                        <span
                          className={`text-[14px] leading-[20px] ${
                            isCurrent
                              ? "font-semibold text-primary"
                              : "font-medium"
                          }`}
                        >
                          {row.label}
                          {isCurrent ? " (Terbaru)" : ""}
                        </span>
                      </div>
                      <span
                        className={`text-[15px] leading-[20px] ${
                          isCurrent
                            ? "font-bold text-primary"
                            : "font-semibold text-on-surface"
                        }`}
                      >
                        {formatIDR(row.arus_kas_bersih)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Summary Footnote */}
          <div className="mt-3 pt-3 border-t border-surface-container flex items-center justify-between text-secondary text-[11px] leading-[14px]">
            <span>Rata-rata 7 Bulan Terakhir:</span>
            <span className="font-semibold text-on-surface">
              {formatIDR(historicalAvg)}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Analytics Deck: Result & Model Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Hasil Prediksi */}
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="absolute -right-12 -top-12 w-40 h-40 bg-secondary-container/50 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] leading-[14px] text-secondary uppercase font-semibold tracking-wider">
                Hasil Prediksi Periode Berikutnya
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed text-[11px] leading-[14px] font-semibold">
                <TrendingUp className="w-3 h-3" />
                {nextMonthPrediction?.label || "Bulan Depan"}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3 flex-wrap">
              <span className="font-headline text-[32px] sm:text-[36px] leading-[44px] font-bold text-primary tracking-tight">
                {nextMonthPrediction
                  ? formatIDR(nextMonthPrediction.nilai_proyeksi)
                  : "Rp 0"}
              </span>
              {nextMonthPrediction && (
                <div
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[13px] leading-[18px] font-semibold ${
                    nextMonthDiff.percent >= 0
                      ? "bg-secondary-container text-primary"
                      : "bg-error-container text-error"
                  }`}
                >
                  {nextMonthDiff.percent >= 0 ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4" />
                  )}
                  <span>
                    {nextMonthDiff.percent >= 0 ? "+" : ""}
                    {nextMonthDiff.percent}%
                  </span>
                </div>
              )}
            </div>
            <p className="text-[12px] leading-[16px] text-secondary mt-1">
              {nextMonthPrediction && lastHistoricalMonth
                ? `Estimasi kas masuk bersih ${
                    nextMonthDiff.nominal >= 0 ? "bertambah" : "berkurang"
                  } sekitar ±${formatIDR(Math.abs(nextMonthDiff.nominal))} dari bulan ${
                    lastHistoricalMonth.label
                  }.`
                : "Lakukan proyeksi untuk melihat estimasi kas bulan berikutnya."}
            </p>
          </div>

          <div className="mt-6 pt-3 flex items-center justify-between bg-surface-container-low rounded-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary-container shadow-sm">
                <PiggyBank className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] leading-[14px] text-secondary">
                  Rekomendasi Modal Kas
                </div>
                <div className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
                  {nextMonthPrediction &&
                  nextMonthPrediction.nilai_proyeksi >= 0
                    ? "Cadangan Kas Sehat"
                    : "Waspada Defisit Kas"}
                </div>
              </div>
            </div>
            <span
              className={`text-[11px] leading-[14px] px-2.5 py-1 rounded-md font-semibold ${
                nextMonthPrediction && nextMonthPrediction.nilai_proyeksi >= 0
                  ? "bg-secondary-container text-primary"
                  : "bg-error-container text-error"
              }`}
            >
              {nextMonthPrediction && nextMonthPrediction.nilai_proyeksi >= 0
                ? "Terkendali"
                : "Perlu Evaluasi"}
            </span>
          </div>
        </div>

        {/* Card 2: Ringkasan Model (MAE & RMSE tanpa R2) */}
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-headline text-[20px] leading-[28px] font-semibold text-on-surface tracking-tight">
                  Ringkasan Model
                </h3>
                <p className="text-[12px] leading-[16px] text-secondary">
                  Parameter matematis performa regresi kas
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary">
                <Sliders className="w-5 h-5" />
              </div>
            </div>

            {/* Metric Grid (3 Kolom: Metode, MAE, RMSE) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Model Algorithm */}
              <div className="p-3 bg-surface-container-low rounded-xl">
                <span className="text-[11px] leading-[14px] text-secondary uppercase font-semibold">
                  Metode Algoritma
                </span>
                <div className="font-headline text-[16px] leading-[24px] font-semibold text-primary mt-0.5">
                  Regresi Linear
                </div>
                <span className="text-[12px] leading-[16px] text-secondary">
                  Tren kuadrat terkecil (OLS)
                </span>
              </div>

              {/* MAE */}
              <div className="p-3 bg-surface-container-low rounded-xl">
                <span className="text-[11px] leading-[14px] text-secondary uppercase font-semibold">
                  Mean Absolute Error (MAE)
                </span>
                <div className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface mt-0.5">
                  {projection?.mae !== null && projection?.mae !== undefined
                    ? formatIDR(projection.mae)
                    : "-"}
                </div>
                <span className="text-[12px] leading-[16px] text-secondary">
                  Deviasi mutlak rata-rata
                </span>
              </div>

              {/* RMSE */}
              <div className="p-3 bg-surface-container-low rounded-xl">
                <span className="text-[11px] leading-[14px] text-secondary uppercase font-semibold">
                  Root Mean Squared (RMSE)
                </span>
                <div className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface mt-0.5">
                  {projection?.rmse !== null && projection?.rmse !== undefined
                    ? formatIDR(projection.rmse)
                    : "-"}
                </div>
                <span className="text-[12px] leading-[16px] text-secondary">
                  Variansi simpangan baku
                </span>
              </div>
            </div>
          </div>

          {/* Health Bar indicator */}
          <div className="mt-4 pt-2 flex items-center gap-3">
            <div className="flex-1 bg-surface-container-high h-2 rounded-full overflow-hidden">
              <div
                className="bg-primary-container h-full rounded-full transition-all"
                style={{
                  width: `${Math.round(Number(reliabilityScore) * 10)}%`,
                }}
              />
            </div>
            <span className="text-[11px] leading-[14px] font-semibold text-primary">
              Reliabilitas {reliabilityScore}/10
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
