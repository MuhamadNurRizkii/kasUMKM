import { useState, useMemo, useRef, useEffect } from "react";
import {
  TrendingUp,
  Calendar as CalendarIcon,
  ChevronDown,
  Check,
  Info,
  PiggyBank,
  Sliders,
  ArrowUpRight,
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

const HISTORICAL_DATA = [
  { id: 1, period: "Mei 2026", monthShort: "Mei", amount: 3200000 },
  { id: 2, period: "Juni 2026", monthShort: "Jun", amount: 3500000 },
  { id: 3, period: "Juli 2026", monthShort: "Jul", amount: 2100000 },
  { id: 4, period: "Agustus 2026", monthShort: "Agu", amount: 3400000 },
  { id: 5, period: "September 2026", monthShort: "Sep", amount: 2800000 },
  { id: 6, period: "Oktober 2026", monthShort: "Okt", amount: 3100000 },
  { id: 7, period: "November 2026 (Terbaru)", monthShort: "Nov", amount: 5300000, isCurrent: true },
];

const HORIZON_OPTIONS = [
  { value: 3, label: "3 Bulan ke Depan" },
  { value: 6, label: "6 Bulan ke Depan" },
  { value: 12, label: "12 Bulan ke Depan" },
];

function ProjectionTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const dataItem = payload[0]?.payload;
    const isForecast = dataItem?.isForecast;
    const val = isForecast ? dataItem?.prediksi : dataItem?.aktual;

    return (
      <div className="bg-surface-container-lowest p-3 rounded-lg shadow-lg border border-surface-container text-[12px] leading-[16px] flex flex-col gap-1">
        <span className="font-semibold text-on-surface">
          {label} {isForecast ? "(Estimasi)" : "(Aktual)"}
        </span>
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: isForecast ? "#6BA783" : "#285c45" }}
          />
          <span className="text-on-surface-variant">Arus Kas Bersih:</span>
          <span className="font-bold text-on-surface">
            Rp {Number(val || 0).toLocaleString("id-ID")}
          </span>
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

  // Compute 7-month average
  const historicalAvg = useMemo(() => {
    const total = HISTORICAL_DATA.reduce((acc, curr) => acc + curr.amount, 0);
    return Math.round(total / HISTORICAL_DATA.length);
  }, []);

  // Chart data: combination of Actuals + Forecast based on horizon
  const chartData = useMemo(() => {
    // Recent historical baseline: Jul, Agu, Sep, Okt, Nov
    const base = [
      { month: "Jul", aktual: 2100000, prediksi: null, isForecast: false },
      { month: "Agu", aktual: 3400000, prediksi: null, isForecast: false },
      { month: "Sep", aktual: 2800000, prediksi: null, isForecast: false },
      { month: "Okt", aktual: 3100000, prediksi: null, isForecast: false },
      // Nov serves as anchor point for both lines
      { month: "Nov", aktual: 5300000, prediksi: 5300000, isForecast: false },
    ];

    const allForecasts = [
      { month: "Des*", aktual: null, prediksi: 5800000, isForecast: true },
      { month: "Jan*", aktual: null, prediksi: 6150000, isForecast: true },
      { month: "Feb*", aktual: null, prediksi: 6500000, isForecast: true },
      { month: "Mar*", aktual: null, prediksi: 6750000, isForecast: true },
      { month: "Apr*", aktual: null, prediksi: 7100000, isForecast: true },
      { month: "Mei*", aktual: null, prediksi: 7450000, isForecast: true },
      { month: "Jun*", aktual: null, prediksi: 7700000, isForecast: true },
      { month: "Jul*", aktual: null, prediksi: 7950000, isForecast: true },
      { month: "Agu*", aktual: null, prediksi: 8250000, isForecast: true },
      { month: "Sep*", aktual: null, prediksi: 8550000, isForecast: true },
      { month: "Okt*", aktual: null, prediksi: 8850000, isForecast: true },
      { month: "Nov*", aktual: null, prediksi: 9150000, isForecast: true },
    ];

    return [...base, ...allForecasts.slice(0, horizonMonths)];
  }, [horizonMonths]);

  const activeHorizonLabel =
    HORIZON_OPTIONS.find((opt) => opt.value === horizonMonths)?.label ||
    "6 Bulan ke Depan";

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
                      onClick={() => {
                        setHorizonMonths(opt.value);
                        setIsDropdownOpen(false);
                      }}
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
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 20, right: 15, left: -10, bottom: 0 }}
              >
                <defs>
                  {/* Historical Gradient */}
                  <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#285c45" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#285c45" stopOpacity={0.01} />
                  </linearGradient>
                  {/* Forecast Gradient */}
                  <linearGradient id="predGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9cd2b5" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#9cd2b5" stopOpacity={0.01} />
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
                  tickFormatter={(val) => `${val / 1000000} jt`}
                />
                <Tooltip content={<ProjectionTooltip />} />

                {/* Reference line marking boundary at Nov */}
                <ReferenceLine
                  x="Nov"
                  stroke="#717973"
                  strokeDasharray="4 4"
                  label={{
                    value: "BATAS HISTORIS",
                    fill: "#4e635b",
                    fontSize: 10,
                    position: "top",
                  }}
                />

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
                  strokeWidth={3.5}
                  dot={{ r: 4.5, fill: "#ffffff", stroke: "#285c45", strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#285c45" }}
                />

                {/* Forecast Line */}
                <Line
                  type="monotone"
                  dataKey="prediksi"
                  stroke="#6BA783"
                  strokeWidth={3}
                  strokeDasharray="5 5"
                  dot={{ r: 4.5, fill: "#ffffff", stroke: "#6BA783", strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#6BA783" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Footnote summary */}
          <div className="mt-4 pt-3 flex items-center justify-between text-secondary bg-surface-container-low/70 rounded-xl px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-primary-container shrink-0" />
              <span className="text-[12px] leading-[16px]">
                *Tanda bintang mengindikasikan nilai estimasi regresi masa mendatang.
              </span>
            </div>
            <span className="text-[11px] leading-[14px] uppercase font-semibold text-primary">
              Regresi Multivariat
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
          <div className="w-full overflow-hidden flex-1 flex flex-col justify-center">
            {/* Table Head */}
            <div className="flex items-center justify-between py-2 px-2 text-secondary text-[11px] leading-[14px] uppercase tracking-wider bg-surface-container-low rounded-lg mb-1 font-semibold">
              <span>Periode</span>
              <span>Arus Kas Bersih</span>
            </div>

            {/* Table Rows */}
            <div className="flex flex-col text-on-surface">
              {HISTORICAL_DATA.map((row) => (
                <div
                  key={row.id}
                  className={`flex items-center justify-between py-2.5 px-2 rounded-lg transition-colors ${
                    row.isCurrent
                      ? "bg-secondary-container/30 hover:bg-secondary-container/50"
                      : "hover:bg-surface-container-low/60"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        row.isCurrent
                          ? "bg-primary-container"
                          : "bg-secondary-fixed-dim"
                      }`}
                    />
                    <span
                      className={`text-[14px] leading-[20px] ${
                        row.isCurrent
                          ? "font-semibold text-primary"
                          : "font-medium"
                      }`}
                    >
                      {row.period}
                    </span>
                  </div>
                  <span
                    className={`text-[15px] leading-[20px] ${
                      row.isCurrent
                        ? "font-bold text-primary"
                        : "font-semibold text-on-surface"
                    }`}
                  >
                    Rp {row.amount.toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Summary Footnote */}
          <div className="mt-3 pt-3 border-t border-surface-container flex items-center justify-between text-secondary text-[11px] leading-[14px]">
            <span>Rata-rata 7 Bulan Terakhir:</span>
            <span className="font-semibold text-on-surface">
              Rp {historicalAvg.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Analytics Deck: Result & Model Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Hasil Prediksi */}
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow">
          {/* Ambient light flourish */}
          <div className="absolute -right-12 -top-12 w-40 h-40 bg-secondary-container/50 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] leading-[14px] text-secondary uppercase font-semibold tracking-wider">
                Hasil Prediksi Periode Berikutnya
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed text-[11px] leading-[14px] font-semibold">
                <TrendingUp className="w-3 h-3" />
                Desember 2026
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3 flex-wrap">
              <span className="font-headline text-[36px] leading-[44px] font-bold text-primary tracking-tight">
                Rp5.800.000
              </span>
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed text-[13px] leading-[18px] font-semibold">
                <ArrowUpRight className="w-4 h-4" />
                <span>+8.5%</span>
              </div>
            </div>
            <p className="text-[12px] leading-[16px] text-secondary mt-1">
              Estimasi kas masuk bersih bertambah sekitar ±Rp 500.000 dari bulan
              November.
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
                  Cadangan Kas Sehat
                </div>
              </div>
            </div>
            <span className="text-[11px] leading-[14px] px-2.5 py-1 rounded-md bg-secondary-container text-primary font-semibold">
              Terkendali
            </span>
          </div>
        </div>

        {/* Card 2: Ringkasan Model */}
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

            {/* Metric Grid */}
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
                  Rp 491.818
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
                  Rp 591.745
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
                className="bg-primary-container h-full rounded-full"
                style={{ width: "92.4%" }}
              />
            </div>
            <span className="text-[11px] leading-[14px] font-semibold text-primary">
              Reliabilitas 9.2/10
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
