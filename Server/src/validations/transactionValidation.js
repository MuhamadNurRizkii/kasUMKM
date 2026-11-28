import Joi from "joi";

// Validasi tanggal YYYY-MM-DD
const transactionDate = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .custom((value, helpers) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      return helpers.error("date.invalid");
    }

    return value;
  })
  .required()
  .messages({
    "string.pattern.base": "Format tanggal harus YYYY-MM-DD.",
    "date.invalid": "Tanggal transaksi tidak valid.",
    "any.required": "Tanggal transaksi wajib diisi.",
  });

// Schema tambah transaksi
export const createTransactionSchema = Joi.object({
  id_kategori: Joi.number().integer().positive().required().messages({
    "number.base": "ID kategori harus berupa angka.",
    "number.integer": "ID kategori harus bilangan bulat.",
    "number.positive": "ID kategori harus lebih dari 0.",
    "any.required": "Kategori wajib dipilih.",
  }),

  tanggal_transaksi: transactionDate,

  keterangan: Joi.string().trim().min(3).max(255).required().messages({
    "string.empty": "Keterangan wajib diisi.",
    "string.min": "Keterangan minimal 3 karakter.",
    "string.max": "Keterangan maksimal 255 karakter.",
    "any.required": "Keterangan wajib diisi.",
  }),

  nominal: Joi.number().positive().precision(2).required().messages({
    "number.base": "Nominal harus berupa angka.",
    "number.positive": "Nominal harus lebih dari 0.",
    "number.precision": "Nominal maksimal 2 angka desimal.",
    "any.required": "Nominal wajib diisi.",
  }),
});

// Schema update
export const updateTransactionSchema = createTransactionSchema;

// Validasi ID transaksi
export const transactionIdSchema = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    "number.base": "ID transaksi harus berupa angka.",
    "number.integer": "ID transaksi harus bilangan bulat.",
    "number.positive": "ID transaksi tidak valid.",
  }),
});

// Validasi filter transaksi
export const transactionQuerySchema = Joi.object({
  q: Joi.string().trim().max(100).allow("").optional(),

  jenis: Joi.string().valid("pemasukan", "pengeluaran").optional(),

  bulan: Joi.string()
    .pattern(/^\d{4}-(0[1-9]|1[0-2])$/)
    .optional()
    .messages({
      "string.pattern.base": "Format bulan harus YYYY-MM.",
    }),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(6),
});
