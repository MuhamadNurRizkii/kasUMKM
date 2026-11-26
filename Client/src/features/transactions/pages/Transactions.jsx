import { useState, useMemo } from "react";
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
} from "lucide-react";

const INITIAL_TRANSACTIONS = [
  {
    id: 1,
    date: "24 Nov 2026",
    rawDate: "2026-11-24",
    type: "pemasukan",
    category: "Penjualan",
    description: "Penjualan produk harian toko Maju Jaya",
    amount: 2500000,
  },
  {
    id: 2,
    date: "23 Nov 2026",
    rawDate: "2026-11-23",
    type: "pengeluaran",
    category: "Bahan Baku",
    description: "Pembelian bahan baku sembako supplier",
    amount: 1200000,
  },
  {
    id: 3,
    date: "20 Nov 2026",
    rawDate: "2026-11-20",
    type: "pemasukan",
    category: "Penjualan",
    description: "Penjualan pesanan grosir paket sembako",
    amount: 3000000,
  },
  {
    id: 4,
    date: "18 Nov 2026",
    rawDate: "2026-11-18",
    type: "pengeluaran",
    category: "Operasional",
    description: "Biaya listrik token & air toko cabang 1",
    amount: 450000,
  },
  {
    id: 5,
    date: "15 Nov 2026",
    rawDate: "2026-11-15",
    type: "pemasukan",
    category: "Penjualan",
    description: "Penjualan produk langsung kasir offline",
    amount: 1800000,
  },
  {
    id: 6,
    date: "12 Nov 2026",
    rawDate: "2026-11-12",
    type: "pengeluaran",
    category: "Gaji Karyawan",
    description: "Gaji staf toko & kasir periode tengah bulan",
    amount: 2000000,
  },
];

