import Joi from "joi";

export const registerSchema = Joi.object({
  nama: Joi.string().trim().min(3).max(100).required().messages({
    "string.empty": "Nama wajib diisi",
    "string.min": "Nama minimal 3 karakter",
    "string.max": "Nama maksimal 100 karakter",
    "any.required": "Nama wajib diisi",
  }),

  username: Joi.string().trim().alphanum().min(3).max(50).required().messages({
    "string.empty": "Username wajib diisi",
    "string.alphanum": "Username hanya boleh berisi huruf dan angka",
    "string.min": "Username minimal 3 karakter",
    "string.max": "Username maksimal 50 karakter",
    "any.required": "Username wajib diisi",
  }),

  password: Joi.string().min(8).max(72).required().messages({
    "string.empty": "Password wajib diisi",
    "string.min": "Password minimal 8 karakter",
    "string.max": "Password maksimal 72 karakter",
    "any.required": "Password wajib diisi",
  }),
});

export const loginSchema = Joi.object({
  username: Joi.string().trim().required().messages({
    "string.empty": "Username wajib diisi",
    "any.required": "Username wajib diisi",
  }),

  password: Joi.string().required().messages({
    "string.empty": "Password wajib diisi",
    "any.required": "Password wajib diisi",
  }),
});
