import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Home,
  Receipt,
  Calendar,
  ArrowDown,
  ArrowUp,
  Tag,
  ChevronDown,
  Banknote,
  Building,
  QrCode,
  X,
  CheckCircle2,
  Eye,
  Lightbulb,
  HelpCircle,
} from "lucide-react";
import heroImg from "../../../assets/hero.png";

const INCOME_CATEGORIES = [
  "Penjualan Produk / Jasa",
  "Pendapatan Lainnya",
  "Modal Tambahan / Investasi",
  "Penerimaan Piutang Pelanggan",
];

const EXPENSE_CATEGORIES = [
  "Pembelian Bahan Baku & Stok",
  "Biaya Listrik, Air & Internet",
  "Gaji Karyawan & Upah Harian",
  "Transportasi & Pengiriman",
  "Biaya Sewa Tempat Usaha",
  "Pengeluaran Lain-lain",
];

export default function AddTransaction() {
  const navigate = useNavigate();

  const [txDate, setTxDate] = useState("2026-11-24");
  const [txType, setTxType] = useState("income");
  const [txCategory, setTxCategory] = useState("Penjualan Produk / Jasa");
  const [txAmount, setTxAmount] = useState("");
  const [paymentChannel, setPaymentChannel] = useState("Tunai");
  const [txDesc, setTxDesc] = useState("");

  const handleTypeChange = (type) => {
    setTxType(type);
    if (type === "income") {
      setTxCategory(INCOME_CATEGORIES[0]);
    } else {
      setTxCategory(EXPENSE_CATEGORIES[0]);
    }
  };

  const handleAddAmount = (delta) => {
    const current = Number(txAmount) || 0;
    setTxAmount(String(current + delta));
  };

  const handleResetAmount = () => {
    setTxAmount("");
  };

  const formatIDR = (val) => {
    if (!val || isNaN(val)) return "Rp 0";
    return "Rp " + Number(val).toLocaleString("id-ID");
  };

  const formatDateDisplay = (dateString) => {
    if (!dateString) return "24 Nov 2026";
    const parts = dateString.split("-");
    if (parts.length === 3) {
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      const monthNames = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Agu",
        "Sep",
        "Okt",
        "Nov",
        "Des",
      ];
      return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    }
    return dateString;
  };

  const handleSaveTransaction = (e) => {
    e.preventDefault();
    const amt = Number(txAmount);
    if (!amt || amt <= 0) {
      alert("Mohon masukkan nominal transaksi yang valid.");
      return;
    }
    alert(
      `Transaksi sebesar ${formatIDR(
        amt
      )} berhasil disimpan ke pembukuan Toko Maju Jaya!`
    );
    navigate("/transaksi");
  };

  const isIncome = txType === "income";

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Top Breadcrumb & Page Introduction */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <div className="flex flex-col gap-1">
          <nav className="flex items-center gap-2 text-on-surface-variant text-[11px] leading-[14px] uppercase tracking-wider">
            <Link
              to="/dashboard"
              className="hover:text-primary transition-colors flex items-center gap-1"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
            <span>/</span>
            <Link to="/transaksi" className="hover:text-primary transition-colors">
              Transaksi
            </Link>
            <span>/</span>
            <span className="text-primary font-bold">Tambah Transaksi</span>
          </nav>
          <h1 className="font-headline text-[30px] leading-[38px] font-bold text-primary tracking-tight">
            Tambah Transaksi
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Masukkan detail transaksi baru untuk memutakhirkan pembukuan keuangan
            Toko Maju Jaya.
          </p>
        </div>

        {/* Quick Status Badge & Operational Counter */}
        <div className="flex items-center gap-4 self-start sm:self-center">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-fixed text-[11px] leading-[14px] font-semibold">
            <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
            <span>Kasir: Budi Santoso</span>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-surface-container-high text-on-surface-variant text-[11px] leading-[14px] font-medium">
            Hari ini: 8 Transaksi
          </div>
        </div>
      </div>

      {/* Main Asymmetric Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Primary Form Deck (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-secondary-container/40 relative">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-surface-container">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center text-primary">
                  <Receipt className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
                    Formulir Catatan Keuangan
                  </h2>
                  <span className="text-[11px] leading-[14px] text-outline">
                    Semua kolom wajib diisi kecuali keterangan opsional
                  </span>
                </div>
              </div>
              <span className="text-[11px] leading-[14px] bg-surface-container-low px-2.5 py-1 rounded text-outline font-mono">
                ID: TX-202611-042
              </span>
            </div>

            <form onSubmit={handleSaveTransaction} className="flex flex-col gap-6">
              {/* 1. Tanggal Transaksi */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="txDate"
                  className="text-[13px] leading-[18px] text-on-surface font-medium flex items-center gap-1.5"
                >
                  <span>Tanggal Transaksi</span>
                  <span className="text-error font-bold">*</span>
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none" />
                  <input
                    id="txDate"
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full bg-surface-container-low/30 hover:bg-surface-container-lowest focus:bg-surface-container-lowest pl-11 pr-4 py-2.5 rounded-lg text-[14px] leading-[20px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer shadow-sm border-0"
                  />
                </div>
              </div>

              {/* 2. Jenis Transaksi */}
              <div className="flex flex-col gap-2">
                <span className="text-[13px] leading-[18px] text-on-surface font-medium flex items-center gap-1.5">
                  <span>Jenis Transaksi</span>
                  <span className="text-error font-bold">*</span>
                </span>
                <div className="grid grid-cols-2 gap-4">
                  {/* Radio Pemasukan */}
                  <label
                    onClick={() => handleTypeChange("income")}
                    className={`relative flex items-center gap-3 p-3.5 rounded-lg cursor-pointer transition-all shadow-sm ${
                      isIncome
                        ? "bg-secondary-container/40 ring-1 ring-primary/20"
                        : "bg-surface-container-low hover:bg-surface-container"
                    }`}
                  >
                    <input
                      type="radio"
                      name="txType"
                      value="income"
                      checked={isIncome}
                      onChange={() => handleTypeChange("income")}
                      className="w-4 h-4 text-primary accent-primary cursor-pointer"
                    />
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center">
                        <ArrowDown className="w-4 h-4" />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-headline text-sm font-semibold text-primary">
                          Pemasukan
                        </span>
                        <span className="text-[11px] leading-[14px] text-on-surface-variant">
                          Uang kas bertambah
                        </span>
                      </div>
                    </div>
                  </label>

                  {/* Radio Pengeluaran */}
                  <label
                    onClick={() => handleTypeChange("expense")}
                    className={`relative flex items-center gap-3 p-3.5 rounded-lg cursor-pointer transition-all ${
                      !isIncome
                        ? "bg-error-container/30 ring-1 ring-error/20 shadow-sm"
                        : "bg-surface-container-low hover:bg-surface-container"
                    }`}
                  >
                    <input
                      type="radio"
                      name="txType"
                      value="expense"
                      checked={!isIncome}
                      onChange={() => handleTypeChange("expense")}
                      className="w-4 h-4 text-error accent-error cursor-pointer"
                    />
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
                        <ArrowUp className="w-4 h-4" />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-headline text-sm font-semibold text-on-surface">
                          Pengeluaran
                        </span>
                        <span className="text-[11px] leading-[14px] text-on-surface-variant">
                          Biaya operasional / modal
                        </span>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* 3. Kategori Transaksi */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="txCategory"
                    className="text-[13px] leading-[18px] text-on-surface font-medium flex items-center gap-1.5"
                  >
                    <span>Kategori Transaksi</span>
                    <span className="text-error font-bold">*</span>
                  </label>
                  <span
                    className={`text-[11px] leading-[14px] font-medium px-2 py-0.5 rounded ${
                      isIncome
                        ? "text-primary bg-secondary-container"
                        : "text-error bg-error-container"
                    }`}
                  >
                    {isIncome ? "Kategori Pendapatan" : "Kategori Pengeluaran"}
                  </span>
                </div>
                <div className="relative flex items-center">
                  <Tag className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none" />
                  <select
                    id="txCategory"
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full bg-surface-container-low/30 hover:bg-surface-container-lowest focus:bg-surface-container-lowest pl-11 pr-10 py-2.5 rounded-lg text-[14px] leading-[20px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer shadow-sm border-0"
                  >
                    {isIncome ? (
                      <optgroup label="Pemasukan">
                        {INCOME_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </optgroup>
                    ) : (
                      <optgroup label="Pengeluaran">
                        {EXPENSE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-3 text-on-surface-variant pointer-events-none" />
                </div>
              </div>

              {/* 4. Nominal Input & Shorthand Rupiah Buttons */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="txAmount"
                    className="text-[13px] leading-[18px] text-on-surface font-medium flex items-center gap-1.5"
                  >
                    <span>Nominal</span>
                    <span className="text-error font-bold">*</span>
                  </label>
                  <span className="text-[11px] leading-[14px] text-outline">
                    Tanpa titik atau koma
                  </span>
                </div>
                {/* Currency Field Group */}
                <div className="flex rounded-lg overflow-hidden shadow-sm bg-surface-container-lowest border border-surface-container">
                  <span className="inline-flex items-center px-4 bg-surface-container-high text-on-surface-variant text-[15px] leading-[20px] font-semibold select-none">
                    Rp
                  </span>
                  <input
                    id="txAmount"
                    type="number"
                    required
                    placeholder="Contoh: 2500000"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full bg-surface-container-lowest px-4 py-2.5 font-headline text-[20px] leading-[28px] text-on-surface placeholder:text-outline-variant focus:outline-none"
                  />
                </div>
                {/* Shorthand Chips */}
                <div className="flex items-center gap-2 mt-1 overflow-x-auto pb-1">
                  <span className="text-[11px] leading-[14px] text-on-surface-variant whitespace-nowrap">
                    Tambah Cepat:
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddAmount(10000)}
                    className="px-2.5 py-1 text-[11px] leading-[14px] rounded bg-surface-container-low hover:bg-secondary-container text-on-surface hover:text-primary transition-colors font-medium cursor-pointer shrink-0"
                  >
                    +10.000
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddAmount(50000)}
                    className="px-2.5 py-1 text-[11px] leading-[14px] rounded bg-surface-container-low hover:bg-secondary-container text-on-surface hover:text-primary transition-colors font-medium cursor-pointer shrink-0"
                  >
                    +50.000
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddAmount(100000)}
                    className="px-2.5 py-1 text-[11px] leading-[14px] rounded bg-surface-container-low hover:bg-secondary-container text-on-surface hover:text-primary transition-colors font-medium cursor-pointer shrink-0"
                  >
                    +100.000
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddAmount(500000)}
                    className="px-2.5 py-1 text-[11px] leading-[14px] rounded bg-surface-container-low hover:bg-secondary-container text-on-surface hover:text-primary transition-colors font-medium cursor-pointer shrink-0"
                  >
                    +500.000
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddAmount(1000000)}
                    className="px-2.5 py-1 text-[11px] leading-[14px] rounded bg-surface-container-low hover:bg-secondary-container text-on-surface hover:text-primary transition-colors font-medium cursor-pointer shrink-0"
                  >
                    +1.000.000
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAmount}
                    className="px-2 py-1 text-[11px] leading-[14px] rounded text-error hover:bg-error-container transition-colors ml-auto cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Metoda Pembayaran & Sumber Kas */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label
                  onClick={() => setPaymentChannel("Tunai")}
                  className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${
                    paymentChannel === "Tunai"
                      ? "bg-secondary-container/50 ring-1 ring-primary/20"
                      : "bg-surface-container-low hover:bg-surface-container"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentChannel"
                    value="Tunai"
                    checked={paymentChannel === "Tunai"}
                    onChange={() => setPaymentChannel("Tunai")}
                    className="accent-primary"
                  />
                  <div className="flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-primary" />
                    <span className="text-[14px] leading-[20px] text-on-surface font-medium">
                      Kas Tunai
                    </span>
                  </div>
                </label>

                <label
                  onClick={() => setPaymentChannel("Transfer")}
                  className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${
                    paymentChannel === "Transfer"
                      ? "bg-secondary-container/50 ring-1 ring-primary/20"
                      : "bg-surface-container-low hover:bg-surface-container"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentChannel"
                    value="Transfer"
                    checked={paymentChannel === "Transfer"}
                    onChange={() => setPaymentChannel("Transfer")}
                    className="accent-primary"
                  />
                  <div className="flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-primary" />
                    <span className="text-[14px] leading-[20px] text-on-surface font-medium">
                      Transfer Bank
                    </span>
                  </div>
                </label>

                <label
                  onClick={() => setPaymentChannel("QRIS")}
                  className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${
                    paymentChannel === "QRIS"
                      ? "bg-secondary-container/50 ring-1 ring-primary/20"
                      : "bg-surface-container-low hover:bg-surface-container"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentChannel"
                    value="QRIS"
                    checked={paymentChannel === "QRIS"}
                    onChange={() => setPaymentChannel("QRIS")}
                    className="accent-primary"
                  />
                  <div className="flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-primary" />
                    <span className="text-[14px] leading-[20px] text-on-surface font-medium">
                      QRIS / E-Wallet
                    </span>
                  </div>
                </label>
              </div>

              {/* 5. Deskripsi Transaksi (Opsional) */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="txDesc"
                    className="text-[13px] leading-[18px] text-on-surface font-medium"
                  >
                    Deskripsi Transaksi{" "}
                    <span className="text-on-surface-variant font-normal">
                      (Opsional)
                    </span>
                  </label>
                  <span className="text-[11px] leading-[14px] text-outline">
                    {txDesc.length}/150 karakter
                  </span>
                </div>
                <textarea
                  id="txDesc"
                  rows={3}
                  maxLength={150}
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  placeholder="Tambahkan keterangan (contoh: Penjualan 5 lusin baju anak, Pelanggan Pak Joko)..."
                  className="w-full p-3.5 rounded-lg text-[14px] leading-[20px] text-on-surface bg-surface-container-low/30 hover:bg-surface-container-lowest focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none shadow-sm border-0"
                />
              </div>

              {/* Bottom Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-container">
                <Link
                  to="/transaksi"
                  className="px-5 py-2.5 rounded-lg text-[14px] leading-[20px] font-medium text-on-surface-variant bg-surface-container-low hover:bg-surface-container hover:text-on-surface transition-all flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  <span>Batal</span>
                </Link>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg text-[14px] leading-[20px] font-semibold text-on-primary bg-primary hover:bg-primary-container shadow-md transition-all flex items-center gap-2 group cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span>Simpan Transaksi</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Side Intelligence & Live Audit Preview Deck (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Live Ledger Preview Card */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-secondary-container/40 flex flex-col gap-4 relative overflow-hidden">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-primary" />
                <span className="font-headline text-sm font-semibold text-on-surface">
                  Pratinjau Jurnal
                </span>
              </div>
              <span className="text-[11px] leading-[14px] font-semibold uppercase px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">
                Otomatis
              </span>
            </div>

            <div className="p-4 rounded-lg bg-surface-container-low flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] leading-[14px] text-on-surface-variant">
                  Jenis Buku Kas
                </span>
                <span
                  className={`text-[11px] leading-[14px] font-bold uppercase px-2 py-0.5 rounded ${
                    isIncome
                      ? "bg-secondary-container text-primary"
                      : "bg-error-container text-error"
                  }`}
                >
                  {isIncome ? "PEMASUKAN (+)" : "PENGELUARAN (-)"}
                </span>
              </div>

              <div>
                <span className="text-[11px] leading-[14px] text-on-surface-variant block mb-1">
                  Nominal Buku
                </span>
                <span
                  className={`font-headline text-[28px] leading-[36px] tracking-tight font-bold ${
                    isIncome ? "text-primary" : "text-error"
                  }`}
                >
                  {formatIDR(txAmount)}
                </span>
              </div>

              <div className="flex flex-col gap-1 text-[12px] leading-[16px] pt-2 bg-surface-container-lowest/50 rounded p-2">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Kategori:</span>
                  <span className="text-on-surface font-medium">{txCategory}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Tanggal:</span>
                  <span className="text-on-surface font-medium">
                    {formatDateDisplay(txDate)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Metode:</span>
                  <span className="text-on-surface font-medium">
                    {paymentChannel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Keterangan:</span>
                  <span className="text-on-surface italic max-w-[140px] truncate text-right">
                    {txDesc || "-"}
                  </span>
                </div>
              </div>
            </div>

            {/* Small Sparkline Visual Indicator */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary-container/20">
              <svg
                className="w-16 h-8 text-primary shrink-0"
                fill="none"
                viewBox="0 0 100 40"
              >
                <path
                  d="M0 35 Q 25 30, 50 15 T 100 5"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="3"
                />
                <circle cx="100" cy="5" fill="currentColor" r="4" />
              </svg>
              <p className="text-[12px] leading-[16px] text-on-surface-variant leading-tight">
                Pencatatan real-time memperbarui arus kas periode{" "}
                <span className="font-semibold text-primary">November 2026</span>.
              </p>
            </div>
          </div>

          {/* Financial Discipline & Good Practice UMKM Card */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-secondary-container/40 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-primary">
              <Lightbulb className="w-5 h-5" />
              <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
                Tips Pembukuan UMKM
              </h3>
            </div>
            <ul className="flex flex-col gap-3 text-[12px] leading-[16px] text-on-surface-variant">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span>
                  <strong>Pisahkan Kas Toko &amp; Kas Pribadi</strong>: Hindari
                  mengambil uang kasir secara langsung untuk pengeluaran rumah
                  tangga.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span>
                  <strong>Simpan Bukti Fisik / Digital</strong>: Berikan nomor
                  nota atau lampirkan foto struk untuk pengeluaran di atas Rp
                  100.000.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span>
                  <strong>Disiplin Harian</strong>: Tutup buku setiap sore sebelum
                  toko tutup agar tidak terjadi selisih kas fisik.
                </span>
              </li>
            </ul>

            {/* Visual Image Anchor */}
            <div className="relative w-full h-32 rounded-lg overflow-hidden mt-1">
              <img
                className="w-full h-full object-cover"
                alt="Pengusaha UMKM pembukuan"
                src={heroImg}
              />
              <div className="absolute inset-0 bg-primary/30 mix-blend-multiply" />
              <div className="absolute bottom-2 left-3 right-3 text-on-tertiary text-[11px] leading-[14px] font-semibold leading-tight drop-shadow">
                &ldquo;UMKM tertib pembukuan, usaha cepat berkembang!&rdquo;
              </div>
            </div>
          </div>

          {/* Quick Help & Documentation Widget */}
          <div className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-5 h-5 text-on-surface-variant" />
              <span className="text-[13px] leading-[18px] text-on-surface">
                Butuh panduan kategori?
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                alert("Panduan SOP SAK EMKM KasUMKM segera tersedia.")
              }
              className="text-[13px] leading-[18px] font-semibold text-primary hover:underline cursor-pointer"
            >
              Lihat SOP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
