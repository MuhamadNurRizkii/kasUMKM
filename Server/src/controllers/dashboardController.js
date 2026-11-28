import {
  getDashboardSummary,
  getCashFlow,
  getRecentTransactions,
} from "../services/dashboardService.js";

// GET /api/dashboard/summary
export const dashboardSummary = async (req, res) => {
  try {
    const data = await getDashboardSummary(
      req.user.id_user,
      req.validatedQuery.bulan,
    );

    return res.status(200).json({
      success: true,
      message: "Ringkasan dashboard berhasil diambil.",
      data,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil ringkasan dashboard.",
    });
  }
};

// GET /api/dashboard/cash-flow
export const dashboardCashFlow = async (req, res) => {
  try {
    const { bulan, jumlah_bulan } = req.validatedQuery;

    const data = await getCashFlow(req.user.id_user, bulan, jumlah_bulan);

    return res.status(200).json({
      success: true,
      message: "Data grafik arus kas berhasil diambil.",
      data,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data grafik arus kas.",
    });
  }
};

// GET /api/dashboard/recent-transactions
export const dashboardRecentTransactions = async (req, res) => {
  try {
    const { limit } = req.validatedQuery;

    const data = await getRecentTransactions(req.user.id_user, limit);

    return res.status(200).json({
      success: true,
      message: "Transaksi terbaru berhasil diambil.",
      data,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil transaksi terbaru.",
    });
  }
};
