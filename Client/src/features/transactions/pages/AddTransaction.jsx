import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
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
  Loader2,
} from "lucide-react";
import heroImg from "../../../assets/hero.png";
import { categoryService } from "../../../services/categoryService";
import { transactionService } from "../../../services/transactionService";

export default function AddTransaction() {
  const navigate = useNavigate();

  const [txDate, setTxDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [txType, setTxType] = useState("income");
  const [txCategoryId, setTxCategoryId] = useState("");
  const [txAmount, setTxAmount] = useState("");
  const [paymentChannel, setPaymentChannel] = useState("Tunai");
  const [txDesc, setTxDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Categories from backend
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await categoryService.getAll();
        setCategories(res?.data || []);
      } catch {
        setCategories([]);
      } finally {
        setLoadingCategories(false);
      }
    }
    loadCategories();
  }, []);

  // Filter by selected transaction type
  const availableCategories = useMemo(() => {
    const backendType = txType === "income" ? "pemasukan" : "pengeluaran";
    return categories.filter((c) => c.jenis_transaksi === backendType);
  }, [categories, txType]);

  // Auto-select first category when list changes
  useEffect(() => {
    if (availableCategories.length > 0) {
      setTxCategoryId(availableCategories[0].id_kategori);
    } else {
      setTxCategoryId("");
    }
  }, [availableCategories]);

  const handleTypeChange = (type) => {
    setTxType(type);
  };

  const handleAddAmount = (delta) => {
    const current = Number(txAmount) || 0;
    setTxAmount(String(current + delta));
  };

  const handleResetAmount = () => setTxAmount("");

  const formatIDR = (val) => {
    if (!val || isNaN(val)) return "Rp 0";
    return "Rp " + Number(val).toLocaleString("id-ID");
  };

  const formatDateDisplay = (dateString) => {
    if (!dateString) return "-";
    const monthNames = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
    const parts = dateString.split("-");
    if (parts.length === 3) {
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    }
    return dateString;
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    const amt = Number(txAmount);
    if (!amt || amt <= 0) {
      toast.error("Mohon masukkan nominal transaksi yang valid.");
      return;
    }
    if (!txCategoryId) {
      toast.error("Pilih kategori transaksi terlebih dahulu.");
      return;
    }
    if (!txDesc || txDesc.trim().length < 3) {
      toast.error("Keterangan transaksi wajib diisi minimal 3 karakter.");
      return;
    }
    const payload = {
      id_kategori: Number(txCategoryId),
      tanggal_transaksi: txDate,
      keterangan: txDesc.trim(),
      nominal: amt,
    };
    setSubmitting(true);
    try {
      await transactionService.create(payload);
      toast.success(`Transaksi sebesar ${formatIDR(amt)} berhasil dicatat.`);
      navigate("/transaksi");
    } catch (err) {
      const msg = err?.message || "Gagal menyimpan transaksi.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const isIncome = txType === "income";
  const selectedCategoryName =
    availableCategories.find((c) => c.id_kategori === Number(txCategoryId))?.nama_kategori || "-";

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <div className="flex flex-col gap-1">
          <nav className="flex items-center gap-2 text-on-surface-variant text-[11px] leading-[14px] uppercase tracking-wider">
            <Link to="/dashboard" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
            <span>/</span>
            <Link to="/transaksi" className="hover:text-primary transition-colors">Transaksi</Link>
            <span>/</span>
            <span className="text-primary font-bold">Tambah Transaksi</span>
          </nav>
          <h1 className="font-headline text-[30px] leading-[38px] font-bold text-primary tracking-tight">
            Tambah Transaksi
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Masukkan detail transaksi baru untuk memutakhirkan pembukuan keuangan toko Anda.
          </p>
        </div>
        <div className="flex items-center gap-4 self-start sm:self-center">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-fixed text-[11px] leading-[14px] font-semibold">
            <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
            <span>Sistem Kasir Aktif</span>
          </div>
        </div>
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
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
                    Kategori tersinkronisasi otomatis dengan master data kategori
                  </span>
                </div>
              </div>
              <span className="text-[11px] leading-[14px] bg-surface-container-low px-2.5 py-1 rounded text-outline font-mono">
                ID: TX-AUTO
              </span>
            </div>

            <form onSubmit={handleSaveTransaction} className="flex flex-col gap-6">
              {/* 1. Tanggal */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="txDate" className="text-[13px] leading-[18px] text-on-surface font-medium flex items-center gap-1.5">
                  <span>Tanggal Transaksi</span><span className="text-error font-bold">*</span>
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none" />
                  <input
                    id="txDate" type="date" required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full bg-surface-container-low/30 hover:bg-surface-container-lowest focus:bg-surface-container-lowest pl-11 pr-4 py-2.5 rounded-lg text-[14px] leading-[20px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer shadow-sm border-0"
                  />
                </div>
              </div>

              {/* 2. Jenis */}
              <div className="flex flex-col gap-2">
                <span className="text-[13px] leading-[18px] text-on-surface font-medium flex items-center gap-1.5">
                  <span>Jenis Transaksi</span><span className="text-error font-bold">*</span>
                </span>
                <div className="grid grid-cols-2 gap-4">
                  <label
                    onClick={() => handleTypeChange("income")}
                    className={`relative flex items-center gap-3 p-3.5 rounded-lg cursor-pointer transition-all shadow-sm ${
                      isIncome ? "bg-secondary-container/40 ring-1 ring-primary/20" : "bg-surface-container-low hover:bg-surface-container"
                    }`}
                  >
                    <input type="radio" name="txType" value="income" checked={isIncome} onChange={() => handleTypeChange("income")} className="w-4 h-4 accent-primary cursor-pointer" />
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center">
                        <ArrowDown className="w-4 h-4" />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-headline text-sm font-semibold text-primary">Pemasukan</span>
                        <span className="text-[11px] leading-[14px] text-on-surface-variant">Uang kas bertambah</span>
                      </div>
                    </div>
                  </label>
                  <label
                    onClick={() => handleTypeChange("expense")}
                    className={`relative flex items-center gap-3 p-3.5 rounded-lg cursor-pointer transition-all ${
                      !isIncome ? "bg-error-container/30 ring-1 ring-error/20 shadow-sm" : "bg-surface-container-low hover:bg-surface-container"
                    }`}
                  >
                    <input type="radio" name="txType" value="expense" checked={!isIncome} onChange={() => handleTypeChange("expense")} className="w-4 h-4 accent-error cursor-pointer" />
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
                        <ArrowUp className="w-4 h-4" />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-headline text-sm font-semibold text-on-surface">Pengeluaran</span>
                        <span className="text-[11px] leading-[14px] text-on-surface-variant">Biaya operasional / modal</span>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* 3. Kategori */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="txCategory" className="text-[13px] leading-[18px] text-on-surface font-medium flex items-center gap-1.5">
                    <span>Kategori Transaksi</span><span className="text-error font-bold">*</span>
                  </label>
                  <span className={`text-[11px] leading-[14px] font-medium px-2 py-0.5 rounded ${isIncome ? "text-primary bg-secondary-container" : "text-error bg-error-container"}`}>
                    {isIncome ? "Kategori Pendapatan" : "Kategori Pengeluaran"}
                  </span>
                </div>
                <div className="relative flex items-center">
                  <Tag className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none" />
                  <select
                    id="txCategory"
                    value={txCategoryId}
                    disabled={loadingCategories}
                    onChange={(e) => setTxCategoryId(e.target.value)}
                    className="w-full bg-surface-container-low/30 hover:bg-surface-container-lowest focus:bg-surface-container-lowest pl-11 pr-10 py-2.5 rounded-lg text-[14px] leading-[20px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer shadow-sm border-0"
                  >
                    {loadingCategories ? (
                      <option value="">Memuat kategori dari server...</option>
                    ) : availableCategories.length === 0 ? (
                      <option value="">Belum ada kategori untuk jenis ini</option>
                    ) : (
                      availableCategories.map((cat) => (
                        <option key={cat.id_kategori} value={cat.id_kategori}>
                          {cat.nama_kategori}
                        </option>
                      ))
                    )}
                  </select>
                  {loadingCategories ? (
                    <Loader2 className="w-4 h-4 absolute right-3 text-on-surface-variant animate-spin pointer-events-none" />
                  ) : (
                    <ChevronDown className="w-4 h-4 absolute right-3 text-on-surface-variant pointer-events-none" />
                  )}
                </div>
                <div className="flex items-center justify-end">
                  <Link to="/kategori" className="text-xs text-primary hover:underline font-medium">
                    + Kelola / Tambah Kategori Baru
                  </Link>
                </div>
              </div>

              {/* 4. Nominal */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="txAmount" className="text-[13px] leading-[18px] text-on-surface font-medium flex items-center gap-1.5">
                    <span>Nominal</span><span className="text-error font-bold">*</span>
                  </label>
                  <span className="text-[11px] leading-[14px] text-outline">Tanpa titik atau koma</span>
                </div>
                <div className="flex rounded-lg overflow-hidden shadow-sm bg-surface-container-lowest border border-surface-container">
                  <span className="inline-flex items-center px-4 bg-surface-container-high text-on-surface-variant text-[15px] leading-[20px] font-semibold select-none">Rp</span>
                  <input
                    id="txAmount" type="number" required
                    placeholder="Contoh: 2500000"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full bg-surface-container-lowest px-4 py-2.5 font-headline text-[20px] leading-[28px] text-on-surface placeholder:text-outline-variant focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 mt-1 overflow-x-auto pb-1">
                  <span className="text-[11px] leading-[14px] text-on-surface-variant whitespace-nowrap">Tambah Cepat:</span>
                  {[10000, 50000, 100000, 500000, 1000000].map((v) => (
                    <button key={v} type="button" onClick={() => handleAddAmount(v)}
                      className="px-2.5 py-1 text-[11px] leading-[14px] rounded bg-surface-container-low hover:bg-secondary-container text-on-surface hover:text-primary transition-colors font-medium cursor-pointer shrink-0">
                      +{v.toLocaleString("id-ID")}
                    </button>
                  ))}
                  <button type="button" onClick={handleResetAmount}
                    className="px-2 py-1 text-[11px] leading-[14px] rounded text-error hover:bg-error-container transition-colors ml-auto cursor-pointer">
                    Reset
                  </button>
                </div>
              </div>

              {/* Metode Pembayaran (UI only) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {["Tunai", "Transfer", "QRIS"].map((ch) => (
                  <label key={ch} onClick={() => setPaymentChannel(ch)}
                    className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${
                      paymentChannel === ch ? "bg-secondary-container/50 ring-1 ring-primary/20" : "bg-surface-container-low hover:bg-surface-container"
                    }`}>
                    <input type="radio" name="paymentChannel" value={ch} checked={paymentChannel === ch} onChange={() => setPaymentChannel(ch)} className="accent-primary" />
                    <div className="flex items-center gap-1.5">
                      {ch === "Tunai" && <Banknote className="w-4 h-4 text-primary" />}
                      {ch === "Transfer" && <Building className="w-4 h-4 text-primary" />}
                      {ch === "QRIS" && <QrCode className="w-4 h-4 text-primary" />}
                      <span className="text-[14px] leading-[20px] text-on-surface font-medium">
                        {ch === "Transfer" ? "Transfer Bank" : ch === "QRIS" ? "QRIS / E-Wallet" : "Kas Tunai"}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              {/* 5. Keterangan */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="txDesc" className="text-[13px] leading-[18px] text-on-surface font-medium">
                    Deskripsi Transaksi <span className="text-error font-bold">*</span>
                  </label>
                  <span className="text-[11px] leading-[14px] text-outline">{txDesc.length}/150 karakter</span>
                </div>
                <textarea
                  id="txDesc" rows={3} maxLength={150} required
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  placeholder="Tambahkan keterangan (contoh: Penjualan 5 lusin baju anak, Pelanggan Pak Joko)..."
                  className="w-full p-3.5 rounded-lg text-[14px] leading-[20px] text-on-surface bg-surface-container-low/30 hover:bg-surface-container-lowest focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none shadow-sm border-0"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-container">
                <Link to="/transaksi"
                  className="px-5 py-2.5 rounded-lg text-[14px] leading-[20px] font-medium text-on-surface-variant bg-surface-container-low hover:bg-surface-container hover:text-on-surface transition-all flex items-center gap-1.5">
                  <X className="w-4 h-4" /><span>Batal</span>
                </Link>
                <button type="submit" disabled={submitting}
                  className="px-6 py-2.5 rounded-lg text-[14px] leading-[20px] font-semibold text-on-primary bg-primary hover:bg-primary-container shadow-md transition-all flex items-center gap-2 group cursor-pointer disabled:opacity-60">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4 group-hover:scale-110 transition-transform" />}
                  <span>Simpan Transaksi</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Side Panel */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Live Preview */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-secondary-container/40 flex flex-col gap-4 relative overflow-hidden">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-primary" />
                <span className="font-headline text-sm font-semibold text-on-surface">Pratinjau Jurnal</span>
              </div>
              <span className="text-[11px] leading-[14px] font-semibold uppercase px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">Otomatis</span>
            </div>
            <div className="p-4 rounded-lg bg-surface-container-low flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] leading-[14px] text-on-surface-variant">Jenis Buku Kas</span>
                <span className={`text-[11px] leading-[14px] font-bold uppercase px-2 py-0.5 rounded ${isIncome ? "bg-secondary-container text-primary" : "bg-error-container text-error"}`}>
                  {isIncome ? "PEMASUKAN (+)" : "PENGELUARAN (-)"}
                </span>
              </div>
              <div>
                <span className="text-[11px] leading-[14px] text-on-surface-variant block mb-1">Nominal Buku</span>
                <span className={`font-headline text-[28px] leading-[36px] tracking-tight font-bold ${isIncome ? "text-primary" : "text-error"}`}>
                  {formatIDR(txAmount)}
                </span>
              </div>
              <div className="flex flex-col gap-1 text-[12px] leading-[16px] pt-2 bg-surface-container-lowest/50 rounded p-2">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Kategori:</span>
                  <span className="text-on-surface font-medium">{selectedCategoryName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Tanggal:</span>
                  <span className="text-on-surface font-medium">{formatDateDisplay(txDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Metode:</span>
                  <span className="text-on-surface font-medium">{paymentChannel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Keterangan:</span>
                  <span className="text-on-surface italic max-w-[140px] truncate text-right">{txDesc || "-"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-secondary-container/40 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-primary">
              <Lightbulb className="w-5 h-5" />
              <h3 className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">Tips Pembukuan UMKM</h3>
            </div>
            <ul className="flex flex-col gap-3 text-[12px] leading-[16px] text-on-surface-variant">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span><strong>Pisahkan Kas Toko &amp; Kas Pribadi</strong>: Hindari mengambil uang kasir untuk pengeluaran rumah tangga.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span><strong>Simpan Bukti Fisik / Digital</strong>: Berikan nomor nota atau simpan struk untuk setiap pengeluaran usaha.</span>
              </li>
            </ul>
            <div className="relative w-full h-32 rounded-lg overflow-hidden mt-1">
              <img className="w-full h-full object-cover" alt="Pengusaha UMKM pembukuan" src={heroImg} />
              <div className="absolute inset-0 bg-primary/30 mix-blend-multiply" />
              <div className="absolute bottom-2 left-3 right-3 text-on-tertiary text-[11px] leading-[14px] font-semibold leading-tight drop-shadow">
                &ldquo;UMKM tertib pembukuan, usaha cepat berkembang!&rdquo;
              </div>
            </div>
          </div>

          {/* Help */}
          <div className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-5 h-5 text-on-surface-variant" />
              <span className="text-[13px] leading-[18px] text-on-surface">Butuh panduan kategori?</span>
            </div>
            <Link to="/kategori" className="text-[13px] leading-[18px] font-semibold text-primary hover:underline cursor-pointer">
              Lihat Kategori
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
