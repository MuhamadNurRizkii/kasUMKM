import Joi from "joi";

// Validasi request untuk membuat proyeksi
export const generateProjectionSchema = Joi.object({
  rentang_bulan: Joi.number().integer().valid(3, 6, 12).required().messages({
    "number.base": "Rentang bulan harus berupa angka.",
    "number.integer": "Rentang bulan harus berupa bilangan bulat.",
    "any.only": "Rentang proyeksi hanya boleh 3, 6, atau 12 bulan.",
    "any.required": "Rentang bulan wajib diisi.",
  }),
});

// Validasi parameter ID proyeksi
export const projectionIdSchema = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    "number.base": "ID proyeksi harus berupa angka.",
    "number.integer": "ID proyeksi harus berupa bilangan bulat.",
    "number.positive": "ID proyeksi harus lebih dari 0.",
    "any.required": "ID proyeksi wajib diisi.",
  }),
});
