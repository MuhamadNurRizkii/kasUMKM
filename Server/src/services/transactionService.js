import { db } from "../config/database.js";

// Mengambil seluruh transaksi berdasarkan pengguna
export const findAllTransactions = async (id_user, filters) => {
  const { q, jenis, bulan, page, limit } = filters;

  const conditions = ["t.id_user = ?"];
  const params = [id_user];

  // Pencarian berdasarkan keterangan atau kategori
  if (q) {
    conditions.push("(t.keterangan LIKE ? OR k.nama_kategori LIKE ?)");

    const keyword = `%${q}%`;

    params.push(keyword, keyword);
  }

  // Filter jenis transaksi
  if (jenis) {
    conditions.push("k.jenis_transaksi = ?");
    params.push(jenis);
  }

  // Filter berdasarkan bulan
  if (bulan) {
    const [year, month] = bulan.split("-").map(Number);

    const startDate = `${bulan}-01`;

    const endDate = new Date(Date.UTC(year, month, 1))
      .toISOString()
      .slice(0, 10);

    conditions.push("t.tanggal_transaksi >= ? AND t.tanggal_transaksi < ?");

    params.push(startDate, endDate);
  }

  const whereClause = conditions.join(" AND ");

  // Menghitung total data
  const [countRows] = await db.query(
    `SELECT COUNT(*) AS total
     FROM transaksi t
     JOIN kategori k
       ON k.id_kategori = t.id_kategori
       AND k.id_user = t.id_user
     WHERE ${whereClause}`,
    params,
  );

  const total = Number(countRows[0].total);

  const offset = (page - 1) * limit;

  // Mengambil data transaksi
  const [rows] = await db.query(
    `SELECT
       t.id_transaksi,
       t.id_user,
       t.id_kategori,
       DATE_FORMAT(t.tanggal_transaksi, '%Y-%m-%d')
         AS tanggal_transaksi,
       t.keterangan,
       t.nominal,
       t.created_at,
       t.updated_at,
       k.nama_kategori,
       k.jenis_transaksi

     FROM transaksi t

     JOIN kategori k
       ON k.id_kategori = t.id_kategori
       AND k.id_user = t.id_user

     WHERE ${whereClause}

     ORDER BY
       t.tanggal_transaksi DESC,
       t.id_transaksi DESC

     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return {
    data: rows,
    pagination: {
      currentPage: page,
      perPage: limit,
      totalData: total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Mengambil detail transaksi
export const findTransactionById = async (id_transaksi, id_user) => {
  const [rows] = await db.query(
    `SELECT
       t.id_transaksi,
       t.id_user,
       t.id_kategori,
       DATE_FORMAT(t.tanggal_transaksi, '%Y-%m-%d')
         AS tanggal_transaksi,
       t.keterangan,
       t.nominal,
       t.created_at,
       t.updated_at,
       k.nama_kategori,
       k.jenis_transaksi

     FROM transaksi t

     JOIN kategori k
       ON k.id_kategori = t.id_kategori
       AND k.id_user = t.id_user

     WHERE t.id_transaksi = ?
       AND t.id_user = ?`,
    [id_transaksi, id_user],
  );

  return rows[0] || null;
};

// Menambahkan transaksi
export const insertTransaction = async (id_user, data) => {
  const { id_kategori, tanggal_transaksi, keterangan, nominal } = data;

  // Memastikan kategori milik pengguna
  const [categories] = await db.query(
    `SELECT id_kategori
     FROM kategori
     WHERE id_kategori = ?
       AND id_user = ?`,
    [id_kategori, id_user],
  );

  if (categories.length === 0) {
    return { invalidCategory: true };
  }

  const [result] = await db.query(
    `INSERT INTO transaksi
     (
       id_user,
       id_kategori,
       tanggal_transaksi,
       keterangan,
       nominal
     )
     VALUES (?, ?, ?, ?, ?)`,
    [id_user, id_kategori, tanggal_transaksi, keterangan, nominal],
  );

  const transaction = await findTransactionById(result.insertId, id_user);

  return { transaction };
};

// Mengubah transaksi
export const updateTransactionById = async (id_transaksi, id_user, data) => {
  const { id_kategori, tanggal_transaksi, keterangan, nominal } = data;

  // Memastikan transaksi milik pengguna
  const existingTransaction = await findTransactionById(id_transaksi, id_user);

  if (!existingTransaction) {
    return { notFound: true };
  }

  // Memastikan kategori juga milik pengguna
  const [categories] = await db.query(
    `SELECT id_kategori
     FROM kategori
     WHERE id_kategori = ?
       AND id_user = ?`,
    [id_kategori, id_user],
  );

  if (categories.length === 0) {
    return { invalidCategory: true };
  }

  await db.query(
    `UPDATE transaksi
     SET
       id_kategori = ?,
       tanggal_transaksi = ?,
       keterangan = ?,
       nominal = ?,
       updated_at = CURRENT_TIMESTAMP
     WHERE id_transaksi = ?
       AND id_user = ?`,
    [
      id_kategori,
      tanggal_transaksi,
      keterangan,
      nominal,
      id_transaksi,
      id_user,
    ],
  );

  const transaction = await findTransactionById(id_transaksi, id_user);

  return { transaction };
};

// Menghapus transaksi
export const removeTransactionById = async (id_transaksi, id_user) => {
  const [result] = await db.query(
    `DELETE FROM transaksi
     WHERE id_transaksi = ?
       AND id_user = ?`,
    [id_transaksi, id_user],
  );

  return result.affectedRows > 0;
};
