import { db } from "../config/database.js";

const JUMLAH_BULAN_HISTORIS = 7;
const MINIMUM_BULAN_AKTIF = 3;
const BATAS_RIWAYAT = 20;

// Membulatkan nilai numerik
const roundNumber = (value, decimals = 2) => {
  return Number(value.toFixed(decimals));
};

// Mengambil bulan berjalan berdasarkan zona waktu Jakarta
const getCurrentJakartaMonth = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;

  return `${year}-${month}-01`;
};

// Menambahkan atau mengurangi bulan dari tanggal YYYY-MM-01
const shiftMonth = (date, offset) => {
  const [year, month] = date.split("-").map(Number);

  const totalMonth = year * 12 + (month - 1) + offset;
  const newYear = Math.floor(totalMonth / 12);
  const newMonth = (totalMonth % 12) + 1;

  return `${newYear}-${String(newMonth).padStart(2, "0")}-01`;
};

// Membuat label bulan dalam bahasa Indonesia
const formatMonthLabel = (month) => {
  const [year, monthNumber] = month.split("-").map(Number);

  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
};

// Helper membuat error dengan status HTTP
const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ======================================================
// 1. MENGAMBIL DATA HISTORIS ARUS KAS
// ======================================================

export const getHistoricalCashFlow = async (idUser) => {
  const currentMonth = getCurrentJakartaMonth();

  // Mengambil 7 bulan terakhir termasuk bulan berjalan
  const startMonth = shiftMonth(currentMonth, -(JUMLAH_BULAN_HISTORIS - 1));

  const endMonth = shiftMonth(currentMonth, 1);

  const sql = `
    SELECT
      DATE_FORMAT(t.tanggal_transaksi, '%Y-%m') AS bulan,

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

    INNER JOIN kategori k
      ON k.id_kategori = t.id_kategori
      AND k.id_user = t.id_user

    WHERE t.id_user = ?
      AND t.tanggal_transaksi >= ?
      AND t.tanggal_transaksi < ?

    GROUP BY DATE_FORMAT(t.tanggal_transaksi, '%Y-%m')
    ORDER BY bulan ASC
  `;

  const [rows] = await db.execute(sql, [idUser, startMonth, endMonth]);

  // Memetakan hasil query berdasarkan bulan
  const dataByMonth = new Map(rows.map((row) => [row.bulan, row]));

  // Membentuk 7 periode, termasuk bulan tanpa transaksi
  const historicalData = [];

  for (let i = 0; i < JUMLAH_BULAN_HISTORIS; i++) {
    const periode = shiftMonth(startMonth, i);
    const bulan = periode.slice(0, 7);

    const row = dataByMonth.get(bulan);

    const totalPemasukan = Number(row?.total_pemasukan ?? 0);
    const totalPengeluaran = Number(row?.total_pengeluaran ?? 0);

    const arusKasBersih = totalPemasukan - totalPengeluaran;

    historicalData.push({
      bulan,
      periode,
      label: formatMonthLabel(bulan),
      total_pemasukan: totalPemasukan,
      total_pengeluaran: totalPengeluaran,
      arus_kas_bersih: arusKasBersih,
    });
  }

  const totalArusKas = historicalData.reduce(
    (total, item) => total + item.arus_kas_bersih,
    0,
  );

  return {
    jumlah_data_historis: historicalData.length,
    rata_rata_arus_kas: roundNumber(totalArusKas / historicalData.length),
    data: historicalData,
  };
};

// ======================================================
// 2. PERHITUNGAN REGRESI LINEAR SEDERHANA
// ======================================================

const calculateLinearRegression = (values) => {
  const n = values.length;

  if (n < 2) {
    throw createError("Data historis minimal harus memiliki 2 periode.", 422);
  }

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;

  values.forEach((y, index) => {
    const x = index + 1;

    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
  });

  const denominator = n * sumX2 - sumX * sumX;

  if (denominator === 0) {
    throw createError("Data tidak dapat digunakan untuk regresi linear.", 422);
  }

  const b = (n * sumXY - sumX * sumY) / denominator;
  const a = (sumY - b * sumX) / n;

  return { a, b };
};

