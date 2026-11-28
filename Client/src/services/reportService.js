import api from "./api";

/**
 * Report Service - wrapper untuk seluruh endpoint laporan keuangan
 */
export const reportService = {
  /**
   * Mengambil ringkasan laporan keuangan bulanan
   * @param {string} [bulan] - Format YYYY-MM
   */
  getSummary: (bulan) => {
    return api.get("/laporan/summary", {
      params: bulan ? { bulan } : {},
    });
  },

  /**
   * Mengambil data grafik perbandingan pemasukan & pengeluaran multi-bulan
   * @param {string} [bulan] - Format YYYY-MM
   * @param {number} [jumlah_bulan=3] - Jumlah bulan (default 3)
   */
  getChart: (bulan, jumlah_bulan = 3) => {
    const params = { jumlah_bulan };
    if (bulan) params.bulan = bulan;
    return api.get("/laporan/chart", { params });
  },

  /**
   * Mengambil alokasi pengeluaran berdasarkan kategori
   * @param {string} [bulan] - Format YYYY-MM
   */
  getCategoryAllocation: (bulan) => {
    return api.get("/laporan/category-allocation", {
      params: bulan ? { bulan } : {},
    });
  },
};