export default function Transactions() {
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");

  // Filtered List
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchQuery =
        !searchQuery ||
        tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = selectedType === "all" || tx.type === selectedType;
      return matchQuery && matchType;
    });
  }, [transactions, searchQuery, selectedType]);

  // Dynamic Ledger Metrics based on transactions
  const totalIncome = useMemo(() => {
    return transactions
      .filter((t) => t.type === "pemasukan")
      .reduce((acc, curr) => acc + curr.amount, 0);
  }, [transactions]);

  const totalExpense = useMemo(() => {
    return transactions
      .filter((t) => t.type === "pengeluaran")
      .reduce((acc, curr) => acc + curr.amount, 0);
  }, [transactions]);

  const netCashflow = totalIncome - totalExpense;

  const handleResetFilter = () => {
    setSearchQuery("");
    setSelectedType("all");
  };

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Tanggal", "Jenis", "Kategori", "Keterangan", "Nominal"];
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.date,
      t.type,
      `"${t.category}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `transaksi_kasumkm_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Top Bar / Page Header */}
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

        {/* Action Group */}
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

      {/* Metric Badges Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Pemasukan */}
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] leading-[14px] text-on-surface-variant uppercase tracking-wider font-semibold">
              Total Pemasukan (Bulan Ini)
            </span>
            <span className="font-headline text-[20px] leading-[28px] text-primary font-bold mt-1">
              Rp{totalIncome.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary-container">
            <ArrowDown className="w-5 h-5" />
          </div>
        </div>

        {/* Total Pengeluaran */}
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] leading-[14px] text-on-surface-variant uppercase tracking-wider font-semibold">
              Total Pengeluaran (Bulan Ini)
            </span>
            <span className="font-headline text-[20px] leading-[28px] text-error font-bold mt-1">
              Rp{totalExpense.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center text-error">
            <ArrowUp className="w-5 h-5" />
          </div>
        </div>

        {/* Arus Kas Bersih */}
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] leading-[14px] text-on-surface-variant uppercase tracking-wider font-semibold">
              Arus Kas Bersih
            </span>
            <span className="font-headline text-[20px] leading-[28px] text-on-surface font-bold mt-1">
              {netCashflow >= 0 ? "+" : "-"}Rp
              {Math.abs(netCashflow).toLocaleString("id-ID")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Ledger Table Section */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
        {/* Filter Bar */}
        <div className="p-4 bg-surface-container-lowest flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[240px]">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari transaksi berdasarkan keterangan atau kategori..."
              className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          {/* Filters Group */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* Jenis Filter */}
            <div className="relative min-w-[150px] w-full sm:w-auto">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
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

            {/* Date Range Indicator */}
            <button
              type="button"
              className="w-full sm:w-auto flex items-center justify-between gap-2.5 px-3.5 py-2.5 bg-surface-container-low hover:bg-surface-container rounded-lg text-[14px] leading-[20px] text-on-surface transition-colors whitespace-nowrap cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-on-surface-variant" />
                <span className="font-medium">November 2026</span>
              </div>
              <ChevronDown className="w-4 h-4 text-on-surface-variant" />
            </button>

            {/* Reset Button */}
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

        {/* Data Table */}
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
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-outline">
                    Tidak ada transaksi yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => {
                  const isIncome = tx.type === "pemasukan";
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-surface-container-low/70 transition-colors group"
                    >
                      <td className="py-3.5 px-4 text-on-surface font-medium whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-outline" />
                          <span>{tx.date}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] leading-[14px] font-semibold uppercase tracking-wider ${
                            isIncome
                              ? "bg-secondary-container text-primary-container"
                              : "bg-error-container text-error"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isIncome ? "bg-primary-container" : "bg-error"
                            }`}
                          />
                          {isIncome ? "Pemasukan" : "Pengeluaran"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-surface-container text-[12px] leading-[16px] text-on-surface">
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface max-w-xs truncate font-medium">
                        {tx.description}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right whitespace-nowrap text-[15px] leading-[20px] font-bold ${
                          isIncome ? "text-primary" : "text-error"
                        }`}
                      >
                        {isIncome ? "+" : "-"}Rp{tx.amount.toLocaleString("id-ID")}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            title="Ubah Transaksi"
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-secondary-container transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Hapus Transaksi"
                            onClick={() => handleDelete(tx.id)}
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

        {/* Table Footer / Pagination */}
        <div className="p-4 bg-surface-container-lowest flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="text-[12px] leading-[16px] text-on-surface-variant">
            Menampilkan{" "}
            <strong className="text-on-surface font-semibold">
              {filteredTransactions.length > 0 ? 1 : 0}-{filteredTransactions.length}
            </strong>{" "}
            dari{" "}
            <strong className="text-on-surface font-semibold">
              {transactions.length}
            </strong>{" "}
            transaksi
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled
              className="w-8 h-8 rounded-lg flex items-center justify-center text-outline-variant bg-surface-container-low cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary text-on-primary font-headline text-[16px] leading-[24px] font-semibold"
            >
              1
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors font-headline text-[16px] leading-[24px]"
            >
              2
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors font-headline text-[16px] leading-[24px]"
            >
              3
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors font-headline text-[16px] leading-[24px]"
            >
              4
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Operational Context Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Method Breakdown */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="font-headline text-[16px] leading-[24px] font-semibold text-on-surface">
              Metode Pembayaran
            </span>
            <span className="text-[11px] leading-[14px] text-on-surface-variant">
              Bulan Ini
            </span>
          </div>

          <div className="flex items-center gap-4 py-2">
            {/* Donut Chart representation */}
            <div className="relative w-24 h-24 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                {/* Kas Tunai (55%) */}
                <path
                  className="text-primary"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="55, 100"
                  strokeLinecap="round"
                  strokeWidth="4"
                />
                {/* Transfer (30%) */}
                <path
                  className="text-secondary-fixed-dim"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="30, 100"
                  strokeDashoffset="-55"
                  strokeWidth="4"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-headline text-[16px] leading-[24px] font-bold text-on-surface">
                  55%
                </span>
                <span className="text-[11px] leading-[14px] text-on-surface-variant">
                  Tunai
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 flex-1">
              <div className="flex items-center justify-between text-[12px] leading-[16px]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                  Tunai
                </span>
                <span className="font-semibold text-on-surface">Rp4.015.000</span>
              </div>
              <div className="flex items-center justify-between text-[12px] leading-[16px]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary-fixed-dim" />
                  Transfer Bank
                </span>
                <span className="font-semibold text-on-surface">Rp2.190.000</span>
              </div>
              <div className="flex items-center justify-between text-[12px] leading-[16px]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-surface-container" />
                  QRIS
                </span>
                <span className="font-semibold text-on-surface">Rp1.095.000</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Tip & Rekap Kas */}
        <div className="lg:col-span-2 bg-secondary-container/40 p-6 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary-container shrink-0 shadow-sm">
              <Lightbulb className="w-6 h-6" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-headline text-[16px] leading-[24px] font-semibold text-on-secondary-fixed">
                Rekonsiliasi Kas Harian Otomatis
              </span>
              <p className="text-[14px] leading-[20px] text-on-secondary-fixed-variant leading-relaxed">
                Pastikan fisik uang di kasir cocok dengan transaksi tunai Rp4.015.000
                sebelum tutup buku pukul 21:00 WIB.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="shrink-0 px-4 py-2.5 bg-surface-container-lowest hover:bg-surface text-primary-container font-headline text-[16px] leading-[24px] font-semibold rounded-lg shadow-sm transition-all whitespace-nowrap cursor-pointer"
          >
            Tutup Buku Hari Ini
          </button>
        </div>
      </div>
    </div>
  );
}
