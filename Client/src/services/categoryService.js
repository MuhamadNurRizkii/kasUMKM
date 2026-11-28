import api from "./api";

export const categoryService = {
  /**
   * Mengambil seluruh kategori milik user
   */
  getAll: () => api.get("/kategori"),

  /**
   * Mengambil detail satu kategori berdasarkan ID
   * @param {number|string} id
   */
  getById: (id) => api.get(`/kategori/${id}`),

  /**
   * Menambahkan kategori baru
   * @param {{ nama_kategori: string, jenis_transaksi: 'pemasukan'|'pengeluaran' }} data
   */
  create: (data) => api.post("/kategori", data),

  /**
   * Memperbarui kategori
   * @param {number|string} id
   * @param {{ nama_kategori: string, jenis_transaksi: 'pemasukan'|'pengeluaran' }} data
   */
  update: (id, data) => api.put(`/kategori/${id}`, data),

  /**
   * Menghapus kategori
   * @param {number|string} id
   */
  delete: (id) => api.delete(`/kategori/${id}`),
};
