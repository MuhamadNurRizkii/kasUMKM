import { db } from "../config/database.js";
import {
  formatDate,
  formatMonth,
  getCurrentMonth,
  getPreviousMonth,
} from "../helpers/dashboardHelper.js";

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

// Menghitung persentase perubahan
const calculateChange = (current, previous) => {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Number((((current - previous) / previous) * 100).toFixed(2));
};

// Mengambil ringkasan dashboard
export const getDashboardSummary = async (id_user, bulan) => {
  const selectedMonth = bulan || getCurrentMonth();

  const previousMonth = getPreviousMonth(selectedMonth);

  // Mengambil data bulan ini dan bulan sebelumnya
  const [current, previous] = await Promise.all([
    getMonthlyTotals(id_user, selectedMonth),
    getMonthlyTotals(id_user, previousMonth),
  ]);

  const rasioArusKas =
    current.total_pemasukan > 0
      ? Number(
          ((current.arus_kas_bersih / current.total_pemasukan) * 100).toFixed(
            2,
          ),
        )
      : 0;

  return {
    bulan: selectedMonth,

    total_pemasukan: current.total_pemasukan,

    total_pengeluaran: current.total_pengeluaran,

    arus_kas_bersih: current.arus_kas_bersih,

    rasio_arus_kas: rasioArusKas,

    status_arus_kas:
      current.arus_kas_bersih > 0
        ? "surplus"
        : current.arus_kas_bersih < 0
          ? "defisit"
          : "seimbang",

    perbandingan: {
      bulan_sebelumnya: previousMonth,

      pemasukan: {
        bulan_sebelumnya: previous.total_pemasukan,
        perubahan_persen: calculateChange(
          current.total_pemasukan,
          previous.total_pemasukan,
        ),
      },

      pengeluaran: {
        bulan_sebelumnya: previous.total_pengeluaran,
        perubahan_persen: calculateChange(
          current.total_pengeluaran,
          previous.total_pengeluaran,
        ),
      },
    },
  };
};

// Mengambil grafik perkembangan arus kas
export const getCashFlow = async (id_user, bulan, jumlah_bulan = 5) => {
  const selectedMonth = bulan || getCurrentMonth();

  const [year, month] = selectedMonth.split("-").map(Number);

  // Menghitung awal periode grafik
  const firstMonthDate = new Date(Date.UTC(year, month - jumlah_bulan, 1));

  // Awal bulan berikutnya sebagai batas akhir eksklusif
  const endDate = formatDate(new Date(Date.UTC(year, month, 1)));

  const startDate = formatDate(firstMonthDate);

  // Menghasilkan daftar bulan
  const periods = Array.from({ length: jumlah_bulan }, (_, index) => {
    const date = new Date(
      Date.UTC(
        firstMonthDate.getUTCFullYear(),
        firstMonthDate.getUTCMonth() + index,
        1,
      ),
    );

    return formatMonth(date);
  });

  // Mengambil data agregasi per bulan
  const [rows] = await db.query(
    `SELECT
       DATE_FORMAT(t.tanggal_transaksi, '%Y-%m')
         AS bulan,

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
       AND t.tanggal_transaksi < ?

     GROUP BY DATE_FORMAT(t.tanggal_transaksi, '%Y-%m')

     ORDER BY bulan ASC`,
    [id_user, startDate, endDate],
  );

  // Membuat mapping berdasarkan bulan
  const monthlyMap = new Map(
    rows.map((row) => [
      row.bulan,
      {
        total_pemasukan: Number(row.total_pemasukan),
        total_pengeluaran: Number(row.total_pengeluaran),
      },
    ]),
  );

  const monthLabels = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];

  // Mengisi bulan tanpa transaksi dengan nilai 0
  const data = periods.map((periode) => {
    const values = monthlyMap.get(periode) || {
      total_pemasukan: 0,
      total_pengeluaran: 0,
    };

    const index = Number(periode.split("-")[1]) - 1;

    return {
      bulan: periode,
      label: monthLabels[index],
      total_pemasukan: values.total_pemasukan,
      total_pengeluaran: values.total_pengeluaran,
      arus_kas_bersih: values.total_pemasukan - values.total_pengeluaran,
    };
  });

  return {
    bulan_terpilih: selectedMonth,
    jumlah_bulan,
    periode_awal: periods[0],
    periode_akhir: periods[periods.length - 1],
    data,
  };
};

// Mengambil transaksi terbaru milik pengguna
export const getRecentTransactions = async (id_user, limit = 3) => {
  const [rows] = await db.query(
    `SELECT
       t.id_transaksi,
       t.id_kategori,

       DATE_FORMAT(
         t.tanggal_transaksi,
         '%Y-%m-%d'
       ) AS tanggal_transaksi,

       t.keterangan,
       t.nominal,

       k.nama_kategori,
       k.jenis_transaksi

     FROM transaksi t

     JOIN kategori k
       ON k.id_kategori = t.id_kategori
       AND k.id_user = t.id_user

     WHERE t.id_user = ?

     ORDER BY
       t.tanggal_transaksi DESC,
       t.id_transaksi DESC

     LIMIT ?`,
    [id_user, limit],
  );

  return rows.map((row) => ({
    ...row,
    nominal: Number(row.nominal),
  }));
};
