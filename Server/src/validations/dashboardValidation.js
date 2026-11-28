import Joi from "joi";

// Validasi format bulan YYYY-MM
const monthSchema = Joi.string()
  .pattern(/^\d{4}-(0[1-9]|1[0-2])$/)
  .optional()
  .messages({
    "string.pattern.base": "Format bulan harus YYYY-MM.",
  });

// Validasi query ringkasan
export const dashboardSummarySchema = Joi.object({
  bulan: monthSchema,
});

// Validasi query grafik arus kas
export const cashFlowSchema = Joi.object({
  bulan: monthSchema,

  jumlah_bulan: Joi.number().integer().min(1).max(12).default(5).messages({
    "number.base": "Jumlah bulan harus berupa angka.",
    "number.min": "Minimal 1 bulan.",
    "number.max": "Maksimal 12 bulan.",
  }),
});

// Validasi query transaksi terbaru
export const recentTransactionsSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(10).default(3).messages({
    "number.base": "Limit harus berupa angka.",
    "number.min": "Minimal 1 transaksi.",
    "number.max": "Maksimal 10 transaksi.",
  }),
});
