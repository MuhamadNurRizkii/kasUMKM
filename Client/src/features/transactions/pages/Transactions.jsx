import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router";
import {
  Download,
  Plus,
  ArrowDown,
  ArrowUp,
  Wallet,
  Search,
  ChevronDown,
  Calendar,
  FilterX,
  Clock,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Tag,
  X,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { transactionService } from "../../../services/transactionService";
import { categoryService } from "../../../services/categoryService";

// ─── Helpers ────────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return "-";
  const monthNames = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  const d = new Date(dateStr);
  return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function Transactions() {
  // ── State ──
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalData, setTotalData] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 6;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("");

  // Edit modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [editDate, setEditDate] = useState("");
  const [editType, setEditType] = useState("pemasukan");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  const totalPages = Math.max(1, Math.ceil(totalData / limit));

  // ── Fetch transactions ──
  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        ...(searchQuery ? { q: searchQuery } : {}),
        ...(selectedType !== "all" ? { jenis: selectedType } : {}),
        ...(selectedMonth ? { bulan: selectedMonth } : {}),
      };
      const res = await transactionService.getAll(params);
      // Support { data: [...], pagination: { totalData: N } }, { data: [...], total: N } or just array
      if (Array.isArray(res)) {
        setTransactions(res);
        setTotalData(res.length);
      } else {
        setTransactions(res?.data || []);
        const total =
          res?.pagination?.totalData ??
          res?.totalData ??
          res?.total ??
          res?.data?.length ??
          0;
        setTotalData(total);
      }
    } catch (err) {
      const msg = err?.message || "Gagal memuat transaksi.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchQuery, selectedType, selectedMonth]);

  // ── Fetch categories for edit modal ──
  useEffect(() => {
    categoryService.getAll().then((res) => {
      setCategories(res?.data || []);
    }).catch(() => {});
  }, []);

  // ── Metrics ──
  const totalIncome = useMemo(() =>
    transactions.filter((t) => (t.jenis_transaksi || t.jenis) === "pemasukan")
      .reduce((acc, t) => acc + Number(t.nominal || 0), 0),
    [transactions]
  );
  const totalExpense = useMemo(() =>
    transactions.filter((t) => (t.jenis_transaksi || t.jenis) === "pengeluaran")
      .reduce((acc, t) => acc + Number(t.nominal || 0), 0),
    [transactions]
  );
  const netCashflow = totalIncome - totalExpense;

  // ── Filter reset ──
  const handleResetFilter = () => {
    setSearchQuery("");
    setSelectedType("all");
    setSelectedMonth("");
    setPage(1);
  };

  // ── Delete ──
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Hapus Transaksi?",
      text: "Data yang dihapus tidak dapat dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    });
    if (!result.isConfirmed) return;
    try {
      await transactionService.delete(id);
      toast.success("Transaksi berhasil dihapus.");
      fetchTransactions();
    } catch (err) {
      toast.error(err?.message || "Gagal menghapus transaksi.");
    }
  };

  // ── Open edit modal ──
  const handleOpenEdit = (tx) => {
    setEditingTx(tx);
    const txType = tx.jenis_transaksi || tx.jenis || "pemasukan";
    setEditType(txType);
    setEditDate(tx.tanggal_transaksi?.slice(0, 10) || "");
    setEditCategoryId(tx.id_kategori ?? "");
    setEditDesc(tx.keterangan || "");
    setEditAmount(String(tx.nominal || ""));
    setIsEditOpen(true);
  };

  // ── Handle edit type change ──
  const handleEditTypeChange = (newType) => {
    setEditType(newType);
    const matchingCat = categories.find((c) => c.jenis_transaksi === newType);
    if (matchingCat) {
      setEditCategoryId(matchingCat.id_kategori);
    } else {
      setEditCategoryId("");
    }
  };

  // ── Save edit ──
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const amt = Number(editAmount);
    if (!amt || amt <= 0) { toast.error("Nominal tidak valid."); return; }
    if (!editCategoryId) { toast.error("Pilih kategori."); return; }
    if (!editDesc || editDesc.trim().length < 3) {
      toast.error("Keterangan wajib diisi minimal 3 karakter.");
      return;
    }
    setEditSaving(true);
    try {
      await transactionService.update(editingTx.id_transaksi, {
        id_kategori: Number(editCategoryId),
        tanggal_transaksi: editDate,
        keterangan: editDesc.trim(),
        nominal: amt,
      });
      toast.success("Transaksi berhasil diperbarui.");
      setIsEditOpen(false);
      fetchTransactions();
    } catch (err) {
      toast.error(err?.message || "Gagal memperbarui transaksi.");
    } finally {
      setEditSaving(false);
    }
  };

  // ── Export CSV ──
  const handleExportCSV = () => {
    const headers = ["ID", "Tanggal", "Jenis", "Kategori", "Keterangan", "Nominal"];
    const rows = transactions.map((t) => [
      t.id_transaksi,
      formatDate(t.tanggal_transaksi),
      t.jenis_transaksi || t.jenis || "-",
      `"${t.nama_kategori || ""}"`,
      `"${(t.keterangan || "").replace(/"/g, '""')}"`,
      t.nominal,
    ]);
    const csv = "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csv));
    link.setAttribute("download", `transaksi_kasumkm_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ── Filtered categories for edit modal ──
  const editCategories = useMemo(() => {
    return categories.filter((c) => c.jenis_transaksi === editType);
  }, [categories, editType]);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col w-full gap-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-xl shadow-sm">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-headline text-[30px] leading-[38px] font-bold text-on-surface">
              Transaksi
            </span>
            <span className="bg-secondary-container text-on-secondary-fixed text-[11px] leading-[14px] px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold">
              Aktif
            </span>
          </div>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Kelola seluruh transaksi keuangan usaha Anda dengan rapi dan terkontrol.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface transition-all text-[13px] leading-[18px] font-medium cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV</span>
          </button>
          <Link
            to="/transaksi/tambah"
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-all font-headline text-[16px] leading-[24px] font-semibold shadow-sm hover:shadow cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Tambah Transaksi</span>
          </Link>
        </div>
      </div>

      {/* ── Metric Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] leading-[14px] text-on-surface-variant uppercase tracking-wider font-semibold">
              Total Pemasukan (Halaman Ini)
            </span>
            <span className="font-headline text-[20px] leading-[28px] text-primary font-bold mt-1">
              Rp{totalIncome.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary-container">
            <ArrowDown className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] leading-[14px] text-on-surface-variant uppercase tracking-wider font-semibold">
              Total Pengeluaran (Halaman Ini)
            </span>
            <span className="font-headline text-[20px] leading-[28px] text-error font-bold mt-1">
              Rp{totalExpense.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center text-error">
            <ArrowUp className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] leading-[14px] text-on-surface-variant uppercase tracking-wider font-semibold">
              Arus Kas Bersih
            </span>
            <span className="font-headline text-[20px] leading-[28px] text-on-surface font-bold mt-1">
              {netCashflow >= 0 ? "+" : "-"}Rp{Math.abs(netCashflow).toLocaleString("id-ID")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ── Table Section ── */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
        {/* Filter Bar */}
        <div className="p-4 bg-surface-container-lowest flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[240px]">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              placeholder="Cari transaksi berdasarkan keterangan atau kategori..."
              className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <div className="relative min-w-[150px] w-full sm:w-auto">
              <select
                value={selectedType}
                onChange={(e) => { setSelectedType(e.target.value); setPage(1); }}
                className="w-full appearance-none pl-3.5 pr-9 py-2.5 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer font-medium border-0"
              >
                <option value="all">Semua Jenis</option>
                <option value="pemasukan">Pemasukan</option>
                <option value="pengeluaran">Pengeluaran</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-on-surface-variant">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
            {/* Month Filter */}
            <div className="relative min-w-[170px] w-full sm:w-auto">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                <Calendar className="w-4 h-4" />
              </div>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-8 py-2.5 bg-surface-container-low rounded-lg text-[13px] leading-[20px] text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer font-medium border-0"
                title="Filter berdasarkan bulan"
              />
              {selectedMonth && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMonth("");
                    setPage(1);
                  }}
                  title="Hapus filter bulan"
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              title="Reset filter"
              onClick={handleResetFilter}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant transition-colors cursor-pointer shrink-0"
            >
              <FilterX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-[14px] leading-[20px] border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-[11px] leading-[14px] uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Tanggal</th>
                <th className="py-3 px-4 font-semibold">Jenis</th>
                <th className="py-3 px-4 font-semibold">Kategori</th>
                <th className="py-3 px-4 font-semibold">Keterangan</th>
                <th className="py-3 px-4 font-semibold text-right">Nominal</th>
                <th className="py-3 px-4 font-semibold text-center w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-outline">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                      <span>Memuat transaksi...</span>
                    </div>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-outline">
                    Tidak ada transaksi ditemukan.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => {
                  const isIncome = (tx.jenis_transaksi || tx.jenis) === "pemasukan";
                  return (
                    <tr key={tx.id_transaksi} className="hover:bg-surface-container-low/70 transition-colors group">
                      <td className="py-3.5 px-4 text-on-surface font-medium whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-outline" />
                          <span>{formatDate(tx.tanggal_transaksi)}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] leading-[14px] font-semibold uppercase tracking-wider ${
                          isIncome
                            ? "bg-secondary-container text-primary-container"
                            : "bg-error-container text-error"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isIncome ? "bg-primary-container" : "bg-error"}`} />
                          {isIncome ? "Pemasukan" : "Pengeluaran"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-surface-container text-[12px] leading-[16px] text-on-surface">
                          {tx.nama_kategori || "-"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface max-w-xs truncate font-medium">
                        {tx.keterangan || "-"}
                      </td>
                      <td className={`py-3.5 px-4 text-right whitespace-nowrap text-[15px] leading-[20px] font-bold ${isIncome ? "text-primary" : "text-error"}`}>
                        {isIncome ? "+" : "-"}Rp{Number(tx.nominal || 0).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            title="Ubah Transaksi"
                            onClick={() => handleOpenEdit(tx)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-secondary-container transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Hapus Transaksi"
                            onClick={() => handleDelete(tx.id_transaksi)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-error hover:bg-error-container transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-surface-container-lowest flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="text-[12px] leading-[16px] text-on-surface-variant">
            Halaman <strong className="text-on-surface font-semibold">{page}</strong> dari{" "}
            <strong className="text-on-surface font-semibold">{totalPages}</strong> ({totalData} transaksi)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .map((p, idx, arr) => (
                <span key={p}>
                  {idx > 0 && arr[idx - 1] !== p - 1 && (
                    <span className="px-1 text-outline text-[12px]">…</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-headline text-[16px] leading-[24px] transition-colors cursor-pointer ${
                      p === page
                        ? "bg-primary text-on-primary font-semibold"
                        : "text-on-surface hover:bg-surface-container"
                    }`}
                  >
                    {p}
                  </button>
                </span>
              ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Info Card ── */}
      <div className="lg:col-span-2 bg-secondary-container/40 p-6 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary-container shrink-0 shadow-sm">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-headline text-[16px] leading-[24px] font-semibold text-on-secondary-fixed">
              Rekonsiliasi Kas Harian
            </span>
            <p className="text-[14px] leading-[20px] text-on-secondary-fixed-variant leading-relaxed">
              Pastikan fisik uang di kasir cocok dengan catatan transaksi sebelum tutup buku.
            </p>
          </div>
        </div>
      </div>

      {/* ── Edit Modal ── */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-headline text-[18px] font-bold text-on-surface">Ubah Transaksi</h2>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 flex flex-col gap-4">
              {/* Tanggal */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-medium text-on-surface">Tanggal <span className="text-error">*</span></label>
                <input
                  type="date"
                  required
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 border-0"
                />
              </div>
              {/* Jenis Transaksi */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-medium text-on-surface">Jenis Transaksi <span className="text-error">*</span></label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditTypeChange("pemasukan")}
                    className={`py-2 px-3 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      editType === "pemasukan"
                        ? "bg-secondary-container text-primary-container ring-1 ring-primary/20"
                        : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                    }`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    <span>Pemasukan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEditTypeChange("pengeluaran")}
                    className={`py-2 px-3 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      editType === "pengeluaran"
                        ? "bg-error-container text-error ring-1 ring-error/20"
                        : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                    }`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>Pengeluaran</span>
                  </button>
                </div>
              </div>
              {/* Kategori */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-medium text-on-surface">Kategori <span className="text-error">*</span></label>
                <div className="relative">
                  <Tag className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                  <select
                    required
                    value={editCategoryId}
                    onChange={(e) => setEditCategoryId(e.target.value)}
                    className="w-full pl-10 pr-9 py-2.5 bg-surface-container-low rounded-lg text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none border-0"
                  >
                    <option value="">Pilih kategori...</option>
                    {editCategories.length > 0 ? (
                      editCategories.map((c) => (
                        <option key={c.id_kategori} value={c.id_kategori}>{c.nama_kategori}</option>
                      ))
                    ) : (
                      <option value="" disabled>Belum ada kategori untuk jenis ini</option>
                    )}
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                </div>
              </div>
              {/* Nominal */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-medium text-on-surface">Nominal <span className="text-error">*</span></label>
                <div className="flex rounded-lg overflow-hidden bg-surface-container-lowest border border-surface-container">
                  <span className="inline-flex items-center px-4 bg-surface-container-high text-on-surface-variant font-semibold select-none">Rp</span>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 500000"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full px-4 py-2.5 font-headline text-[18px] text-on-surface bg-surface-container-lowest focus:outline-none"
                  />
                </div>
              </div>
              {/* Keterangan */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-medium text-on-surface">Keterangan <span className="text-error">*</span></label>
                <textarea
                  rows={3}
                  maxLength={150}
                  required
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Tambahkan keterangan (minimal 3 karakter)..."
                  className="w-full p-3.5 rounded-lg text-[14px] text-on-surface bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none border-0"
                />
              </div>
              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-5 py-2.5 rounded-lg text-[14px] font-medium text-on-surface-variant bg-surface-container-low hover:bg-surface-container transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="px-6 py-2.5 rounded-lg text-[14px] font-semibold text-on-primary bg-primary hover:bg-primary-container shadow-md transition-all flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {editSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
