import { db } from "../config/database.js";

// Mengambil bulan berjalan berdasarkan zona waktu Jakarta
const getCurrentJakartaMonth = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((item) => item.type === "year").value;

  const month = parts.find((item) => item.type === "month").value;

  return `${year}-${month}`;
};

// Menggeser periode bulan
const shiftMonth = (bulan, offset) => {
  const [year, month] = bulan.split("-").map(Number);

  const totalMonth = year * 12 + (month - 1) + offset;

  const newYear = Math.floor(totalMonth / 12);
  const newMonth = (totalMonth % 12) + 1;

  return `${newYear}-${String(newMonth).padStart(2, "0")}`;
};

// Mengubah YYYY-MM menjadi YYYY-MM-01
const getStartDate = (bulan) => {
  return `${bulan}-01`;
};

// Membuat label bulan Indonesia
const formatMonthLabel = (bulan) => {
  const [year, month] = bulan.split("-").map(Number);

  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
};

// Menghitung jumlah hari dalam bulan
const getDaysInMonth = (bulan) => {
  const [year, month] = bulan.split("-").map(Number);

  return new Date(Date.UTC(year, month, 0)).getUTCDate();
};

// Pembulatan angka
const roundNumber = (value, decimals = 2) => {
  return Number(value.toFixed(decimals));
};

// Menghitung persentase perubahan
const calculatePercentageChange = (current, previous) => {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return roundNumber(((current - previous) / previous) * 100);
};

// Menghasilkan status arus kas berdasarkan nilai bersih
const getCashFlowStatus = (netCashFlow) => {
  if (netCashFlow > 0) {
    return "surplus";
  }

  if (netCashFlow < 0) {
    return "defisit";
  }

  return "seimbang";
};