// ======================================================
// 3. EVALUASI MODEL MENGGUNAKAN WALK-FORWARD
// ======================================================

const calculateModelEvaluation = (values) => {
  const actualValues = [];
  const predictedValues = [];

  // Dua periode pertama digunakan sebagai data pelatihan awal.
  // Periode berikutnya diprediksi menggunakan data sebelumnya.
  for (let i = 2; i < values.length; i++) {
    const trainingValues = values.slice(0, i);

    const model = calculateLinearRegression(trainingValues);

    const x = i + 1;
    const prediction = model.a + model.b * x;

    actualValues.push(values[i]);
    predictedValues.push(prediction);
  }

  if (actualValues.length === 0) {
    return {
      mae: null,
      rmse: null,
      r2: null,
    };
  }

  const errors = actualValues.map(
    (actual, index) => actual - predictedValues[index],
  );

  const mae =
    errors.reduce((total, error) => total + Math.abs(error), 0) / errors.length;

  const mse =
    errors.reduce((total, error) => total + error * error, 0) / errors.length;

  const rmse = Math.sqrt(mse);

  const meanActual =
    actualValues.reduce((total, value) => total + value, 0) /
    actualValues.length;

  const totalSumSquares = actualValues.reduce(
    (total, value) => total + Math.pow(value - meanActual, 2),
    0,
  );

  const residualSumSquares = errors.reduce(
    (total, error) => total + error * error,
    0,
  );

  const r2 =
    totalSumSquares === 0 ? null : 1 - residualSumSquares / totalSumSquares;

  return {
    mae: roundNumber(mae),
    rmse: roundNumber(rmse),
    r2: r2 === null ? null : roundNumber(r2, 6),
  };
};

// ======================================================
// 4. MEMBUAT PROYEKSI ARUS KAS
// ======================================================

