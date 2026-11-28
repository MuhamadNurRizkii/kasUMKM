import {
  generateProjection,
  getHistoricalCashFlow,
  getLatestProjection,
  getProjectionById,
  getProjectionHistory,
} from "../services/projectionService.js";

// Helper menangani error
const handleError = (res, error, context) => {
  console.error(`${context}:`, error);

  const statusCode = error.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 ? "Terjadi kesalahan pada server." : error.message,
  });
};

// ======================================================
// POST /api/proyeksi/generate
// ======================================================

export const generate = async (req, res) => {
  try {
    const idUser = req.user.id_user;
    const { rentang_bulan } = req.body;

    const result = await generateProjection(idUser, rentang_bulan);

    return res.status(201).json({
      success: true,
      message: "Proyeksi arus kas berhasil dibuat.",
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "Generate Projection");
  }
};

// ======================================================
// GET /api/proyeksi/history
// ======================================================

export const history = async (req, res) => {
  try {
    const idUser = req.user.id_user;

    const result = await getHistoricalCashFlow(idUser);

    return res.status(200).json({
      success: true,
      message: "Data historis arus kas berhasil diambil.",
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "Get Historical Cash Flow");
  }
};

// ======================================================
// GET /api/proyeksi/latest
// ======================================================

export const latest = async (req, res) => {
  try {
    const idUser = req.user.id_user;

    const result = await getLatestProjection(idUser);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Belum ada data proyeksi.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Proyeksi terbaru berhasil diambil.",
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "Get Latest Projection");
  }
};

// ======================================================
// GET /api/proyeksi/riwayat
// ======================================================

export const historyList = async (req, res) => {
  try {
    const idUser = req.user.id_user;

    const result = await getProjectionHistory(idUser);

    return res.status(200).json({
      success: true,
      message: "Riwayat proyeksi berhasil diambil.",
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "Get Projection History");
  }
};

// ======================================================
// GET /api/proyeksi/:id
// ======================================================

export const detail = async (req, res) => {
  try {
    const idUser = req.user.id_user;
    const idProyeksi = req.params.id;

    const result = await getProjectionById(idUser, idProyeksi);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Data proyeksi tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Detail proyeksi berhasil diambil.",
      data: result,
    });
  } catch (error) {
    return handleError(res, error, "Get Projection Detail");
  }
};
