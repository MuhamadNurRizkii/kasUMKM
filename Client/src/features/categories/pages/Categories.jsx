import { useState, useMemo } from "react";
import {
  Plus,
  Search,
  ChevronDown,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
} from "lucide-react";

const INITIAL_CATEGORIES = [
  { id: 1, name: "Penjualan", type: "pemasukan" },
  { id: 2, name: "Modal", type: "pemasukan" },
  { id: 3, name: "Pembelian Bahan Baku", type: "pengeluaran" },
  { id: 4, name: "Biaya Operasional", type: "pengeluaran" },
  { id: 5, name: "Transportasi", type: "pengeluaran" },
];

export default function Categories() {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState("pemasukan");

  // Filter logic
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      const matchSearch = cat.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase().trim());
      const matchType = selectedType === "all" || cat.type === selectedType;
      return matchSearch && matchType;
    });
  }, [categories, searchQuery, selectedType]);

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryType("pemasukan");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryType(category.type);
    setIsModalOpen(true);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Yakin ingin menghapus kategori "${name}"?`)) {
      setCategories((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      alert("Nama kategori tidak boleh kosong.");
      return;
    }

    if (editingCategory) {
      // Edit existing
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === editingCategory.id
            ? { ...cat, name: categoryName.trim(), type: categoryType }
            : cat
        )
      );
    } else {
      // Add new
      const newCategory = {
        id: Date.now(),
        name: categoryName.trim(),
        type: categoryType,
      };
      setCategories((prev) => [...prev, newCategory]);
    }

    setIsModalOpen(false);
    setEditingCategory(null);
    setCategoryName("");
  };

  return (
    <div className="flex flex-col w-full gap-6 pb-12">
      {/* Section Title & Top Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172B25] tracking-tight">
            Pengelolaan Kategori
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Kelola data kategori transaksi pemasukan dan pengeluaran.
          </p>
        </div>

        {/* Tambah Kategori Button */}
        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#285C45] hover:bg-[#1e4735] text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition-all focus:ring-4 focus:ring-[#285C45]/20 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      {/* Main Card Container */}
      <section className="bg-white border border-[#E5E7EB] rounded-2xl shadow-sm overflow-hidden p-6">
        {/* Filter Bar (Search & Select Dropdown) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          {/* Search Field */}
          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kategori..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-[#285C45] focus:ring-2 focus:ring-[#285C45]/20 transition-all placeholder:text-gray-400 text-gray-800"
            />
          </div>

          {/* Type Filter Select Dropdown */}
          <div className="w-full sm:w-52">
            <div className="relative">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full appearance-none bg-white border border-gray-300 text-gray-800 text-sm font-medium rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:border-[#285C45] focus:ring-2 focus:ring-[#285C45]/20 cursor-pointer"
              >
                <option value="all">Semua Jenis</option>
                <option value="pemasukan">Pemasukan</option>
                <option value="pengeluaran">Pengeluaran</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-gray-500">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Table Data Section */}
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-left border-collapse">
            {/* Table Header */}
            <thead>
              <tr className="bg-[#F3F4F6] text-[#172B25] text-sm font-semibold border-b border-gray-200">
                <th scope="col" className="py-3.5 px-6 w-20 text-center">
                  No
                </th>
                <th scope="col" className="py-3.5 px-6">
                  Nama Kategori
                </th>
                <th scope="col" className="py-3.5 px-6 text-center">
                  Jenis Transaksi
                </th>
                <th scope="col" className="py-3.5 px-6 text-center w-36">
                  Aksi
                </th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-gray-200 text-sm">
              {filteredCategories.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 text-center text-gray-500 font-medium"
                  >
                    Tidak ada kategori yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat, index) => {
                  const isIncome = cat.type === "pemasukan";
                  return (
                    <tr
                      key={cat.id}
                      className="hover:bg-gray-50/80 transition-colors"
                    >
                      <td className="py-4 px-6 text-center font-medium text-gray-700">
                        {index + 1}
                      </td>
                      <td className="py-4 px-6 font-semibold text-[#172B25]">
                        {cat.name}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span
                          className={`inline-flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-semibold min-w-[100px] ${
                            isIncome
                              ? "bg-[#E5F1E8] text-[#285C45]"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {isIncome ? "Pemasukan" : "Pengeluaran"}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          {/* Edit Action Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(cat)}
                            title="Edit Kategori"
                            aria-label={`Edit ${cat.name}`}
                            className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:text-[#285C45] hover:border-[#285C45] hover:bg-[#E5F1E8]/30 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {/* Delete Action Button */}
                          <button
                            type="button"
                            onClick={() => handleDelete(cat.id, cat.name)}
                            title="Hapus Kategori"
                            aria-label={`Hapus ${cat.name}`}
                            className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:text-red-600 hover:border-red-500 hover:bg-red-50 transition-colors cursor-pointer"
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

        {/* Table Footer / Pagination Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-2">
          {/* Data Summary Info */}
          <p className="text-sm text-gray-600 font-medium">
            Menampilkan{" "}
            <span className="font-semibold text-gray-800">
              {filteredCategories.length > 0 ? 1 : 0} –{" "}
              {filteredCategories.length}
            </span>{" "}
            dari{" "}
            <span className="font-semibold text-gray-800">
              {categories.length}
            </span>{" "}
            data
          </p>

          {/* Pagination Button Group */}
          <nav aria-label="Pagination" className="flex items-center gap-1.5">
            <button
              type="button"
              disabled
              aria-label="Halaman Sebelumnya"
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed bg-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-current="page"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-sm font-semibold bg-[#285C45] text-white shadow-sm"
            >
              1
            </button>
            <button
              type="button"
              disabled
              aria-label="Halaman Selanjutnya"
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed bg-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </section>

      {/* Modal: Tambah / Edit Kategori */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-gray-200 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#172B25]">
                {editingCategory ? "Edit Kategori" : "Tambah Kategori Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 flex flex-col gap-4">
              {/* Nama Kategori */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="inputCatName"
                  className="text-sm font-semibold text-[#172B25]"
                >
                  Nama Kategori
                </label>
                <input
                  id="inputCatName"
                  type="text"
                  required
                  placeholder="Contoh: Operasional, Gaji, dll"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-[#285C45] focus:ring-2 focus:ring-[#285C45]/20 transition-all text-gray-800"
                />
              </div>

              {/* Jenis Transaksi */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="inputCatType"
                  className="text-sm font-semibold text-[#172B25]"
                >
                  Jenis Transaksi
                </label>
                <div className="relative">
                  <select
                    id="inputCatType"
                    value={categoryType}
                    onChange={(e) => setCategoryType(e.target.value)}
                    className="w-full appearance-none bg-white border border-gray-300 text-gray-800 text-sm font-medium rounded-xl px-4 py-2.5 pr-10 focus:outline-none focus:border-[#285C45] focus:ring-2 focus:ring-[#285C45]/20 cursor-pointer"
                  >
                    <option value="pemasukan">Pemasukan</option>
                    <option value="pengeluaran">Pengeluaran</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-gray-500">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 mt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#285C45] hover:bg-[#1e4735] rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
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
