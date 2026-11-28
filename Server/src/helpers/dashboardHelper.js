// Mendapatkan bulan sekarang berdasarkan waktu Jakarta
export const getCurrentMonth = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year").value;
  const month = parts.find((p) => p.type === "month").value;

  return `${year}-${month}`;
};

// Mengubah Date menjadi YYYY-MM
export const formatMonth = (date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
};

// Mengubah Date menjadi YYYY-MM-DD
export const formatDate = (date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Menghitung bulan sebelumnya
export const getPreviousMonth = (bulan) => {
  const [year, month] = bulan.split("-").map(Number);

  return formatMonth(new Date(Date.UTC(year, month - 2, 1)));
};

// Menghitung ringkasan transaksi berdasarkan bulan
const getMonthlyTotals = async (id_user, bulan) => {
  const startDate = `${bulan}-01`;

  const [year, month] = bulan.split("-").map(Number);

  const endDate = formatDate(new Date(Date.UTC(year, month, 1)));

  const [rows] = await db.query(
    `SELECT
       COALESCE(
         SUM(
           CASE
             WHEN k.jenis_transaksi = 'pemasukan'
             THEN t.nominal
             ELSE 0
           END
         ), 0
       ) AS total_pemasukan,

       COALESCE(
         SUM(
           CASE
             WHEN k.jenis_transaksi = 'pengeluaran'
             THEN t.nominal
             ELSE 0
           END
         ), 0
       ) AS total_pengeluaran

     FROM transaksi t

     JOIN kategori k
       ON k.id_kategori = t.id_kategori
       AND k.id_user = t.id_user

     WHERE t.id_user = ?
       AND t.tanggal_transaksi >= ?
       AND t.tanggal_transaksi < ?`,
    [id_user, startDate, endDate],
  );

  const totalPemasukan = Number(rows[0].total_pemasukan);
  const totalPengeluaran = Number(rows[0].total_pengeluaran);

  return {
    total_pemasukan: totalPemasukan,
    total_pengeluaran: totalPengeluaran,
    arus_kas_bersih: totalPemasukan - totalPengeluaran,
  };
};
