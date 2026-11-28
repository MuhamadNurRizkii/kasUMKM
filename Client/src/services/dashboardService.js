import api from "./api";

/**
 * Dashboard Service - wrapper untuk seluruh endpoint dashboard
 */
export const dashboardService = {
  /**
   * Mengambil ringkasan dashboard (total pemasukan, pengeluaran, arus kas bersih, rasio, dan perbandingan bulan lalu)
   * @param {string} [bulan] - Format YYYY-MM
   */
  getSummary: (bulan) => {
    return api.get("/dashboard/summary", {
      params: bulan ? { bulan } : {},
    });
  },

  /**
   * Mengambil data grafik arus kas multi-bulan
   * @param {string} [bulan] - Format YYYY-MM
   * @param {number} [jumlah_bulan=5] - Jumlah bulan (default 5)
   */
  getCashFlow: (bulan, jumlah_bulan = 5) => {
    const params = { jumlah_bulan };
    if (bulan) params.bulan = bulan;
    return api.get("/dashboard/cash-flow", { params });
  },

  /**
   * Mengambil transaksi terbaru
   * @param {number} [limit=3] - Jumlah transaksi (default 3)
   */
  getRecentTransactions: (limit = 3) => {
    return api.get("/dashboard/recent-transactions", {
      params: { limit },
    });
  },
};
