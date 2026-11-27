/** @type {import('express').RequestHandler} */
// register

import {
  getUserById,
  loginUser,
  registerUser,
} from "../services/authService.js";

export const register = async (req, res) => {
  try {
    const { nama, username, password } = req.body;

    const user = await registerUser({
      nama,
      username,
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: user,
    });
  } catch (error) {
    if (error.message === "USERNAME_EXISTS" || error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Username sudah digunakan",
      });
    }

    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};

export const login = async (req, res) => {
  console.log(req.body);
  try {
    const { username, password } = req.body;

    const result = await loginUser({
      username,
      password,
    });

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: result,
    });
  } catch (error) {
    if (error.message === "INVALID_CREDENTIALS") {
      return res.status(401).json({
        success: false,
        message: "Username atau password salah",
      });
    }

    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await getUserById(req.user.id_user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Pengguna tidak ditemukan",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Data pengguna berhasil diambil",
      data: user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
};