export const generateProjection = async (idUser, rentangBulan) => {
  // Mengambil data historis
  const historical = await getHistoricalCashFlow(idUser);

  const activeMonths = historical.data.filter(
    (item) => item.total_pemasukan > 0 || item.total_pengeluaran > 0,
  ).length;

  if (activeMonths < MINIMUM_BULAN_AKTIF) {
    throw createError(
      "Proyeksi membutuhkan transaksi pada minimal 3 bulan historis.",
      422,
    );
  }

  const historicalValues = historical.data.map((item) => item.arus_kas_bersih);

  // Menghitung parameter model dari seluruh data historis
  const { a, b } = calculateLinearRegression(historicalValues);

  // Menghitung evaluasi model
  const evaluation = calculateModelEvaluation(historicalValues);

  // Membuat prediksi sesuai horizon
  const lastHistoricalMonth = historical.data[historical.data.length - 1].bulan;

  const predictions = [];

  for (let i = 1; i <= rentangBulan; i++) {
    const x = historicalValues.length + i;

    const nilaiPrediksi = roundNumber(a + b * x);

    const periode = shiftMonth(`${lastHistoricalMonth}-01`, i);

    predictions.push({
      periode_proyeksi: periode,
      label: formatMonthLabel(periode.slice(0, 7)),
      nilai_proyeksi: nilaiPrediksi,
    });
  }

  // Menyimpan proyeksi dan detail menggunakan transaksi database
  const connection = await db.getConnection();

  let idProyeksi;

  try {
    await connection.beginTransaction();

    const insertProjectionSql = `
      INSERT INTO proyeksi (
        id_user,
        rentang_bulan,
        jumlah_data_historis,
        nilai_a,
        nilai_b,
        mae,
        rmse,
        r2
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [projectionResult] = await connection.execute(insertProjectionSql, [
      idUser,
      rentangBulan,
      historical.jumlah_data_historis,
      roundNumber(a, 6),
      roundNumber(b, 6),
      evaluation.mae,
      evaluation.rmse,
      evaluation.r2,
    ]);

    idProyeksi = projectionResult.insertId;

    const insertDetailSql = `
      INSERT INTO detail_proyeksi (
        id_proyeksi,
        periode_proyeksi,
        nilai_proyeksi
      )
      VALUES (?, ?, ?)
    `;

    for (const item of predictions) {
      await connection.execute(insertDetailSql, [
        idProyeksi,
        item.periode_proyeksi,
        item.nilai_proyeksi,
      ]);
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  // Mengambil kembali hasil yang sudah disimpan
  return await getProjectionById(idUser, idProyeksi);
};

// ======================================================
// 5. MENGAMBIL PROYEKSI BERDASARKAN ID
// ======================================================

export const getProjectionById = async (idUser, idProyeksi) => {
  const projectionSql = `
    SELECT *
    FROM proyeksi
    WHERE id_proyeksi = ?
      AND id_user = ?
    LIMIT 1
  `;

  const [projectionRows] = await db.execute(projectionSql, [
    idProyeksi,
    idUser,
  ]);

  if (projectionRows.length === 0) {
    return null;
  }

  const projection = projectionRows[0];

  const detailSql = `
    SELECT
      DATE_FORMAT(periode_proyeksi, '%Y-%m-%d')
        AS periode_proyeksi,
      nilai_proyeksi
    FROM detail_proyeksi
    WHERE id_proyeksi = ?
    ORDER BY periode_proyeksi ASC
  `;

  const [detailRows] = await db.execute(detailSql, [projection.id_proyeksi]);

  return {
    ...projection,
    nilai_a: Number(projection.nilai_a),
    nilai_b: Number(projection.nilai_b),
    mae: projection.mae === null ? null : Number(projection.mae),
    rmse: projection.rmse === null ? null : Number(projection.rmse),
    r2: projection.r2 === null ? null : Number(projection.r2),
    detail: detailRows.map((item) => ({
      periode_proyeksi: item.periode_proyeksi,
      label: formatMonthLabel(item.periode_proyeksi.slice(0, 7)),
      nilai_proyeksi: Number(item.nilai_proyeksi),
    })),
  };
};

// ======================================================
// 6. MENGAMBIL PROYEKSI TERBARU
// ======================================================

export const getLatestProjection = async (idUser) => {
  const sql = `
    SELECT id_proyeksi
    FROM proyeksi
    WHERE id_user = ?
    ORDER BY created_at DESC, id_proyeksi DESC
    LIMIT 1
  `;

  const [rows] = await db.execute(sql, [idUser]);

  if (rows.length === 0) {
    return null;
  }

  return await getProjectionById(idUser, rows[0].id_proyeksi);
};

// ======================================================
// 7. MENGAMBIL RIWAYAT PROSES PROYEKSI
// ======================================================

export const getProjectionHistory = async (idUser) => {
  const sql = `
    SELECT
      p.id_proyeksi,
      p.rentang_bulan,
      p.jumlah_data_historis,
      p.mae,
      p.rmse,
      p.r2,
      p.created_at,

      COALESCE(d.jumlah_prediksi, 0) AS jumlah_prediksi,
      d.periode_awal,
      d.periode_akhir

    FROM proyeksi p

    LEFT JOIN (
      SELECT
        id_proyeksi,
        COUNT(*) AS jumlah_prediksi,
        MIN(periode_proyeksi) AS periode_awal,
        MAX(periode_proyeksi) AS periode_akhir
      FROM detail_proyeksi
      GROUP BY id_proyeksi
    ) d ON d.id_proyeksi = p.id_proyeksi

    WHERE p.id_user = ?

    ORDER BY p.created_at DESC, p.id_proyeksi DESC
    LIMIT ${BATAS_RIWAYAT}
  `;

  const [rows] = await db.execute(sql, [idUser]);

  return rows.map((item) => ({
    ...item,
    mae: item.mae === null ? null : Number(item.mae),
    rmse: item.rmse === null ? null : Number(item.rmse),
    r2: item.r2 === null ? null : Number(item.r2),
    jumlah_prediksi: Number(item.jumlah_prediksi),
  }));
};
