import {
  getMonthlyReportSummary,
  getReportChart,
  getCategoryAllocation,
} from "../services/reportService.js";

// Helper penanganan error
const handleError = (res, error, context) => {
  console.error(`${context}:`, error);

  return res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server.",
  });
};

// ======================================================
// GET /api/laporan/summary
// ======================================================

export const summary = async (req, res) => {
  try {
    const idUser = req.user.id_user;
    const { bulan } = req.validatedQuery;

    const result = await getMonthlyReportSummary(idUser, bulan);

    return res.status(200).json({
      success: true,
      message: "Ringkasan laporan berhasil diambil.",
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "Report Summary");
  }
};

// ======================================================
// GET /api/laporan/chart
// ======================================================

export const chart = async (req, res) => {
  try {
    const idUser = req.user.id_user;

    const { bulan, jumlah_bulan } = req.validatedQuery;

    const result = await getReportChart(idUser, bulan, jumlah_bulan);

    return res.status(200).json({
      success: true,
      message: "Grafik laporan berhasil diambil.",
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "Report Chart");
  }
};

// ======================================================
// GET /api/laporan/category-allocation
// ======================================================

export const categoryAllocation = async (req, res) => {
  try {
    const idUser = req.user.id_user;
    const { bulan } = req.validatedQuery;

    const result = await getCategoryAllocation(idUser, bulan);

    return res.status(200).json({
      success: true,
      message: "Alokasi pengeluaran berhasil diambil.",
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "Category Allocation");
  }
};
