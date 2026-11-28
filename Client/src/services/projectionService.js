import api from "./api";

/**
 * Projection Service - wrapper untuk seluruh endpoint proyeksi arus kas
 */
export const projectionService = {
  /**
   * Mengambil data historis arus kas (7 bulan terakhir)
   */
  getHistory: () => {
    return api.get("/proyeksi/history");
  },

  /**
   * Mengambil proyeksi terbaru
   */
  getLatest: () => {
    return api.get("/proyeksi/latest");
  },

  /**
   * Membuat/menghitung proyeksi baru menggunakan regresi linear
   * @param {number} rentang_bulan - 3, 6, atau 12
   */
  generate: (rentang_bulan = 6) => {
    return api.post("/proyeksi/generate", { rentang_bulan });
  },

  /**
   * Mengambil riwayat daftar proses proyeksi
   */
  getRiwayat: () => {
    return api.get("/proyeksi/riwayat");
  },

  /**
   * Mengambil detail proyeksi berdasarkan ID
   * @param {number|string} id
   */
  getById: (id) => {
    return api.get(`/proyeksi/${id}`);
  },
};
