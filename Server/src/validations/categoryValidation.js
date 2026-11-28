import Joi from "joi";

// validasi tambah kategori
export const createCategorySchema = Joi.object({
  nama_kategori: Joi.string().trim().min(2).max(100).required().messages({
    "string.empty": "Nama kategori wajib diisi.",
    "string.min": "Nama kategori minimal 2 karakter.",
    "string.max": "Nama kategori maksimal 100 karakter.",
    "any.required": "Nama kategori wajib diisi.",
  }),

  jenis_transaksi: Joi.string()
    .valid("pemasukan", "pengeluaran")
    .required()
    .messages({
      "any.only": "Jenis transaksi harus pemasukan atau pengeluaran.",
      "any.required": "Jenis transaksi wajib dipilih.",
    }),
});

// validasi update kategori
export const updateCategorySchema = createCategorySchema;

// validasi parameter id kategori
export const categoryIdSchema = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    "number.base": "ID kategori harus berupa angka.",
    "number.integer": "ID kategori harus berupa bilangan bulat.",
    "number.positive": "ID kategori harus lebih dari 0.",
    "any.required": "ID kategori wajib diisi.",
  }),
});
