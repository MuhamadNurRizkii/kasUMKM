import { db } from "../config/database.js";

// mengambil seluruh kategori milik pengguna
export const findAllCategories = async (id_user) => {
  const [rows] = await db.execute(
    `
    SELECT * FROM kategori WHERE id_user = ?
    ORDER BY jenis_transaksi ASC, nama_kategori ASC
    `,
    [id_user],
  );

  return rows;
};

// mengambil satu kategori berdasarkan id dan pengguna
export const findCategoryById = async (id_kategori, id_user) => {
  const [rows] = await db.execute(
    `
        SELECT * FROM kategori WHERE id_kategori = ? AND id_user = ?
        `,
    [id_kategori, id_user],
  );

  return rows[0] || null;
};

// menambah kategori
export const insertCategory = async (
  id_user,
  nama_kategori,
  jenis_transaksi,
) => {
  const [result] = await db.execute(
    `
        INSERT INTO kategori (id_user, nama_kategori, jenis_transaksi) VALUES (?, ?, ?)
        `,
    [id_user, nama_kategori, jenis_transaksi],
  );

  return findCategoryById(result.insertId, id_user);
};

// mengubah kategori
export const updateCategoryById = async (
  id_kategori,
  id_user,
  nama_kategori,
  jenis_transaksi,
) => {
  await db.query(
    `
        UPDATE kategori SET
        nama_kategori = ?, jenis_transaksi = ?
        WHERE id_kategori = ? AND id_user = ?
        `,
    [nama_kategori, jenis_transaksi, id_kategori, id_user],
  );

  //   ambil kembali data setelah update
  return findCategoryById(id_kategori, id_user);
};

// menghapus kategori
export const removeCategoryById = async (id_kategori, id_user) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // memastikan kategori dimiliki pengguna
    // sekaligus mengunci baris selama proses penghapusan
    const [categories] = await connection.query(
      `SELECT id_kategori
       FROM kategori
       WHERE id_kategori = ? AND id_user = ?
       FOR UPDATE`,
      [id_kategori, id_user],
    );

    if (categories.length === 0) {
      await connection.rollback();
      return { notFound: true };
    }

    // memeriksa apakah kategori masih digunakan transaksi
    const [transactions] = await connection.query(
      `SELECT COUNT(*) AS total
       FROM transaksi
       WHERE id_kategori = ?`,
      [id_kategori],
    );

    if (Number(transactions[0].total) > 0) {
      await connection.rollback();
      return { inUse: true };
    }

    // Menghapus kategori
    const [result] = await connection.query(
      `DELETE FROM kategori
       WHERE id_kategori = ? AND id_user = ?`,
      [id_kategori, id_user],
    );

    await connection.commit();

    return {
      deleted: result.affectedRows > 0,
    };
  } catch (error) {
    await connection.rollback();

    // Proteksi tambahan jika kategori direferensikan FK transaksi
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return { inUse: true };
    }

    throw error;
  } finally {
    connection.release();
  }
};
