import {
  findAllCategories,
  findCategoryById,
  insertCategory,
  removeCategoryById,
  updateCategoryById,
} from "../services/categoryService.js";

// GET /api/kategori
export const getCategories = async (req, res) => {
  try {
    const categories = await findAllCategories(req.user.id_user);

    return res.status(200).json({
      success: true,
      message: "Data kategori berhasil diambil",
      data: categories,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data kategori.",
    });
  }
};

// GET /api/kategori/:id
export const getCategory = async (req, res) => {
  try {
    const category = await findCategoryById(req.params.id, req.user.id_user);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Detail kategori berhasil diambil.",
      data: category,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil detail kategori.",
    });
  }
};

// POST /api/kategori
export const createCategory = async (req, res) => {
  try {
    const { nama_kategori, jenis_transaksi } = req.body;

    const category = await insertCategory(
      req.user.id_user,
      nama_kategori,
      jenis_transaksi,
    );

    return res.status(201).json({
      success: true,
      message: "Kategori berhasil ditambahkan.",
      data: category,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal menambahkan kategori.",
    });
  }
};

// PUT /api/kategori/:id
export const updateCategory = async (req, res) => {
  try {
    const { nama_kategori, jenis_transaksi } = req.body;

    const category = await updateCategoryById(
      req.params.id,
      req.user.id_user,
      nama_kategori,
      jenis_transaksi,
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Kategori berhasil diperbarui.",
      data: category,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui kategori.",
    });
  }
};

// DELETE /api/kategori/:id
export const deleteCategory = async (req, res) => {
  try {
    const result = await removeCategoryById(req.params.id, req.user.id_user);

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan.",
      });
    }

    if (result.inUse) {
      return res.status(409).json({
        success: false,
        message:
          "Kategori tidak dapat dihapus karena masih digunakan oleh transaksi.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Kategori berhasil dihapus.",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Gagal menghapus kategori.",
    });
  }
};
