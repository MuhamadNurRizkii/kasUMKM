import express from "express";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";

import {
  reportMonthSchema,
  reportChartSchema,
} from "../validations/reportValidation.js";

import {
  summary,
  chart,
  categoryAllocation,
} from "../controllers/reportController.js";

const report = express.Router();

// Semua endpoint memerlukan autentikasi JWT
report.use(authMiddleware);

// Ringkasan laporan keuangan
report.get("/summary", validate(reportMonthSchema, "query"), summary);

// Grafik pemasukan dan pengeluaran
report.get("/chart", validate(reportChartSchema, "query"), chart);

// Alokasi pengeluaran berdasarkan kategori
report.get(
  "/category-allocation",
  validate(reportMonthSchema, "query"),
  categoryAllocation,
);

export default report;
