import {
  findAllTransactions,
  findTransactionById,
  insertTransaction,
  updateTransactionById,
  removeTransactionById,
} from "../services/transactionService.js";

// GET /api/transaksi
export const getTransactions = async (req, res) => {
  try {
    const result = await findAllTransactions(
      req.user.id_user,
      req.validatedQuery,
    );

    return res.status(200).json({
      success: true,
      message: "Data transaksi berhasil diambil.",
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data transaksi.",
    });
  }
};

// GET /api/transaksi/:id
export const getTransaction = async (req, res) => {
  try {
    const transaction = await findTransactionById(
      req.params.id,
      req.user.id_user,
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaksi tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Detail transaksi berhasil diambil.",
      data: transaction,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil detail transaksi.",
    });
  }
};

// POST /api/transaksi
export const createTransaction = async (req, res) => {
  try {
    const result = await insertTransaction(req.user.id_user, req.body);

    if (result.invalidCategory) {
      return res.status(400).json({
        success: false,
        message: "Kategori tidak valid atau bukan milik Anda.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Transaksi berhasil ditambahkan.",
      data: result.transaction,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal menambahkan transaksi.",
    });
  }
};

// PUT /api/transaksi/:id
export const updateTransaction = async (req, res) => {
  try {
    const result = await updateTransactionById(
      req.params.id,
      req.user.id_user,
      req.body,
    );

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: "Transaksi tidak ditemukan.",
      });
    }

    if (result.invalidCategory) {
      return res.status(400).json({
        success: false,
        message: "Kategori tidak valid atau bukan milik Anda.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaksi berhasil diperbarui.",
      data: result.transaction,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui transaksi.",
    });
  }
};

// DELETE /api/transaksi/:id
export const deleteTransaction = async (req, res) => {
  try {
    const deleted = await removeTransactionById(
      req.params.id,
      req.user.id_user,
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Transaksi tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaksi berhasil dihapus.",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal menghapus transaksi.",
    });
  }
};