export const getMonthlyReportSummary = async (
  idUser,
  bulan = getCurrentJakartaMonth(),
) => {
  const previousMonth = shiftMonth(bulan, -1);
  const nextMonth = shiftMonth(bulan, 1);

  const startDate = getStartDate(previousMonth);
  const endDate = getStartDate(nextMonth);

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
      ) AS total_pengeluaran,

      COALESCE(
        SUM(
          CASE
            WHEN k.jenis_transaksi = 'pemasukan'
            THEN 1
            ELSE 0
          END
        ), 0
      ) AS jumlah_transaksi_pemasukan,

      COALESCE(
        SUM(
          CASE
            WHEN k.jenis_transaksi = 'pengeluaran'
            THEN 1
            ELSE 0
          END
        ), 0
      ) AS jumlah_transaksi_pengeluaran

    FROM transaksi t

    INNER JOIN kategori k
      ON k.id_kategori = t.id_kategori
      AND k.id_user = t.id_user

    WHERE t.id_user = ?
      AND t.tanggal_transaksi >= ?
      AND t.tanggal_transaksi < ?

    GROUP BY DATE_FORMAT(t.tanggal_transaksi, '%Y-%m')
  `;

  const [rows] = await db.execute(sql, [idUser, startDate, endDate]);

  // Default nilai apabila bulan tidak memiliki transaksi
  const emptyData = {
    total_pemasukan: 0,
    total_pengeluaran: 0,
    jumlah_transaksi_pemasukan: 0,
    jumlah_transaksi_pengeluaran: 0,
  };

  const currentRow = rows.find((item) => item.bulan === bulan);

  const previousRow = rows.find((item) => item.bulan === previousMonth);

  const current = currentRow || emptyData;
  const previous = previousRow || emptyData;

  // Konversi hasil MySQL ke Number
  const totalPemasukan = Number(current.total_pemasukan);
  const totalPengeluaran = Number(current.total_pengeluaran);

  const previousIncome = Number(previous.total_pemasukan);
  const previousExpense = Number(previous.total_pengeluaran);

  // Arus kas bersih
  const arusKasBersih = totalPemasukan - totalPengeluaran;

  const previousNetCashFlow = previousIncome - previousExpense;

  // Margin operasional
  const marginOperasional =
    totalPemasukan > 0
      ? roundNumber((arusKasBersih / totalPemasukan) * 100)
      : null;

  // Rata-rata pengeluaran per hari dalam bulan
  const rataRataPengeluaranHarian = roundNumber(
    totalPengeluaran / getDaysInMonth(bulan),
  );

  // Rasio pengeluaran terhadap pemasukan
  const rasioPengeluaran =
    totalPemasukan > 0
      ? roundNumber((totalPengeluaran / totalPemasukan) * 100)
      : null;

  // Analisis tren pengeluaran
  let pesanTren = "Belum tersedia data pemasukan.";

  let statusTren = "tidak_tersedia";

  if (rasioPengeluaran !== null) {
    if (rasioPengeluaran <= 60) {
      statusTren = "optimal";
      pesanTren =
        `Rasio pengeluaran sebesar ${rasioPengeluaran}% ` +
        "dari pemasukan bulanan.";
    } else if (rasioPengeluaran <= 80) {
      statusTren = "perhatian";
      pesanTren =
        `Rasio pengeluaran mencapai ${rasioPengeluaran}%. ` +
        "Pengeluaran perlu diperhatikan.";
    } else {
      statusTren = "tinggi";
      pesanTren =
        `Rasio pengeluaran mencapai ${rasioPengeluaran}%. ` +
        "Pengeluaran relatif tinggi dibanding pemasukan.";
    }
  }

  // Catatan perubahan arus kas
  let catatanKeuangan = "";

  if (arusKasBersih > previousNetCashFlow) {
    const difference = arusKasBersih - previousNetCashFlow;

    catatanKeuangan = `Arus kas bersih meningkat sebesar Rp${roundNumber(difference).toLocaleString("id-ID")} dibanding bulan sebelumnya.`;
  } else if (arusKasBersih < previousNetCashFlow) {
    const difference = previousNetCashFlow - arusKasBersih;

    catatanKeuangan = `Arus kas bersih menurun sebesar Rp${roundNumber(difference).toLocaleString("id-ID")} dibanding bulan sebelumnya.`;
  } else {
    catatanKeuangan =
      "Arus kas bersih relatif stabil dibanding bulan sebelumnya.";
  }

  return {
    bulan,
    label_bulan: formatMonthLabel(bulan),

    ringkasan: {
      total_pemasukan: totalPemasukan,
      total_pengeluaran: totalPengeluaran,
      arus_kas_bersih: arusKasBersih,

      jumlah_transaksi_pemasukan: Number(current.jumlah_transaksi_pemasukan),

      jumlah_transaksi_pengeluaran: Number(
        current.jumlah_transaksi_pengeluaran,
      ),

      total_transaksi:
        Number(current.jumlah_transaksi_pemasukan) +
        Number(current.jumlah_transaksi_pengeluaran),

      perubahan: {
        pemasukan: {
          bulan_sebelumnya: previousMonth,
          nilai_sebelumnya: previousIncome,
          perubahan_persen: calculatePercentageChange(
            totalPemasukan,
            previousIncome,
          ),
        },

        pengeluaran: {
          bulan_sebelumnya: previousMonth,
          nilai_sebelumnya: previousExpense,
          perubahan_persen: calculatePercentageChange(
            totalPengeluaran,
            previousExpense,
          ),
        },
      },
    },

    detail: {
      margin_operasional: marginOperasional,
      rata_rata_pengeluaran_harian: rataRataPengeluaranHarian,
      rasio_pengeluaran: rasioPengeluaran,
      kesehatan_likuiditas: getCashFlowStatus(arusKasBersih),
    },

    analisis: {
      tren_pengeluaran: {
        status: statusTren,
        pesan: pesanTren,
      },

      catatan_keuangan: catatanKeuangan,
    },
  };
};

export const getReportChart = async (
  idUser,
  bulan = getCurrentJakartaMonth(),
  jumlahBulan = 3,
) => {
  const startMonth = shiftMonth(bulan, -(jumlahBulan - 1));

  const endMonth = shiftMonth(bulan, 1);

  const startDate = getStartDate(startMonth);
  const endDate = getStartDate(endMonth);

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

  const [rows] = await db.execute(sql, [idUser, startDate, endDate]);

  const dataByMonth = new Map(rows.map((row) => [row.bulan, row]));

  const chartData = [];

  // Memastikan seluruh periode ditampilkan,
  // termasuk bulan yang tidak mempunyai transaksi.
  for (let i = 0; i < jumlahBulan; i++) {
    const periode = shiftMonth(startMonth, i);

    const row = dataByMonth.get(periode);

    chartData.push({
      bulan: periode,
      label: formatMonthLabel(periode),

      total_pemasukan: Number(row?.total_pemasukan ?? 0),

      total_pengeluaran: Number(row?.total_pengeluaran ?? 0),
    });
  }

  return {
    bulan,
    jumlah_bulan: jumlahBulan,
    data: chartData,
  };
};

export const getCategoryAllocation = async (
  idUser,
  bulan = getCurrentJakartaMonth(),
) => {
  const startDate = getStartDate(bulan);
  const endDate = getStartDate(shiftMonth(bulan, 1));

  const sql = `
    SELECT
      k.id_kategori,
      k.nama_kategori,

      COALESCE(
        SUM(t.nominal), 0
      ) AS total_pengeluaran,

      COUNT(t.id_transaksi) AS jumlah_transaksi

    FROM kategori k

    LEFT JOIN transaksi t
      ON t.id_kategori = k.id_kategori
      AND t.id_user = k.id_user
      AND t.tanggal_transaksi >= ?
      AND t.tanggal_transaksi < ?

    WHERE k.id_user = ?
      AND k.jenis_transaksi = 'pengeluaran'

    GROUP BY
      k.id_kategori,
      k.nama_kategori

    HAVING total_pengeluaran > 0

    ORDER BY total_pengeluaran DESC
  `;

  const [rows] = await db.execute(sql, [startDate, endDate, idUser]);

  const totalPengeluaran = rows.reduce(
    (total, item) => total + Number(item.total_pengeluaran),
    0,
  );

  const categories = rows.map((item) => {
    const nominal = Number(item.total_pengeluaran);

    const persentase =
      totalPengeluaran > 0
        ? roundNumber((nominal / totalPengeluaran) * 100)
        : 0;

    return {
      id_kategori: item.id_kategori,
      nama_kategori: item.nama_kategori,
      total_pengeluaran: nominal,
      jumlah_transaksi: Number(item.jumlah_transaksi),
      persentase,
    };
  });

  return {
    bulan,
    total_pengeluaran: totalPengeluaran,
    jumlah_kategori: categories.length,
    data: categories,
  };
};
