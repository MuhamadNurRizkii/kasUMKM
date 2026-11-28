import Joi from "joi";

// Validasi format bulan YYYY-MM
const bulanSchema = Joi.string()
  .pattern(/^\d{4}-(0[1-9]|1[0-2])$/)
  .messages({
    "string.pattern.base": "Format bulan harus YYYY-MM, contohnya 2026-11.",
  });

// Validasi periode laporan
export const reportMonthSchema = Joi.object({
  bulan: bulanSchema.optional(),
});

// Validasi grafik laporan
export const reportChartSchema = Joi.object({
  bulan: bulanSchema.optional(),

  jumlah_bulan: Joi.number().integer().min(1).max(12).default(3).messages({
    "number.base": "Jumlah bulan harus berupa angka.",
    "number.integer": "Jumlah bulan harus bilangan bulat.",
    "number.min": "Minimal periode grafik adalah 1 bulan.",
    "number.max": "Maksimal periode grafik adalah 12 bulan.",
  }),
});
