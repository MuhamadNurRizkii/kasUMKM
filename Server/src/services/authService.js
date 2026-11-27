import { db } from "../config/database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// register
export const registerUser = async ({ nama, username, password }) => {
  // cek username
  const [existingUser] = await db.execute(
    "SELECT id_user FROM users WHERE username = ?",
    [username],
  );

  if (existingUser.length > 0) {
    throw new Error("USERNAME_EXISTS");
  }

  //   hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  //   simpan user
  const [result] = await db.execute(
    `
    INSERT INTO users (nama, username, password) VALUES
    (?, ?, ?)
    `,
    [nama, username, hashedPassword],
  );

  return {
    id_user: result.insertId,
    nama,
    username,
  };
};

// login
export const loginUser = async ({ username, password }) => {
  // cari user
  const [users] = await db.execute(
    `
        SELECT * FROM users WHERE username = ?
        `,
    [username],
  );

  if (users.length === 0) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const user = users[0];

  //   verifikasi pw
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  //   generate jwt
  const token = jwt.sign(
    {
      id_user: user.id_user,
      username: user.username,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );

  return {
    user: {
      id_user: user.id_user,
      nama: user.nama,
      username: user.username,
    },
    token,
  };
};

// me
export const getUserById = async (id_user) => {
  const [rows] = await db.execute(
    `
    SELECT id_user, nama, username, created_at FROM users
    WHERE id_user = ?
    `,
    [id_user],
  );

  return rows[0];
};
